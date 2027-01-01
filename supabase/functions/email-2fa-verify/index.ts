import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
async function digest(challengeId: string, userId: string, code: string) {
  const pepper = Deno.env.get("EMAIL_2FA_SECRET") || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const bytes = new TextEncoder().encode(`${challengeId}:${userId}:${code}:${pepper}`);
  const result = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(result)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const { challengeId, code, purpose } = await req.json();
    if (typeof challengeId !== "string" || typeof code !== "string" || !/^\d{4}$/.test(code) || !["login", "enable"].includes(purpose)) return json({ error: "Invalid or expired verification code." }, 400);
    const url = Deno.env.get("SUPABASE_URL")!;
    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: challenge, error } = await admin.from("email_2fa_challenges")
      .select("id,user_id,purpose,expires_at,consumed_at,attempts").eq("id", challengeId).maybeSingle();
    if (error || !challenge || challenge.purpose !== purpose || challenge.consumed_at ||
        new Date(challenge.expires_at).getTime() <= Date.now() || challenge.attempts >= 5) return json({ error: "Invalid or expired verification code." }, 400);

    if (purpose === "enable") {
      const authHeader = req.headers.get("Authorization");
      if (!authHeader) return json({ error: "Please sign in again to enable this feature." }, 401);
      const auth = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: authHeader } } });
      const { data: { user }, error: authError } = await auth.auth.getUser();
      if (authError || !user || user.id !== challenge.user_id) return json({ error: "Unauthorized." }, 401);
    }

    const codeHash = await digest(challenge.id, challenge.user_id, code);
    const { data: valid, error: consumeError } = await admin.rpc("consume_email_2fa_challenge", { p_challenge_id: challenge.id, p_code_hash: codeHash });
    if (consumeError) throw consumeError;
    if (!valid) return json({ error: "Invalid or expired verification code." }, 400);

    if (purpose === "enable") {
      const { data: updatedProfile, error: updateError } = await admin.from("profiles")
        .update({ two_factor_enabled: true, two_factor_secret: null, backup_codes: [] })
        .eq("user_id", challenge.user_id).select("user_id").maybeSingle();
      if (updateError) throw updateError;
      if (!updatedProfile) throw new Error("Account profile could not be updated.");
    } else {
      const { data: profile, error: profileError } = await admin.from("profiles").select("two_factor_enabled").eq("user_id", challenge.user_id).maybeSingle();
      if (profileError || !profile?.two_factor_enabled) return json({ error: "Two-factor authentication is no longer enabled." }, 400);
    }
    return json({ success: true, verified: true });
  } catch (error) {
    console.error("email-2fa-verify failed", error);
    return json({ error: "Unable to verify code." }, 500);
  }
});
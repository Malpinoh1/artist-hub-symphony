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
    const url = Deno.env.get("SUPABASE_URL")!;
    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "Unauthorized" }, 401);
    const auth = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: authHeader } } });
    const { data: { user }, error: authError } = await auth.auth.getUser();
    if (authError || !user?.email) return json({ error: "Unauthorized" }, 401);

    const { purpose } = await req.json();
    if (purpose !== "login" && purpose !== "enable") return json({ error: "Invalid request" }, 400);
    const { data: profile, error: profileError } = await admin.from("profiles").select("two_factor_enabled").eq("user_id", user.id).maybeSingle();
    if (profileError) throw profileError;
    if (purpose === "login" && !profile?.two_factor_enabled) return json({ error: "Email verification is not enabled." }, 400);
    if (purpose === "enable" && profile?.two_factor_enabled) return json({ error: "Two-factor authentication is already enabled." }, 400);

    const { data: recent, error: rateError } = await admin.from("email_2fa_challenges").select("created_at")
      .eq("user_id", user.id).eq("purpose", purpose)
      .gte("created_at", new Date(Date.now() - 3600000).toISOString())
      .order("created_at", { ascending: false }).limit(6);
    if (rateError) throw rateError;
    if ((recent || []).length >= 5) return json({ error: "Too many code requests. Try again later." }, 429);
    if (recent?.[0] && Date.now() - new Date(recent[0].created_at).getTime() < 30000) return json({ error: "Wait 30 seconds before requesting another code." }, 429);

    const random = new Uint32Array(1);
    crypto.getRandomValues(random);
    const code = String(1000 + (random[0] % 9000));
    const { data: challenge, error: insertError } = await admin.from("email_2fa_challenges")
      .insert({ user_id: user.id, purpose, code_hash: "pending", expires_at: new Date(Date.now() + 300000).toISOString() })
      .select("id").single();
    if (insertError) throw insertError;
    const codeHash = await digest(challenge.id, user.id, code);
    const { error: hashError } = await admin.from("email_2fa_challenges").update({ code_hash: codeHash }).eq("id", challenge.id);
    if (hashError) throw hashError;

    const apiKey = Deno.env.get("BREVO_API_KEY");
    if (!apiKey) {
      await admin.from("email_2fa_challenges").delete().eq("id", challenge.id);
      return json({ error: "Email delivery is not configured." }, 503);
    }
    const enabling = purpose === "enable";
    const html = `<!doctype html><html><body style="margin:0;background:#f4f6fa;font-family:Arial,sans-serif;color:#172033;padding:28px 12px"><div style="max-width:520px;margin:auto;background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:32px"><h2>MALPINOHDISTRO Security</h2><p>${enabling ? "Use this code to enable email two-factor authentication." : "Use this code to finish signing in to your MALPINOHDISTRO account."}</p><div style="margin:28px 0;padding:20px;background:#f1f5f9;border-radius:10px;text-align:center;font-size:34px;font-weight:700;letter-spacing:12px;font-family:monospace">${code}</div><p>This code expires in <strong>5 minutes</strong> and can be used only once. Five incorrect attempts will invalidate it.</p><p style="font-size:13px;color:#667085">Never share this code. If you did not request it, ignore this email.</p><p style="font-size:13px;color:#667085">MALPINOHDISTRO LTD · malpinohdistro.com.ng</p></div></body></html>`;
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST", headers: { "api-key": apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({ sender: { name: "MALPINOHDISTRO Security", email: "no-reply@malpinohdistro.com.ng" }, to: [{ email: user.email }], subject: enabling ? "Confirm email two-factor authentication" : "Your MALPINOHDISTRO login code", htmlContent: html }),
    });
    if (!response.ok) {
      console.error("Brevo email failure", response.status, await response.text());
      await admin.from("email_2fa_challenges").delete().eq("id", challenge.id);
      return json({ error: "We could not send your verification code. Please try again." }, 502);
    }
    return json({ success: true, challengeId: challenge.id, expiresIn: 300 });
  } catch (error) {
    console.error("email-2fa-send failed", error);
    return json({ error: "Unable to send verification code." }, 500);
  }
});
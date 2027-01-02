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

    const apiKey = Deno.env.get("RESEND_API_KEY");
    if (!apiKey) {
      await admin.from("email_2fa_challenges").delete().eq("id", challenge.id);
      return json({ error: "Email delivery is not configured." }, 503);
    }
    const enabling = purpose === "enable";
    const subject = enabling
      ? "Confirm email two-factor authentication"
      : "Your MALPINOHDISTRO login code";
    const heading = enabling
      ? "Confirm your extra account protection"
      : "Verify your MALPINOHDISTRO sign-in";
    const message = enabling
      ? "Enter this code to finish enabling email two-factor authentication on your account."
      : "Enter this code to finish signing in to your MALPINOHDISTRO account.";
    const html = `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${subject}</title></head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:Arial,Helvetica,sans-serif;color:#202124">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:#f3f4f6;padding:28px 12px">
<tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#fff;border:1px solid #e5e7eb;border-radius:14px;overflow:hidden">
<tr><td align="center" style="background:#111827;padding:24px;color:#fff">
<div style="font-size:21px;font-weight:800;letter-spacing:1.1px">MALPINOHDISTRO</div>
<div style="font-size:10px;letter-spacing:2px;color:#d1d5db;margin-top:6px">ACCOUNT SECURITY</div>
</td></tr>
<tr><td style="padding:32px 30px 12px">
<h2 style="margin:0 0 14px;font-size:23px;line-height:1.35;color:#111827">${heading}</h2>
<p style="margin:0 0 20px;font-size:15px;line-height:1.7;color:#4b5563">${message}</p>
<div style="margin:26px 0;padding:22px 12px;background:#f3f0ff;border:1px solid #e9ddff;border-radius:12px;text-align:center">
<div style="font-size:11px;font-weight:700;letter-spacing:2px;color:#6d28d9;margin-bottom:9px">YOUR SECURITY CODE</div>
<div style="font-size:38px;line-height:1.2;font-weight:800;letter-spacing:12px;color:#111827;font-family:Consolas,monospace;padding-left:12px">${code}</div>
</div>
<p style="margin:0 0 12px;font-size:14px;line-height:1.6;color:#4b5563">This code expires in <strong>5 minutes</strong> and can only be used once.</p>
<p style="margin:0 0 22px;font-size:13px;line-height:1.6;color:#6b7280">Never share this code. MALPINOHDISTRO staff will never ask you to disclose it.</p>
</td></tr>
<tr><td style="padding:18px 30px;background:#f9fafb;border-top:1px solid #e5e7eb;text-align:center;font-size:12px;line-height:1.6;color:#6b7280">
<strong style="color:#374151">MALPINOHDISTRO LTD.</strong><br>
If you did not request this code, you can safely ignore this email.<br>
<a href="https://www.malpinohdistro.com.ng" style="color:#111827;text-decoration:none;font-weight:700">malpinohdistro.com.ng</a>
</td></tr></table></td></tr></table></body></html>`;
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "MALPINOHDISTRO <no-reply@malpinohdistro.com.ng>",
        to: [user.email],
        subject,
        html,
      }),
    });
    const providerResult = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error("Resend 2FA email failure", response.status, JSON.stringify(providerResult).slice(0, 500));
      await admin.from("email_2fa_challenges").delete().eq("id", challenge.id);
      return json({ error: "We could not send your verification code right now. Please try again shortly." }, 502);
    }
    console.log("Resend accepted 2FA email", { status: response.status });
    return json({ success: true, challengeId: challenge.id, expiresIn: 300 });
  } catch (error) {
    console.error("email-2fa-send failed", error);
    return json({ error: "Unable to send verification code." }, 500);
  }
});
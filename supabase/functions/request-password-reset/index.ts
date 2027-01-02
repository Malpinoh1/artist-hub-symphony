import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const allowedOrigins = new Set(["https://www.malpinohdistro.com.ng", "https://malpinohdistro.com.ng"]);
const corsHeaders = {
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};
Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") ?? "";
  const headers = { ...corsHeaders, "Access-Control-Allow-Origin": allowedOrigins.has(origin) ? origin : "https://www.malpinohdistro.com.ng" };
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: { ...headers, "Content-Type": "application/json" } });
  try {
    const body = await req.json().catch(() => null);
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return new Response(JSON.stringify({ error: "Enter a valid email address." }), { status: 400, headers: { ...headers, "Content-Type": "application/json" } });
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!supabaseUrl || !serviceRoleKey || !resendApiKey) {
      console.error("Password reset is missing required server configuration.");
      return new Response(JSON.stringify({ error: "Password reset is temporarily unavailable." }), { status: 500, headers: { ...headers, "Content-Type": "application/json" } });
    }
    const admin = createClient(supabaseUrl, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } });
    const { data, error } = await admin.auth.admin.generateLink({ type: "recovery", email, options: { redirectTo: "https://malpinohdistro.com.ng/reset-password" } });
    if (error || !data?.properties?.action_link) {
      console.info("Password recovery requested; no email sent for this address.");
      return new Response(JSON.stringify({ success: true }), { status: 200, headers: { ...headers, "Content-Type": "application/json" } });
    }
    const mailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Authorization": `Bearer ${resendApiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: "MALPINOHDISTRO <no-reply@malpinohdistro.com.ng>", to: [email], subject: "Reset your MALPINOHDISTRO password", html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:28px;color:#172033"><h2>Reset your password</h2><p>We received a request to reset your MALPINOHDISTRO account password.</p><p style="margin:28px 0"><a href="${data.properties.action_link}" style="background:#6d28d9;color:#fff;padding:14px 22px;border-radius:8px;text-decoration:none;font-weight:700">Reset password</a></p><p>If you did not request this, ignore this email. This secure link expires in 24 hours.</p><p style="color:#6b7280;font-size:12px">MALPINOHDISTRO LTD · malpinohdistro.com.ng</p></div>` }),
    });
    if (!mailResponse.ok) {
      console.error("Resend password reset email failed:", mailResponse.status, await mailResponse.text());
      return new Response(JSON.stringify({ error: "We couldn't send the reset email. Please try again shortly." }), { status: 502, headers: { ...headers, "Content-Type": "application/json" } });
    }
    return new Response(JSON.stringify({ success: true }), { status: 200, headers: { ...headers, "Content-Type": "application/json" } });
  } catch (error) {
    console.error("Password reset request failed:", error);
    return new Response(JSON.stringify({ error: "Password reset is temporarily unavailable." }), { status: 500, headers: { ...headers, "Content-Type": "application/json" } });
  }
});
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

function esc(value: unknown): string {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]!));
}

function template(id: number, p: Record<string, unknown>) {
  const title = esc(p.title || "your release");
  const artist = esc(p.artist || "");
  const name = esc(p.username || "there");
  const team = esc(p.teamName || "your team");
  const role = esc(p.role || "member");
  const reason = esc(p.reason || "Please review your release details.");
  const period = esc(p.period || "the latest reporting period");
  const amount = esc(p.amount || "");
  const link = esc(p.resetLink || "https://malpinohdistro.com.ng/password-reset");
  const map: Record<number, { subject: string; heading: string; body: string }> = {
    1: { subject: "Welcome to MALPINOHDISTRO", heading: "Welcome aboard, " + name + "!", body: "Your artist account is ready. Sign in to manage your releases, track your catalogue and view your distribution activity." },
    2: { subject: "Release submitted for review", heading: "A new release has been submitted", body: "<b>" + title + "</b> by " + artist + " has been submitted for review." },
    3: { subject: "Your release has been approved", heading: "Release approved", body: "Good news! <b>" + title + "</b> by " + artist + " has been approved." },
    4: { subject: "Action required for your release", heading: "Your release needs attention", body: "<b>" + title + "</b> by " + artist + " needs changes before approval.<p>" + reason + "</p>" },
    5: { subject: "Your royalty report is ready", heading: "Royalty report available", body: "Your royalty report for <b>" + period + "</b> is ready to view in your dashboard." },
    6: { subject: "Your MALPINOHDISTRO payment has been sent", heading: "Payment sent", body: "A payment of <b>" + amount + "</b> has been marked as sent. Check your account for the payment details." },
    7: { subject: "You have been added to a team", heading: "Team access granted", body: "You have been added to <b>" + team + "</b> as <b>" + role + "</b>." },
    8: { subject: "Your team role has changed", heading: "Team role updated", body: "Your role in <b>" + team + "</b> has been updated to <b>" + role + "</b>." },
    9: { subject: "Team access updated", heading: "You have been removed from a team", body: "Your access to <b>" + team + "</b> has been removed." },
    10: { subject: "Reset your MALPINOHDISTRO password", heading: "Password reset", body: 'Use the button below to securely reset your password.<p style="text-align:center"><a href="' + link + '" style="display:inline-block;background:#6d28d9;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:700">Reset password</a></p>' },
    11: { subject: "You are invited to join a team", heading: "Team invitation", body: "You have been invited to join <b>" + team + "</b> as <b>" + role + "</b>." },
  };
  return map[id] || null;
}

function layout(content: string, subject: string) {
  const inner = content.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1] || content;
  const socialImage = "https://www.malpinohdistro.com.ng/social-preview.jpg";
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:Arial,Helvetica,sans-serif;color:#202124;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:#f3f4f6;padding:28px 12px;">
<tr><td align="center" style="padding:0;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#ffffff;border:1px solid #e5e7eb;border-radius:14px;overflow:hidden;">
<tr><td align="center" style="background:#111827;padding:22px 24px;text-align:center;">
<div style="font-size:20px;line-height:1.3;font-weight:800;letter-spacing:1.1px;color:#ffffff;">MALPINOHDISTRO</div>
<div style="font-size:10px;line-height:1.5;letter-spacing:2px;color:#d1d5db;margin-top:6px;">MUSIC DISTRIBUTION · ARTIST SERVICES</div>
</td></tr>
<tr><td align="center" style="padding:0 24px 4px;background:#ffffff;">
<a href="https://malpinohdistro.com.ng" target="_blank" style="display:block;text-decoration:none;">
<img src="${socialImage}" width="552" alt="MALPINOHDISTRO — Distribute your music globally" style="display:block;width:100%;max-width:552px;height:auto;margin:0 auto;border:0;outline:none;text-decoration:none;border-radius:8px;" />
</a>
</td></tr>
<tr><td style="padding:26px 30px 30px;text-align:left;font-size:15px;line-height:1.7;color:#374151;overflow-wrap:anywhere;">
<div style="text-align:left;">${inner}</div>
</td></tr>
<tr><td align="center" style="padding:20px 24px;background:#f9fafb;border-top:1px solid #e5e7eb;text-align:center;font-size:12px;line-height:1.6;color:#6b7280;">
<strong style="color:#374151;">MALPINOHDISTRO LTD.</strong><br>
Automated message from MALPINOHDISTRO. Please do not reply unless the message requests it.<br>
<a href="https://malpinohdistro.com.ng" target="_blank" style="color:#111827;font-weight:bold;text-decoration:none;">malpinohdistro.com.ng</a>
</td></tr></table></td></tr></table>
</body></html>`;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const b = await req.json();
    const apiKey = Deno.env.get("RESEND_API_KEY");
    if (!apiKey) return json({ error: "RESEND_API_KEY is not configured" }, 503);

    const to = Array.isArray(b.to) ? b.to : [b.to];
    if (!to.length || to.some((x: unknown) => typeof x !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x))) {
      return json({ error: "Valid recipient required" }, 400);
    }

    let subject = b.subject;
    let html = b.html;
    const text = b.text;
    if (b.templateId !== undefined) {
      const t = template(Number(b.templateId), b.params || {});
      if (!t) return json({ error: "Unknown email template" }, 400);
      subject = subject || t.subject;
      html = html || "<h2 style=\"margin:0 0 14px;font-size:22px;line-height:1.35;color:#111827;text-align:left;\">" + t.heading + "</h2><p style=\"margin:0 0 16px;text-align:left;\">" + t.body + "</p>";
    }
    if (!subject || (!html && !text)) return json({ error: "subject and html or text required" }, 400);

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: "Bearer " + apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "MALPINOHDISTRO <no-reply@malpinohdistro.com.ng>",
        to,
        subject,
        ...(html ? { html: layout(html, subject) } : {}),
        ...(text ? { text } : {}),
        ...(b.replyTo ? { reply_to: b.replyTo } : {}),
      }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error("Resend API error", response.status, JSON.stringify(result).slice(0, 800));
      return json({ error: result.message || "Email delivery failed" }, response.status);
    }
    return json({ success: true, messageId: result.id });
  } catch (error) {
    console.error("send-email failed", error);
    return json({ error: "Unable to send email" }, 500);
  }
});

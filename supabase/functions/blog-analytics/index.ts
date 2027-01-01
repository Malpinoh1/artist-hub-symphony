import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigins = new Set([
  "https://www.malpinohdistro.com.ng",
  "https://malpinohdistro.com.ng",
  "http://localhost:5173",
]);

const json = (body: unknown, status = 200, origin = "https://www.malpinohdistro.com.ng") =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Vary": "Origin",
    },
  });

async function sha256(value: string) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") ?? "https://www.malpinohdistro.com.ng";
  const corsOrigin = allowedOrigins.has(origin) ? origin : "https://www.malpinohdistro.com.ng";
  if (req.method === "OPTIONS") return new Response("ok", {
    headers: {
      "Access-Control-Allow-Origin": corsOrigin,
      "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Vary": "Origin",
    },
  });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405, corsOrigin);
  if (!allowedOrigins.has(origin)) return json({ error: "Origin not allowed" }, 403, corsOrigin);

  try {
    const payload = await req.json();
    const action = payload?.action;
    const slug = payload?.slug;
    if (typeof slug !== "string" || !/^[a-z0-9-]{1,120}$/.test(slug)) {
      return json({ error: "Invalid article slug" }, 400, corsOrigin);
    }
    if (!["stats", "view", "share"].includes(action)) {
      return json({ error: "Invalid action" }, 400, corsOrigin);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const secretKeysRaw = Deno.env.get("SUPABASE_SECRET_KEYS");
    const secretKeys = secretKeysRaw ? JSON.parse(secretKeysRaw) : {};
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? secretKeys.default;
    if (!supabaseUrl || !serviceKey) {
      return json({ error: "Analytics service is not configured" }, 500, corsOrigin);
    }

    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    if (action !== "stats") {
      const visitorId = payload?.visitorId;
      if (typeof visitorId !== "string" || !/^[0-9a-f-]{36}$/i.test(visitorId)) {
        return json({ error: "Invalid visitor identifier" }, 400, corsOrigin);
      }
      const visitorHash = await sha256(visitorId + ":" + serviceKey);
      const today = new Date().toISOString().slice(0, 10);

      if (action === "view") {
        const { error } = await admin.from("blog_article_events").insert({
          slug, event_type: "view", visitor_hash: visitorHash, event_date: today,
        });
        if (error && error.code !== "23505") {
          console.error("Could not record blog view", error);
          return json({ error: "Could not record view" }, 500, corsOrigin);
        }
      }

      if (action === "share") {
        const eventId = payload?.eventId;
        if (typeof eventId !== "string" || !/^[0-9a-f-]{36}$/i.test(eventId)) {
          return json({ error: "Invalid share event identifier" }, 400, corsOrigin);
        }
        const { count: dailyShares, error: limitError } = await admin
          .from("blog_article_events")
          .select("event_id", { count: "exact", head: true })
          .eq("event_type", "share")
          .eq("visitor_hash", visitorHash)
          .eq("event_date", today);
        if (limitError) return json({ error: "Could not validate share event" }, 500, corsOrigin);
        if ((dailyShares ?? 0) >= 30) return json({ error: "Daily share tracking limit reached" }, 429, corsOrigin);

        const { error } = await admin.from("blog_article_events").insert({
          event_id: eventId, slug, event_type: "share",
          visitor_hash: visitorHash, event_date: today,
        });
        if (error && error.code !== "23505") {
          console.error("Could not record blog share", error);
          return json({ error: "Could not record share" }, 500, corsOrigin);
        }
      }
    }

    const [viewsResult, sharesResult] = await Promise.all([
      admin.from("blog_article_events").select("event_id", { count: "exact", head: true })
        .eq("slug", slug).eq("event_type", "view"),
      admin.from("blog_article_events").select("event_id", { count: "exact", head: true })
        .eq("slug", slug).eq("event_type", "share"),
    ]);
    if (viewsResult.error || sharesResult.error) {
      console.error("Could not read blog metrics", viewsResult.error ?? sharesResult.error);
      return json({ error: "Could not load article metrics" }, 500, corsOrigin);
    }
    return json({ views: viewsResult.count ?? 0, shares: sharesResult.count ?? 0 }, 200, corsOrigin);
  } catch (error) {
    console.error("Blog analytics request failed", error);
    return json({ error: "Invalid analytics request" }, 400, corsOrigin);
  }
});
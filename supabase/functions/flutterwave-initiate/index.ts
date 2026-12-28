// Initiates a Flutterwave Standard checkout for a subscription plan.
// Returns hosted payment link. Prices stored in USD, charged in NGN at live FX.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.74.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return json({ error: "Unauthorized" }, 401);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: authErr } = await userClient.auth.getUser();
    if (authErr || !userData?.user?.id) {
      console.error("auth failed", authErr);
      return json({ error: "Unauthorized" }, 401);
    }
    const userId = userData.user.id;
    const email = userData.user.email || "user@malpinohdistro.com.ng";

    const { plan_code, auto_renew = true, currency: requestedCurrency, renewal = false, additional_artist } = await req.json();
    const isAdditionalArtist = additional_artist !== undefined && additional_artist !== null;
    let additionalArtistMeta: { name: string; email: string; phone: string | null } | null = null;
    if (!renewal && !isAdditionalArtist && !plan_code) return json({ error: "plan_code required" }, 400);

    const admin = createClient(supabaseUrl, serviceKey);
    let plan: any = null;
    let isRenewal = renewal === true;
    let currency = requestedCurrency === "USD" && !isRenewal ? "USD" : "NGN";
    let fxRate = 1;
    let amountCharged = 0;
    let amountUsd = 0;

    if (isAdditionalArtist) {
      const artistName = String(additional_artist?.name || "").trim();
      const artistEmail = String(additional_artist?.email || "").trim().toLowerCase();
      const artistPhone = String(additional_artist?.phone || "").trim();
      if (artistName.length < 1 || artistName.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(artistEmail)) return json({ error: "Enter a valid artist name and email address." }, 400);
      if (artistEmail === String(email).toLowerCase()) return json({ error: "Use a unique email address for the additional artist." }, 400);
      const { data: activeSub, error: activeSubErr } = await admin.from("subscriptions")
        .select("id,end_date,status,plans(code)").eq("user_id", userId).eq("status", "active")
        .gt("end_date", new Date().toISOString()).order("end_date", { ascending: false }).limit(1).maybeSingle();
      if (activeSubErr) return json({ error: "Could not verify your subscription." }, 500);
      if (!activeSub || activeSub.plans?.code !== "annual") return json({ error: "Additional artists require an active 1 Artist Annual plan. Unlimited Artists subscribers do not need this add-on." }, 409);
      const { data: duplicate, error: duplicateErr } = await admin.from("additional_artists").select("id")
        .eq("user_id", userId).eq("email", artistEmail).maybeSingle();
      if (duplicateErr) return json({ error: "Could not check the artist roster." }, 500);
      if (duplicate) return json({ error: "This artist email is already on your roster." }, 409);
      const { data: annualPlan, error: annualErr } = await admin.from("plans").select("id")
        .eq("code", "annual").eq("is_active", true).maybeSingle();
      if (annualErr || !annualPlan) return json({ error: "Annual plan configuration is unavailable." }, 500);
      plan = { id: annualPlan.id, code: "annual", name: "Additional artist" };
      currency = "NGN"; amountCharged = 10000; amountUsd = 0; fxRate = 1;
      additionalArtistMeta = { name: artistName, email: artistEmail, phone: artistPhone || null };
    } else if (isRenewal) {
      // Renewal is deliberately limited to subscriptions that are paused or expired.
      const { data: existingSub, error: subErr } = await admin
        .from("subscriptions").select("*").eq("user_id", userId)
        .order("updated_at", { ascending: false }).limit(1).maybeSingle();
      if (subErr) return json({ error: "Could not check subscription status" }, 500);

      const { data: legacySub, error: legacyErr } = await admin
        .from("subscribers").select("subscribed, subscription_tier, subscription_end")
        .eq("user_id", userId).maybeSingle();
      if (legacyErr) return json({ error: "Could not check subscription status" }, 500);

      const now = new Date();
      const endDate = existingSub?.end_date ? new Date(existingSub.end_date) : null;
      const subStatus = String(existingSub?.status || "").toLowerCase();
      const isPausedOrExpired = !!existingSub && (
        subStatus === "paused" || subStatus === "expired" ||
        (!!endDate && !Number.isNaN(endDate.getTime()) && endDate <= now)
      );
      const legacyEnd = legacySub?.subscription_end ? new Date(legacySub.subscription_end) : null;
      const legacyExpired = !existingSub && !!legacySub && !!legacyEnd &&
        !Number.isNaN(legacyEnd.getTime()) && legacyEnd <= now;
      if (!isPausedOrExpired && !legacyExpired) {
        return json({ error: "Renewal is available only for paused or expired subscriptions." }, 409);
      }

      if (existingSub?.plan_id) {
        const { data } = await admin.from("plans").select("*").eq("id", existingSub.plan_id).maybeSingle();
        plan = data;
      }
      if (!plan && legacySub?.subscription_tier) {
        const { data } = await admin.from("plans").select("*").eq("code", legacySub.subscription_tier).maybeSingle();
        plan = data;
      }
      if (!plan || plan.code === "per_release" || Number(plan.duration_days) <= 0) {
        return json({ error: "Could not find a renewable subscription plan. Please contact support." }, 409);
      }

      currency = "NGN";
      amountCharged = 10000;
      amountUsd = 0; // The renewal is priced in NGN; no USD conversion is used.
    } else {
      const { data: selectedPlan, error: planErr } = await admin
        .from("plans").select("*").eq("code", plan_code).eq("is_active", true).maybeSingle();
      if (planErr || !selectedPlan) return json({ error: "Plan not found" }, 404);
      plan = selectedPlan;

      // Existing plans are priced in USD and converted to NGN using the latest stored FX rate.
      amountUsd = Number(plan.price_usd);
      amountCharged = amountUsd;
      if (currency === "NGN") {
        const { data: fx } = await admin
          .from("exchange_rates").select("rate")
          .eq("base", "USD").eq("quote", "NGN")
          .order("fetched_at", { ascending: false }).limit(1).maybeSingle();
        fxRate = Number(fx?.rate ?? 1250);
        amountCharged = Math.round(amountUsd * fxRate * 100) / 100;
      }
    }

    const txRef = `${isAdditionalArtist ? "MDH-ARTIST" : isRenewal ? "MDH-RENEW" : "MDH"}-${userId.slice(0, 8)}-${Date.now()}`;

    // Persist payment as pending
    const { error: payErr } = await admin.from("payments").insert({
      user_id: userId,
      plan_id: plan.id,
      flutterwave_tx_ref: txRef,
      amount_usd: amountUsd,
      amount_charged: amountCharged,
      currency,
      fx_rate: fxRate,
      status: "pending",
      customer_email: email,
      raw_response: { checkout_meta: { is_renewal: isRenewal, is_additional_artist: isAdditionalArtist, additional_artist: additionalArtistMeta } },
    });
    if (payErr) {
      console.error("payment insert", payErr);
      return json({ error: "Could not initialize payment" }, 500);
    }

    const origin = req.headers.get("origin") || "https://malpinohdistro.com.ng";
    const redirectUrl = `${origin}/payment/callback`;

    const flwBody = {
      tx_ref: txRef,
      amount: amountCharged,
      currency,
      redirect_url: redirectUrl,
      payment_options: "card,banktransfer,ussd,account",
      customer: { email, name: email.split("@")[0] },
      meta: { user_id: userId, plan_id: plan.id, plan_code: plan.code, auto_renew, is_renewal: isRenewal, is_additional_artist: isAdditionalArtist },
      customizations: {
        title: "MALPINOHdistro",
        description: isAdditionalArtist ? "Additional artist activation" : isRenewal ? "3-month subscription renewal" : `${plan.name} subscription`,
        logo: "https://malpinohdistro.com.ng/lovable-uploads/e567dcac-3939-45da-9177-42729283dcd9.png",
      },
    };

    const flwResp = await fetch("https://api.flutterwave.com/v3/payments", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${Deno.env.get("FLUTTERWAVE_SECRET_KEY")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(flwBody),
    });
    const flwJson = await flwResp.json();
    if (flwJson.status !== "success") {
      console.error("flw init failed", flwJson);
      await admin.from("payments").update({ status: "failed", raw_response: flwJson }).eq("flutterwave_tx_ref", txRef);
      return json({ error: flwJson.message || "Flutterwave init failed" }, 502);
    }

    return json({ link: flwJson.data.link, tx_ref: txRef });
  } catch (e) {
    console.error(e);
    return json({ error: String(e) }, 500);
  }
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

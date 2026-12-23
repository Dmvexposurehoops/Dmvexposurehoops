import Stripe from "npm:stripe@17.7.0";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") ?? "", {
  httpClient: Stripe.createFetchHttpClient(),
});

const SITE_ORIGIN = "https://dmvexposurehoops.github.io";
const SITE_PATH = "/Dmvexposurehoops";
const PRICE_CATALOG: Record<string, { name: string; recurring: boolean }> = {
  "price_1UpdCYGpQCeLRM9PL4FMtzKa": { name: "Exposure Post", recurring: false },
  "price_1UpdawGpQCeLRM9PxTmLjxV5": { name: "Player Writeup", recurring: false },
  "price_1UpdbgGpQCeLRM9Pq2tUAiO8": { name: "Statline Post", recurring: false },
  "price_1UpdcEGpQCeLRM9Po3kiqmyb": { name: "Player Graphic", recurring: false },
  "price_1Upe6bGpQCeLRM9PaNMMG0pp": { name: "Writeup + Highlights", recurring: false },
  "price_1Upe74GpQCeLRM9P4QzjD5WH": { name: "Graphic + Highlights", recurring: false },
  "price_1Upe7zGpQCeLRM9Pn5EqxyaG": { name: "Graphic + Writeup + Highlights", recurring: false },
  "price_1Upe8JGpQCeLRM9P8f5vySr4": { name: "Featured Player", recurring: false },
  "price_1Upe8hGpQCeLRM9PrnAMvIrD": { name: "Premium Exposure", recurring: false },
  "price_1Upe9QGpQCeLRM9PBSrTZ4jb": { name: "Premium Athlete", recurring: true },
};

const corsHeaders = {
  "Access-Control-Allow-Origin": SITE_ORIGIN,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Vary": "Origin",
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);
  if (req.headers.get("origin") !== SITE_ORIGIN) return json({ error: "Origin not allowed." }, 403);

  const secret = Deno.env.get("STRIPE_SECRET_KEY");
  if (!secret) return json({ error: "Checkout is not configured yet." }, 503);

  try {
    const body = await req.json();
    if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 10) {
      return json({ error: "Your cart is empty or invalid." }, 400);
    }

    const seen = new Set<string>();
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
    let hasSubscription = false;

    for (const item of body.items) {
      const priceId = typeof item?.priceId === "string" ? item.priceId : "";
      const quantity = Number(item?.quantity);
      const allowed = PRICE_CATALOG[priceId];
      if (!allowed || seen.has(priceId) || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
        return json({ error: "One or more cart items are invalid. Please refresh and try again." }, 400);
      }
      seen.add(priceId);

      const price = await stripe.prices.retrieve(priceId);
      if (!price.active || price.currency !== "usd") {
        return json({ error: "A selected item is unavailable. Please contact DMVExposureHoops." }, 400);
      }
      const isRecurring = price.type === "recurring";
      if (isRecurring !== allowed.recurring) {
        return json({ error: "A selected price is configured incorrectly. Please contact DMVExposureHoops." }, 400);
      }
      if (allowed.recurring && (price.recurring?.interval !== "month" || quantity !== 1)) {
        return json({ error: "Premium Athlete is a one-membership-per-checkout monthly plan." }, 400);
      }
      hasSubscription ||= isRecurring;
      lineItems.push({ price: priceId, quantity });
    }

    const base = SITE_ORIGIN + SITE_PATH;
    const params: Stripe.Checkout.SessionCreateParams = {
      mode: hasSubscription ? "subscription" : "payment",
      line_items: lineItems,
      success_url: base + "/exposure.html?checkout=success&session_id={CHECKOUT_SESSION_ID}",
      cancel_url: base + "/exposure.html?checkout=cancel",
      billing_address_collection: "auto",
      allow_promotion_codes: false,
      metadata: { source: "dmvexposurehoops_exposure_cart" },
    };

    if (hasSubscription) {
      params.subscription_data = {
        metadata: { source: "dmvexposurehoops_exposure_cart" },
      };
    }

    const session = await stripe.checkout.sessions.create(params);
    if (!session.url) return json({ error: "Stripe did not return a checkout link." }, 502);
    return json({ url: session.url });
  } catch (error) {
    console.error("Checkout session creation failed:", error);
    return json({ error: "We couldn't start checkout. Please try again later." }, 500);
  }
});

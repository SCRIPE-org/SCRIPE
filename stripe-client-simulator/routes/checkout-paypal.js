"use strict";

const { getPublicPlans, selfSubscribe, extractError } = require("./nexora-api");
const {
  getPayPalAccessToken,
  createPayPalOrder,
} = require("./gateways");

// ─────────────────────────────────────────────────────────────────────────────
// PayPal Orders API v2 Checkout Handler
//
// Called from checkout.js when gateway === "paypal".
// Flow:
//  1. Call NEXORA self-subscribe → get PendingPayment subscription ID
//  2. Create PayPal Order with custom_id embedding for webhook reconciliation
//  3. Redirect user to PayPal approval URL
//
// The backend PayPal webhook handler extracts tenantId from custom_id:
//   Format: "{subscriptionId}:{tenantGuid}"
// ─────────────────────────────────────────────────────────────────────────────
async function handlePayPalCheckout(req, res) {
  try {
    // ── Require login ──
    if (!res.locals.user || !res.locals.jwt) {
      return res.redirect("/auth/login?returnTo=/&reason=checkout");
    }

    const { planName, billingCycle } = req.body;
    if (!planName) {
      return res.status(400).render("error", {
        title: "Missing Plan",
        message: "No plan was selected. Please choose a plan from the pricing page.",
        backUrl: "/",
      });
    }

    // ── Validate PayPal config ──
    const paypalClientId = process.env.PAYPAL_CLIENT_ID;
    const paypalSecret = process.env.PAYPAL_CLIENT_SECRET;
    if (!paypalClientId || !paypalSecret) {
      return res.status(503).render("error", {
        title: "PayPal Not Configured",
        message: "PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET must be set in .env",
        backUrl: "/",
      });
    }

    // ── Fetch real plan from NEXORA ──
    const tenantCode = process.env.TENANT_CODE || "acme";
    const plansResult = await getPublicPlans(tenantCode);

    if (plansResult.status !== 200) {
      return res.status(503).render("error", {
        title: "Cannot Load Plans",
        message: `NEXORA API returned status ${plansResult.status}. Is the backend running?`,
        backUrl: "/",
      });
    }

    const plans = plansResult.data?.plans || [];
    const plan = plans.find((p) => p.name === planName);

    if (!plan) {
      return res.status(400).render("error", {
        title: "Plan Not Found",
        message: `Plan "${planName}" not found in NEXORA.`,
        backUrl: "/",
      });
    }

    // ── Resolve price ──
    const cycle = billingCycle || "Monthly";
    const priceEntry = plan.prices?.find(
      (p) => p.billingCycle?.toLowerCase() === cycle.toLowerCase()
    );

    if (!priceEntry || priceEntry.amount == null) {
      return res.status(400).render("error", {
        title: "No Price Available",
        message: `Plan "${plan.name}" has no ${cycle} price configured.`,
        backUrl: "/",
      });
    }

    const amount = priceEntry.amount.toFixed(2);
    const currency = (priceEntry.currency || "USD").toUpperCase();

    // ── Pre-create PendingPayment subscription in NEXORA ──
    let nexoraUserSubId = "";
    try {
      const subResult = await selfSubscribe(res.locals.jwt, plan.name, cycle);
      if (subResult.status === 201 || subResult.status === 200) {
        nexoraUserSubId = subResult.data?.id || "";
        console.log(`[PAYPAL CHECKOUT] PendingPayment created: ${nexoraUserSubId}`);
      } else {
        const errMsg = extractError(subResult.data, "Subscription creation failed");
        return res.status(502).render("error", {
          title: "Subscription Creation Failed",
          message: `Could not create subscription: ${errMsg}`,
          backUrl: "/",
        });
      }
    } catch (subErr) {
      console.error(`[PAYPAL CHECKOUT] Self-subscribe failed: ${subErr.message}`);
      return res.status(502).render("error", {
        title: "Subscription Service Unavailable",
        message: "Could not connect to NEXORA backend. Is it running?",
        backUrl: "/",
      });
    }

    if (!nexoraUserSubId) {
      return res.status(502).render("error", {
        title: "Subscription Error",
        message: "Subscription was created but no ID was returned.",
        backUrl: "/",
      });
    }

    // ── Create PayPal Order ──
    // custom_id format: "{nexoraUserSubId}:{tenantId}"
    // NEXORA webhook handler extracts tenantId from the last segment after ':'
    const tenantId = process.env.TENANT_ID || "";
    const customId = tenantId ? `${nexoraUserSubId}:${tenantId}` : nexoraUserSubId;

    console.log(
      `[PAYPAL CHECKOUT] User=${res.locals.user?.username} Plan=${plan.name} ` +
      `Cycle=${cycle} Amount=${currency} ${amount} CustomId=${customId}`
    );

    const accessToken = await getPayPalAccessToken();

    const orderData = {
      intent: "CAPTURE",
      purchase_units: [
        {
          reference_id: nexoraUserSubId,
          custom_id: customId,
          description: `${plan.displayName || plan.name} — ${cycle} (${process.env.TENANT_NAME || "Tenant"})`,
          amount: {
            currency_code: currency,
            value: amount,
          },
        },
      ],
      payment_source: {
        paypal: {
          experience_context: {
            payment_method_preference: "IMMEDIATE_PAYMENT_REQUIRED",
            brand_name: process.env.TENANT_NAME || "NEXORA Simulator",
            locale: "en-US",
            landing_page: "LOGIN",
            user_action: "PAY_NOW",
            return_url: `${process.env.BASE_URL}/success/paypal`,
            cancel_url: `${process.env.BASE_URL}/cancel`,
          },
        },
      },
    };

    const order = await createPayPalOrder(accessToken, orderData);

    // Find the approval link
    const approvalLink = order.links?.find(
      (l) => l.rel === "payer-action" || l.rel === "approve"
    );
    if (!approvalLink) {
      console.error("[PAYPAL CHECKOUT] No approval link:", JSON.stringify(order));
      return res.status(502).render("error", {
        title: "PayPal Error",
        message: "PayPal did not return an approval URL. Check sandbox configuration.",
        backUrl: "/",
      });
    }

    console.log(`[PAYPAL CHECKOUT] Order ${order.id} created → redirecting to PayPal`);
    res.redirect(303, approvalLink.href);
  } catch (err) {
    console.error("[PAYPAL CHECKOUT ERROR]", err.message);
    res.status(500).render("error", {
      title: "PayPal Checkout Error",
      message: err.message,
      backUrl: "/",
    });
  }
}

module.exports = handlePayPalCheckout;

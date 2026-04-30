"use strict";

const { getPublicPlans, selfSubscribe, extractError } = require("./nexora-api");
const {
  paymobAuth,
  paymobRegisterOrder,
  paymobGetPaymentKey,
} = require("./gateways");

// ─────────────────────────────────────────────────────────────────────────────
// Paymob 3-Step Checkout Handler
//
// Called from checkout.js when gateway === "paymob".
// Flow:
//  1. Call NEXORA self-subscribe → get PendingPayment subscription ID
//  2. Paymob: auth → register order → get payment key
//  3. Redirect to Paymob hosted iframe
//
// The backend Paymob webhook handler extracts tenantId from:
//   merchant_order_id format: "{subscriptionId}_T_{tenantGuid}"
// ─────────────────────────────────────────────────────────────────────────────
async function handlePaymobCheckout(req, res) {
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

    // ── Validate Paymob config ──
    const paymobApiKey = process.env.PAYMOB_API_KEY;
    const paymobIntId = process.env.PAYMOB_INTEGRATION_ID;
    const paymobIframeId = process.env.PAYMOB_IFRAME_ID;
    if (!paymobApiKey || !paymobIntId || !paymobIframeId) {
      return res.status(503).render("error", {
        title: "Paymob Not Configured",
        message:
          "PAYMOB_API_KEY, PAYMOB_INTEGRATION_ID, and PAYMOB_IFRAME_ID must be set in .env",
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

    // Paymob works in cents / piasters
    const amountCents = Math.round(priceEntry.amount * 100);
    const currency = (priceEntry.currency || "EGP").toUpperCase();

    // ── Pre-create PendingPayment subscription in NEXORA ──
    let nexoraUserSubId = "";
    try {
      const subResult = await selfSubscribe(res.locals.jwt, plan.name, cycle);
      if (subResult.status === 201 || subResult.status === 200) {
        nexoraUserSubId = subResult.data?.id || "";
        console.log(`[PAYMOB CHECKOUT] PendingPayment created: ${nexoraUserSubId}`);
      } else {
        const errMsg = extractError(subResult.data, "Subscription creation failed");
        return res.status(502).render("error", {
          title: "Subscription Creation Failed",
          message: `Could not create subscription: ${errMsg}`,
          backUrl: "/",
        });
      }
    } catch (subErr) {
      console.error(`[PAYMOB CHECKOUT] Self-subscribe failed: ${subErr.message}`);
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

    // ── Paymob 3-Step Flow ──
    // merchant_order_id format: "{nexoraUserSubId}_T_{tenantId}"
    // NEXORA webhook extracts tenantId from _T_ separator
    const tenantId = process.env.TENANT_ID || "";
    const merchantOrderId = tenantId
      ? `${nexoraUserSubId}_T_${tenantId}`
      : nexoraUserSubId;

    console.log(
      `[PAYMOB CHECKOUT] User=${res.locals.user?.username} Plan=${plan.name} ` +
      `Cycle=${cycle} Amount=${currency} ${amountCents / 100} MerchantOrderId=${merchantOrderId}`
    );

    // Step 1: Auth
    const authToken = await paymobAuth();
    console.log("[PAYMOB CHECKOUT] Auth token obtained");

    // Step 2: Register Order
    const order = await paymobRegisterOrder(authToken, {
      amountCents,
      currency,
      merchantOrderId,
      planName: `${plan.displayName || plan.name} — ${cycle}`,
    });
    console.log(`[PAYMOB CHECKOUT] Order ${order.id} registered`);

    // Step 3: Get Payment Key
    const paymentKey = await paymobGetPaymentKey(authToken, {
      orderId: order.id,
      amountCents,
      currency,
      integrationId: paymobIntId,
      email: res.locals.user?.email || "test@nexora.io",
    });
    console.log("[PAYMOB CHECKOUT] Payment key obtained → redirecting to iframe");

    // Redirect to Paymob hosted iframe
    const iframeUrl =
      `https://accept.paymob.com/api/acceptance/iframes/${paymobIframeId}?payment_token=${paymentKey}`;

    res.redirect(303, iframeUrl);
  } catch (err) {
    console.error("[PAYMOB CHECKOUT ERROR]", err.message);
    res.status(500).render("error", {
      title: "Paymob Checkout Error",
      message: err.message,
      backUrl: "/",
    });
  }
}

module.exports = handlePaymobCheckout;

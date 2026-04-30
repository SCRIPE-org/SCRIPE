"use strict";

const express = require("express");
const router = express.Router();
const Stripe = require("stripe");
const { getPublicPlans, selfSubscribe, extractError } = require("./nexora-api");

// ─────────────────────────────────────────────────────────────────────────────
// POST /checkout
// Creates a Stripe Checkout Session with:
//  - application_fee_amount  → platform commission (kept by NEXORA)
//  - transfer_data.destination → tenant's Stripe Connect Express account
//
// Flow:
//  1. Call NEXORA self-subscribe → get PendingPayment subscription ID
//  2. Pass that ID as nexora_user_sub_id in Stripe metadata
//  3. Stripe webhook → NEXORA activates the subscription
//
// Plan is matched by STABLE name (not encrypted ID, which changes per request).
// User must be logged in — their ID is recorded in Stripe metadata
// so NEXORA webhooks can reconcile the subscription.
// ─────────────────────────────────────────────────────────────────────────────
router.post("/", async (req, res) => {
  try {
    // ── Gateway routing ──────────────────────────────────────────────────────
    // If a non-Stripe gateway was selected, forward to the dedicated handler.
    // This keeps the Stripe flow unchanged and avoids a monolithic checkout.
    const gateway = (req.body.gateway || "stripe").toLowerCase();
    if (gateway === "paypal") {
      const paypalCheckout = require("./checkout-paypal");
      return paypalCheckout(req, res);
    }
    if (gateway === "paymob") {
      const paymobCheckout = require("./checkout-paymob");
      return paymobCheckout(req, res);
    }

    // ── Require login ────────────────────────────────────────────────────────
    if (!res.locals.user || !res.locals.jwt) {
      return res.redirect(`/auth/login?returnTo=/&reason=checkout`);
    }

    const { planId, planName, billingCycle } = req.body;
    if (!planId && !planName) {
      return res.status(400).render("error", {
        title: "Missing Plan",
        message: "No plan was selected. Please choose a plan from the pricing page.",
        backUrl: "/",
      });
    }

    // ── Validate Connect config ──────────────────────────────────────────────
    const connectAccountId = process.env.STRIPE_CONNECT_ACCOUNT_ID;
    if (
      !connectAccountId ||
      connectAccountId === "acct_REPLACE_ME" ||
      !connectAccountId.startsWith("acct_")
    ) {
      return res.status(503).render("error", {
        title: "Tenant Not Configured",
        message:
          "STRIPE_CONNECT_ACCOUNT_ID is not set. " +
          "Onboard a tenant via NEXORA Admin → Stripe Connect, " +
          "then copy the acct_... ID into your .env file.",
        backUrl: "/",
      });
    }

    // ── Fetch real plan from NEXORA ──────────────────────────────────────────
    const tenantCode = process.env.TENANT_CODE || "acme";
    const plansResult = await getPublicPlans(tenantCode);

    if (plansResult.status !== 200) {
      return res.status(503).render("error", {
        title: "Cannot Load Plans",
        message: `NEXORA backend returned status ${plansResult.status}. Is the backend running?`,
        backUrl: "/",
      });
    }

    const plans = plansResult.data?.plans || [];

    // Match by stable plan name first (always works across requests),
    // then fall back to encrypted ID (works within same-request only,
    // since AES-GCM uses random nonces per encryption).
    let plan = null;
    if (planName) {
      plan = plans.find((p) => p.name === planName);
    }
    if (!plan && planId) {
      plan = plans.find((p) => p.id === planId);
    }

    if (!plan) {
      console.error(
        `[CHECKOUT] Plan not found. Submitted planName="${planName || ''}", planId="${planId || ''}". ` +
        `Available names: ${plans.map(p => p.name).join(', ')}.`
      );
      return res.status(400).render("error", {
        title: "Plan Not Found",
        message:
          `Plan "${planName || planId}" not found in NEXORA. It may have been archived or renamed. ` +
          `Please go back and try again.`,
        backUrl: "/",
      });
    }

    // ── Resolve price for chosen billing cycle ───────────────────────────────
    const cycle = billingCycle || "Monthly";
    const priceEntry = plan.prices?.find(
      (p) => p.billingCycle?.toLowerCase() === cycle.toLowerCase()
    );

    if (!priceEntry || priceEntry.amount == null) {
      return res.status(400).render("error", {
        title: "No Price Available",
        message: `The plan "${plan.name}" has no ${cycle} price configured in NEXORA.`,
        backUrl: "/",
      });
    }

    // Amount in cents (Stripe requires integer cents)
    const amountCents = Math.round(priceEntry.amount * 100);
    const currency = (priceEntry.currency || "USD").toLowerCase();

    // ── Calculate platform commission ────────────────────────────────────────
    const commissionRate = parseFloat(process.env.COMMISSION_RATE || "0.10");
    const applicationFeeAmount = Math.round(amountCents * commissionRate);
    const tenantReceives = amountCents - applicationFeeAmount;

    // ── Pre-create PendingPayment subscription in NEXORA ─────────────────────
    // CRITICAL: This MUST succeed before redirecting to Stripe Checkout.
    // Without a valid nexora_user_sub_id in metadata, the webhook cannot
    // activate the subscription — resulting in an orphaned payment.
    let nexoraUserSubId = "";
    try {
      const subResult = await selfSubscribe(res.locals.jwt, plan.name, cycle);
      if (subResult.status === 201 || subResult.status === 200) {
        nexoraUserSubId = subResult.data?.id || "";
        console.log(
          `[CHECKOUT] PendingPayment subscription created: ${nexoraUserSubId}`
        );
      } else {
        const errMsg = extractError(subResult.data, "Subscription creation failed");
        console.error(
          `[CHECKOUT] Self-subscribe returned ${subResult.status}: ${errMsg}`
        );
        return res.status(502).render("error", {
          title: "Subscription Creation Failed",
          message:
            `Could not create your subscription: ${errMsg}. ` +
            `Please try again. If the problem persists, contact support.`,
          backUrl: "/",
        });
      }
    } catch (subErr) {
      console.error(`[CHECKOUT] Self-subscribe call failed: ${subErr.message}`);
      return res.status(502).render("error", {
        title: "Subscription Service Unavailable",
        message:
          "Could not connect to the subscription service. " +
          "Please ensure the NEXORA backend is running and try again.",
        backUrl: "/",
      });
    }

    // Final guard: if ID is empty despite 200/201, something went wrong
    if (!nexoraUserSubId) {
      console.error("[CHECKOUT] Self-subscribe returned success but no subscription ID");
      return res.status(502).render("error", {
        title: "Subscription Error",
        message: "Subscription was created but no ID was returned. Please try again.",
        backUrl: "/",
      });
    }

    console.log(
      `[CHECKOUT] User=${res.locals.user?.username} Plan=${plan.name} Cycle=${cycle} | ` +
        `Gross=${currency.toUpperCase()} ${(amountCents / 100).toFixed(2)} | ` +
        `Fee=${(applicationFeeAmount / 100).toFixed(2)} | ` +
        `Tenant=${(tenantReceives / 100).toFixed(2)} | ` +
        `UserSubId=${nexoraUserSubId || "none"}`
    );

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2023-10-16",
    });

    // ── Dynamically create Stripe Price (no Dashboard setup needed) ──────────
    const stripePrice = await stripe.prices.create({
      unit_amount: amountCents,
      currency,
      product_data: {
        name: `${plan.displayName || plan.name} — ${process.env.TENANT_NAME || "Acme Corp"}`,
        metadata: {
          simulator: "nexora-stripe-connect",
          nexoraPlanId: plan.id,
          nexoraPlanName: plan.name,
        },
      },
    });

    // ── Create Checkout Session with Connect revenue split ───────────────────
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_intent_data: {
        application_fee_amount: applicationFeeAmount,
        transfer_data: { destination: connectAccountId },
        metadata: {
          nexoraPlanId: plan.id,
          nexoraPlanName: plan.name,
          nexoraBillingCycle: cycle,
          nexoraUserId: res.locals.user?.id || "",
          nexoraUsername: res.locals.user?.username || "",
          nexoraTenantCode: tenantCode,
          nexoraConnectAccountId: connectAccountId,
          nexora_user_sub_id: nexoraUserSubId, // ← Tier 2 correlation key
          commissionRate: commissionRate.toFixed(4),
          applicationFeeAmount: String(applicationFeeAmount),
          nexoraSimulator: "true",
        },
      },
      line_items: [{ price: stripePrice.id, quantity: 1 }],
      customer_email: res.locals.user?.email || undefined,
      success_url: `${process.env.BASE_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.BASE_URL}/cancel`,
      metadata: {
        nexoraPlanId: plan.id,
        nexoraPlanName: plan.name,
        nexoraBillingCycle: cycle,
        nexoraUserId: res.locals.user?.id || "",
        nexoraUsername: res.locals.user?.username || "",
        nexoraTenantCode: tenantCode,
        nexora_user_sub_id: nexoraUserSubId, // ← Also on session for dashboard visibility
        commissionRate: commissionRate.toFixed(4),
        applicationFeeAmount: String(applicationFeeAmount),
        tenantReceives: String(tenantReceives),
        nexoraSimulator: "true",
      },
    });

    res.redirect(303, session.url);
  } catch (err) {
    console.error("[CHECKOUT ERROR]", err.message);
    res.status(500).render("error", {
      title: "Checkout Error",
      message: err.message,
      backUrl: "/",
    });
  }
});

module.exports = router;

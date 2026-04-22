"use strict";

const express = require("express");
const router = express.Router();
const Stripe = require("stripe");
const { getPublicPlans } = require("./nexora-api");

// ─────────────────────────────────────────────────────────────────────────────
// POST /checkout
// Creates a Stripe Checkout Session with:
//  - application_fee_amount  → platform commission (kept by NEXORA)
//  - transfer_data.destination → tenant's Stripe Connect Express account
//
// Plan data is resolved from the NEXORA backend (no mocks).
// User must be logged in — their ID is recorded in Stripe metadata
// so NEXORA webhooks can reconcile the subscription.
// ─────────────────────────────────────────────────────────────────────────────
router.post("/", async (req, res) => {
  try {
    // ── Require login ────────────────────────────────────────────────────────
    if (!res.locals.user || !res.locals.jwt) {
      return res.redirect(`/auth/login?returnTo=/&reason=checkout`);
    }

    const { planId, billingCycle } = req.body;
    if (!planId) {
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
    const plan = plans.find((p) => p.id === planId);
    if (!plan) {
      return res.status(400).render("error", {
        title: "Plan Not Found",
        message: `Plan ID "${planId}" not found in NEXORA. It may have been archived.`,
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

    console.log(
      `[CHECKOUT] User=${res.locals.user?.username} Plan=${plan.name} Cycle=${cycle} | ` +
        `Gross=${currency.toUpperCase()} ${(amountCents / 100).toFixed(2)} | ` +
        `Fee=${(applicationFeeAmount / 100).toFixed(2)} | ` +
        `Tenant=${(tenantReceives / 100).toFixed(2)}`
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
          nexoraPlanId: planId,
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
          nexoraPlanId: planId,
          nexoraPlanName: plan.name,
          nexoraBillingCycle: cycle,
          nexoraUserId: res.locals.user?.id || "",
          nexoraUsername: res.locals.user?.username || "",
          nexoraTenantCode: tenantCode,
          nexoraConnectAccountId: connectAccountId,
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
        nexoraPlanId: planId,
        nexoraPlanName: plan.name,
        nexoraBillingCycle: cycle,
        nexoraUserId: res.locals.user?.id || "",
        nexoraUsername: res.locals.user?.username || "",
        nexoraTenantCode: tenantCode,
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

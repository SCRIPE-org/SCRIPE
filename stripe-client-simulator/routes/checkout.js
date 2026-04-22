"use strict";

const express = require("express");
const router = express.Router();
const Stripe = require("stripe");
const { PLANS } = require("./index");

// ─────────────────────────────────────────────────────────────────────────────
// POST /checkout
// Creates a Stripe Checkout Session with:
//  - application_fee_amount  → platform commission (kept by NEXORA)
//  - transfer_data.destination → tenant's Stripe Connect Express account
//
// Stripe handles the revenue split automatically upon payment completion.
// The checkout.session.completed webhook then triggers NEXORA's commission
// recording pipeline.
// ─────────────────────────────────────────────────────────────────────────────
router.post("/", async (req, res) => {
  try {
    const { planId } = req.body;

    // Resolve plan
    const plan = PLANS.find((p) => p.id === planId);
    if (!plan) {
      return res.status(400).json({ error: `Unknown plan: ${planId}` });
    }

    // Validate configuration
    const connectAccountId = process.env.STRIPE_CONNECT_ACCOUNT_ID;
    if (
      !connectAccountId ||
      connectAccountId === "acct_REPLACE_ME" ||
      !connectAccountId.startsWith("acct_")
    ) {
      return res.status(503).render("error", {
        title: "Not Configured",
        message:
          "STRIPE_CONNECT_ACCOUNT_ID is not set. " +
          "Please onboard a tenant via NEXORA admin → Stripe Connect, " +
          "copy the acct_... ID, and paste it into your .env file.",
        backUrl: "/",
      });
    }

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2023-10-16",
    });

    // Calculate platform commission
    const commissionRate = parseFloat(process.env.COMMISSION_RATE || "0.10");
    const applicationFeeAmount = Math.round(plan.price * commissionRate);
    const tenantReceives = plan.price - applicationFeeAmount;

    console.log(
      `[CHECKOUT] Plan=${plan.name} | Gross=$${(plan.price / 100).toFixed(2)} | ` +
        `Fee=$${(applicationFeeAmount / 100).toFixed(2)} | ` +
        `Tenant=$${(tenantReceives / 100).toFixed(2)}`
    );

    // Dynamically create a Stripe Price (production-ready: no manual Dashboard setup needed)
    const price = await stripe.prices.create({
      unit_amount: plan.price,
      currency: "usd",
      product_data: {
        name: `${plan.name} Plan — ${process.env.TENANT_NAME || "Acme Corp"}`,
        metadata: {
          simulator: "nexora-stripe-connect",
          plan: plan.id,
        },
      },
    });

    // Create Checkout Session with Connect revenue split
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_intent_data: {
        // Platform keeps applicationFeeAmount (commission)
        application_fee_amount: applicationFeeAmount,
        // Remainder is transferred to tenant's Express account
        transfer_data: {
          destination: connectAccountId,
        },
        metadata: {
          planId: plan.id,
          planName: plan.name,
          commissionRate: commissionRate.toFixed(4),
          applicationFeeAmount: String(applicationFeeAmount),
          nexoraSimulator: "true",
        },
      },
      line_items: [{ price: price.id, quantity: 1 }],
      success_url: `${process.env.BASE_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.BASE_URL}/cancel`,
      metadata: {
        planId: plan.id,
        planName: plan.name,
        commissionRate: commissionRate.toFixed(4),
        applicationFeeAmount: String(applicationFeeAmount),
        tenantReceives: String(tenantReceives),
        nexoraSimulator: "true",
      },
    });

    // Redirect to Stripe-hosted Checkout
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

"use strict";

const express = require("express");
const router = express.Router();
const Stripe = require("stripe");

// ─────────────────────────────────────────────────────────────────────────────
// GET /success?session_id=cs_...
// Retrieves the completed session from Stripe and renders the confirmation page
// with the exact breakdown: gross paid, platform fee, tenant net.
// ─────────────────────────────────────────────────────────────────────────────
router.get("/", async (req, res) => {
  const { session_id } = req.query;

  if (!session_id) {
    return res.redirect("/");
  }

  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2023-10-16",
    });

    // Expand payment_intent so we can read application_fee_amount
    const session = await stripe.checkout.sessions.retrieve(session_id, {
      expand: ["payment_intent", "payment_intent.charges"],
    });

    const grossCents = session.amount_total || 0;

    // application_fee_amount lives on the payment intent
    const feeCents =
      session.payment_intent?.application_fee_amount ||
      parseInt(session.metadata?.applicationFeeAmount || "0", 10);

    const netCents = grossCents - feeCents;

    const fmt = (cents) =>
      new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: session.currency?.toUpperCase() || "USD",
      }).format(cents / 100);

    res.render("success", {
      sessionId: session.id,
      paymentIntentId: session.payment_intent?.id || "N/A",
      planName: session.metadata?.planName || "Subscription",
      tenantName: process.env.TENANT_NAME || "Acme Corp",
      gross: fmt(grossCents),
      fee: fmt(feeCents),
      net: fmt(netCents),
      commissionRate:
        session.metadata?.commissionRate
          ? `${(parseFloat(session.metadata.commissionRate) * 100).toFixed(0)}%`
          : `${Math.round(parseFloat(process.env.COMMISSION_RATE || "0.10") * 100)}%`,
      currency: session.currency?.toUpperCase() || "USD",
      nexoraApiUrl: process.env.NEXORA_API_URL || "http://localhost:5035",
      connectAccountId: process.env.STRIPE_CONNECT_ACCOUNT_ID,
    });
  } catch (err) {
    console.error("[SUCCESS PAGE ERROR]", err.message);
    res.render("success", {
      sessionId: session_id,
      paymentIntentId: "N/A",
      planName: "Unknown",
      tenantName: process.env.TENANT_NAME || "Acme Corp",
      gross: "$0.00",
      fee: "$0.00",
      net: "$0.00",
      commissionRate: "N/A",
      currency: "USD",
      nexoraApiUrl: process.env.NEXORA_API_URL || "http://localhost:5035",
      connectAccountId: process.env.STRIPE_CONNECT_ACCOUNT_ID,
      error: err.message,
    });
  }
});

module.exports = router;

"use strict";

const express = require("express");
const router = express.Router();
const Stripe = require("stripe");

// ─────────────────────────────────────────────────────────────────────────────
// GET /success?session_id=...
// Stripe redirects here after a successful checkout.
// We fetch the session from Stripe to display the revenue breakdown.
// ─────────────────────────────────────────────────────────────────────────────
router.get("/", async (req, res) => {
  const { session_id } = req.query;

  if (!session_id) {
    return res.redirect("/");
  }

  let planName = "Unknown Plan";
  let gross = "$0.00";
  let fee = "$0.00";
  let net = "$0.00";
  let currency = "USD";
  let sessionId = session_id;
  let paymentIntentId = "";
  let connectAccountId = process.env.STRIPE_CONNECT_ACCOUNT_ID || "";
  let error = null;

  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2023-10-16",
    });

    const session = await stripe.checkout.sessions.retrieve(session_id, {
      expand: ["payment_intent"],
    });

    // Pull metadata set during checkout
    const meta = session.metadata || {};
    planName = meta.nexoraPlanName || meta.planName || "Unknown Plan";
    const cycle = meta.nexoraBillingCycle ? ` (${meta.nexoraBillingCycle})` : "";
    planName = planName + cycle;

    currency = (session.currency || "usd").toUpperCase();

    const amountTotal = session.amount_total || 0;
    const feeAmount = parseInt(meta.applicationFeeAmount || "0", 10);
    const netAmount = amountTotal - feeAmount;

    const fmt = (cents) => `$${(cents / 100).toFixed(2)}`;
    gross = fmt(amountTotal);
    fee = fmt(feeAmount);
    net = fmt(netAmount > 0 ? netAmount : 0);

    paymentIntentId =
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.payment_intent?.id || "";

    const commissionPct = meta.commissionRate
      ? `${(parseFloat(meta.commissionRate) * 100).toFixed(0)}%`
      : `${Math.round(parseFloat(process.env.COMMISSION_RATE || "0.10") * 100)}%`;

    return res.render("success", {
      planName,
      gross,
      fee,
      net,
      currency,
      sessionId,
      paymentIntentId,
      connectAccountId,
      commissionRate: commissionPct,
      nexoraUserSubId: meta.nexora_user_sub_id || "",
      error: null,
    });
  } catch (err) {
    console.error("[SUCCESS ERROR]", err.message);
    // Still render success page — payment did complete, just metadata fetch failed
    return res.render("success", {
      planName: "Your Plan",
      gross: "—",
      fee: "—",
      net: "—",
      currency: "USD",
      sessionId,
      paymentIntentId: "",
      connectAccountId,
      commissionRate: `${Math.round(parseFloat(process.env.COMMISSION_RATE || "0.10") * 100)}%`,
      nexoraUserSubId: "",
      error: err.message,
    });
  }
});

module.exports = router;

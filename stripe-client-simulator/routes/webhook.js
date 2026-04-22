"use strict";

const express = require("express");
const router = express.Router();
const Stripe = require("stripe");

// ─────────────────────────────────────────────────────────────────────────────
// In-memory event store
// Survives server restarts? No — but for E2E test sessions that's fine.
// Stores up to MAX_EVENTS events, newest first.
// ─────────────────────────────────────────────────────────────────────────────
const MAX_EVENTS = 200;
const eventLog = [];

// ─────────────────────────────────────────────────────────────────────────────
// POST /webhook
// Validates Stripe signature, processes events, stores in eventLog.
//
// NEXORA's own backend also receives these events via:
//   stripe listen --forward-connect-to http://localhost:5035/api/stripe-connect-webhooks
// This simulator's webhook is SEPARATE — for verification and logging only.
// ─────────────────────────────────────────────────────────────────────────────
router.post("/", (req, res) => {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: "2023-10-16",
  });

  const sig = req.headers["stripe-signature"];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret || webhookSecret === "whsec_REPLACE_ME") {
    console.warn(
      "[WEBHOOK] ⚠️  STRIPE_WEBHOOK_SECRET not configured. " +
        "Run: stripe listen --forward-to http://localhost:3001/webhook"
    );
    return res.status(400).send("Webhook secret not configured");
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    console.error("[WEBHOOK] ❌ Signature verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  const entry = buildLogEntry(event);
  eventLog.unshift(entry);
  if (eventLog.length > MAX_EVENTS) eventLog.pop();

  console.log(`[WEBHOOK] ✅ ${event.type} | ${entry.summary}`);

  res.json({ received: true });
});

// ─────────────────────────────────────────────────────────────────────────────
// Build a structured log entry from a Stripe event
// ─────────────────────────────────────────────────────────────────────────────
function buildLogEntry(event) {
  const obj = event.data.object;
  const base = {
    id: event.id,
    type: event.type,
    timestamp: new Date(event.created * 1000).toISOString(),
    livemode: event.livemode,
    summary: "",
    highlight: false,
    data: {},
  };

  switch (event.type) {
    case "checkout.session.completed": {
      const gross = obj.amount_total || 0;
      const fee = parseInt(obj.metadata?.applicationFeeAmount || "0", 10);
      const net = gross - fee;
      base.highlight = true;
      base.summary = `💰 $${(gross / 100).toFixed(2)} | Fee $${(fee / 100).toFixed(2)} | Net $${(net / 100).toFixed(2)}`;
      base.data = {
        sessionId: obj.id,
        paymentIntentId: obj.payment_intent,
        planName: obj.metadata?.planName || "Unknown",
        grossCents: gross,
        feeCents: fee,
        netCents: net,
        currency: obj.currency,
        commissionRate: obj.metadata?.commissionRate,
        status: obj.payment_status,
      };
      break;
    }

    case "payment_intent.succeeded": {
      const amt = obj.amount || 0;
      const fee = obj.application_fee_amount || 0;
      base.summary = `PI succeeded $${(amt / 100).toFixed(2)} | fee $${(fee / 100).toFixed(2)}`;
      base.data = {
        paymentIntentId: obj.id,
        amountCents: amt,
        applicationFeeCents: fee,
        status: obj.status,
        transferDestination: obj.transfer_data?.destination,
      };
      break;
    }

    case "charge.succeeded": {
      const amt = obj.amount || 0;
      base.summary = `Charge $${(amt / 100).toFixed(2)} on ${obj.payment_method}`;
      base.data = {
        chargeId: obj.id,
        amountCents: amt,
        applicationFeeCents: obj.application_fee_amount,
        transferDestination: obj.transfer_data?.destination,
      };
      break;
    }

    case "transfer.created": {
      const amt = obj.amount || 0;
      base.summary = `Transfer $${(amt / 100).toFixed(2)} → ${obj.destination}`;
      base.data = {
        transferId: obj.id,
        amountCents: amt,
        destination: obj.destination,
        sourceTransaction: obj.source_transaction,
      };
      break;
    }

    default:
      base.summary = event.type;
      base.data = { raw: JSON.stringify(obj).substring(0, 200) };
  }

  return base;
}

// Expose log for dashboard route
router.getLog = () => eventLog;

module.exports = router;

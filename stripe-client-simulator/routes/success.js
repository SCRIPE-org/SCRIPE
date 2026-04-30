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

// ─────────────────────────────────────────────────────────────────────────────
// GET /success/paypal?token=...&PayerID=...
// PayPal redirects here after buyer approves the payment.
// We capture the order and display the result.
// ─────────────────────────────────────────────────────────────────────────────
router.get("/paypal", async (req, res) => {
  const orderId = req.query.token || req.query.orderId || "";
  const payerId = req.query.PayerID || "";

  if (!orderId) {
    return res.redirect("/");
  }

  let captureStatus = "UNKNOWN";
  let captureId = "";
  let amount = "0.00";
  let currency = "USD";
  let planName = "Your Plan";
  let error = null;

  try {
    const { getPayPalAccessToken, capturePayPalOrder } = require("./gateways");

    const accessToken = await getPayPalAccessToken();
    const result = await capturePayPalOrder(accessToken, orderId);

    if (result.status >= 200 && result.status < 300 && result.data) {
      captureStatus = result.data.status || "COMPLETED";

      // Extract capture details
      const pu = result.data.purchase_units?.[0];
      if (pu) {
        planName = pu.description || "Your Plan";
        const capture = pu.payments?.captures?.[0];
        if (capture) {
          captureId = capture.id || "";
          amount = capture.amount?.value || "0.00";
          currency = capture.amount?.currency_code || "USD";
        } else {
          amount = pu.amount?.value || "0.00";
          currency = pu.amount?.currency_code || "USD";
        }
      }

      console.log(
        `[PAYPAL SUCCESS] Order ${orderId} captured: ${captureStatus} ` +
        `Amount=${amount} ${currency} CaptureId=${captureId}`
      );
    } else {
      error = `PayPal capture returned status ${result.status}`;
      console.error("[PAYPAL SUCCESS ERROR]", JSON.stringify(result.data));
    }
  } catch (err) {
    error = err.message;
    console.error("[PAYPAL SUCCESS ERROR]", err.message);
  }

  res.render("success-paypal", {
    orderId,
    payerId,
    captureStatus,
    captureId,
    amount,
    currency,
    planName,
    error,
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /success/paymob?...
// Paymob redirects here after payment with transaction details in query params.
// Query params include: id, pending, amount_cents, success, order, etc.
// ─────────────────────────────────────────────────────────────────────────────
router.get("/paymob", async (req, res) => {
  const q = req.query;
  const txnSuccess = q.success === "true";
  const transactionId = q.id || q.transaction_id || "";
  const orderId = q.order || q.merchant_order_id || "";
  const amountCents = parseInt(q.amount_cents || "0", 10);
  const amount = (amountCents / 100).toFixed(2);
  const currency = (q.currency || "EGP").toUpperCase();
  const txnStatus = txnSuccess ? "Completed" : (q.pending === "true" ? "Pending" : "Failed");

  console.log(
    `[PAYMOB SUCCESS] Transaction ${transactionId}: ${txnStatus} ` +
    `Amount=${amount} ${currency} Order=${orderId}`
  );

  res.render("success-paymob", {
    transactionId,
    orderId,
    amount,
    currency,
    txnSuccess,
    txnStatus,
    error: null,
  });
});

module.exports = router;

"use strict";

const express = require("express");
const router = express.Router();
const webhookRouter = require("./webhook");

// ─────────────────────────────────────────────────────────────────────────────
// GET /dashboard — Live Event Inspector
// Shows all received webhook events with commission breakdown.
// Auto-refreshes via polling the /dashboard/data JSON endpoint.
// ─────────────────────────────────────────────────────────────────────────────
router.get("/", (req, res) => {
  const events = webhookRouter.getLog();
  const commissionEvents = events.filter(
    (e) => e.type === "checkout.session.completed"
  );

  const totalGrossCents = commissionEvents.reduce(
    (s, e) => s + (e.data.grossCents || 0),
    0
  );
  const totalFeeCents = commissionEvents.reduce(
    (s, e) => s + (e.data.feeCents || 0),
    0
  );
  const totalNetCents = totalGrossCents - totalFeeCents;

  const fmt = (c) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
      c / 100
    );

  res.render("dashboard", {
    events,
    commissionEvents,
    totalGross: fmt(totalGrossCents),
    totalFee: fmt(totalFeeCents),
    totalNet: fmt(totalNetCents),
    transactionCount: commissionEvents.length,
    allEventCount: events.length,
    nexoraApiUrl: process.env.NEXORA_API_URL || "http://localhost:5035",
    connectAccountId: process.env.STRIPE_CONNECT_ACCOUNT_ID || "Not configured",
    lastUpdated: new Date().toLocaleTimeString(),
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /dashboard/data — JSON endpoint for client-side auto-refresh
// ─────────────────────────────────────────────────────────────────────────────
router.get("/data", (req, res) => {
  res.json(webhookRouter.getLog());
});

module.exports = router;

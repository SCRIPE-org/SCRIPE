"use strict";

const express = require("express");
const router = express.Router();
const { getMySubscription } = require("./nexora-api");

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/subscription-status
// Returns the current user's subscription status as JSON.
// Used by the success page to poll for activation (PendingPayment → Active).
// ─────────────────────────────────────────────────────────────────────────────
router.get("/subscription-status", async (req, res) => {
  if (!res.locals.jwt) {
    return res.status(401).json({ status: "unauthenticated" });
  }

  try {
    const result = await getMySubscription(res.locals.jwt);

    if (result.status === 200 && result.data) {
      return res.json({
        status: result.data.status,
        planName: result.data.planName || null,
        startedAt: result.data.startedAt || null,
        expiresAt: result.data.expiresAt || null,
      });
    }

    if (result.status === 204) {
      return res.json({ status: "none" });
    }

    return res.json({ status: "unknown", httpStatus: result.status });
  } catch (err) {
    console.error("[API] subscription-status error:", err.message);
    return res.status(503).json({ status: "error", message: err.message });
  }
});

module.exports = router;

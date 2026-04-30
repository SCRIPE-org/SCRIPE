"use strict";

const express = require("express");
const router = express.Router();
const { getPublicPlans } = require("./nexora-api");
const { detectAvailableGateways } = require("./gateways");

// ─────────────────────────────────────────────────────────────────────────────
// GET /  — Pricing page: fetch real plans from NEXORA backend
//          Detects which payment gateways are configured for checkout
// ─────────────────────────────────────────────────────────────────────────────
router.get("/", async (req, res) => {
  const tenantCode = process.env.TENANT_CODE || "acme";

  // Detect all available gateways from .env
  const allGateways = detectAvailableGateways();
  const configuredGateways = allGateways.filter((g) => g.configured);
  const isConfigured = configuredGateways.length > 0;

  let plans = [];
  let fetchError = null;
  let tenantInfo = null;

  try {
    const result = await getPublicPlans(tenantCode);

    if (result.status === 200 && result.data) {
      tenantInfo = result.data.tenant;
      plans = result.data.plans || [];
    } else if (result.status === 404) {
      fetchError = `Tenant with code "${tenantCode}" not found in NEXORA. Check TENANT_CODE in .env`;
    } else {
      fetchError = `NEXORA API returned ${result.status}. Is the backend running at ${process.env.NEXORA_API_URL}?`;
    }
  } catch (err) {
    fetchError = `Cannot reach NEXORA backend at ${process.env.NEXORA_API_URL}. Start it first: nexora dev backend`;
    console.error("[HOME] Backend unreachable:", err.message);
  }

  res.render("home", {
    plans,
    tenantInfo,
    fetchError,
    commissionRate: Math.round(parseFloat(process.env.COMMISSION_RATE || "0.10") * 100),
    isConfigured,
    allGateways,
    configuredGateways,
  });
});

module.exports = router;

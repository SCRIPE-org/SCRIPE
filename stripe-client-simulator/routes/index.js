"use strict";

const express = require("express");
const router = express.Router();
const { getPublicPlans } = require("./nexora-api");

// ─────────────────────────────────────────────────────────────────────────────
// GET /  — Pricing page: fetch real plans from NEXORA backend
// ─────────────────────────────────────────────────────────────────────────────
router.get("/", async (req, res) => {
  const tenantCode = process.env.TENANT_CODE || "acme";
  const connectAccountId = process.env.STRIPE_CONNECT_ACCOUNT_ID || "";
  const isConfigured =
    !!connectAccountId &&
    connectAccountId !== "acct_REPLACE_ME" &&
    connectAccountId.startsWith("acct_");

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
  });
});

module.exports = router;

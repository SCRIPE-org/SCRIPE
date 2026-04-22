"use strict";

const express = require("express");
const router = express.Router();

// ─────────────────────────────────────────────────────────────────────────────
// Subscription plan definitions
// Prices are in cents (USD). Dynamic product+price creation via Stripe API
// means zero manual Stripe Dashboard setup required.
// ─────────────────────────────────────────────────────────────────────────────
const PLANS = [
  {
    id: "starter",
    name: "Starter",
    price: 2900,
    displayPrice: "$29",
    period: "/month",
    color: "cyan",
    icon: "⚡",
    features: [
      "Up to 5 users",
      "10 GB storage",
      "Email support",
      "Core features",
      "API access",
    ],
    popular: false,
  },
  {
    id: "professional",
    name: "Professional",
    price: 7900,
    displayPrice: "$79",
    period: "/month",
    color: "violet",
    icon: "🚀",
    features: [
      "Up to 25 users",
      "100 GB storage",
      "Priority support",
      "All core features",
      "Advanced analytics",
      "Custom domains",
    ],
    popular: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: 19900,
    displayPrice: "$199",
    period: "/month",
    color: "amber",
    icon: "🏆",
    features: [
      "Unlimited users",
      "1 TB storage",
      "Dedicated account manager",
      "Custom integrations",
      "SLA guarantee",
      "White-label option",
    ],
    popular: false,
  },
];

router.get("/", (req, res) => {
  const connectAccountId = process.env.STRIPE_CONNECT_ACCOUNT_ID || "";
  const isConfigured =
    !!connectAccountId &&
    connectAccountId !== "acct_REPLACE_ME" &&
    connectAccountId.startsWith("acct_");

  res.render("home", {
    plans: PLANS,
    tenantName: process.env.TENANT_NAME || "Acme Corp",
    commissionRate: Math.round(
      parseFloat(process.env.COMMISSION_RATE || "0.10") * 100
    ),
    isConfigured,
    year: new Date().getFullYear(),
  });
});

// Export plans so checkout route can resolve plan details
module.exports = router;
module.exports.PLANS = PLANS;

// ─────────────────────────────────────────────────────────────────────────────
// NEXORA Stripe Connect Simulator — Express Server Entry Point
//
// This simulator acts as a tenant's CLIENT APP (storefront).
// It fetches REAL data from the NEXORA backend and provides a complete
// end-to-end flow: Browse Plans → Register → Login → Subscribe → Pay
// ─────────────────────────────────────────────────────────────────────────────
"use strict";

require("dotenv").config();

const express = require("express");
const path = require("path");
const bodyParser = require("body-parser");

const app = express();
const PORT = process.env.PORT || 3001;

// ── View Engine ───────────────────────────────────────────────────────────────
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// ── Static Assets ─────────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, "public")));

// ── Body Parsing ─────────────────────────────────────────────────────────────
// Stripe webhook validation requires the RAW body — register BEFORE json parser
app.use("/webhook", bodyParser.raw({ type: "application/json" }));

// All other routes get parsed JSON + URL-encoded bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Simple Cookie-Based Session ──────────────────────────────────────────────
// Stores JWT in a plain cookie (test-only, NOT for production)
const cookieParser = require("cookie-parser");
app.use(cookieParser());

// Make user session available to all views
app.use((req, res, next) => {
  res.locals.user = null;
  res.locals.jwt = null;

  const sessionCookie = req.cookies?.nexora_session;
  if (sessionCookie) {
    try {
      const session = JSON.parse(Buffer.from(sessionCookie, "base64").toString());
      // Support both old {token, user} and new {token, refreshToken, user} formats
      res.locals.user = session.user || null;
      res.locals.jwt = session.token || null;
    } catch {
      // Invalid cookie — clear it
      res.clearCookie("nexora_session");
    }
  }

  // Global template variables
  res.locals.tenantName = process.env.TENANT_NAME || "Acme Corp";
  res.locals.tenantCode = process.env.TENANT_CODE || "acme";
  res.locals.nexoraApiUrl = process.env.NEXORA_API_URL || "http://localhost:5035";
  res.locals.year = new Date().getFullYear();
  // Expose query params to all views (e.g. ?registered=1, ?reason=checkout)
  res.locals.query = req.query;

  next();
});

// ── Routes ────────────────────────────────────────────────────────────────────
app.use("/", require("./routes/index"));
app.use("/auth", require("./routes/auth"));
app.use("/checkout", require("./routes/checkout"));
app.use("/success", require("./routes/success"));
app.use("/cancel", require("./routes/cancel"));
app.use("/account", require("./routes/account"));
app.use("/webhook", require("./routes/webhook"));
app.use("/dashboard", require("./routes/dashboard"));
app.use("/api", require("./routes/api"));

// ── Global Error Handler ──────────────────────────────────────────────────────
app.use((err, req, res, _next) => {
  console.error("[ERROR]", err.stack);
  res.status(500).render("error", {
    title: "Something went wrong",
    message: err.message,
    backUrl: "/",
  });
});

// ── Startup ───────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  const connectId = process.env.STRIPE_CONNECT_ACCOUNT_ID || "NOT SET";
  const stripeOk = process.env.STRIPE_SECRET_KEY?.startsWith("sk_test_") && connectId.startsWith("acct_");
  const paypalOk = !!(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET);
  const paymobOk = !!(process.env.PAYMOB_API_KEY && process.env.PAYMOB_INTEGRATION_ID);
  const tenantCode = process.env.TENANT_CODE || "NOT SET";
  const apiUrl = process.env.NEXORA_API_URL || "http://localhost:5035";

  console.log("\n╔══════════════════════════════════════════════════════════╗");
  console.log("║   NEXORA Multi-Gateway E2E Simulator                     ║");
  console.log("╠══════════════════════════════════════════════════════════╣");
  console.log(`║  🏪  Storefront  →  http://localhost:${PORT}                ║`);
  console.log(`║  📊  Dashboard   →  http://localhost:${PORT}/dashboard      ║`);
  console.log(`║  👤  Account     →  http://localhost:${PORT}/account        ║`);
  console.log("╠══════════════════════════════════════════════════════════╣");
  console.log(`║  💳  Stripe:     ${stripeOk ? "✅ Ready" : "❌ Not configured"}                              ║`);
  console.log(`║  🅿️   PayPal:     ${paypalOk ? "✅ Ready" : "❌ Not configured"}                              ║`);
  console.log(`║  🏦  Paymob:     ${paymobOk ? "✅ Ready" : "❌ Not configured"}                              ║`);
  console.log("╠══════════════════════════════════════════════════════════╣");
  console.log(`║  Tenant Code:      ${tenantCode.padEnd(20)}             ║`);
  console.log(`║  NEXORA API:       ${apiUrl.padEnd(20)}             ║`);
  console.log("╠══════════════════════════════════════════════════════════╣");
  console.log("║  📦 Plans are fetched LIVE from NEXORA backend            ║");
  console.log("║  👤 Users register/login via NEXORA auth API              ║");
  console.log("╚══════════════════════════════════════════════════════════╝\n");
});



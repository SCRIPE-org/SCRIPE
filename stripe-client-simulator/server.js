// ─────────────────────────────────────────────────────────────────────────────
// NEXORA Stripe Connect Simulator — Express Server Entry Point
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
// IMPORTANT: Stripe webhook validation requires the RAW body — must be registered
// BEFORE express.json() so it gets the unprocessed buffer.
app.use("/webhook", bodyParser.raw({ type: "application/json" }));

// All other routes get parsed JSON + URL-encoded bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Routes ────────────────────────────────────────────────────────────────────
app.use("/", require("./routes/index"));
app.use("/checkout", require("./routes/checkout"));
app.use("/success", require("./routes/success"));
app.use("/cancel", require("./routes/cancel"));
app.use("/webhook", require("./routes/webhook"));
app.use("/dashboard", require("./routes/dashboard"));

// ── Global Error Handler ──────────────────────────────────────────────────────
app.use((err, req, res, _next) => {
  console.error("[ERROR]", err.stack);
  res.status(500).json({ error: err.message });
});

// ── Startup ───────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  const connectId = process.env.STRIPE_CONNECT_ACCOUNT_ID || "NOT SET";
  const keyOk = process.env.STRIPE_SECRET_KEY?.startsWith("sk_test_");

  console.log("\n╔══════════════════════════════════════════════════════╗");
  console.log("║   NEXORA Stripe Connect Simulator                    ║");
  console.log("╠══════════════════════════════════════════════════════╣");
  console.log(`║  🏪  Storefront  →  http://localhost:${PORT}            ║`);
  console.log(`║  📊  Dashboard   →  http://localhost:${PORT}/dashboard  ║`);
  console.log(`║  🔗  Webhook     →  http://localhost:${PORT}/webhook    ║`);
  console.log("╠══════════════════════════════════════════════════════╣");
  console.log(`║  Stripe Key OK:  ${keyOk ? "✅" : "❌ (check .env)"}                        ║`);
  console.log(`║  Connect Acct:   ${connectId.substring(0, 20)}...          ║`);
  console.log("╠══════════════════════════════════════════════════════╣");
  console.log("║  Run in a separate terminal:                         ║");
  console.log(`║  stripe listen --forward-to localhost:${PORT}/webhook  ║`);
  console.log("╚══════════════════════════════════════════════════════╝\n");
});

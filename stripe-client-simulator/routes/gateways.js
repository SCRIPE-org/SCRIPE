"use strict";

// ─────────────────────────────────────────────────────────────────────────────
// Shared Multi-Gateway Helpers
//
// Provides:
//  - detectAvailableGateways() — which gateways are configured in .env
//  - getPayPalAccessToken()    — OAuth2 client_credentials for PayPal sandbox
//  - paymobAuth()              — Paymob 3-step authentication
//  - paymobRegisterOrder()     — Register an order with Paymob
//  - paymobGetPaymentKey()     — Get an iframe payment key
// ─────────────────────────────────────────────────────────────────────────────

const https = require("https");
const http = require("http");

// ── Gateway Detection ────────────────────────────────────────────────────────

/**
 * Detect which payment gateways are configured in .env
 * Returns an array of { id, name, icon, configured } objects.
 */
function detectAvailableGateways() {
  const stripeKey = process.env.STRIPE_SECRET_KEY || "";
  const stripeConnect = process.env.STRIPE_CONNECT_ACCOUNT_ID || "";
  const paypalId = process.env.PAYPAL_CLIENT_ID || "";
  const paypalSecret = process.env.PAYPAL_CLIENT_SECRET || "";
  const paymobKey = process.env.PAYMOB_API_KEY || "";
  const paymobIntId = process.env.PAYMOB_INTEGRATION_ID || "";

  return [
    {
      id: "stripe",
      name: "Stripe",
      icon: "💳",
      brandColor: "#635bff",
      configured:
        stripeKey.startsWith("sk_test_") &&
        stripeConnect.startsWith("acct_") &&
        stripeConnect !== "acct_REPLACE_ME",
    },
    {
      id: "paypal",
      name: "PayPal",
      icon: "🅿️",
      brandColor: "#003087",
      configured:
        !!paypalId &&
        paypalId !== "REPLACE_ME" &&
        !!paypalSecret &&
        paypalSecret !== "REPLACE_ME",
    },
    {
      id: "paymob",
      name: "Paymob",
      icon: "🏦",
      brandColor: "#00b4d8",
      configured:
        !!paymobKey &&
        paymobKey !== "REPLACE_ME" &&
        !!paymobIntId &&
        paymobIntId !== "REPLACE_ME",
    },
  ];
}

// ── PayPal OAuth2 ────────────────────────────────────────────────────────────

/**
 * Get a PayPal sandbox access token via client_credentials grant.
 * @returns {Promise<string>} Access token
 */
async function getPayPalAccessToken() {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
  const baseUrl = process.env.PAYPAL_BASE_URL || "https://api-m.sandbox.paypal.com";

  const auth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

  return new Promise((resolve, reject) => {
    const url = new URL("/v1/oauth2/token", baseUrl);
    const postData = "grant_type=client_credentials";

    const options = {
      hostname: url.hostname,
      port: url.port || 443,
      path: url.pathname,
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "Content-Length": Buffer.byteLength(postData),
        Accept: "application/json",
      },
    };

    const req = https.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          const parsed = JSON.parse(data);
          if (res.statusCode === 200 && parsed.access_token) {
            resolve(parsed.access_token);
          } else {
            reject(new Error(`PayPal OAuth failed: ${res.statusCode} — ${data}`));
          }
        } catch (e) {
          reject(new Error(`PayPal OAuth parse error: ${e.message}`));
        }
      });
    });

    req.on("error", reject);
    req.write(postData);
    req.end();
  });
}

/**
 * Create a PayPal order via the Orders API v2.
 * @param {string} accessToken
 * @param {object} orderData
 * @returns {Promise<object>} PayPal order response
 */
async function createPayPalOrder(accessToken, orderData) {
  const baseUrl = process.env.PAYPAL_BASE_URL || "https://api-m.sandbox.paypal.com";

  return new Promise((resolve, reject) => {
    const url = new URL("/v2/checkout/orders", baseUrl);
    const payload = JSON.stringify(orderData);

    const options = {
      hostname: url.hostname,
      port: url.port || 443,
      path: url.pathname,
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(payload),
        Accept: "application/json",
        "PayPal-Request-Id": `nexora-sim-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
      },
    };

    const req = https.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          const parsed = JSON.parse(data);
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(parsed);
          } else {
            reject(new Error(`PayPal Create Order failed: ${res.statusCode} — ${data}`));
          }
        } catch (e) {
          reject(new Error(`PayPal response parse error: ${e.message}`));
        }
      });
    });

    req.on("error", reject);
    req.write(payload);
    req.end();
  });
}

/**
 * Capture a PayPal order after user approval.
 * @param {string} accessToken
 * @param {string} orderId
 * @returns {Promise<object>}
 */
async function capturePayPalOrder(accessToken, orderId) {
  const baseUrl = process.env.PAYPAL_BASE_URL || "https://api-m.sandbox.paypal.com";

  return new Promise((resolve, reject) => {
    const url = new URL(`/v2/checkout/orders/${orderId}/capture`, baseUrl);

    const options = {
      hostname: url.hostname,
      port: url.port || 443,
      path: url.pathname,
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    };

    const req = https.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, data: { raw: data } });
        }
      });
    });

    req.on("error", reject);
    req.end();
  });
}

// ── Paymob 3-Step Authentication ─────────────────────────────────────────────

/**
 * Generic HTTPS JSON request helper for Paymob.
 */
function paymobRequest(method, path, body = null) {
  const baseUrl = process.env.PAYMOB_BASE_URL || "https://accept.paymob.com";

  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const payload = body ? JSON.stringify(body) : null;
    const isHttps = url.protocol === "https:";
    const lib = isHttps ? https : http;

    const options = {
      hostname: url.hostname,
      port: url.port || (isHttps ? 443 : 80),
      path: url.pathname + url.search,
      method,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    };
    if (payload) options.headers["Content-Length"] = Buffer.byteLength(payload);

    const req = lib.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, data: { raw: data } });
        }
      });
    });

    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
}

/**
 * Step 1: Get Paymob auth token.
 * @returns {Promise<string>} Auth token
 */
async function paymobAuth() {
  const result = await paymobRequest("POST", "/api/auth/tokens", {
    api_key: process.env.PAYMOB_API_KEY,
  });

  if (result.status === 200 || result.status === 201) {
    return result.data.token;
  }
  throw new Error(`Paymob auth failed: ${result.status} — ${JSON.stringify(result.data)}`);
}

/**
 * Step 2: Register an order with Paymob.
 * @param {string} authToken
 * @param {object} params - { amountCents, currency, merchantOrderId, items[] }
 * @returns {Promise<object>} Paymob order (includes .id)
 */
async function paymobRegisterOrder(authToken, params) {
  const result = await paymobRequest("POST", "/api/ecommerce/orders", {
    auth_token: authToken,
    delivery_needed: false,
    amount_cents: params.amountCents,
    currency: params.currency || "EGP",
    merchant_order_id: params.merchantOrderId,
    items: params.items || [
      {
        name: params.planName || "Subscription Plan",
        amount_cents: params.amountCents,
        quantity: 1,
      },
    ],
  });

  if (result.status === 200 || result.status === 201) {
    return result.data;
  }
  throw new Error(`Paymob order registration failed: ${result.status} — ${JSON.stringify(result.data)}`);
}

/**
 * Step 3: Get a payment key for the Paymob iframe.
 * @param {string} authToken
 * @param {object} params - { orderId, amountCents, currency, integrationId, billingData }
 * @returns {Promise<string>} Payment key (JWT token for iframe)
 */
async function paymobGetPaymentKey(authToken, params) {
  const result = await paymobRequest("POST", "/api/acceptance/payment_keys", {
    auth_token: authToken,
    amount_cents: params.amountCents,
    expiration: 3600,
    order_id: params.orderId,
    billing_data: params.billingData || {
      first_name: "Test",
      last_name: "User",
      email: params.email || "test@nexora.io",
      phone_number: "+201000000000",
      apartment: "NA",
      floor: "NA",
      street: "NA",
      building: "NA",
      shipping_method: "NA",
      postal_code: "NA",
      city: "Cairo",
      country: "EG",
      state: "Cairo",
    },
    currency: params.currency || "EGP",
    integration_id: parseInt(params.integrationId || process.env.PAYMOB_INTEGRATION_ID, 10),
  });

  if ((result.status === 200 || result.status === 201) && result.data.token) {
    return result.data.token;
  }
  throw new Error(`Paymob payment key failed: ${result.status} — ${JSON.stringify(result.data)}`);
}

module.exports = {
  detectAvailableGateways,
  getPayPalAccessToken,
  createPayPalOrder,
  capturePayPalOrder,
  paymobAuth,
  paymobRegisterOrder,
  paymobGetPaymentKey,
};

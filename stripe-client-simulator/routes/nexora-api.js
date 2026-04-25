"use strict";

// ─────────────────────────────────────────────────────────────────────────────
// Shared NEXORA API helper
// All calls to the NEXORA backend go through this module.
// ─────────────────────────────────────────────────────────────────────────────

const https = require("https");
const http = require("http");
const crypto = require("crypto");
const { URL } = require("url");

const API_BASE = process.env.NEXORA_API_URL || "http://localhost:5035";
const TIMEOUT_MS = 10000; // 10-second timeout

// ── CSRF token cache ─────────────────────────────────────────────────────────
// The backend sets XSRF-TOKEN cookie on every response. We cache it here so we
// can send it back as both a cookie AND the X-CSRF-Token header (double-submit).
let _csrfToken = "";

/**
 * Make a JSON request to the NEXORA backend.
 * Automatically handles:
 *  - CSRF double-submit cookie pattern (X-CSRF-Token header + XSRF-TOKEN cookie)
 *  - Replay protection headers (X-Request-Timestamp + X-Request-Nonce)
 * @param {string} method  HTTP method
 * @param {string} path    API path (e.g. "/api/v1/public/tenants/acme/plans")
 * @param {object} [body]  Request body (for POST/PUT)
 * @param {string} [jwt]   Bearer token for authenticated requests
 * @returns {Promise<{status: number, data: any}>}
 */
function nexoraRequest(method, path, body = null, jwt = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, API_BASE);
    const isHttps = url.protocol === "https:";
    const lib = isHttps ? https : http;

    const payload = body ? JSON.stringify(body) : null;
    const isMutation = ["POST", "PUT", "PATCH", "DELETE"].includes(method.toUpperCase());

    const headers = {
      "Content-Type": "application/json",
      Accept: "application/json",
    };
    if (jwt) headers["Authorization"] = `Bearer ${jwt}`;
    if (payload) headers["Content-Length"] = Buffer.byteLength(payload);

    // ── CSRF: Send cached token as both cookie and header (double-submit) ──
    if (isMutation && _csrfToken) {
      headers["X-CSRF-Token"] = _csrfToken;
      headers["Cookie"] = `XSRF-TOKEN=${_csrfToken}`;
    }

    // ── Replay Protection: Timestamp + Nonce on authenticated mutations ──
    if (isMutation && jwt) {
      headers["X-Request-Timestamp"] = String(Date.now());
      headers["X-Request-Nonce"] = crypto.randomUUID();
    }

    const options = {
      hostname: url.hostname,
      port: url.port || (isHttps ? 443 : 80),
      path: url.pathname + url.search,
      method,
      headers,
    };

    let settled = false;
    const req = lib.request(options, (res) => {
      // ── Capture CSRF token from Set-Cookie for future requests ──
      const setCookies = res.headers["set-cookie"] || [];
      for (const cookie of setCookies) {
        const match = cookie.match(/XSRF-TOKEN=([^;]+)/);
        if (match) {
          _csrfToken = match[1];
        }
      }

      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        if (settled) return;
        settled = true;
        try {
          resolve({ status: res.statusCode, data: data ? JSON.parse(data) : null });
        } catch {
          resolve({ status: res.statusCode, data: { raw: data } });
        }
      });
    });

    // Timeout guard — prevents hanging forever when backend is down
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      req.destroy();
      reject(new Error(`Request to NEXORA timed out after ${TIMEOUT_MS / 1000}s (${method} ${path})`));
    }, TIMEOUT_MS);

    req.on("error", (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(err);
    });

    req.on("close", () => clearTimeout(timer));

    if (payload) req.write(payload);
    req.end();
  });
}

/**
 * Extract a human-readable error message from NEXORA's ErrorResponse.
 * The backend returns:
 *   { title, status, errors: { "Field": ["msg1", "msg2"] } }
 *   or { message: "..." }
 */
function extractError(data, fallback = "Request failed") {
  if (!data) return fallback;
  // FluentValidation structured errors
  if (data.errors && typeof data.errors === "object") {
    const msgs = Object.values(data.errors).flat();
    if (msgs.length > 0) return msgs.join("; ");
  }
  // Simple message fields
  return data.message || data.title || data.error || fallback;
}

/** GET /api/v1/public/tenants/{code}/plans  — no auth */
async function getPublicPlans(tenantCode) {
  return nexoraRequest("GET", `/api/v1/public/tenants/${encodeURIComponent(tenantCode)}/plans`);
}

/** POST /api/v1/auth/user/register  — anonymous */
async function registerUser(username, email, password, tenantCode) {
  return nexoraRequest("POST", "/api/v1/auth/user/register", {
    username,
    email,
    password,
    tenantCode,
  });
}

/** POST /api/v1/auth/user/login  — anonymous */
async function loginUser(username, password) {
  return nexoraRequest("POST", "/api/v1/auth/user/login", {
    username,
    password,
    deviceInfo: "NEXORA E2E Simulator",
  });
}

/** GET /api/v1/auth/user/me  — requires JWT */
async function getMe(jwt) {
  return nexoraRequest("GET", "/api/v1/auth/user/me", null, jwt);
}

/** GET /api/v1/user-subscriptions/me  — requires JWT */
async function getMySubscription(jwt) {
  return nexoraRequest("GET", "/api/v1/user-subscriptions/me", null, jwt);
}

/**
 * POST /api/v1/user-subscriptions/self-subscribe  — requires JWT
 * Creates a PendingPayment UserSubscription before redirecting to Stripe Checkout.
 * Returns { id, status: "PendingPayment" } on success.
 */
async function selfSubscribe(jwt, planName, billingCycle) {
  return nexoraRequest("POST", "/api/v1/user-subscriptions/self-subscribe", {
    planName,
    billingCycle,
  }, jwt);
}

module.exports = { getPublicPlans, registerUser, loginUser, getMe, getMySubscription, selfSubscribe, extractError };

"use strict";

const express = require("express");
const router = express.Router();
const { registerUser, loginUser, extractError } = require("./nexora-api");

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * After login/register we get only tokens (no user object).
 * Decode the JWT access token to extract user claims for the session.
 */
function buildUserSession(accessToken) {
  try {
    // JWT is base64url encoded: header.payload.signature
    const parts = accessToken.split(".");
    if (parts.length === 3) {
      const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString());
      // .NET maps ClaimTypes.Name and ClaimTypes.NameIdentifier to different keys
      // depending on the JwtSecurityTokenHandler version:
      //   Short form:  unique_name / nameid
      //   Full URI:    http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name
      //                http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier
      const nameUri = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name";
      const idUri = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier";
      return {
        username: payload.unique_name || payload[nameUri] || payload.name || payload.sub || "User",
        email: payload.email || "",
        id: payload.nameid || payload[idUri] || payload.sub || "",
      };
    }
  } catch {
    // non-fatal
  }
  return { username: "User", email: "" };
}

/** Encode user session into a base64 cookie */
function setSession(res, token, refreshToken, user) {
  const payload = Buffer.from(JSON.stringify({ token, refreshToken, user })).toString("base64");
  res.cookie("nexora_session", payload, {
    httpOnly: true,
    maxAge: 8 * 60 * 60 * 1000, // 8 hours
    sameSite: "lax",
  });
}

/** Clear session cookie */
function clearSession(res) {
  res.clearCookie("nexora_session");
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /auth/register — Show registration form
// ─────────────────────────────────────────────────────────────────────────────
router.get("/register", (req, res) => {
  if (res.locals.user) return res.redirect("/");
  res.render("register", { error: null, values: {} });
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /auth/register — Submit registration to NEXORA
// ─────────────────────────────────────────────────────────────────────────────
router.post("/register", async (req, res) => {
  if (res.locals.user) return res.redirect("/");

  const { username, email, password, confirmPassword } = req.body;
  const values = { username, email };

  // Client-side validation
  if (!username || !email || !password) {
    return res.render("register", { error: "All fields are required.", values });
  }
  if (password !== confirmPassword) {
    return res.render("register", { error: "Passwords do not match.", values });
  }
  if (password.length < 8) {
    return res.render("register", {
      error: "Password must be at least 8 characters.",
      values,
    });
  }

  const tenantId = process.env.TENANT_ID || "";
  if (!tenantId) {
    return res.render("register", {
      error:
        "TENANT_ID is not set in .env. Get it: NEXORA Admin → Tenants → click tenant → copy encrypted ID from the URL.",
      values,
    });
  }

  try {
    const result = await registerUser(username, email, password, tenantId);

    if (result.status === 201 || result.status === 200) {
      // TokenResponse: { accessToken, refreshToken, expiresAt }
      const { accessToken, refreshToken } = result.data;
      // Fetch user profile using the new token
      const user = await buildUserSession(accessToken);
      setSession(res, accessToken, refreshToken, user);
      return res.redirect("/?registered=1");
    }

    // Handle structured backend errors (FluentValidation + ErrorResponse)
    const errMsg = extractError(result.data, `Registration failed (HTTP ${result.status})`);
    return res.render("register", { error: errMsg, values });
  } catch (err) {
    console.error("[REGISTER ERROR]", err.message);
    const msg = err.message.includes("timed out")
      ? `NEXORA backend timed out. Is it running at ${process.env.NEXORA_API_URL || "http://localhost:5035"}?`
      : `Cannot reach NEXORA backend at ${process.env.NEXORA_API_URL || "http://localhost:5035"}. Is it running?`;
    return res.render("register", { error: msg, values });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /auth/login — Show login form
// ─────────────────────────────────────────────────────────────────────────────
router.get("/login", (req, res) => {
  if (res.locals.user) return res.redirect("/");
  const returnTo = req.query.returnTo || "/";
  const reason = req.query.reason || "";
  res.render("login", { error: null, values: {}, returnTo, reason });
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /auth/login — Submit login to NEXORA
// ─────────────────────────────────────────────────────────────────────────────
router.post("/login", async (req, res) => {
  if (res.locals.user) return res.redirect("/");

  const { username, password, returnTo } = req.body;
  const values = { username };

  if (!username || !password) {
    return res.render("login", {
      error: "Username and password are required.",
      values,
      returnTo: returnTo || "/",
      reason: "",
    });
  }

  try {
    const result = await loginUser(username, password);

    if (result.status === 200 && result.data?.accessToken) {
      const { accessToken, refreshToken } = result.data;
      // Fetch user profile using the new token
      const user = await buildUserSession(accessToken);
      setSession(res, accessToken, refreshToken, user);
      return res.redirect(returnTo || "/");
    }

    const errMsg = extractError(result.data, "Invalid username or password.");
    return res.render("login", { error: errMsg, values, returnTo: returnTo || "/", reason: "" });
  } catch (err) {
    console.error("[LOGIN ERROR]", err.message);
    const msg = err.message.includes("timed out")
      ? `NEXORA backend timed out. Is it running at ${process.env.NEXORA_API_URL || "http://localhost:5035"}?`
      : `Cannot reach NEXORA backend at ${process.env.NEXORA_API_URL || "http://localhost:5035"}. Is it running?`;
    return res.render("login", { error: msg, values, returnTo: returnTo || "/", reason: "" });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /auth/logout — Clear session
// ─────────────────────────────────────────────────────────────────────────────
router.post("/logout", (req, res) => {
  clearSession(res);
  res.redirect("/");
});

module.exports = router;

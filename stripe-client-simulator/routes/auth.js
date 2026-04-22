"use strict";

const express = require("express");
const router = express.Router();
const { registerUser, loginUser } = require("./nexora-api");

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/** Encode user session into a base64 cookie */
function setSession(res, token, user) {
  const payload = Buffer.from(JSON.stringify({ token, user })).toString("base64");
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
        "TENANT_ID is not set in .env. Get it from NEXORA Admin → Tenants → click tenant → copy encrypted ID from the URL or API.",
      values,
    });
  }

  try {
    const result = await registerUser(username, email, password, tenantId);

    if (result.status === 201 || result.status === 200) {
      // Registration returns a token — log user in immediately
      const { accessToken, user } = result.data;
      setSession(res, accessToken, user);
      return res.redirect("/?registered=1");
    }

    // Handle structured backend errors
    const errMsg =
      result.data?.message ||
      result.data?.errors?.join(", ") ||
      result.data?.error ||
      `Registration failed (status ${result.status})`;

    return res.render("register", { error: errMsg, values });
  } catch (err) {
    console.error("[REGISTER ERROR]", err.message);
    return res.render("register", {
      error: "Cannot reach NEXORA backend. Is it running?",
      values,
    });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /auth/login — Show login form
// ─────────────────────────────────────────────────────────────────────────────
router.get("/login", (req, res) => {
  if (res.locals.user) return res.redirect("/");
  const returnTo = req.query.returnTo || "/";
  res.render("login", { error: null, values: {}, returnTo });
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
    });
  }

  try {
    const result = await loginUser(username, password);

    if (result.status === 200 && result.data?.accessToken) {
      const { accessToken, user } = result.data;
      setSession(res, accessToken, user);
      return res.redirect(returnTo || "/");
    }

    const errMsg =
      result.data?.message ||
      result.data?.error ||
      "Invalid username or password.";

    return res.render("login", { error: errMsg, values, returnTo: returnTo || "/" });
  } catch (err) {
    console.error("[LOGIN ERROR]", err.message);
    return res.render("login", {
      error: "Cannot reach NEXORA backend. Is it running?",
      values,
      returnTo: returnTo || "/",
    });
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

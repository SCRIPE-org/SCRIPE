"use strict";

const express = require("express");
const router = express.Router();
const { getMySubscription } = require("./nexora-api");

// ─────────────────────────────────────────────────────────────────────────────
// GET /account — Show the logged-in user's subscription status
// ─────────────────────────────────────────────────────────────────────────────
router.get("/", async (req, res) => {
  // Require auth
  if (!res.locals.user || !res.locals.jwt) {
    return res.redirect("/auth/login?returnTo=/account");
  }

  let subscription = null;
  let fetchError = null;

  try {
    const result = await getMySubscription(res.locals.jwt);

    if (result.status === 200 && result.data) {
      subscription = result.data;
    } else if (result.status === 204) {
      // No subscription — that's fine
      subscription = null;
    } else if (result.status === 401) {
      // Token expired — clear session and redirect to login
      res.clearCookie("nexora_session");
      return res.redirect("/auth/login?returnTo=/account&reason=expired");
    } else {
      fetchError = `Could not fetch subscription (status ${result.status})`;
    }
  } catch (err) {
    console.error("[ACCOUNT ERROR]", err.message);
    fetchError = "Cannot reach NEXORA backend. Is it running?";
  }

  res.render("account", {
    subscription,
    fetchError,
  });
});

module.exports = router;

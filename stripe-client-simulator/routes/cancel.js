"use strict";

const express = require("express");
const router = express.Router();

// GET /cancel — Stripe redirects here if user cancels checkout
router.get("/", (req, res) => {
  res.render("cancel");
});

module.exports = router;

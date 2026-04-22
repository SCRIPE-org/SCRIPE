"use strict";

const express = require("express");
const router = express.Router();

// GET /cancel
router.get("/", (req, res) => {
  res.render("cancel", {
    tenantName: process.env.TENANT_NAME || "Acme Corp",
  });
});

module.exports = router;

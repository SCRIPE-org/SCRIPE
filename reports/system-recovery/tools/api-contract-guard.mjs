#!/usr/bin/env node
/**
 * SCRIPE System Recovery — Stage 2 permanent drift guard: API contract parity.
 *
 * FAILS when a frontend endpoint-constant call site resolves — via the same
 * parse/join used by generate-manifests.mjs, called live so this guard never
 * trusts a possibly-stale checked-in manifest — to a backend route that either
 * doesn't exist at all (`NO_BACKEND_ROUTE`, would 404) or exists only for a
 * different HTTP verb (`METHOD_MISMATCH`, would 404/405). Both mean a live user
 * action is broken.
 *
 * `UNCONSUMED` (an endpoint constant with no HTTP call found) and backend-only
 * actions are informational, not gated: unused surface area is not a broken
 * call, and gating on it would make allowlisting cheaper than deleting dead
 * code — backwards from the incentive this guard exists to create.
 *
 * A finding passes only if:
 *   1. it no longer reproduces (the source was fixed — re-parsed live every
 *      run, so a fix is picked up immediately with no manifest to regenerate), or
 *   2. it carries an explicit, fully-populated allowlist entry proving the call
 *      site is confirmed dead frontend code (defined and wired through a
 *      service/repository, but never invoked from any live viewmodel/component
 *      — the exact shape confirmed for F-05's AUDIT_ENDPOINTS findings) or
 *      another equally-proven-safe shape.
 *
 * Allowlist entries are NOT free passes: every field below is mandatory and the
 * guard fails on an incomplete entry, so "allowlisting" costs more than fixing
 * — same discipline as encrypted-id-guard.mjs's allowlist.
 *
 * Usage:
 *   node reports/system-recovery/tools/api-contract-guard.mjs             # guard the repo
 *   node --test reports/system-recovery/tools/__tests__/*.test.mjs        # guard's own tests
 */

import fs from "node:fs";
import path from "node:path";
import { BACKEND, FRONTEND, parseControllers, parseEndpointFiles, parseServiceUsages, buildParity } from "./generate-manifests.mjs";

const ROOT = path.resolve(import.meta.dirname, "..", "..", "..");
const ALLOWLIST_FILE = path.join(ROOT, "reports", "system-recovery", "manifests", "api-contract-allowlist.json");

/** Parity classifications that mean a live frontend call would fail. */
export const GATED_STATUSES = new Set(["NO_BACKEND_ROUTE", "METHOD_MISMATCH"]);

export const REQUIRED_ALLOWLIST_FIELDS = ["constant", "key", "classification", "reason", "owner"];

export function loadAllowlist(file = ALLOWLIST_FILE) {
  if (!fs.existsSync(file)) return { entries: [] };
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function allowlistKey(e) {
  return `${e.constant}::${e.key}`;
}

function rowKey(r) {
  return `${r.constant}::${r.key}`;
}

/**
 * @returns {{violations: Array, allowlistErrors: Array, scanned: number, allowed: number}}
 */
export function runGuard({
  backendRoot = BACKEND,
  frontendRoot = FRONTEND,
  allowlist = loadAllowlist(),
} = {}) {
  const { routes } = parseControllers(backendRoot);
  const endpoints = parseEndpointFiles(frontendRoot);
  const usages = parseServiceUsages(frontendRoot);
  const { rows } = buildParity(routes, endpoints, usages);

  const allowlistErrors = [];
  const allowed = new Map();
  for (const e of allowlist.entries ?? []) {
    const missing = REQUIRED_ALLOWLIST_FIELDS.filter((f) => !e[f] || String(e[f]).trim() === "");
    if (missing.length) {
      allowlistErrors.push({ entry: e, missing });
      continue; // an incomplete entry grants nothing
    }
    allowed.set(allowlistKey(e), e);
  }

  const violations = [];
  let allowedHits = 0;
  for (const r of rows) {
    if (!GATED_STATUSES.has(r.status)) continue;
    if (allowed.has(rowKey(r))) {
      allowedHits++;
      continue;
    }
    violations.push({
      status: r.status,
      constant: r.constant,
      key: r.key,
      method: r.method,
      frontendTemplate: r.frontendTemplate,
      comparedAs: r.comparedAs,
      detail: r.detail,
      frontendFile: r.frontendFile,
      usageFile: r.usageFile,
    });
  }
  return { violations, allowlistErrors, scanned: rows.length, allowed: allowedHits };
}

// --------------------------------------------------------------------- CLI ----
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const res = runGuard();
  console.log(`api-contract guard: scanned ${res.scanned} frontend endpoint call sites, ${res.allowed} allowlisted`);
  for (const e of res.allowlistErrors) {
    console.error(`ALLOWLIST INVALID (${e.missing.join(", ")} missing): ${JSON.stringify(e.entry)}`);
  }
  if (res.violations.length === 0 && res.allowlistErrors.length === 0) {
    console.log("PASS — no unjustified METHOD_MISMATCH/NO_BACKEND_ROUTE frontend call");
    process.exit(0);
  }
  console.error(
    `FAIL — ${res.violations.length} unjustified broken call(s), ${res.allowlistErrors.length} invalid allowlist entr(y/ies)`
  );
  for (const v of res.violations) {
    console.error(`  ${v.status}  ${v.constant}.${v.key}  ${v.method ?? "?"} ${v.frontendTemplate}`);
    console.error(`    ${v.detail}`);
    console.error(`    frontend: ${v.frontendFile}${v.usageFile ? `  usage: ${v.usageFile}` : ""}`);
  }
  process.exit(1);
}

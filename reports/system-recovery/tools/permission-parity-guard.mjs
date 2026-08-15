#!/usr/bin/env node
/**
 * SCRIPE System Recovery — Stage 2 permanent drift guard: permission parity.
 *
 * FAILS when a backend-enforced `[PermissionRequired("resource.action")]`
 * permission has NO matching constant declared in ANY frontend
 * `permission-constants.ts` file (see scan-permission-parity.mjs). Not a
 * security boundary check — the backend enforces the permission regardless —
 * this is the defense-in-depth/UX gap already named F-08: without a frontend
 * constant, no component can even conditionally hide the UI for an action the
 * caller doesn't have permission for.
 *
 * A finding passes only if:
 *   1. it no longer reproduces (a constant was added — re-scanned live every
 *      run, so a fix is picked up immediately), or
 *   2. it carries an explicit, fully-populated allowlist entry proving the gap
 *      is already known and tracked elsewhere (this recovery's F-08 covers
 *      the Venue and OrganizationCore modules specifically, which never had
 *      their frontend permission-gating built at all — a real feature-build
 *      work package, not a quick constant addition).
 *
 * Usage:
 *   node reports/system-recovery/tools/permission-parity-guard.mjs             # guard the repo
 *   node --test reports/system-recovery/tools/__tests__/*.test.mjs             # guard's own tests
 */

import fs from "node:fs";
import path from "node:path";
import { BACKEND, FRONTEND, scanPermissionParity } from "./scan-permission-parity.mjs";

const ROOT = path.resolve(import.meta.dirname, "..", "..", "..");
const ALLOWLIST_FILE = path.join(ROOT, "reports", "system-recovery", "manifests", "permission-parity-allowlist.json");

export const REQUIRED_ALLOWLIST_FIELDS = ["permission", "classification", "reason", "owner"];

export function loadAllowlist(file = ALLOWLIST_FILE) {
  if (!fs.existsSync(file)) return { entries: [] };
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

/**
 * @returns {{violations: Array, allowlistErrors: Array, scanned: number, allowed: number}}
 */
export function runGuard({ backendRoot = BACKEND, frontendRoot = FRONTEND, allowlist = loadAllowlist() } = {}) {
  const missing = scanPermissionParity({ backendRoot, frontendRoot });

  const allowlistErrors = [];
  const allowed = new Map();
  for (const e of allowlist.entries ?? []) {
    const missingFields = REQUIRED_ALLOWLIST_FIELDS.filter((f) => !e[f] || String(e[f]).trim() === "");
    if (missingFields.length) {
      allowlistErrors.push({ entry: e, missing: missingFields });
      continue; // an incomplete entry grants nothing
    }
    allowed.set(e.permission, e);
  }

  const violations = [];
  let allowedHits = 0;
  for (const m of missing) {
    if (allowed.has(m.permission)) {
      allowedHits++;
      continue;
    }
    violations.push(m);
  }
  return { violations, allowlistErrors, scanned: missing.length, allowed: allowedHits };
}

// --------------------------------------------------------------------- CLI ----
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const res = runGuard();
  console.log(`permission-parity guard: ${res.scanned} backend-enforced permissions had no frontend constant, ${res.allowed} allowlisted`);
  for (const e of res.allowlistErrors) {
    console.error(`ALLOWLIST INVALID (${e.missing.join(", ")} missing): ${JSON.stringify(e.entry)}`);
  }
  if (res.violations.length === 0 && res.allowlistErrors.length === 0) {
    console.log("PASS — no unjustified backend-enforced permission missing a frontend constant");
    process.exit(0);
  }
  console.error(
    `FAIL — ${res.violations.length} unjustified missing constant(s), ${res.allowlistErrors.length} invalid allowlist entr(y/ies)`
  );
  for (const v of res.violations) {
    console.error(`  ${v.permission}`);
    for (const s of v.backendSites) console.error(`    backend: ${s.module ?? "?"}/${s.controller}.${s.action} (${s.file}:${s.line})`);
  }
  process.exit(1);
}

#!/usr/bin/env node
/**
 * SCRIPE System Recovery — Stage 2 permanent drift guard: CRUD action wiring.
 *
 * FAILS when a frontend file uses `<GenericCrudView>` with `createFields`/
 * `editFields` (create and/or edit forms exist) but wires none of the three
 * ways `GenericCrudView` can expose row-action buttons for them
 * (`config.getActions`, `config.renderActions`, or a direct `actions={...}`
 * prop — see scan-crud-action-wiring.mjs for why all three count). Without
 * one of these, the edit form exists in code but is completely unreachable
 * from the UI — the exact shape of the original CustomFields Stage-1 finding,
 * found to recur across 20 more views as finding F-23.
 *
 * A finding passes only if:
 *   1. it no longer reproduces (getActions/renderActions/actions was wired —
 *      re-scanned live every run), or
 *   2. it carries an explicit, fully-populated allowlist entry proving the
 *      view is deliberately Create-only with Edit/Delete intentionally never
 *      built (expected to be rare — this recovery found none).
 *
 * Usage:
 *   node reports/system-recovery/tools/crud-action-wiring-guard.mjs          # guard the repo
 *   node --test reports/system-recovery/tools/__tests__/*.test.mjs           # guard's own tests
 */

import fs from "node:fs";
import path from "node:path";
import { FRONTEND, scanCrudActionWiring } from "./scan-crud-action-wiring.mjs";

const ROOT = path.resolve(import.meta.dirname, "..", "..", "..");
const ALLOWLIST_FILE = path.join(ROOT, "reports", "system-recovery", "manifests", "crud-action-wiring-allowlist.json");

export const REQUIRED_ALLOWLIST_FIELDS = ["file", "classification", "reason", "owner"];

export function loadAllowlist(file = ALLOWLIST_FILE) {
  if (!fs.existsSync(file)) return { entries: [] };
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

/**
 * @returns {{violations: Array, allowlistErrors: Array, scanned: number, allowed: number}}
 */
export function runGuard({ frontendRoot = FRONTEND, allowlist = loadAllowlist() } = {}) {
  const found = scanCrudActionWiring(frontendRoot);

  const allowlistErrors = [];
  const allowed = new Map();
  for (const e of allowlist.entries ?? []) {
    const missing = REQUIRED_ALLOWLIST_FIELDS.filter((f) => !e[f] || String(e[f]).trim() === "");
    if (missing.length) {
      allowlistErrors.push({ entry: e, missing });
      continue; // an incomplete entry grants nothing
    }
    allowed.set(e.file, e);
  }

  const violations = [];
  let allowedHits = 0;
  for (const v of found) {
    if (allowed.has(v.file)) {
      allowedHits++;
      continue;
    }
    violations.push(v);
  }
  return { violations, allowlistErrors, scanned: found.length, allowed: allowedHits };
}

// --------------------------------------------------------------------- CLI ----
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const res = runGuard();
  console.log(`crud action-wiring guard: ${res.scanned} file(s) missing action wiring, ${res.allowed} allowlisted`);
  for (const e of res.allowlistErrors) {
    console.error(`ALLOWLIST INVALID (${e.missing.join(", ")} missing): ${JSON.stringify(e.entry)}`);
  }
  if (res.violations.length === 0 && res.allowlistErrors.length === 0) {
    console.log("PASS — no unjustified create/edit view missing action wiring");
    process.exit(0);
  }
  console.error(
    `FAIL — ${res.violations.length} unjustified missing-wiring file(s), ${res.allowlistErrors.length} invalid allowlist entr(y/ies)`
  );
  for (const v of res.violations) console.error(`  ${v.file}`);
  process.exit(1);
}

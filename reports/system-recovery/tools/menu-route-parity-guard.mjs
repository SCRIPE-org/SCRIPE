#!/usr/bin/env node
/**
 * SCRIPE System Recovery — Stage 2 permanent drift guard: menu/workspace route parity.
 *
 * FAILS when a backend `IModuleMenuProvider`-declared menu item `Route` or
 * workspace `HomeRoute`/`PlatformHomeRoute` has no matching Next.js
 * `page.tsx`/`page.ts` anywhere under the frontend's `src/app` tree — meaning
 * clicking that navigation entry would 404. Purely static (source-only,
 * mirroring Stage 2.1's contract-parity approach): does NOT verify the
 * `MenuItemSeeder`'s live-database smart-sync/upsert behavior, which would
 * need a running environment and stays explicitly out of scope.
 *
 * A finding passes only if:
 *   1. it no longer reproduces (the route was corrected, or the missing page
 *      was built — re-scanned live every run), or
 *   2. it carries an explicit, fully-populated allowlist entry proving the
 *      gap is already known and tracked elsewhere (this recovery's F-08
 *      covers OrganizationCore specifically, which has zero frontend module
 *      at all — a real feature-build work package, not fixed blind here).
 *
 * Usage:
 *   node reports/system-recovery/tools/menu-route-parity-guard.mjs           # guard the repo
 *   node --test reports/system-recovery/tools/__tests__/*.test.mjs           # guard's own tests
 */

import fs from "node:fs";
import path from "node:path";
import { BACKEND, FRONTEND, scanMenuRouteParity } from "./scan-menu-route-parity.mjs";

const ROOT = path.resolve(import.meta.dirname, "..", "..", "..");
const ALLOWLIST_FILE = path.join(ROOT, "reports", "system-recovery", "manifests", "menu-route-parity-allowlist.json");

export const REQUIRED_ALLOWLIST_FIELDS = ["route", "classification", "reason", "owner"];

export function loadAllowlist(file = ALLOWLIST_FILE) {
  if (!fs.existsSync(file)) return { entries: [] };
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

/**
 * @returns {{violations: Array, allowlistErrors: Array, scanned: number, allowed: number}}
 */
export function runGuard({ backendRoot = BACKEND, frontendRoot = FRONTEND, allowlist = loadAllowlist() } = {}) {
  const missing = scanMenuRouteParity({ backendRoot, frontendRoot });

  const allowlistErrors = [];
  const allowed = new Map();
  for (const e of allowlist.entries ?? []) {
    const missingFields = REQUIRED_ALLOWLIST_FIELDS.filter((f) => !e[f] || String(e[f]).trim() === "");
    if (missingFields.length) {
      allowlistErrors.push({ entry: e, missing: missingFields });
      continue; // an incomplete entry grants nothing
    }
    allowed.set(e.route, e);
  }

  const violations = [];
  let allowedHits = 0;
  for (const m of missing) {
    if (allowed.has(m.route)) {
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
  console.log(`menu route-parity guard: ${res.scanned} declared route(s) with no matching page, ${res.allowed} allowlisted`);
  for (const e of res.allowlistErrors) {
    console.error(`ALLOWLIST INVALID (${e.missing.join(", ")} missing): ${JSON.stringify(e.entry)}`);
  }
  if (res.violations.length === 0 && res.allowlistErrors.length === 0) {
    console.log("PASS — no unjustified menu/workspace route missing a frontend page");
    process.exit(0);
  }
  console.error(
    `FAIL — ${res.violations.length} unjustified missing-page route(s), ${res.allowlistErrors.length} invalid allowlist entr(y/ies)`
  );
  for (const v of res.violations) console.error(`  [${v.kind}] ${v.route}  (${v.file}:${v.line})`);
  process.exit(1);
}

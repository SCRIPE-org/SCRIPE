#!/usr/bin/env node
/**
 * SCRIPE System Recovery — permanent drift guard: controller auth-attribute
 * coverage.
 *
 * FAILS when a Host API controller action carries NEITHER an `[Authorize]`-
 * family attribute (`[Authorize]`, `[AdminOnly]`, `[UserOnly]`,
 * `[Authenticated]`, `[PermissionRequired(...)]` — see
 * scan-auth-attribute-coverage.mjs for why all five count) NOR
 * `[AllowAnonymous]`, at class or method level. See that file's doc comment
 * for why this is a real runtime-anonymous-access gap in this codebase, not a
 * documentation nit: no global `FallbackPolicy` and no global `AuthorizeFilter`
 * exist, so a bare action really is publicly reachable.
 *
 * A finding passes only if:
 *   1. it no longer reproduces (an [Authorize]-family or [AllowAnonymous]
 *      attribute was added — re-scanned live every run), or
 *   2. it carries an explicit, fully-populated allowlist entry proving the
 *      gap is already known, deliberate, and tracked — e.g. an action
 *      genuinely guarded by a non-attribute mechanism this scanner cannot see.
 *      Allowlisting a genuinely-missing auth check on a sensitive action is
 *      NOT a valid use of this mechanism — that is a P0 (CLAUDE.md §10,
 *      "auth bypass"/"permission bypass") to fix or contain, not suppress.
 *
 * Usage:
 *   node reports/system-recovery/tools/auth-attribute-coverage-guard.mjs      # guard the repo
 *   node --test reports/system-recovery/tools/__tests__/*.test.mjs           # guard's own tests
 */

import fs from "node:fs";
import path from "node:path";
import { BACKEND, scanAuthAttributeCoverage } from "./scan-auth-attribute-coverage.mjs";

const ROOT = path.resolve(import.meta.dirname, "..", "..", "..");
const ALLOWLIST_FILE = path.join(ROOT, "reports", "system-recovery", "manifests", "auth-attribute-coverage-allowlist.json");

export const REQUIRED_ALLOWLIST_FIELDS = ["controller", "action", "file", "classification", "reason", "owner"];

export function loadAllowlist(file = ALLOWLIST_FILE) {
  if (!fs.existsSync(file)) return { entries: [] };
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function allowlistKey(e) {
  return `${e.file}::${e.controller}.${e.action}`;
}

function rowKey(r) {
  return `${r.file}::${r.controller}.${r.action}`;
}

/**
 * @returns {{violations: Array, allowlistErrors: Array, scanned: number, allowed: number}}
 */
export function runGuard({ backendRoot = BACKEND, allowlist = loadAllowlist() } = {}) {
  const missing = scanAuthAttributeCoverage(backendRoot);

  const allowlistErrors = [];
  const allowed = new Map();
  for (const e of allowlist.entries ?? []) {
    const missingFields = REQUIRED_ALLOWLIST_FIELDS.filter((f) => !e[f] || String(e[f]).trim() === "");
    if (missingFields.length) {
      allowlistErrors.push({ entry: e, missing: missingFields });
      continue; // an incomplete entry grants nothing
    }
    allowed.set(allowlistKey(e), e);
  }

  const violations = [];
  let allowedHits = 0;
  for (const m of missing) {
    if (allowed.has(rowKey(m))) {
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
  console.log(`auth-attribute-coverage guard: ${res.scanned} action(s) with no [Authorize]-family/[AllowAnonymous] attribute, ${res.allowed} allowlisted`);
  for (const e of res.allowlistErrors) {
    console.error(`ALLOWLIST INVALID (${e.missing.join(", ")} missing): ${JSON.stringify(e.entry)}`);
  }
  if (res.violations.length === 0 && res.allowlistErrors.length === 0) {
    console.log("PASS — no unjustified controller action missing both [Authorize]-family and [AllowAnonymous]");
    process.exit(0);
  }
  console.error(
    `FAIL — ${res.violations.length} unjustified unguarded action(s), ${res.allowlistErrors.length} invalid allowlist entr(y/ies)`
  );
  for (const v of res.violations) {
    console.error(`  ${v.module ?? "?"}/${v.controller}.${v.action}  [${v.httpMethod}]  (${v.file}:${v.line})`);
  }
  process.exit(1);
}

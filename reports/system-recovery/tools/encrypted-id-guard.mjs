#!/usr/bin/env node
/**
 * SCRIPE System Recovery — Stage 2 permanent drift guard: encrypted-id safety.
 *
 * FAILS when an external or not-yet-proven request boundary uses a *throwing*
 * id decoder (`IIdEncryptionService.Decrypt` / `.DecryptInt` / `.DecryptString`)
 * without a proven safe wrapper.
 *
 * A site passes only if one of these is true:
 *   1. it does not decode at a boundary at all (tests/tooling), or
 *   2. it has been remediated (uses `TryDecrypt`, or a safe wrapper — in which
 *      case the scanner no longer reports it), or
 *   3. it carries an explicit, fully-populated allowlist entry proving the input
 *      is internal and invariant-protected.
 *
 * Allowlist entries are NOT free passes: every field below is mandatory and the
 * guard fails on an incomplete entry, so "allowlisting" costs more than fixing.
 *
 * Usage:
 *   node reports/system-recovery/tools/encrypted-id-guard.mjs             # guard the repo
 *   node --test reports/system-recovery/tools/__tests__/*.test.mjs        # guard's own tests
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { scanBackend } from "./scan-encrypted-id-boundaries.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..", "..", "..");
const BACKEND = path.join(ROOT, "SCRIPE-Backend");
const ALLOWLIST_FILE = path.join(ROOT, "reports", "system-recovery", "manifests", "encrypted-id-allowlist.json");

/** Layers where a throwing decode can be reached by a request or by persisted data. */
export const GUARDED_LAYERS = new Set(["controller", "application", "host", "background", "infrastructure"]);

/** Dispositions that are NOT proven safe. */
export const UNPROVEN = new Set(["UNSAFE_EXTERNAL", "UNCERTAIN"]);

export const REQUIRED_ALLOWLIST_FIELDS = [
  "file", "member", "reason", "trustedSource", "invariant", "owner",
];

export function loadAllowlist(file = ALLOWLIST_FILE) {
  if (!fs.existsSync(file)) return { entries: [] };
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function allowlistKey(e) {
  return `${e.file}::${e.member}`;
}

function rowKey(r) {
  return `${r.file}::${r.containingType ?? "?"}.${r.containingMethod ?? "?"}`;
}

/**
 * @returns {{violations: Array, allowlistErrors: Array, scanned: number, allowed: number}}
 */
export function runGuard({ backendRoot = BACKEND, subdirs = ["src", "tests"], allowlist = loadAllowlist() } = {}) {
  const rows = scanBackend(backendRoot, subdirs);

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
    if (!GUARDED_LAYERS.has(r.layer)) continue;
    if (!UNPROVEN.has(r.disposition)) continue;
    if (r.remediationStatus === "FIXED") continue;
    if (allowed.has(rowKey(r))) { allowedHits++; continue; }
    violations.push({
      file: r.file,
      line: r.line,
      member: `${r.containingType}.${r.containingMethod}`,
      layer: r.layer,
      decoder: r.decoder,
      arg: r.argExpression,
      inputSource: r.inputSource,
      operationType: r.operationType,
      disposition: r.disposition,
    });
  }
  return { violations, allowlistErrors, scanned: rows.length, allowed: allowedHits };
}

// --------------------------------------------------------------------- CLI ----
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const res = runGuard();
  console.log(`encrypted-id guard: scanned ${res.scanned} decode sites, ${res.allowed} allowlisted`);
  for (const e of res.allowlistErrors) {
    console.error(`ALLOWLIST INVALID (${e.missing.join(", ")} missing): ${JSON.stringify(e.entry)}`);
  }
  if (res.violations.length === 0 && res.allowlistErrors.length === 0) {
    console.log("PASS — no unproven throwing decode at a guarded boundary");
    process.exit(0);
  }
  const byFile = new Map();
  for (const v of res.violations) byFile.set(v.file, (byFile.get(v.file) ?? 0) + 1);
  console.error(`FAIL — ${res.violations.length} unproven throwing decode sites across ${byFile.size} files`);
  for (const v of res.violations.slice(0, 50)) {
    console.error(`  ${v.file}:${v.line}  ${v.member}  [${v.layer}/${v.inputSource}/${v.operationType}]  ${v.decoder}(${v.arg})`);
  }
  if (res.violations.length > 50) console.error(`  … ${res.violations.length - 50} more (see manifest)`);
  process.exit(1);
}

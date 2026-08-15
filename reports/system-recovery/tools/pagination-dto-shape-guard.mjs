#!/usr/bin/env node
/**
 * SCRIPE System Recovery — Stage 2 permanent drift guard: pagination DTO-shape.
 *
 * FAILS when a frontend TypeScript interface shaped like a paginated-list wire
 * response (structurally identified — see scan-pagination-dto-shape.mjs — by
 * the exact `totalCount: number;` / `page(Number): number;` / `pageSize: number;`
 * field adjacency) is BOTH consumed as a wire type (passed as the generic type
 * argument to `api.get<T>`/`.post<T>`/`.put<T>`/`.patch<T>`/`.delete<T>`
 * somewhere in the frontend) AND declares the field as `page` instead of the
 * backend's real, camelCase-serialized `pageNumber`
 * (`Core.Application.Common.PagedResult<T>`).
 *
 * This is F-21/F-22's exact defect class (see the recovery ledger): 36
 * confirmed live instances found across two passes — 27 by hand (F-21), then
 * 9 more (F-22) that manual grep missed entirely because those files read the
 * response through a differently-named local variable. The guard exists so a
 * 37th instance is caught mechanically instead of by luck.
 *
 * A finding passes only if:
 *   1. it no longer reproduces (the source was fixed — re-scanned live every
 *      run, no manifest to regenerate), or
 *   2. it carries an explicit, fully-populated allowlist entry proving the
 *      backend genuinely serializes `page` (not `pageNumber`) for that one
 *      specific endpoint — expected to stay empty in practice, since every
 *      paginated endpoint in this codebase shares the one canonical
 *      `PagedResult<T>` envelope, but the mechanism exists for parity with
 *      every other guard built this recovery.
 *
 * Usage:
 *   node reports/system-recovery/tools/pagination-dto-shape-guard.mjs             # guard the repo
 *   node --test reports/system-recovery/tools/__tests__/*.test.mjs               # guard's own tests
 */

import fs from "node:fs";
import path from "node:path";
import { FRONTEND, scanPaginationDtoShapes } from "./scan-pagination-dto-shape.mjs";

const ROOT = path.resolve(import.meta.dirname, "..", "..", "..");
const ALLOWLIST_FILE = path.join(ROOT, "reports", "system-recovery", "manifests", "pagination-dto-shape-allowlist.json");

export const REQUIRED_ALLOWLIST_FIELDS = ["interfaceName", "file", "reason", "classification", "owner"];

export function loadAllowlist(file = ALLOWLIST_FILE) {
  if (!fs.existsSync(file)) return { entries: [] };
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function allowlistKey(e) {
  return `${e.interfaceName}::${e.file}`;
}

function rowKey(r) {
  return `${r.interfaceName}::${r.file}`;
}

/**
 * @returns {{violations: Array, allowlistErrors: Array, scanned: number, allowed: number}}
 */
export function runGuard({ frontendRoot = FRONTEND, allowlist = loadAllowlist() } = {}) {
  const rows = scanPaginationDtoShapes(frontendRoot);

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
    if (!r.usedAsWireType) continue; // informational only — see class doc comment
    if (r.field !== "page") continue; // already correctly named
    if (allowed.has(rowKey(r))) {
      allowedHits++;
      continue;
    }
    violations.push({
      interfaceName: r.interfaceName,
      file: r.file,
      line: r.line,
      wireUsageSites: r.wireUsageSites,
    });
  }
  return { violations, allowlistErrors, scanned: rows.length, allowed: allowedHits };
}

// --------------------------------------------------------------------- CLI ----
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const res = runGuard();
  console.log(`pagination DTO-shape guard: scanned ${res.scanned} pagination-shaped interfaces, ${res.allowed} allowlisted`);
  for (const e of res.allowlistErrors) {
    console.error(`ALLOWLIST INVALID (${e.missing.join(", ")} missing): ${JSON.stringify(e.entry)}`);
  }
  if (res.violations.length === 0 && res.allowlistErrors.length === 0) {
    console.log("PASS — no unjustified page/pageNumber wire-shape mismatch");
    process.exit(0);
  }
  console.error(
    `FAIL — ${res.violations.length} unjustified mismatch(es), ${res.allowlistErrors.length} invalid allowlist entr(y/ies)`
  );
  for (const v of res.violations) {
    console.error(`  ${v.interfaceName}  ${v.file}:${v.line}`);
    for (const s of v.wireUsageSites) console.error(`    wire use: ${s.file}:${s.line} (${s.verb})`);
  }
  process.exit(1);
}

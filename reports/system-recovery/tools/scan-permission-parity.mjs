#!/usr/bin/env node
/**
 * SCRIPE System Recovery — backend/frontend permission-constant parity scanner.
 *
 * Every backend `[PermissionRequired("resource.action")]` usage (reused from
 * generate-manifests.mjs's `parseControllers`, which already extracts one
 * permission per controller action) is checked against every permission
 * STRING LITERAL declared in any frontend `permission-constants.ts` file
 * (one per parent module — `IDENTITY_PERMISSIONS`, `ENTITLEMENTS_PERMISSIONS`,
 * etc. — aggregated into `SYSTEM_PERMISSIONS` by
 * `core/common/types/permissions.ts`).
 *
 * A backend-enforced permission with NO frontend constant anywhere means the
 * frontend has no way to conditionally show/hide the UI for that action —
 * not a security hole (the backend still enforces it), but the exact
 * defense-in-depth/UX gap already recorded as finding F-08 (Venue has zero
 * permission gating). This scanner is deliberately narrower than a full
 * "is every action actually gated in the UI" check (Stage 2.7's job, form/
 * action wiring) — it only proves a frontend constant EXISTS, not that
 * anything reads it.
 *
 * Usage:  node reports/system-recovery/tools/scan-permission-parity.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { BACKEND, FRONTEND, parseControllers } from "./generate-manifests.mjs";

export { BACKEND, FRONTEND };

const SKIP_DIRS = new Set(["node_modules", ".next", ".git", "dist", "coverage"]);

function walk(dir, filter, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) {
      if (!SKIP_DIRS.has(e.name)) walk(path.join(dir, e.name), filter, acc);
    } else if (filter(e.name)) {
      acc.push(path.join(dir, e.name));
    }
  }
  return acc;
}

const rel = (p, root) => path.relative(path.resolve(root, ".."), p).replace(/\\/g, "/");

/**
 * `KEY_NAME: "resource.action",` inside a permission-constants.ts module object literal.
 * The value must tolerate mixed case (e.g. the real "tenants.view_subTenants" — a first
 * version of this regex was lowercase-only and produced a false "missing" finding for it,
 * caught by reading identity/permission-constants.ts directly rather than trusting the scan).
 */
const CONSTANT_ENTRY_RE = /[A-Z0-9_]+:\s*"([A-Za-z][A-Za-z0-9_-]*\.[A-Za-z][A-Za-z0-9_-]*)"/g;

/**
 * @returns {Map<string, Array<{file: string, line: number}>>} permission string -> declaration sites
 */
export function scanFrontendPermissionConstants(frontendRoot = FRONTEND) {
  const files = walk(path.join(frontendRoot, "src"), (n) => n === "permission-constants.ts");
  const declared = new Map();

  for (const file of files) {
    const text = fs.readFileSync(file, "utf8");
    for (const m of text.matchAll(CONSTANT_ENTRY_RE)) {
      const perm = m.groups ? m.groups[1] : m[1];
      let line = 1;
      for (let i = 0; i < m.index; i++) if (text[i] === "\n") line++;
      if (!declared.has(perm)) declared.set(perm, []);
      declared.get(perm).push({ file: rel(file, frontendRoot), line });
    }
  }
  return { declared, fileCount: files.length };
}

/**
 * @returns {Array<{permission: string, backendSites: Array<{module: string|null, controller: string, action: string, file: string, line: number}>}>}
 */
export function scanPermissionParity({ backendRoot = BACKEND, frontendRoot = FRONTEND } = {}) {
  const { routes } = parseControllers(backendRoot);
  const { declared } = scanFrontendPermissionConstants(frontendRoot);

  const enforced = new Map(); // permission -> backend sites
  for (const r of routes) {
    if (!r.permission) continue;
    if (!enforced.has(r.permission)) enforced.set(r.permission, []);
    enforced.get(r.permission).push({
      module: r.module,
      controller: r.controller,
      action: r.action,
      file: r.file,
      line: r.line,
    });
  }

  const missing = [];
  for (const [permission, backendSites] of enforced) {
    if (declared.has(permission)) continue;
    missing.push({ permission, backendSites });
  }
  return missing.sort((a, b) => a.permission.localeCompare(b.permission));
}

// --------------------------------------------------------------------- CLI ----
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const missing = scanPermissionParity();
  const { declared, fileCount } = scanFrontendPermissionConstants();
  console.log(`permission-parity scan: ${declared.size} distinct frontend permission constants across ${fileCount} permission-constants.ts files`);
  console.log(`  backend-enforced permissions with NO frontend constant at all: ${missing.length}`);
  for (const m of missing) {
    console.log(`    ${m.permission}  (backend: ${m.backendSites.map((s) => `${s.module ?? "?"}/${s.controller}.${s.action}`).join(", ")})`);
  }
}

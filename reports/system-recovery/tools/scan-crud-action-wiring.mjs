#!/usr/bin/env node
/**
 * SCRIPE System Recovery — CRUD action-wiring scanner (Stage 2.7).
 *
 * Finds every frontend file that uses `<GenericCrudView ... />` with a
 * `CrudConfig` declaring `createFields` and/or `editFields` (meaning create
 * and/or edit forms exist for this entity) but wires NONE of the three ways
 * `GenericCrudView` can actually expose row-action buttons for them:
 *
 *   1. `config.getActions` — the standard path (see
 *      `core/crud/components/generic-crud-view.tsx`'s
 *      `config?.getActions ? config.getActions(viewModel, t, handleDelete) : propActions`),
 *   2. `config.renderActions` — a legitimate alternate path that fully
 *      replaces the actions-dropdown with custom per-row content (confirmed
 *      by reading `OnboardingQuestionsCatalogView.tsx`, which used this for a
 *      "manage options" button instead of Edit/Delete — NOT a violation on
 *      its own, since a view choosing to render its own custom actions is a
 *      deliberate design, not a wiring gap — though a real F-23 instance of
 *      this file separately lacked BOTH renderActions-covers-everything AND
 *      any Edit/Delete affordance at all before being fixed to fold
 *      Edit/Delete into getActions instead),
 *   3. a direct `actions={...}` prop passed to `<GenericCrudView>` (the
 *      `propActions` fallback).
 *
 * With all three absent, `rawActions` resolves to `undefined` and
 * `GenericTable` renders zero row-action buttons — the exact shape of the
 * original CustomFields Stage-1 finding, found to recur across 20 more views
 * as finding F-23.
 *
 * Usage:  node reports/system-recovery/tools/scan-crud-action-wiring.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { FRONTEND } from "./generate-manifests.mjs";

export { FRONTEND };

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

const HAS_GENERIC_CRUD_VIEW = /<GenericCrudView\b/;
const HAS_CREATE_OR_EDIT_FIELDS = /\b(?:createFields|editFields)\s*[:(]/;
const HAS_GET_ACTIONS = /\bgetActions\s*[:(]/;
const HAS_RENDER_ACTIONS = /\brenderActions\s*[:(]/;
/** `<GenericCrudView ... actions={...}` — the direct-prop fallback path, scanning up to the closing `>`. */
const HAS_ACTIONS_PROP = /<GenericCrudView\b[^>]*\bactions\s*=\s*\{/;

/**
 * @returns {Array<{file: string, hasCreateOrEditFields: boolean}>} files using
 *   GenericCrudView with create/edit fields but none of the three action-wiring paths.
 */
export function scanCrudActionWiring(frontendRoot = FRONTEND) {
  const files = walk(path.join(frontendRoot, "src"), (n) => /\.tsx$/.test(n));
  const violations = [];

  for (const file of files) {
    const text = fs.readFileSync(file, "utf8");
    if (!HAS_GENERIC_CRUD_VIEW.test(text)) continue;
    if (!HAS_CREATE_OR_EDIT_FIELDS.test(text)) continue; // read-only view — nothing to gate
    if (HAS_GET_ACTIONS.test(text)) continue;
    if (HAS_RENDER_ACTIONS.test(text)) continue;
    if (HAS_ACTIONS_PROP.test(text)) continue;
    violations.push({ file: rel(file, frontendRoot) });
  }
  return violations;
}

// --------------------------------------------------------------------- CLI ----
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const violations = scanCrudActionWiring();
  console.log(`crud action-wiring scan: ${violations.length} file(s) with create/edit fields but no getActions/renderActions/actions prop`);
  for (const v of violations) console.log(`  ${v.file}`);
}

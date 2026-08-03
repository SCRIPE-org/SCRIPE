#!/usr/bin/env node
/**
 * SCRIPE System Recovery — pagination DTO-shape scanner.
 *
 * Finds every frontend TypeScript interface shaped like a paginated-list wire
 * response — identified structurally, not by name, via the exact field
 * adjacency `totalCount: number;` immediately followed by `page: number;` OR
 * `pageNumber: number;` immediately followed by `pageSize: number;` — and
 * determines whether each one is actually consumed as a WIRE type (passed as
 * the generic type argument to `api.get<T>`/`.post<T>`/`.put<T>`/`.patch<T>`/
 * `.delete<T>` somewhere in the frontend) versus a purely internal/output
 * type (e.g. an `IXxxService.getAll(): Promise<XxxListResult>` return-type
 * annotation, or a generic shared `PagedResult<T>`/`PaginationInfo`).
 *
 * This distinction is load-bearing: F-21 (see the recovery ledger) found 27
 * wire-shape interfaces that lied about the field name (`page` instead of the
 * backend's real `pageNumber`, camelCase-serialized from
 * `Core.Application.Common.PagedResult<T>`), while a much larger set of
 * structurally-identical interfaces (`XxxListResult`, `common.interface.ts`'s
 * `PagedResult<T>`, hook return types) are legitimate, correctly-named,
 * internal-only shapes that must never be flagged. The wire-usage check below
 * is exactly how F-21's fix distinguished the two by hand; this scanner
 * mechanizes that same distinction.
 *
 * Usage:  node reports/system-recovery/tools/scan-pagination-dto-shape.mjs
 */

import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..", "..", "..");
export const FRONTEND = path.join(ROOT, "SCRIPE-Frontend");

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

const rel = (p) => path.relative(path.resolve(FRONTEND, ".."), p).replace(/\\/g, "/");

/** Matches an interface's `page`/`pageNumber` field, anchored to the exact
 * totalCount -> page(Number) -> pageSize adjacency this wire shape always has. */
const PAGINATION_FIELD_RE =
  /totalCount:\s*number;\s*\n\s*(?:\/\*\*[^]*?\*\/\s*\n\s*)?(page|pageNumber):\s*number;\s*\n\s*pageSize:\s*number;/g;

/** The nearest preceding `export interface Name` / `interface Name` above a match. */
const INTERFACE_DECL_RE = /(?:export\s+)?interface\s+(\w+)/g;

/** Every `.get<T>`/`.post<T>`/etc generic type argument — the wire-usage signal. */
const WIRE_CALL_RE = /\.(get|post|put|patch|delete)\s*<\s*(\w+)\s*>\s*\(/g;

function lineOf(text, index) {
  let line = 1;
  for (let i = 0; i < index; i++) if (text[i] === "\n") line++;
  return line;
}

/** Find the interface name whose body contains `matchIndex` (nearest preceding declaration). */
function enclosingInterfaceName(text, matchIndex) {
  let name = null;
  let bestIndex = -1;
  for (const m of text.matchAll(INTERFACE_DECL_RE)) {
    if (m.index <= matchIndex && m.index > bestIndex) {
      bestIndex = m.index;
      name = m[1];
    }
  }
  return name;
}

/**
 * @returns {Array<{interfaceName: string, field: 'page'|'pageNumber', file: string, line: number,
 *   usedAsWireType: boolean, wireUsageSites: Array<{file: string, line: number, verb: string}>}>}
 */
export function scanPaginationDtoShapes(frontendRoot = FRONTEND) {
  const files = walk(path.join(frontendRoot, "src"), (n) => /\.(ts|tsx)$/.test(n) && !n.endsWith(".d.ts"));

  const declarations = []; // { interfaceName, field, file, line }
  const wireUsage = new Map(); // interfaceName -> [{file, line, verb}]

  for (const file of files) {
    const text = fs.readFileSync(file, "utf8");

    for (const m of text.matchAll(PAGINATION_FIELD_RE)) {
      const interfaceName = enclosingInterfaceName(text, m.index);
      if (!interfaceName) continue; // defensive: a match with no enclosing interface is not a real hit
      declarations.push({
        interfaceName,
        field: m[1],
        file: rel(file),
        line: lineOf(text, m.index),
      });
    }

    for (const m of text.matchAll(WIRE_CALL_RE)) {
      const typeName = m[2];
      if (!wireUsage.has(typeName)) wireUsage.set(typeName, []);
      wireUsage.get(typeName).push({ file: rel(file), line: lineOf(text, m.index), verb: m[1].toUpperCase() });
    }
  }

  return declarations.map((d) => {
    const sites = wireUsage.get(d.interfaceName) ?? [];
    return { ...d, usedAsWireType: sites.length > 0, wireUsageSites: sites };
  });
}

// --------------------------------------------------------------------- CLI ----
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const rows = scanPaginationDtoShapes();
  const wireRows = rows.filter((r) => r.usedAsWireType);
  const violations = wireRows.filter((r) => r.field === "page");
  console.log(`pagination DTO-shape scan: ${rows.length} pagination-shaped interfaces found`);
  console.log(`  used as a wire type (passed to api.<verb><T>): ${wireRows.length}`);
  console.log(`  of those, declaring the wrong field ("page" instead of "pageNumber"): ${violations.length}`);
  for (const v of violations) {
    console.log(`    ${v.interfaceName}  ${v.file}:${v.line}  (wire use: ${v.wireUsageSites.map((s) => `${s.file}:${s.line}`).join(", ")})`);
  }
}

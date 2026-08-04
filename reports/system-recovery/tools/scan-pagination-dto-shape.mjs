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
 * structurally-identical interfaces (`XxxListResult`, hook return types) are
 * legitimate, correctly-named, internal-only shapes that must never be
 * flagged. The wire-usage check below is exactly how F-21's fix distinguished
 * the two by hand; this scanner mechanizes that same distinction.
 *
 * IMPORTANT — no type is exempt by name or by file, including
 * `common.interface.ts`'s own `PagedResult<T>`. The Stage 4 pagination audit
 * (`reports/system-recovery/stage4/Pagination.md`) found that shared type
 * genuinely used as a wire type (`this.api.get<PagedResult<Foo>>(url)`) at 8
 * real endpoints, wrongly declaring `page` — the same defect this scanner
 * exists to catch. Whether a type is safe is decided purely by the wire-usage
 * check (was it ever passed as a generic argument to `api.<verb><T>`?), never
 * by the type's name or which file declared it.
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

/**
 * Every `.get<T>`/`.post<T>`/etc generic type argument — the wire-usage signal.
 *
 * `T` may itself be a nested generic, e.g. `.get<PagedResult<ConnectAccountListResponseModel>>(url)`
 * — this is exactly how every wrapper-type wire call in the codebase reads a
 * paginated list. Capture group 2 grabs the outer name plus one level of
 * nesting (`PagedResult<ConnectAccountListResponseModel>`); the outer name
 * alone is extracted below to key the wireUsage map, matching how bare
 * declarations (`interface PagedResult<T>`) are keyed.
 */
const WIRE_CALL_RE = /\.(get|post|put|patch|delete)\s*<\s*(\w+(?:\s*<[^<>]*>)?)\s*>\s*\(/g;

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
 * Multiple unrelated files legitimately declare their OWN internal type named
 * `PagedResult<T>` (or similar) — e.g. `core/interfaces/common.interface.ts`,
 * `admin/identity/core/domain/types.ts`, and
 * `marketplace/app-listings/.../IAppListingsRepository.ts` all do. A bare-name
 * match (`wireUsage` keyed only by `interfaceName`) would wrongly treat a wire
 * call importing ONE of them as proof that ALL same-named declarations,
 * anywhere in the repo, are wire types — a real false-positive this scanner
 * hit in practice once nested-generic wire calls started resolving (see the
 * Stage 4 pagination audit). So every wire-usage site is resolved, via that
 * file's own `import` statements plus the project's `tsconfig.json` path
 * aliases, to the specific file the used name actually comes from, and matched
 * against declarations by `(interfaceName, declaringFile)`, not name alone.
 * If a usage site's import can't be resolved (re-export barrel, external
 * package, etc.), it degrades to the old bare-name match as a safety net —
 * false positives are recoverable via the allowlist; silent false negatives
 * are not.
 */
const IMPORT_RE = /import\s+(?:type\s+)?\{([^}]*)\}\s+from\s+["']([^"']+)["']/gs;

function extractImports(text) {
  const map = new Map(); // localName -> specifier
  for (const m of text.matchAll(IMPORT_RE)) {
    for (let entry of m[1].split(",")) {
      entry = entry.trim().replace(/^type\s+/, "");
      if (!entry) continue;
      const asMatch = entry.match(/^(\w+)\s+as\s+(\w+)$/);
      const localName = asMatch ? asMatch[2] : entry.split(/\s+/)[0];
      if (localName) map.set(localName, m[2]);
    }
  }
  return map;
}

function loadPathAliases(frontendRoot) {
  const tsconfigPath = path.join(frontendRoot, "tsconfig.json");
  if (!fs.existsSync(tsconfigPath)) return {};
  try {
    const tsconfig = JSON.parse(fs.readFileSync(tsconfigPath, "utf8"));
    return tsconfig.compilerOptions?.paths ?? {};
  } catch {
    return {};
  }
}

function existingFile(candidateNoExt) {
  for (const ext of ["", ".ts", ".tsx", "/index.ts", "/index.tsx"]) {
    const p = candidateNoExt + ext;
    if (fs.existsSync(p) && fs.statSync(p).isFile()) return path.resolve(p);
  }
  return null;
}

/** Resolve a relative/aliased import specifier to an absolute file (best-effort, null if it can't). */
function resolveSpecifier(specifier, fromFile, frontendRoot, aliases) {
  if (specifier.startsWith(".")) {
    return existingFile(path.resolve(path.dirname(fromFile), specifier));
  }
  let best = null; // {prefixLen, resolved}
  for (const [pattern, targets] of Object.entries(aliases)) {
    const target = targets?.[0];
    if (!target) continue;
    if (pattern.endsWith("/*")) {
      const prefix = pattern.slice(0, -2);
      if (specifier === prefix || specifier.startsWith(prefix + "/")) {
        if (!best || prefix.length > best.prefixLen) {
          const rest = specifier.slice(prefix.length).replace(/^\//, "");
          const targetBase = target.endsWith("/*") ? target.slice(0, -2) : target;
          best = { prefixLen: prefix.length, resolved: path.join(frontendRoot, targetBase, rest) };
        }
      }
    } else if (pattern === specifier) {
      if (!best || pattern.length > best.prefixLen) {
        best = { prefixLen: pattern.length, resolved: path.join(frontendRoot, target) };
      }
    }
  }
  return best ? existingFile(best.resolved) : null;
}

/**
 * @returns {Array<{interfaceName: string, field: 'page'|'pageNumber', file: string, line: number,
 *   usedAsWireType: boolean, wireUsageSites: Array<{file: string, line: number, verb: string}>}>}
 */
export function scanPaginationDtoShapes(frontendRoot = FRONTEND) {
  const files = walk(path.join(frontendRoot, "src"), (n) => /\.(ts|tsx)$/.test(n) && !n.endsWith(".d.ts"));
  const aliases = loadPathAliases(frontendRoot);

  const declarations = []; // { interfaceName, field, file, line, absFile }
  const wireUsageByQualifiedKey = new Map(); // "typeName::absDeclFile" -> [{file, line, verb}]
  const wireUsageByBareName = new Map(); // typeName -> [{file, line, verb}] — only when import resolution fails

  for (const file of files) {
    const text = fs.readFileSync(file, "utf8");
    const absFile = path.resolve(file);

    for (const m of text.matchAll(PAGINATION_FIELD_RE)) {
      const interfaceName = enclosingInterfaceName(text, m.index);
      if (!interfaceName) continue; // defensive: a match with no enclosing interface is not a real hit
      declarations.push({
        interfaceName,
        field: m[1],
        file: rel(file),
        line: lineOf(text, m.index),
        absFile,
      });
    }

    let importMap = null; // lazy — only files with a wire call need it
    for (const m of text.matchAll(WIRE_CALL_RE)) {
      // Outer generic name only — "PagedResult<Foo>" -> "PagedResult".
      const typeName = m[2].match(/^\w+/)[0];
      const site = { file: rel(file), line: lineOf(text, m.index), verb: m[1].toUpperCase() };

      importMap ??= extractImports(text);
      const specifier = importMap.get(typeName);
      // No import found for this name => assume it's declared in this same file.
      const declFile = specifier ? resolveSpecifier(specifier, absFile, frontendRoot, aliases) : absFile;

      if (declFile) {
        const key = `${typeName}::${declFile}`;
        if (!wireUsageByQualifiedKey.has(key)) wireUsageByQualifiedKey.set(key, []);
        wireUsageByQualifiedKey.get(key).push(site);
      } else {
        // Import exists but couldn't be resolved (external package, barrel
        // re-export, etc.) — fall back to the old bare-name match so a real
        // violation is never silently dropped just because resolution failed.
        if (!wireUsageByBareName.has(typeName)) wireUsageByBareName.set(typeName, []);
        wireUsageByBareName.get(typeName).push(site);
      }
    }
  }

  return declarations.map((d) => {
    const qualified = wireUsageByQualifiedKey.get(`${d.interfaceName}::${d.absFile}`) ?? [];
    const bareFallback = wireUsageByBareName.get(d.interfaceName) ?? [];
    const sites = [...qualified, ...bareFallback];
    const { absFile, ...rest } = d;
    return { ...rest, usedAsWireType: sites.length > 0, wireUsageSites: sites };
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

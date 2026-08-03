#!/usr/bin/env node
/**
 * SCRIPE System Recovery — menu/workspace route-parity scanner (Stage 2.8).
 *
 * Every backend `IModuleMenuProvider` declares a tree of `MenuItemDefinition`s
 * (each with an optional `Route`, e.g. "/venue/facilities") and one
 * `WorkspaceDefinition` (with an optional `HomeRoute`/`PlatformHomeRoute`,
 * e.g. "/venue"). These are Next.js URL paths — the exact same kind of
 * frontend route Stage 2.1's contract-parity guard already resolves from
 * `src/app/**` `page.tsx` files (parenthetical route-group folders like
 * `(modules)`/`(workspace-hrms)` are invisible in the actual URL — this is
 * the same resolution F-20 needed to understand `/hrms`).
 *
 * A menu/workspace route with no matching `page.tsx` anywhere means clicking
 * that nav item 404s — this is a STATIC, source-only check, not the "needs a
 * live database" claim the ledger's historical §0-prev section carried
 * forward unverified. What genuinely DOES need a live environment (and stays
 * out of scope here) is verifying the `MenuItemSeeder`'s smart-sync/upsert
 * behavior actually produces the expected rows at runtime — this scanner
 * only proves the declared route resolves to a real page, not that the menu
 * row exists in a live database.
 *
 * Usage:  node reports/system-recovery/tools/scan-menu-route-parity.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { BACKEND, FRONTEND } from "./generate-manifests.mjs";

export { BACKEND, FRONTEND };

const SKIP_DIRS = new Set(["node_modules", "bin", "obj", ".next", ".git", "dist", "coverage"]);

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

const PROVIDER_CLASS_DECLARATION = /class\s+\w+\s*:\s*[^{]*\bIModuleMenuProvider\b/;
// Each regex requires the char immediately before "Route:" to be a non-letter
// (whitespace, newline, comma, "(") so "HomeRoute:"/"PlatformHomeRoute:" don't
// also match ROUTE_ENTRY (a first version without this guard double-counted
// every HomeRoute as both a MenuItem.Route AND a Workspace.HomeRoute, since
// "Route:" is a plain substring of "HomeRoute:" — caught by the guard's own
// bad-fixture test asserting an exact violation list, not just a count).
const ROUTE_ENTRY = /(?:^|[^a-zA-Z])Route:\s*"([^"]+)"/g;
const HOME_ROUTE_ENTRY = /(?:^|[^a-zA-Z])HomeRoute:\s*"([^"]+)"/g;
const PLATFORM_HOME_ROUTE_ENTRY = /(?:^|[^a-zA-Z])PlatformHomeRoute:\s*"([^"]+)"/g;

/**
 * @returns {Array<{route: string, kind: 'MenuItem.Route'|'Workspace.HomeRoute'|'Workspace.PlatformHomeRoute', file: string, line: number}>}
 */
export function scanBackendMenuRoutes(backendRoot = BACKEND) {
  const files = walk(path.join(backendRoot, "src", "Modules"), (n) => n.endsWith(".cs"));
  const rows = [];

  for (const file of files) {
    const text = fs.readFileSync(file, "utf8");
    if (!PROVIDER_CLASS_DECLARATION.test(text)) continue;

    const collect = (re, kind) => {
      for (const m of text.matchAll(re)) {
        let line = 1;
        for (let i = 0; i < m.index; i++) if (text[i] === "\n") line++;
        rows.push({ route: m[1], kind, file: rel(file, backendRoot), line });
      }
    };
    collect(ROUTE_ENTRY, "MenuItem.Route");
    collect(HOME_ROUTE_ENTRY, "Workspace.HomeRoute");
    collect(PLATFORM_HOME_ROUTE_ENTRY, "Workspace.PlatformHomeRoute");
  }
  return rows;
}

/** Every real Next.js URL path servable by a page.tsx/page.ts file under src/app. */
export function resolveFrontendPageRoutes(frontendRoot = FRONTEND) {
  const appRoot = path.join(frontendRoot, "src", "app");
  const files = walk(appRoot, (n) => n === "page.tsx" || n === "page.ts");
  const routes = new Set();

  for (const file of files) {
    const dir = path.dirname(file);
    const relDir = path.relative(appRoot, dir).split(path.sep);
    const segments = relDir.filter((seg) => seg !== "." && !/^\(.*\)$/.test(seg));
    const route = "/" + segments.join("/");
    routes.add(route === "/" ? "/" : route.replace(/\/+$/, ""));
  }
  return routes;
}

/**
 * @returns {Array<{route: string, kind: string, file: string, line: number}>}
 */
export function scanMenuRouteParity({ backendRoot = BACKEND, frontendRoot = FRONTEND } = {}) {
  const backendRows = scanBackendMenuRoutes(backendRoot);
  const pageRoutes = resolveFrontendPageRoutes(frontendRoot);
  return backendRows.filter((r) => !pageRoutes.has(r.route));
}

// --------------------------------------------------------------------- CLI ----
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const missing = scanMenuRouteParity();
  const pageRoutes = resolveFrontendPageRoutes();
  const backendRows = scanBackendMenuRoutes();
  console.log(`menu route-parity scan: ${backendRows.length} declared routes (menu items + workspace home routes), ${pageRoutes.size} real frontend pages`);
  console.log(`  declared routes with no matching page.tsx: ${missing.length}`);
  for (const m of missing) console.log(`    [${m.kind}] ${m.route}  (${m.file}:${m.line})`);
}

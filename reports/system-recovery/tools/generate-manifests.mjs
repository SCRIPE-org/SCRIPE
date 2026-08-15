#!/usr/bin/env node
/**
 * SCRIPE System Recovery — deterministic contract manifest generator.
 *
 * Extracts, from source only (no live server, no database, no container):
 *   1. Every Host API controller action + its normalized route  -> backend-api-routes.json
 *   2. Every frontend endpoint constant + consuming service/verb -> frontend-endpoints.json
 *   3. The join of the two, classifying every frontend call      -> api-contract-parity.json
 *
 * Usage:  node reports/system-recovery/tools/generate-manifests.mjs
 * Exit 0 always (report generator). The parity GATE is a test, not this script.
 */
import fs from "node:fs";
import path from "node:path";

export const ROOT = path.resolve(import.meta.dirname, "../../..");
export const BACKEND = path.join(ROOT, "SCRIPE-Backend");
export const FRONTEND = path.join(ROOT, "SCRIPE-Frontend");
const OUT = path.join(ROOT, "reports/system-recovery/manifests");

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

const rel = (p) => path.relative(ROOT, p).replace(/\\/g, "/");

/**
 * Mirror of SCRIPE-Backend/src/Host/API/Extensions/SlugifyParameterTransformer.cs,
 * registered globally via RouteTokenTransformerConvention in
 * ServiceExtensions.AddInfrastructureServices. The runtime kebab-cases every
 * [controller]/[action] token, so "VenueProfiles" is served at "venue-profiles".
 * Keep this regex identical to the C# one or the parity gate emits false findings:
 *   [GeneratedRegex("([a-z0-9])([A-Z])")] -> Replace(value, "$1-$2").ToLowerInvariant()
 */
function slugify(value) {
  return value.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

/**
 * Collapse `api/v{version:apiVersion}/x` -> `api/v1/x`; strip regex constraints; lowercase.
 *
 * Also substitutes the ASP.NET Core token-replacement placeholders, which is how the
 * runtime actually builds the route table:
 *   [controller] -> class name minus the trailing "Controller" suffix
 *   [action]     -> action method name
 * Without this, token-routed controllers (the majority here) produce literal
 * "api/v1/[controller]" strings that match nothing and yield false 404 findings.
 */
function normalizeRoute(route, version, controller, action) {
  let r = (route || "").trim().replace(/^\/+|\/+$/g, "");
  r = r.replace(/v\{version:apiVersion\}/gi, `v${(version || "1.0").split(".")[0]}`);
  if (controller) {
    const name = controller.replace(/Controller$/, "");
    r = r.replace(/\[controller\]/gi, slugify(name));
  }
  if (action) r = r.replace(/\[action\]/gi, slugify(action));
  r = r.replace(/\{([A-Za-z0-9_]+)(:[^}]+)?\??\}/g, "{$1}"); // {id:guid} -> {id}
  return r.toLowerCase();
}

// ─────────────────────────── 1. BACKEND ───────────────────────────
const VERB_RE =
  /\[Http(Get|Post|Put|Patch|Delete|Head|Options)(?:\(\s*"([^"]*)"\s*\))?(?:\(\s*\))?\]/;

export function parseControllers(backendRoot = BACKEND) {
  const files = walk(path.join(backendRoot, "src/Host/API/Controllers"), (n) => n.endsWith(".cs"));
  const routes = [];
  const controllers = [];

  for (const file of files) {
    const text = fs.readFileSync(file, "utf8");
    const lines = text.split(/\r?\n/);

    const classIdx = lines.findIndex((l) => /^\s*(public|internal)\s+(sealed\s+)?(partial\s+)?class\s+\w+/.test(l));
    if (classIdx === -1) continue;
    const header = lines.slice(0, classIdx).join("\n");

    const controller = (lines[classIdx].match(/class\s+(\w+)/) || [])[1] || path.basename(file, ".cs");
    const baseRoute = (header.match(/\[Route\(\s*"([^"]+)"\s*\)\]/) || [])[1] || "";
    const version = (header.match(/\[ApiVersion\(\s*"([^"]+)"\s*\)\]/) || [])[1] || "1.0";
    const module = (header.match(/\[BelongsToModule\(\s*"([^"]+)"\s*\)\]/) || [])[1] || null;
    const classAuthorize = /\[Authorize/.test(header);
    const classAllowAnon = /\[AllowAnonymous\]/.test(header);
    const adminOnly = /\[AdminOnly\]/.test(header);
    const rateLimit = (header.match(/\[EnableRateLimiting\(\s*"([^"]+)"\s*\)\]/) || [])[1] || null;

    controllers.push({
      controller, file: rel(file), baseRoute, version, module,
      authorize: classAuthorize, allowAnonymous: classAllowAnon, adminOnly, rateLimiting: rateLimit,
      belongsToModuleMissing: module === null,
    });

    // Walk attribute blocks preceding each public action.
    //
    // Attributes may span multiple lines, e.g.
    //     [ResponseCache(
    //         Duration = 60,
    //         VaryByQueryKeys = ["days"]
    //     )]
    // A naive line-based scan treats the continuation lines as "not an attribute"
    // and clears the pending buffer, which silently discards the [HttpGet] that
    // preceded it and drops the action from the manifest entirely (this produced
    // false "no backend route" findings for 5 of DashboardController's 10 actions).
    // Track bracket depth so a multi-line attribute is accumulated as one unit.
    let pending = [];
    let attrDepth = 0;
    for (let i = classIdx + 1; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();

      const delta = (line.match(/[[(]/g) || []).length - (line.match(/[\])]/g) || []).length;

      if (attrDepth > 0) {
        // Inside an unterminated attribute — append and keep going.
        pending.push({ text: trimmed, line: i + 1 });
        attrDepth += delta;
        if (attrDepth < 0) attrDepth = 0;
        continue;
      }

      if (trimmed.startsWith("[")) {
        pending.push({ text: trimmed, line: i + 1 });
        if (delta > 0) attrDepth = delta; // attribute continues on following lines
        continue;
      }

      const sig = trimmed.match(
        /^public\s+(?:async\s+)?(?:Task<[^>]*>|Task|IActionResult|ActionResult(?:<[^>]*>)?|void|\w+)\s+(\w+)\s*\(/
      );
      if (!sig) { if (trimmed !== "" && !trimmed.startsWith("//") && !trimmed.startsWith("///") && !trimmed.startsWith("*")) pending = []; continue; }

      const attrs = pending.map((p) => p.text).join("\n");
      const verbMatch = attrs.match(VERB_RE);
      if (!verbMatch) { pending = []; continue; }

      const method = verbMatch[1].toUpperCase();
      const actionRoute = verbMatch[2] || "";
      const combined = actionRoute.startsWith("/")
        ? actionRoute
        : [baseRoute, actionRoute].filter(Boolean).join("/");

      // Capture the full parameter list (may span lines) for route-param checks.
      let paramText = trimmed.slice(trimmed.indexOf("("));
      let depth = (paramText.match(/\(/g) || []).length - (paramText.match(/\)/g) || []).length;
      for (let j = i + 1; depth > 0 && j < lines.length && j < i + 25; j++) {
        paramText += " " + lines[j].trim();
        depth += (lines[j].match(/\(/g) || []).length - (lines[j].match(/\)/g) || []).length;
      }

      const normalized = normalizeRoute(combined, version, controller, sig[1]);
      routes.push({
        module, controller, action: sig[1], method, version,
        route: normalized,
        routeParams: [...normalized.matchAll(/\{(\w+)\}/g)].map((m) => m[1]),
        segments: normalized.split("/").length,
        permission: (attrs.match(/\[PermissionRequired\(\s*"([^"]+)"\s*\)\]/) || [])[1] || null,
        requireFeature: (attrs.match(/\[RequireFeature\(\s*"([^"]+)"\s*\)\]/) || [])[1] || null,
        allowAnonymous: /\[AllowAnonymous\]/.test(attrs) || classAllowAnon,
        authorize: classAuthorize && !/\[AllowAnonymous\]/.test(attrs),
        adminOnly,
        rateLimiting: (attrs.match(/\[EnableRateLimiting\(\s*"([^"]+)"\s*\)\]/) || [])[1] || rateLimit,
        fromQuery: /\[FromQuery\]/.test(paramText),
        fromBody: /\[FromBody\]/.test(paramText),
        file: rel(file), line: verbMatch.index !== undefined ? pending[0].line : i + 1,
      });
      pending = [];
    }
  }
  return { controllers, routes };
}

// ─────────────────────────── 2. FRONTEND ───────────────────────────
/** Resolve `${V1}/x` and `${id}` template literals into a comparable URL template. */
function normalizeEndpointTemplate(raw) {
  let t = raw.trim();
  t = t.replace(/\$\{V1\}/g, "/v1").replace(/\$\{V2\}/g, "/v2");
  t = t.replace(/\$\{[^}]+\}/g, "{param}");
  t = t.replace(/^\/+/, "");
  return t.toLowerCase();
}

export function parseEndpointFiles(frontendRoot = FRONTEND) {
  const files = walk(path.join(frontendRoot, "src"), (n) => n.endsWith(".endpoints.ts"));
  const endpoints = [];
  for (const file of files) {
    const text = fs.readFileSync(file, "utf8");
    const lines = text.split(/\r?\n/);
    const constName = (text.match(/export const (\w+_ENDPOINTS)/) || [])[1] || path.basename(file, ".ts");
    // Nested groups (BULK: { DELETE: ... }) must yield the dotted path "BULK.DELETE".
    // Without this, a nested DELETE collides with the top-level DELETE key and the
    // verb attributed to one is wrongly applied to the other's path.
    const stack = [];
    lines.forEach((line, idx) => {
      const open = line.match(/^\s*([A-Z0-9_]+)\s*:\s*\{\s*$/);
      if (open) { stack.push(open[1]); return; }
      if (/^\s*\}\s*,?\s*(?:as const)?\s*;?\s*$/.test(line)) { if (stack.length) stack.pop(); return; }
      // KEY: `...`  |  KEY: (a) => `...`  |  KEY: "..."
      const m = line.match(/^\s*([A-Z0-9_]+)\s*:\s*(?:\([^)]*\)\s*=>\s*)?[`"']([^`"']+)[`"']/);
      if (!m) return;
      endpoints.push({
        constant: constName, key: [...stack, m[1]].join("."),
        raw: m[2], template: normalizeEndpointTemplate(m[2]),
        isFunction: /=>/.test(line),
        file: rel(file), line: idx + 1,
      });
    });
  }
  return endpoints;
}

/** Find which HTTP verb each endpoint key is invoked with, from sibling service files. */
export function parseServiceUsages(frontendRoot = FRONTEND) {
  const files = walk(path.join(frontendRoot, "src"), (n) => /\.(ts|tsx)$/.test(n) && !n.endsWith(".d.ts"));
  const usages = [];
  const VERB_MAP = {
    get: "GET", getPublic: "GET", getBlob: "GET", getWithRetry: "GET",
    post: "POST", postPublic: "POST", postBlob: "POST", postWithRetry: "POST",
    put: "PUT", putWithRetry: "PUT", putWithRefresh: "PUT",
    patch: "PATCH", delete: "DELETE",
  };
  for (const file of files) {
    const text = fs.readFileSync(file, "utf8");
    if (!/_ENDPOINTS\./.test(text)) continue;
    const lines = text.split(/\r?\n/);
    lines.forEach((line, idx) => {
      // api.get<T>(SOME_ENDPOINTS.KEY  |  this.api.post(X_ENDPOINTS.KEY(id), body)
      const call = line.match(
        /\.(get|getPublic|getBlob|getWithRetry|post|postPublic|postBlob|postWithRetry|put|putWithRetry|putWithRefresh|patch|delete)\s*(?:<[^>]*>)?\s*\(\s*([A-Z0-9_]+_ENDPOINTS)\.([A-Z0-9_]+)/
      );
      if (call) {
        usages.push({
          method: VERB_MAP[call[1]], constant: call[2], key: call[3],
          via: call[1], file: rel(file), line: idx + 1,
        });
        return;
      }
      // buildUrl(X_ENDPOINTS.LIST, {...}) then api.get(url) — attribute the verb from a nearby call.
      const built = line.match(/buildUrl\(\s*([A-Z0-9_]+_ENDPOINTS)\.([A-Z0-9_]+)/);
      if (built) {
        const window = lines.slice(idx, Math.min(idx + 12, lines.length)).join("\n");
        const vm = window.match(/\.(get|post|put|patch|delete)\s*(?:<[^>]*>)?\s*\(\s*url/);
        usages.push({
          method: vm ? VERB_MAP[vm[1]] : "GET", constant: built[1], key: built[2],
          via: vm ? `buildUrl+${vm[1]}` : "buildUrl(assumed GET)",
          file: rel(file), line: idx + 1,
        });
      }
    });
  }
  return usages;
}

/** Raw string URLs bypassing the endpoint-constant convention. */
export function findRawUrlCalls(frontendRoot = FRONTEND) {
  const files = walk(path.join(frontendRoot, "src"), (n) => /\.(ts|tsx)$/.test(n));
  const out = [];
  for (const file of files) {
    const text = fs.readFileSync(file, "utf8");
    const lines = text.split(/\r?\n/);
    lines.forEach((line, idx) => {
      const m = line.match(
        /\.(get|post|put|patch|delete)\s*(?:<[^>]*>)?\s*\(\s*[`"'](\/?(?:api\/)?v\d\/[^`"']+)[`"']/
      );
      if (m) out.push({ method: m[1].toUpperCase(), url: m[2], file: rel(file), line: idx + 1 });
      const direct = line.match(/\b(?:fetch|axios)\s*(?:\.\w+)?\s*\(\s*[`"'](\/api\/[^`"']+)[`"']/);
      if (direct) out.push({ method: "DIRECT_HTTP", url: direct[1], file: rel(file), line: idx + 1 });
    });
  }
  return out;
}

// ─────────────────────────── 3. PARITY JOIN ───────────────────────────
/** Frontend template (v1/custom-fields) -> backend comparable (api/v1/custom-fields). */
function toBackendComparable(template) {
  let t = template.replace(/^api\//, "");
  t = t.replace(/\{param\}/g, "{id}");
  return `api/${t}`.replace(/\/+/g, "/");
}
function backendComparable(route) {
  return route.replace(/\{\w+\}/g, "{id}");
}

export function buildParity(backendRoutes, endpoints, usages) {
  const byKey = new Map();
  for (const u of usages) byKey.set(`${u.constant}.${u.key}`, u);

  const index = new Map();
  for (const r of backendRoutes) {
    const k = `${r.method} ${backendComparable(r.route)}`;
    if (!index.has(k)) index.set(k, []);
    index.get(k).push(r);
  }
  const pathOnly = new Map();
  for (const r of backendRoutes) {
    const k = backendComparable(r.route);
    if (!pathOnly.has(k)) pathOnly.set(k, []);
    pathOnly.get(k).push(r);
  }

  const rows = [];
  for (const ep of endpoints) {
    const usage = byKey.get(`${ep.constant}.${ep.key}`);
    const method = usage?.method || null;
    const cmp = toBackendComparable(ep.template);
    const exact = method ? index.get(`${method} ${cmp}`) : null;
    const pathMatches = pathOnly.get(cmp);

    let status, detail;
    if (!method) {
      status = "UNCONSUMED";
      detail = "Endpoint constant declared but no HTTP call found in any service.";
    } else if (exact?.length) {
      status = "MATCH";
      detail = `${exact[0].module ?? "?"}/${exact[0].controller}.${exact[0].action}`;
    } else if (pathMatches?.length) {
      status = "METHOD_MISMATCH";
      detail = `Path exists but only for: ${[...new Set(pathMatches.map((p) => p.method))].join(", ")}`;
    } else {
      status = "NO_BACKEND_ROUTE";
      detail = `No backend action serves ${method} ${cmp} (would 404).`;
    }

    rows.push({
      status, module: exact?.[0]?.module ?? null,
      constant: ep.constant, key: ep.key, method,
      frontendTemplate: ep.template, comparedAs: cmp,
      backend: exact?.[0] ? { controller: exact[0].controller, action: exact[0].action, permission: exact[0].permission, route: exact[0].route } : null,
      detail,
      frontendFile: `${ep.file}:${ep.line}`,
      usageFile: usage ? `${usage.file}:${usage.line}` : null,
      usageVia: usage?.via ?? null,
    });
  }

  const consumed = new Set(
    rows.filter((r) => r.status === "MATCH").map((r) => `${r.method} ${backendComparable(r.backend.route)}`)
  );
  const backendOnly = backendRoutes
    .filter((r) => !consumed.has(`${r.method} ${backendComparable(r.route)}`))
    .map((r) => ({ module: r.module, controller: r.controller, action: r.action, method: r.method, route: r.route, permission: r.permission, allowAnonymous: r.allowAnonymous, file: `${r.file}:${r.line}` }));

  return { rows, backendOnly };
}

// ─────────────────────────── MAIN ───────────────────────────
// Guarded so `import ... from "./generate-manifests.mjs"` (the contract-parity
// guard reuses these parse/join functions live, same convention as
// encrypted-id-guard.mjs importing scan-encrypted-id-boundaries.mjs) never
// triggers this disk-writing report generation as a side effect of the import.
const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename);
if (isMain) {
  fs.mkdirSync(OUT, { recursive: true });
  const stamp = new Date().toISOString();

  const { controllers, routes } = parseControllers();
  const endpoints = parseEndpointFiles();
  const usages = parseServiceUsages();
  const rawUrls = findRawUrlCalls();
  const { rows, backendOnly } = buildParity(routes, endpoints, usages);

  const write = (name, obj) => {
    fs.writeFileSync(path.join(OUT, name), JSON.stringify(obj, null, 2) + "\n", "utf8");
    console.log(`  wrote manifests/${name}`);
  };

  write("backend-api-routes.json", {
    generatedAtUtc: stamp, source: "SCRIPE-Backend/src/Host/API/Controllers/**/*.cs",
    controllerCount: controllers.length, actionCount: routes.length,
    controllers, routes,
  });
  write("frontend-endpoints.json", {
    generatedAtUtc: stamp, source: "SCRIPE-Frontend/src/**/*.endpoints.ts",
    endpointFileCount: new Set(endpoints.map((e) => e.file)).size,
    endpointCount: endpoints.length, usageCount: usages.length,
    rawUrlViolations: rawUrls, endpoints, usages,
  });

  const counts = rows.reduce((a, r) => ((a[r.status] = (a[r.status] || 0) + 1), a), {});
  write("api-contract-parity.json", {
    generatedAtUtc: stamp,
    summary: {
      frontendEndpointsTotal: rows.length, ...counts,
      backendActionsTotal: routes.length,
      backendActionsWithNoFrontendConsumer: backendOnly.length,
      rawUrlViolations: rawUrls.length,
    },
    brokenCalls: rows.filter((r) => r.status === "NO_BACKEND_ROUTE" || r.status === "METHOD_MISMATCH"),
    all: rows, backendOnly,
  });

  console.log("\n─── PARITY SUMMARY ───");
  console.log(`backend controllers : ${controllers.length}`);
  console.log(`backend actions     : ${routes.length}`);
  console.log(`frontend endpoints  : ${rows.length}`);
  for (const [k, v] of Object.entries(counts).sort((a, b) => b[1] - a[1])) console.log(`  ${k.padEnd(18)}: ${v}`);
  console.log(`raw URL violations  : ${rawUrls.length}`);
  console.log(`backend-only actions: ${backendOnly.length}`);
}

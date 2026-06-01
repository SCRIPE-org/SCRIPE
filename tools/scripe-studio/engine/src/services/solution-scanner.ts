// ─── SCRIPE Studio Engine — Solution Scanner ─────────────────────
// Scans the SCRIPE codebase to discover modules, entities, permissions, endpoints

import { readdirSync, existsSync, readFileSync } from "fs";
import { join, basename } from "path";
import type { ModuleInfo, FrontendModuleDetail } from "../types/index.js";

// ─── Frontend Module Entry (for the picker) ──────────────────────
export interface FrontendModuleEntry {
  name: string;           // e.g. "identity", "entitlements", "docs"
  path: string;           // relative path from SCRIPE-Frontend/src/modules/
  subModuleCount: number; // number of subdirectories
  hasIndex: boolean;      // has index.ts barrel file
  hasDi: boolean;         // has di.ts DI container
}

/**
 * Discover ALL frontend module directories, regardless of backend mapping.
 * Used by the UI picker so the user can choose which one maps to a backend module.
 */
export function scanAllFrontendModules(scripeRoot: string): FrontendModuleEntry[] {
  const frontendModulesDir = join(scripeRoot, "SCRIPE-Frontend", "src", "modules");
  if (!existsSync(frontendModulesDir)) return [];

  const result: FrontendModuleEntry[] = [];
  try {
    const entries = readdirSync(frontendModulesDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory() || entry.name.startsWith("_") || entry.name === "node_modules") continue;
      const modDir = join(frontendModulesDir, entry.name);
      let subCount = 0;
      try {
        subCount = readdirSync(modDir, { withFileTypes: true }).filter(e => e.isDirectory() && !e.name.startsWith(".")).length;
      } catch {}

      result.push({
        name: entry.name,
        path: `src/modules/${entry.name}`,
        subModuleCount: subCount,
        hasIndex: existsSync(join(modDir, "index.ts")),
        hasDi: existsSync(join(modDir, "di.ts")),
      });
    }
  } catch {}
  return result.sort((a, b) => a.name.localeCompare(b.name));
}

// ─── Frontend Module Scanner ─────────────────────────────────────

function collectFiles(dir: string, exts: string[]): string[] {
  if (!existsSync(dir)) return [];
  const results: string[] = [];
  try {
    const entries = readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory()) {
        results.push(...collectFiles(fullPath, exts));
      } else if (exts.some(ext => entry.name.endsWith(ext))) {
        results.push(entry.name.replace(/\.(tsx?|jsx?)$/, ""));
      }
    }
  } catch {}
  return results;
}

/**
 * Scan a frontend module for pages, components, hooks, views, and services.
 * Handles both patterns:
 *   - Single-src: modules/{name}/src/presentation/...
 *   - Multi-submodule: modules/{name}/{sub}/src/presentation/...
 */
export function scanFrontendModule(frontendRoot: string, moduleName: string): FrontendModuleDetail | null {
  const lower = moduleName.toLowerCase();
  // Look in both `modules/system/{name}` and `modules/{name}`
  const possiblePaths = [
    join(frontendRoot, "src", "modules", "system", lower),
    join(frontendRoot, "src", "modules", lower),
  ];
  let moduleRoot: string | null = null;
  for (const p of possiblePaths) {
    if (existsSync(p)) { moduleRoot = p; break; }
  }
  if (!moduleRoot) return null;

  // Also scan Next.js app route pages
  const pages: string[] = [];
  const appDir = join(frontendRoot, "src", "app", "(modules)");
  if (existsSync(appDir)) {
    try {
      const appEntries = readdirSync(appDir, { withFileTypes: true });
      for (const entry of appEntries) {
        if (entry.isDirectory() && entry.name.toLowerCase().includes(lower)) {
          pages.push(`/${entry.name}`);
        }
      }
    } catch {}
  }

  const tsExts = [".ts", ".tsx"];
  const allComponents: string[] = [];
  const allHooks: string[] = [];
  const allViews: string[] = [];
  const allServices: string[] = [];

  // Collect from a specific src dir
  function scanSrcDir(srcDir: string, prefix: string) {
    allComponents.push(...collectFiles(join(srcDir, "presentation", "components"), tsExts).map(f => prefix ? `${prefix}/${f}` : f));
    allHooks.push(...collectFiles(join(srcDir, "presentation", "viewmodels"), tsExts).map(f => prefix ? `${prefix}/${f}` : f));
    allViews.push(...collectFiles(join(srcDir, "presentation", "views"), tsExts).map(f => prefix ? `${prefix}/${f}` : f));
    allServices.push(...collectFiles(join(srcDir, "data", "services"), tsExts).map(f => prefix ? `${prefix}/${f}` : f));
  }

  // Pattern 1: Direct src/ under module root
  const directSrc = join(moduleRoot, "src");
  if (existsSync(directSrc)) {
    scanSrcDir(directSrc, "");
  }

  // Pattern 2: Submodules — each subdirectory with its own src/
  try {
    const subEntries = readdirSync(moduleRoot, { withFileTypes: true });
    for (const sub of subEntries) {
      if (!sub.isDirectory() || sub.name === "src" || sub.name === "locales" || sub.name === "node_modules" || sub.name.startsWith(".")) continue;
      const subSrc = join(moduleRoot, sub.name, "src");
      if (existsSync(subSrc)) {
        scanSrcDir(subSrc, sub.name);
      }
    }
  } catch {}

  return {
    pages,
    components: allComponents,
    hooks: allHooks,
    views: allViews,
    services: allServices,
  };
}

/**
 * Discover all SCRIPE backend modules by scanning the Modules directory.
 * @param frontendMappings - Optional map of backend module name → frontend module names[] (one-to-many)
 */
export function scanModules(backendRoot: string, frontendMappings?: Record<string, string[]>): ModuleInfo[] {
  const modulesDir = join(backendRoot, "src", "Modules");
  if (!existsSync(modulesDir)) return [];

  const modules: ModuleInfo[] = [];
  const frontendRoot = join(backendRoot, "..", "SCRIPE-Frontend");

  const entries = readdirSync(modulesDir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;

    const moduleName = entry.name;
    const moduleDir = join(modulesDir, moduleName);

    // Check for domain entities
    const domainEntitiesDir = join(moduleDir, `${moduleName}.Domain`, "Entities");
    const entities: string[] = [];
    if (existsSync(domainEntitiesDir)) {
      const entityFiles = readdirSync(domainEntitiesDir).filter((f) => f.endsWith(".cs"));
      entities.push(...entityFiles.map((f) => basename(f, ".cs")));
    }

    // Check for migrations
    const infraDir = join(moduleDir, `${moduleName}.Infrastructure`);
    let migrationCount = 0;
    const migrationDirs = ["Migrations/SqlServer", "Migrations/Oracle", "Migrations/PostgreSql"];
    for (const mDir of migrationDirs) {
      const fullPath = join(infraDir, mDir);
      if (existsSync(fullPath)) {
        const migFiles = readdirSync(fullPath).filter(
          (f) => f.endsWith(".cs") && !f.includes("Snapshot") && !f.includes("Designer")
        );
        migrationCount = Math.max(migrationCount, migFiles.length);
      }
    }

    // Check layer existence
    const hasBackend =
      existsSync(join(moduleDir, `${moduleName}.Domain`)) ||
      existsSync(join(moduleDir, `${moduleName}.Application`)) ||
      existsSync(join(moduleDir, `${moduleName}.Infrastructure`));

    // Determine which frontend modules to scan:
    // 1. If explicit mappings exist, use those (one-to-many)
    // 2. Otherwise, fall back to name-based matching (single)
    const mappedFrontends = frontendMappings?.[moduleName];

    let hasFrontend = false;
    let mergedFrontend: FrontendModuleDetail | undefined;
    const frontendModuleNames: string[] = [];
    const frontendDetailsMap: Record<string, FrontendModuleDetail> = {};

    if (mappedFrontends && mappedFrontends.length > 0) {
      // Explicit mapping — scan all mapped frontend modules and merge results
      for (const feName of mappedFrontends) {
        if (existsSync(join(frontendRoot, "src", "modules", feName))) {
          const scanned = scanFrontendModule(frontendRoot, feName);
          if (scanned) {
            hasFrontend = true;
            frontendModuleNames.push(feName);
            frontendDetailsMap[feName] = scanned;
            if (!mergedFrontend) {
              mergedFrontend = { ...scanned };
            } else {
              mergedFrontend.pages.push(...scanned.pages);
              mergedFrontend.components.push(...scanned.components);
              mergedFrontend.hooks.push(...scanned.hooks);
              mergedFrontend.views.push(...scanned.views);
              mergedFrontend.services.push(...scanned.services);
            }
          }
        }
      }
    } else {
      // Fallback: name-based matching
      const nameMatch =
        existsSync(join(frontendRoot, "src", "modules", "system", moduleName.toLowerCase())) ||
        existsSync(join(frontendRoot, "src", "modules", moduleName.toLowerCase()));
      if (nameMatch) {
        hasFrontend = true;
        const scanned = scanFrontendModule(frontendRoot, moduleName);
        if (scanned) mergedFrontend = scanned;
      }
    }

    modules.push({
      name: moduleName,
      hasBackend,
      hasFrontend,
      entityCount: entities.length,
      entities,
      migrationCount,
      pendingMigrations: 0,
      frontend: mergedFrontend,
      frontendModuleNames: frontendModuleNames.length > 0 ? frontendModuleNames : undefined,
      frontendDetailsMap: Object.keys(frontendDetailsMap).length > 0 ? frontendDetailsMap : undefined,
    });
  }

  return modules;
}

/**
 * Scan for permissions defined in the PermissionSeeder
 */
export interface PermissionDef {
  resource: string;
  action: string;
  key: string;
  category?: string;
  nameEn?: string;
}

export function scanPermissions(backendRoot: string): PermissionDef[] {
  const seederPath = join(
    backendRoot,
    "src",
    "Modules",
    "Identity",
    "Identity.Infrastructure",
    "Persistence",
    "Seeding",
    "PermissionSeeder.cs"
  );

  if (!existsSync(seederPath)) return [];

  const content = readFileSync(seederPath, "utf-8");
  const permissions: PermissionDef[] = [];
  const seen = new Set<string>();

  // Match multiline P("resource", "action", "descEn", "descAr", "category", "nameEn", ...)
  // The real P() calls span multiple lines with indentation
  const regex = /P\(\s*"([^"]+)"\s*,\s*"([^"]+)"\s*,\s*"([^"]*)"\s*,\s*"([^"]*)"\s*,\s*"([^"]*)"\s*,\s*"([^"]*)"/gs;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(content)) !== null) {
    const resource = match[1];
    const action = match[2];
    const category = match[5];
    const nameEn = match[6];
    const key = `${resource}.${action}`;

    if (!seen.has(key)) {
      seen.add(key);
      permissions.push({ resource, action, key, category, nameEn });
    }
  }

  return permissions.sort((a, b) => a.key.localeCompare(b.key));
}

/**
 * Scan for API endpoints by reading controllers
 */
export function scanEndpoints(backendRoot: string): Array<{ method: string; route: string; controller: string }> {
  const controllersDir = join(backendRoot, "src", "Host", "API", "Controllers");
  if (!existsSync(controllersDir)) return [];

  const endpoints: Array<{ method: string; route: string; controller: string }> = [];

  // Recursive scan for controller files
  function scanDir(dir: string) {
    if (!existsSync(dir)) return;
    const entries = readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory()) {
        scanDir(join(dir, entry.name));
      } else if (entry.name.endsWith("Controller.cs")) {
        const content = readFileSync(join(dir, entry.name), "utf-8");
        const controllerName = basename(entry.name, ".cs");

        // Extract route prefix
        const routeMatch = content.match(/\[Route\("([^"]+)"\)\]/);
        const routePrefix = routeMatch?.[1]?.replace("[controller]", controllerName.replace("Controller", "").toLowerCase()) ?? "";

        // Extract HTTP methods
        const httpMethods = [
          { pattern: /\[HttpGet(?:\("([^"]*)"\))?\]/g, method: "GET" },
          { pattern: /\[HttpPost(?:\("([^"]*)"\))?\]/g, method: "POST" },
          { pattern: /\[HttpPut(?:\("([^"]*)"\))?\]/g, method: "PUT" },
          { pattern: /\[HttpDelete(?:\("([^"]*)"\))?\]/g, method: "DELETE" },
          { pattern: /\[HttpPatch(?:\("([^"]*)"\))?\]/g, method: "PATCH" },
        ];

        for (const { pattern, method } of httpMethods) {
          const matches = content.matchAll(pattern);
          for (const match of matches) {
            const subRoute = match[1] ?? "";
            const fullRoute = `/${routePrefix}${subRoute ? "/" + subRoute : ""}`.replace(/\/+/g, "/");
            endpoints.push({ method, route: fullRoute, controller: controllerName });
          }
        }
      }
    }
  }

  scanDir(controllersDir);
  return endpoints;
}

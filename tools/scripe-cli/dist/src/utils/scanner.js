/**
 * Shared CLI Scanner Utility
 * Directory/file scanning helpers for module discovery and resource listing.
 */
import { readdirSync, existsSync, readFileSync, statSync } from "fs";
import { join } from "path";
/**
 * Discover all modules (backend + frontend)
 */
export function discoverModules(config) {
    const modules = new Map();
    // Scan backend modules
    if (existsSync(config.paths.backend.modulesDir)) {
        for (const dir of readdirSync(config.paths.backend.modulesDir, { withFileTypes: true })) {
            if (!dir.isDirectory())
                continue;
            const name = dir.name;
            const modPath = join(config.paths.backend.modulesDir, name);
            const entities = scanEntities(modPath);
            modules.set(name.toLowerCase(), {
                name,
                hasBackend: true,
                hasFrontend: false,
                entities,
                backendPath: modPath,
            });
        }
    }
    // Scan frontend modules
    if (existsSync(config.paths.frontend.modulesDir)) {
        for (const dir of readdirSync(config.paths.frontend.modulesDir, { withFileTypes: true })) {
            if (!dir.isDirectory() || dir.name.startsWith("_"))
                continue;
            const name = dir.name;
            const key = name.toLowerCase();
            const existing = modules.get(key);
            if (existing) {
                existing.hasFrontend = true;
                existing.frontendPath = join(config.paths.frontend.modulesDir, name);
            }
            else {
                modules.set(key, {
                    name,
                    hasBackend: false,
                    hasFrontend: true,
                    entities: [],
                    frontendPath: join(config.paths.frontend.modulesDir, name),
                });
            }
        }
    }
    return Array.from(modules.values()).sort((a, b) => a.name.localeCompare(b.name));
}
/**
 * Scan entities in a backend module
 */
function scanEntities(modulePath) {
    const domainEntities = join(modulePath, `${getLastSegment(modulePath)}.Domain`, "Entities");
    if (!existsSync(domainEntities))
        return [];
    return readdirSync(domainEntities)
        .filter((f) => f.endsWith(".cs") && !f.startsWith("I"))
        .map((f) => f.replace(".cs", ""));
}
/**
 * Scan Next.js route pages
 */
export function scanRoutes(appDir, prefix = "") {
    const routes = [];
    if (!existsSync(appDir))
        return routes;
    for (const entry of readdirSync(appDir, { withFileTypes: true })) {
        if (entry.isDirectory()) {
            const segment = entry.name.startsWith("(") ? "" : entry.name;
            const newPrefix = segment ? `${prefix}/${segment}` : prefix;
            routes.push(...scanRoutes(join(appDir, entry.name), newPrefix));
        }
        else if (entry.name === "page.tsx" || entry.name === "page.ts") {
            routes.push(prefix || "/");
        }
    }
    return routes;
}
/**
 * Scan permissions from permissions.ts
 */
export function scanPermissions(coreDir) {
    const permFile = join(coreDir, "common", "types", "permissions.ts");
    if (!existsSync(permFile))
        return [];
    const content = readFileSync(permFile, "utf-8");
    const matches = content.match(/"[a-z_]+\.[a-z_]+"/g);
    return matches ? matches.map((m) => m.replace(/"/g, "")) : [];
}
/**
 * Scan controllers for API endpoints
 */
export function scanEndpoints(hostDir) {
    const endpoints = [];
    const controllersDir = join(hostDir, "Controllers");
    if (!existsSync(controllersDir))
        return endpoints;
    const walk = (dir) => {
        for (const entry of readdirSync(dir, { withFileTypes: true })) {
            if (entry.isDirectory()) {
                walk(join(dir, entry.name));
            }
            else if (entry.name.endsWith("Controller.cs")) {
                const content = readFileSync(join(dir, entry.name), "utf-8");
                const controllerName = entry.name.replace(".cs", "");
                const routeMatch = content.match(/\[Route\("([^"]+)"\)\]/);
                const baseRoute = routeMatch ? routeMatch[1] : "api/[controller]";
                const httpMethods = content.matchAll(/\[(Http(Get|Post|Put|Delete|Patch))(?:\("([^"]*)")?\)]/g);
                for (const match of httpMethods) {
                    const method = match[2].toUpperCase();
                    const sub = match[3] || "";
                    const fullPath = sub ? `${baseRoute}/${sub}` : baseRoute;
                    endpoints.push({ method, path: fullPath, controller: controllerName });
                }
            }
        }
    };
    walk(controllersDir);
    return endpoints;
}
/**
 * Scan middleware files
 */
export function scanMiddleware(hostDir) {
    const middlewareDir = join(hostDir, "Middleware");
    if (!existsSync(middlewareDir))
        return [];
    return readdirSync(middlewareDir)
        .filter((f) => f.endsWith(".cs"))
        .map((f) => f.replace(".cs", ""));
}
/**
 * Scan background jobs
 */
export function scanBackgroundJobs(modulesDir) {
    const jobs = [];
    if (!existsSync(modulesDir))
        return jobs;
    for (const dir of readdirSync(modulesDir, { withFileTypes: true })) {
        if (!dir.isDirectory())
            continue;
        const bgDir = join(modulesDir, dir.name, `${dir.name}.Infrastructure`, "BackgroundJobs");
        if (existsSync(bgDir)) {
            for (const f of readdirSync(bgDir).filter((f) => f.endsWith(".cs"))) {
                jobs.push({ module: dir.name, job: f.replace(".cs", "") });
            }
        }
    }
    return jobs;
}
/**
 * Scan domain events
 */
export function scanDomainEvents(modulesDir) {
    const events = [];
    if (!existsSync(modulesDir))
        return events;
    for (const dir of readdirSync(modulesDir, { withFileTypes: true })) {
        if (!dir.isDirectory())
            continue;
        const eventsDir = join(modulesDir, dir.name, `${dir.name}.Domain`, "Events");
        if (existsSync(eventsDir)) {
            for (const f of readdirSync(eventsDir).filter((f) => f.endsWith(".cs"))) {
                events.push({ module: dir.name, event: f.replace(".cs", "") });
            }
        }
    }
    return events;
}
/**
 * Scan seeders
 */
export function scanSeeders(modulesDir, hostDir) {
    const seeders = [];
    // Host-level seeders
    const hostSeedDir = join(hostDir, "Persistence");
    if (existsSync(hostSeedDir)) {
        for (const f of readdirSync(hostSeedDir).filter((f) => f.endsWith("Seeder.cs"))) {
            seeders.push({ location: "Host", name: f.replace(".cs", "") });
        }
    }
    // Module-level seeders
    if (existsSync(modulesDir)) {
        for (const dir of readdirSync(modulesDir, { withFileTypes: true })) {
            if (!dir.isDirectory())
                continue;
            const seedDir = join(modulesDir, dir.name, `${dir.name}.Infrastructure`, "Persistence", "Seeding");
            if (existsSync(seedDir)) {
                for (const f of readdirSync(seedDir).filter((f) => f.endsWith("Seeder.cs"))) {
                    seeders.push({ location: dir.name, name: f.replace(".cs", "") });
                }
            }
        }
    }
    return seeders;
}
/**
 * Calculate directory size recursively
 */
export function dirSize(dirPath) {
    if (!existsSync(dirPath))
        return 0;
    let total = 0;
    try {
        for (const entry of readdirSync(dirPath, { withFileTypes: true })) {
            const full = join(dirPath, entry.name);
            if (entry.isDirectory()) {
                total += dirSize(full);
            }
            else {
                try {
                    total += statSync(full).size;
                }
                catch { /* skip */ }
            }
        }
    }
    catch { /* skip unreadable */ }
    return total;
}
/**
 * Count files recursively matching a pattern
 */
export function countFiles(dirPath, ext) {
    if (!existsSync(dirPath))
        return 0;
    let count = 0;
    try {
        for (const entry of readdirSync(dirPath, { withFileTypes: true })) {
            if (entry.isDirectory()) {
                count += countFiles(join(dirPath, entry.name), ext);
            }
            else if (entry.name.endsWith(ext)) {
                count++;
            }
        }
    }
    catch { /* skip */ }
    return count;
}
function getLastSegment(p) {
    return p.split(/[/\\]/).filter(Boolean).pop() ?? "";
}
/**
 * Get frontend module submodules (e.g., system's 20 submodules)
 */
export function scanSubmodules(modulePath) {
    if (!existsSync(modulePath))
        return [];
    return readdirSync(modulePath, { withFileTypes: true })
        .filter((e) => e.isDirectory() && !e.name.startsWith("_") && !e.name.startsWith("."))
        .map((e) => e.name);
}
//# sourceMappingURL=scanner.js.map
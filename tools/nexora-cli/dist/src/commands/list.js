/**
 * nexora list — Resource discovery (modules, features, routes, permissions, etc.)
 */
import chalk from "chalk";
import { loadConfig } from "../config/nexora-config.js";
import * as print from "../utils/printer.js";
import * as scan from "../utils/scanner.js";
export async function listCommand(type, target, opts) {
    const config = loadConfig();
    const handlers = {
        modules: () => listModules(config, opts),
        features: () => listFeatures(config, target, opts),
        routes: () => listRoutes(config, opts),
        permissions: () => listPermissions(config, opts),
        endpoints: () => listEndpoints(config, opts),
        events: () => listEvents(config, opts),
        migrations: () => { console.log(chalk.yellow("Use: nexora db status --all")); },
        seeders: () => listSeeders(config, opts),
        middleware: () => listMiddleware(config, opts),
        "bg-jobs": () => listBgJobs(config, opts),
    };
    const handler = handlers[type];
    if (!handler) {
        console.error(chalk.red(`Unknown type: ${type}`));
        console.log(`Available: ${Object.keys(handlers).join(", ")}`);
        process.exit(1);
    }
    handler();
}
function listModules(config, opts) {
    const modules = scan.discoverModules(config);
    if (opts?.json) {
        console.log(JSON.stringify(modules, null, 2));
        return;
    }
    print.header("Modules", "📦");
    print.table(["Module", "Backend", "Frontend", "Entities"], modules.map((m) => [
        chalk.bold(m.name),
        m.hasBackend ? chalk.green("✅") : chalk.dim("—"),
        m.hasFrontend ? chalk.green("✅") : chalk.dim("—"),
        m.entities.length > 0 ? String(m.entities.length) : chalk.dim("0"),
    ]));
    console.log(`\n  ${chalk.dim(`Total: ${modules.length} modules`)}`);
}
function listFeatures(config, module, opts) {
    if (!module) {
        console.error(chalk.red("Usage: nexora list features <module>"));
        process.exit(1);
    }
    const modules = scan.discoverModules(config);
    const mod = modules.find((m) => m.name.toLowerCase() === module.toLowerCase());
    if (!mod) {
        console.error(chalk.red(`Module not found: ${module}`));
        process.exit(1);
    }
    if (opts?.json) {
        console.log(JSON.stringify(mod.entities, null, 2));
        return;
    }
    print.header(`Features — ${mod.name}`, "🔧");
    if (mod.entities.length === 0) {
        console.log(chalk.dim("  No entities found"));
    }
    else {
        print.bulletList(mod.entities.map((e) => chalk.white(e)));
    }
    console.log(`\n  ${chalk.dim(`Total: ${mod.entities.length} entities`)}`);
}
function listRoutes(config, opts) {
    const routes = scan.scanRoutes(config.paths.frontend.appDir);
    if (opts?.json) {
        console.log(JSON.stringify(routes, null, 2));
        return;
    }
    print.header("Routes", "🗺️");
    for (const route of routes.sort()) {
        console.log(`  ${chalk.dim("GET")} ${chalk.white(route || "/")}`);
    }
    console.log(`\n  ${chalk.dim(`Total: ${routes.length} pages`)}`);
}
function listPermissions(config, opts) {
    const perms = scan.scanPermissions(config.paths.frontend.coreDir);
    if (opts?.json) {
        console.log(JSON.stringify(perms, null, 2));
        return;
    }
    print.header("Permissions", "🔐");
    for (const p of perms.sort()) {
        const [category, action] = p.split(".");
        console.log(`  ${chalk.cyan(category)}${chalk.dim(".")}${chalk.white(action)}`);
    }
    console.log(`\n  ${chalk.dim(`Total: ${perms.length} permissions`)}`);
}
function listEndpoints(config, opts) {
    const endpoints = scan.scanEndpoints(config.paths.backend.hostDir);
    if (opts?.json) {
        console.log(JSON.stringify(endpoints, null, 2));
        return;
    }
    print.header("API Endpoints", "🌐");
    const colors = {
        GET: chalk.green, POST: chalk.yellow, PUT: chalk.blue, DELETE: chalk.red, PATCH: chalk.magenta,
    };
    for (const ep of endpoints) {
        const method = (colors[ep.method] || chalk.white)(ep.method.padEnd(7));
        console.log(`  ${method} ${chalk.white(ep.path)} ${chalk.dim(`← ${ep.controller}`)}`);
    }
    console.log(`\n  ${chalk.dim(`Total: ${endpoints.length} endpoints`)}`);
}
function listEvents(config, opts) {
    const events = scan.scanDomainEvents(config.paths.backend.modulesDir);
    if (opts?.json) {
        console.log(JSON.stringify(events, null, 2));
        return;
    }
    print.header("Domain Events", "⚡");
    for (const ev of events) {
        console.log(`  ${chalk.dim(ev.module)} → ${chalk.white(ev.event)}`);
    }
    console.log(`\n  ${chalk.dim(`Total: ${events.length} events`)}`);
}
function listSeeders(config, opts) {
    const seeders = scan.scanSeeders(config.paths.backend.modulesDir, config.paths.backend.hostDir);
    if (opts?.json) {
        console.log(JSON.stringify(seeders, null, 2));
        return;
    }
    print.header("Database Seeders", "🌱");
    for (const s of seeders) {
        console.log(`  ${chalk.dim(s.location)} → ${chalk.white(s.name)}`);
    }
    console.log(`\n  ${chalk.dim(`Total: ${seeders.length} seeders`)}`);
}
function listMiddleware(config, opts) {
    const mw = scan.scanMiddleware(config.paths.backend.hostDir);
    if (opts?.json) {
        console.log(JSON.stringify(mw, null, 2));
        return;
    }
    print.header("Middleware", "🔗");
    print.bulletList(mw.map((m) => chalk.white(m)));
    console.log(`\n  ${chalk.dim(`Total: ${mw.length} middleware`)}`);
}
function listBgJobs(config, opts) {
    const jobs = scan.scanBackgroundJobs(config.paths.backend.modulesDir);
    if (opts?.json) {
        console.log(JSON.stringify(jobs, null, 2));
        return;
    }
    print.header("Background Jobs", "⏰");
    for (const j of jobs) {
        console.log(`  ${chalk.dim(j.module)} → ${chalk.white(j.job)}`);
    }
    console.log(`\n  ${chalk.dim(`Total: ${jobs.length} jobs`)}`);
}
//# sourceMappingURL=list.js.map
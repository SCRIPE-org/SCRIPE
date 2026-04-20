/**
 * nexora start — Start production servers
 *
 * nexora start frontend              → next start
 * nexora start frontend --published  → (same — Next.js uses .next/)
 * nexora start backend               → dotnet run --configuration Release
 * nexora start backend --published   → dotnet <Host>.dll from published output
 * nexora start all                   → both concurrently
 */
import { existsSync, readdirSync, readFileSync } from "fs";
import { join } from "path";
import chalk from "chalk";
import { loadConfig } from "../config/nexora-config.js";
import { spawnPrefixed, cleanEnv } from "../utils/runner.js";
import { openBrowser } from "../utils/open-browser.js";
import * as print from "../utils/printer.js";
import { spawn } from "child_process";
/**
 * Resolve frontend port: CLI flag → config scanning → env → fallback 3000
 */
function resolveFrontendPort(overridePort) {
    if (overridePort)
        return overridePort;
    // Try to read from frontend .env files
    const config = loadConfig();
    const envPath = join(config.paths.frontend.root, ".env");
    const envLocalPath = join(config.paths.frontend.root, ".env.local");
    for (const path of [envLocalPath, envPath]) {
        if (existsSync(path)) {
            try {
                const content = readFileSync(path, "utf-8");
                const match = content.match(/^PORT=(\d+)/m);
                if (match)
                    return match[1];
            }
            catch { /* ignore */ }
        }
    }
    return process.env.PORT ?? "3000";
}
export async function startCommand(target, opts) {
    const config = loadConfig();
    const port = resolveFrontendPort(opts.port);
    const noBrowser = opts.browser === false;
    if (!["frontend", "backend", "all"].includes(target)) {
        console.error(chalk.red(`❌ Unknown target "${target}". Use: frontend | backend | all`));
        process.exit(1);
    }
    if (target === "all") {
        print.header("Starting Production Servers", "🚀");
        const children = [];
        // Backend
        const beLabel = opts.published ? "Published DLL" : "dotnet run (Release)";
        console.log(chalk.green(`  [BE] `) + chalk.dim(beLabel));
        if (opts.published) {
            const publishDir = join(config.paths.backend.hostDir, "bin", "Release");
            const dllName = findPublishedDll(publishDir);
            if (!dllName) {
                console.error(chalk.red("  ✗ No published output found. Run `nexora build backend` first."));
                process.exit(1);
            }
            children.push(spawnPrefixed("dotnet", [dllName], {
                cwd: publishDir,
                prefix: "BE",
                color: chalk.green,
            }));
        }
        else {
            children.push(spawnPrefixed("dotnet", ["run", "--configuration", "Release"], {
                cwd: config.paths.backend.hostDir,
                prefix: "BE",
                color: chalk.green,
            }));
        }
        // Frontend
        console.log(chalk.blue(`  [FE] `) + chalk.dim(`next start -p ${port}`));
        if (!existsSync(join(config.paths.frontend.root, ".next"))) {
            console.error(chalk.red("  ✗ Frontend not built. Run `nexora build frontend` first."));
            process.exit(1);
        }
        children.push(spawnPrefixed("pnpm", ["start", "-p", port], {
            cwd: config.paths.frontend.root,
            prefix: "FE",
            color: chalk.blue,
        }));
        console.log(chalk.dim(`\n  Press Ctrl+C to stop both servers\n`));
        // Auto-open browser
        if (!noBrowser) {
            setTimeout(() => {
                console.log(chalk.cyan(`  🌐 Opening http://localhost:${port}...\n`));
                openBrowser(`http://localhost:${port}`);
            }, 5000);
        }
        // Graceful shutdown
        const cleanup = () => {
            console.log(chalk.yellow("\n\n  Stopping servers..."));
            for (const child of children) {
                try {
                    child.kill("SIGTERM");
                }
                catch { /* ignore */ }
            }
            setTimeout(() => process.exit(0), 2000);
        };
        process.on("SIGINT", cleanup);
        process.on("SIGTERM", cleanup);
        await Promise.race(children.map((c) => new Promise((resolve) => c.on("close", resolve))));
        cleanup();
        return;
    }
    // ─── Single target ──────────────────────────────────────────────
    if (target === "frontend") {
        if (!existsSync(join(config.paths.frontend.root, ".next"))) {
            console.error(chalk.red("❌ Frontend not built. Run `nexora build frontend` first."));
            process.exit(1);
        }
        print.header("Starting Frontend (Production)", "🚀");
        console.log(chalk.dim(`  Port: ${port}`));
        console.log(chalk.dim(`  Dir:  ${config.paths.frontend.root}\n`));
        if (!noBrowser) {
            setTimeout(() => {
                console.log(chalk.cyan(`  🌐 Opening http://localhost:${port}...\n`));
                openBrowser(`http://localhost:${port}`);
            }, 3000);
        }
        const fe = spawn("pnpm", ["start", "-p", port], {
            cwd: config.paths.frontend.root,
            stdio: "inherit",
            shell: true,
            env: cleanEnv(),
        });
        fe.on("error", (err) => {
            console.error(chalk.red("Failed to start frontend:"), err.message);
            process.exit(1);
        });
        await new Promise((resolve) => fe.on("close", resolve));
        return;
    }
    if (target === "backend") {
        print.header("Starting Backend (Production)", "🚀");
        if (opts.published) {
            const publishDir = join(config.paths.backend.hostDir, "bin", "Release");
            const dllName = findPublishedDll(publishDir);
            if (!dllName) {
                console.error(chalk.red("❌ No published output found."));
                console.log(chalk.dim("  Run `nexora build backend` or `dotnet publish` first."));
                process.exit(1);
            }
            console.log(chalk.dim(`  Mode: Published DLL (${dllName})`));
            console.log(chalk.dim(`  Dir:  ${publishDir}\n`));
            const be = spawn("dotnet", [dllName], {
                cwd: publishDir,
                stdio: "inherit",
                shell: true,
                env: cleanEnv(),
            });
            be.on("error", (err) => {
                console.error(chalk.red("Failed to start backend:"), err.message);
                process.exit(1);
            });
            await new Promise((resolve) => be.on("close", resolve));
        }
        else {
            console.log(chalk.dim(`  Mode: dotnet run --configuration Release`));
            console.log(chalk.dim(`  Dir:  ${config.paths.backend.hostDir}\n`));
            const be = spawn("dotnet", ["run", "--configuration", "Release"], {
                cwd: config.paths.backend.hostDir,
                stdio: "inherit",
                shell: true,
                env: cleanEnv(),
            });
            be.on("error", (err) => {
                console.error(chalk.red("Failed to start backend:"), err.message);
                process.exit(1);
            });
            await new Promise((resolve) => be.on("close", resolve));
        }
    }
}
/**
 * Find a published DLL in the Release output directory.
 * Looks for API.dll or the first .dll that matches the project name.
 */
function findPublishedDll(publishDir) {
    if (!existsSync(publishDir))
        return null;
    // Walk into the first netX.0 subfolder
    try {
        const entries = readdirSync(publishDir);
        const netFolder = entries.find((e) => e.startsWith("net"));
        const targetDir = netFolder ? join(publishDir, netFolder) : publishDir;
        if (!existsSync(targetDir))
            return null;
        const files = readdirSync(targetDir);
        // Prefer API.dll (default host project name)
        if (files.includes("API.dll"))
            return join(targetDir, "API.dll");
        // Fallback: first .dll that's not a framework DLL
        const dll = files.find((f) => f.endsWith(".dll") && !f.startsWith("Microsoft.") && !f.startsWith("System."));
        return dll ? join(targetDir, dll) : null;
    }
    catch {
        return null;
    }
}
//# sourceMappingURL=start.js.map
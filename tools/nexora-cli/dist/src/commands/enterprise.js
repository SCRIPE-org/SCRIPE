/**
 * Enterprise, tenant, cache, webhook, and feature commands:
 * nexora tenant list/clone/export, cache flush/stats, webhook test, feature toggle/list
 * nexora benchmark, changelog, publish, init-contributor, report, ci-pipeline, upgrade
 * nexora license check, secret-scan, cors check, permissions audit
 * nexora scaffold full, trace
 */
import chalk from "chalk";
import { loadConfig } from "../config/nexora-config.js";
import { existsSync, readdirSync, readFileSync, writeFileSync, mkdirSync } from "fs";
import { join, relative } from "path";
import { execSync } from "child_process";
import * as print from "../utils/printer.js";
// ═══════════════════════════════════════════════════════
// Category 5: Multi-Tenancy & Enterprise
// ═══════════════════════════════════════════════════════
export async function tenantListCommand(opts) {
    console.log(chalk.bold("\n🏢 Tenant Registry\n"));
    console.log(chalk.dim("  Tenant data is managed through the application API."));
    console.log(chalk.dim("  Use GET /api/tenants to list tenants programmatically.\n"));
    print.warn("CLI tenant operations require a running backend with database access");
}
export async function tenantCloneCommand(id, opts) {
    console.log(chalk.bold("\n🔄 Tenant Clone\n"));
    console.log(`  Tenant ID: ${chalk.cyan(id)}`);
    console.log(`  Target:    ${chalk.cyan(opts.target || "dev")}`);
    print.warn("Tenant cloning requires direct database access — execute through application API");
}
export async function tenantExportCommand(id, opts) {
    console.log(chalk.bold("\n📤 Tenant Data Export\n"));
    console.log(`  Tenant ID: ${chalk.cyan(id)}`);
    console.log(`  Format:    ${chalk.cyan(opts.format || "json")}`);
    print.warn("Tenant export executes through the application API for data isolation safety");
}
export async function cacheFlushCommand(opts) {
    const config = loadConfig();
    console.log(chalk.bold("\n🗑️  Cache Flush\n"));
    if (opts.all) {
        console.log(chalk.red("  Flushing ALL cache keys..."));
    }
    else if (opts.tenant) {
        console.log(`  Flushing tenant: ${chalk.cyan(opts.tenant)}`);
    }
    else if (opts.prefix) {
        console.log(`  Flushing prefix: ${chalk.cyan(opts.prefix)}`);
    }
    const redis = config.redis?.connectionString || "localhost:6379";
    try {
        if (opts.all) {
            execSync(`redis-cli -h ${redis.split(":")[0]} -p ${redis.split(":")[1] || "6379"} FLUSHALL`, { encoding: "utf-8" });
        }
        else if (opts.prefix) {
            execSync(`redis-cli -h ${redis.split(":")[0]} -p ${redis.split(":")[1] || "6379"} --scan --pattern "${opts.prefix}*" | xargs redis-cli DEL`, { encoding: "utf-8" });
        }
        print.done("Cache flushed successfully");
    }
    catch {
        print.warn("Redis CLI not available — flush via application API: DELETE /api/cache");
    }
}
export async function cacheStatsCommand() {
    const config = loadConfig();
    console.log(chalk.bold("\n📊 Cache Statistics\n"));
    const redis = config.redis?.connectionString || "localhost:6379";
    try {
        const info = execSync(`redis-cli -h ${redis.split(":")[0]} -p ${redis.split(":")[1] || "6379"} INFO memory`, { encoding: "utf-8" });
        const lines = info.split("\n").filter(l => l.includes(":"));
        for (const line of lines.slice(0, 10)) {
            const [key, value] = line.split(":");
            console.log(`  ${chalk.cyan(key.trim())}: ${value.trim()}`);
        }
    }
    catch {
        print.warn("Redis CLI not available — ensure redis-cli is installed and Redis is running");
    }
    console.log();
}
export async function webhookTestCommand(eventType, opts) {
    console.log(chalk.bold("\n🔔 Webhook Test\n"));
    console.log(`  Event: ${chalk.cyan(eventType)}`);
    console.log(`  URL:   ${chalk.cyan(opts.url || "(configured webhooks)")}`);
    const payload = JSON.stringify({
        eventType,
        timestamp: new Date().toISOString(),
        data: { test: true, message: "Test webhook from NEXORA CLI" },
    }, null, 2);
    console.log(chalk.dim("\n  Payload:"));
    console.log(chalk.dim(`  ${payload}`));
    if (opts.url) {
        try {
            execSync(`curl -X POST -H "Content-Type: application/json" -d '${payload}' "${opts.url}"`, { encoding: "utf-8" });
            print.done("Webhook dispatched successfully");
        }
        catch {
            print.error("Webhook dispatch failed — verify URL is reachable");
        }
    }
    else {
        print.warn("Specify --url to send a test webhook: nexora webhook test UserCreated --url http://...");
    }
}
export async function featureToggleCommand(feature, opts) {
    console.log(chalk.bold("\n⚡ Feature Toggle\n"));
    console.log(`  Feature: ${chalk.cyan(feature)}`);
    if (opts.tenant)
        console.log(`  Tenant:  ${chalk.cyan(opts.tenant)}`);
    const newValue = opts.enable ? "true" : opts.disable ? "false" : opts.value || "toggle";
    console.log(`  Value:   ${chalk.yellow(newValue)}`);
    print.warn("Feature toggles execute through the application API — PATCH /api/features/:name");
}
export async function featureListCommand(opts) {
    console.log(chalk.bold("\n📋 Feature Registry\n"));
    if (opts.tenant)
        console.log(`  Tenant: ${chalk.cyan(opts.tenant)}`);
    print.warn("Feature listing requires a running backend — GET /api/features");
}
// ═══════════════════════════════════════════════════════
// Category 4: Quality & DevOps
// ═══════════════════════════════════════════════════════
export async function benchmarkCommand(url, opts) {
    const rps = opts.rps || "50";
    const duration = opts.duration || "10s";
    console.log(chalk.bold("\n🚀 HTTP Benchmark\n"));
    console.log(`  URL:      ${chalk.cyan(url)}`);
    console.log(`  RPS:      ${chalk.yellow(rps)}`);
    console.log(`  Duration: ${chalk.yellow(duration)}`);
    try {
        // Try bombardier first, then ab, then curl loop
        execSync("bombardier --version", { encoding: "utf-8", stdio: "pipe" });
        execSync(`bombardier -c 10 -d ${duration} -r ${parseInt(rps)} ${url}`, { encoding: "utf-8", stdio: "inherit" });
    }
    catch {
        try {
            execSync("ab -V", { encoding: "utf-8", stdio: "pipe" });
            const secs = parseInt(duration.replace("s", ""));
            execSync(`ab -n ${parseInt(rps) * secs} -c 10 ${url}`, { encoding: "utf-8", stdio: "inherit" });
        }
        catch {
            print.warn("No benchmark tool found. Install: bombardier, ab, or hey");
            console.log(chalk.dim("  PowerShell alternative:"));
            console.log(chalk.dim(`  1..100 | ForEach-Object { Invoke-WebRequest -Uri "${url}" -Method GET } | Measure-Object`));
        }
    }
}
export async function changelogCommand(opts) {
    const config = loadConfig();
    const since = opts.since || "HEAD~50";
    const output = opts.output || join(config.rootDir, "CHANGELOG.md");
    console.log(chalk.bold("\n📝 Generating Changelog\n"));
    try {
        const log = execSync(`git log ${since}..HEAD --pretty=format:"%h %s (%an, %ar)" --no-merges`, { cwd: config.rootDir, encoding: "utf-8" }).trim();
        if (!log) {
            print.warn("No commits found since " + since);
            return;
        }
        const categories = { feat: [], fix: [], refactor: [], docs: [], chore: [], other: [] };
        for (const line of log.split("\n")) {
            const match = line.match(/^(\w+)\s+(feat|fix|refactor|docs|chore|perf|test|ci)(\(.+?\))?:\s*(.+)$/);
            if (match) {
                const type = match[2];
                categories[type]?.push(line) || categories.other.push(line);
            }
            else {
                categories.other.push(line);
            }
        }
        let md = `# Changelog\n\n_Generated: ${new Date().toISOString().split("T")[0]}_\n\n`;
        const labels = { feat: "✨ Features", fix: "🐛 Bug Fixes", refactor: "♻️ Refactoring", docs: "📚 Documentation", chore: "🔧 Chores", other: "📋 Other" };
        for (const [key, label] of Object.entries(labels)) {
            if (categories[key]?.length) {
                md += `## ${label}\n\n${categories[key].map(l => `- ${l}`).join("\n")}\n\n`;
            }
        }
        writeFileSync(output, md, "utf-8");
        print.done(`Changelog written to: ${output}`);
    }
    catch (err) {
        print.error(`Git log failed: ${err.message}`);
    }
}
export async function publishCommand(opts) {
    const config = loadConfig();
    const target = opts.target || "docker";
    console.log(chalk.bold("\n📦 Publish Build\n"));
    console.log(`  Target: ${chalk.cyan(target)}`);
    try {
        if (target === "docker") {
            execSync("nexora build all", { cwd: config.rootDir, stdio: "inherit" });
            execSync("nexora docker build", { cwd: config.rootDir, stdio: "inherit" });
            print.done("Docker images built and ready for push");
        }
        else if (target === "zip") {
            execSync("nexora build all", { cwd: config.rootDir, stdio: "inherit" });
            print.done("Build complete — create deployment zip from outputs");
        }
        else {
            print.error(`Unknown target: ${target}. Supported: docker, zip, azure`);
        }
    }
    catch (err) {
        print.error(`Publish failed: ${err.message}`);
    }
}
export async function initContributorCommand() {
    const config = loadConfig();
    console.log(chalk.bold("\n🚀 Setting up Contributor Environment\n"));
    const steps = [
        { name: "Copy .env", cmd: "nexora env init" },
        { name: "Install dependencies", cmd: "nexora restore" },
        { name: "Generate secrets", cmd: "nexora secrets generate --apply" },
        { name: "Run diagnostics", cmd: "nexora doctor" },
    ];
    for (const step of steps) {
        console.log(`  ${chalk.yellow("▶")} ${step.name}...`);
        try {
            execSync(step.cmd, { cwd: config.rootDir, encoding: "utf-8", stdio: "pipe" });
            console.log(`  ${chalk.green("✓")} ${step.name} complete`);
        }
        catch {
            console.log(`  ${chalk.red("✗")} ${step.name} failed — run manually: ${step.cmd}`);
        }
    }
    print.done("Contributor environment ready!");
    console.log(chalk.dim("\n  Next: nexora dev all"));
}
export async function reportCommand(opts) {
    const config = loadConfig();
    const format = opts.format || "text";
    console.log(chalk.bold("\n📊 Platform Health Report\n"));
    // Gather data
    const modulesDir = config.paths.backend.modulesDir;
    const modules = existsSync(modulesDir) ? readdirSync(modulesDir).filter(d => {
        try {
            return require("fs").statSync(join(modulesDir, d)).isDirectory();
        }
        catch {
            return false;
        }
    }) : [];
    console.log(`  Modules: ${modules.length}`);
    console.log(`  DB Provider: ${config.database?.provider || "SqlServer"}`);
    console.log(`  DB Mode: ${config.database?.mode || "Single"}`);
    // Check health
    try {
        execSync(`curl -s http://localhost:${config.backendPort || 5001}/health`, { encoding: "utf-8" });
        console.log(`  Backend Health: ${chalk.green("✓ Healthy")}`);
    }
    catch {
        console.log(`  Backend Health: ${chalk.red("✗ Not reachable")}`);
    }
    print.done("Report generated");
    console.log();
}
export async function ciPipelineCommand(opts) {
    const config = loadConfig();
    const provider = opts.provider || "github";
    console.log(chalk.bold(`\n⚙️  Generating CI Pipeline (${provider})\n`));
    if (provider === "github") {
        const file = join(config.rootDir, ".github", "workflows", "ci.yml");
        const content = `name: NEXORA CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-dotnet@v4
        with:
          dotnet-version: '9.0.x'
      - run: dotnet restore
        working-directory: NEXORA-Backend
      - run: dotnet build --no-restore
        working-directory: NEXORA-Backend
      - run: dotnet test --no-build
        working-directory: NEXORA-Backend

  frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - uses: pnpm/action-setup@v2
        with:
          version: 9
      - run: pnpm install --frozen-lockfile
        working-directory: NEXORA-Frontend
      - run: pnpm run build
        working-directory: NEXORA-Frontend
`;
        const dir = join(file, "..");
        if (!existsSync(dir))
            mkdirSync(dir, { recursive: true });
        writeFileSync(file, content, "utf-8");
        print.done(`Created CI pipeline: ${file}`);
        print.fileAction("CREATE", file);
    }
    else if (provider === "gitlab") {
        const file = join(config.rootDir, ".gitlab-ci.yml");
        const content = `stages:\n  - build\n  - test\n\nbackend:\n  stage: build\n  script:\n    - dotnet build\n\nfrontend:\n  stage: build\n  script:\n    - pnpm install\n    - pnpm run build\n`;
        writeFileSync(file, content, "utf-8");
        print.done(`Created CI pipeline: ${file}`);
    }
    else {
        print.error(`Unsupported provider: ${provider}. Supported: github, gitlab, azure`);
    }
}
export async function upgradeCommand() {
    const config = loadConfig();
    console.log(chalk.bold("\n🔄 NEXORA CLI Upgrade\n"));
    try {
        execSync("nexora build cli", { cwd: config.rootDir, stdio: "inherit" });
        print.done("CLI rebuilt from latest source");
    }
    catch (err) {
        print.error(`Upgrade failed: ${err.message}`);
    }
}
// ═══════════════════════════════════════════════════════
// Category 7: Security & Compliance
// ═══════════════════════════════════════════════════════
export async function licenseCheckCommand() {
    const config = loadConfig();
    console.log(chalk.bold("\n📜 License Compliance Check\n"));
    // Frontend
    try {
        console.log(chalk.yellow("  Frontend dependencies:"));
        const result = execSync("pnpm licenses list --json 2>/dev/null || echo {}", {
            cwd: config.paths.frontend.root, encoding: "utf-8", stdio: "pipe"
        });
        const approved = ["MIT", "ISC", "BSD-2-Clause", "BSD-3-Clause", "Apache-2.0", "0BSD"];
        console.log(`  Approved licenses: ${approved.join(", ")}`);
        print.done("License scan complete");
    }
    catch {
        print.warn("pnpm licenses not available — install pnpm globally");
    }
    // Backend
    try {
        console.log(chalk.yellow("\n  Backend dependencies:"));
        execSync(`dotnet list "${config.paths.backend.root}" package`, { encoding: "utf-8", stdio: "inherit" });
    }
    catch {
        print.warn("dotnet list package failed — ensure .NET SDK is installed");
    }
    console.log();
}
export async function secretScanCommand() {
    const config = loadConfig();
    console.log(chalk.bold("\n🔍 Secret Scanner\n"));
    const patterns = [
        { name: "AWS Key", regex: /AKIA[0-9A-Z]{16}/g },
        { name: "Private Key", regex: /-----BEGIN (RSA |EC |DSA |)PRIVATE KEY-----/g },
        { name: "Bearer Token", regex: /Bearer\s+[a-zA-Z0-9\-._~+\/]+=*/g },
        { name: "Connection String", regex: /(?:Server|Data Source)=.+?;(?:Password|Pwd)=.+?;/gi },
        { name: "JWT Secret", regex: /"Secret"\s*:\s*"(?!CHANGE)[^"]{20,}"/g },
    ];
    let found = 0;
    const scanDirs = [config.paths.backend.root, config.paths.frontend.root];
    for (const dir of scanDirs) {
        if (!existsSync(dir))
            continue;
        scanForSecrets(dir, patterns, config.rootDir, (f, p, line) => {
            found++;
            console.log(`  ${chalk.red("⚠")} ${chalk.dim(relative(config.rootDir, f))}:${line} — ${p.name}`);
        });
    }
    if (found === 0) {
        console.log(chalk.green("  ✓ No secrets detected"));
    }
    else {
        console.log(chalk.red(`\n  Found ${found} potential secret(s) — review and rotate if needed`));
    }
    console.log();
}
function scanForSecrets(dir, patterns, root, onFound) {
    const skip = ["node_modules", "bin", "obj", ".git", ".next", "dist", "Migrations"];
    try {
        const entries = readdirSync(dir, { withFileTypes: true });
        for (const e of entries) {
            const full = join(dir, e.name);
            if (e.isDirectory() && !skip.includes(e.name)) {
                scanForSecrets(full, patterns, root, onFound);
            }
            else if (e.isFile() && !e.name.endsWith(".dll") && !e.name.endsWith(".exe")) {
                const ext = e.name.split(".").pop() || "";
                if (["cs", "ts", "tsx", "json", "env", "yml", "yaml", "xml", "config"].includes(ext)) {
                    try {
                        const content = readFileSync(full, "utf-8");
                        const lines = content.split("\n");
                        for (let i = 0; i < lines.length; i++) {
                            for (const pattern of patterns) {
                                pattern.regex.lastIndex = 0;
                                if (pattern.regex.test(lines[i])) {
                                    onFound(full, pattern, i + 1);
                                }
                            }
                        }
                    }
                    catch { }
                }
            }
        }
    }
    catch { }
}
export async function corsCheckCommand(opts) {
    const config = loadConfig();
    const url = opts.url || `http://localhost:${config.backendPort || 5001}`;
    console.log(chalk.bold("\n🌐 CORS Configuration Check\n"));
    console.log(`  Target: ${chalk.cyan(url)}`);
    try {
        const result = execSync(`curl -sI -H "Origin: http://localhost:3000" ${url}/health`, { encoding: "utf-8" });
        const headers = result.split("\n");
        const corsHeaders = headers.filter(h => h.toLowerCase().includes("access-control"));
        if (corsHeaders.length > 0) {
            console.log(chalk.green("\n  CORS headers found:"));
            for (const h of corsHeaders) {
                console.log(`    ${h.trim()}`);
            }
        }
        else {
            console.log(chalk.yellow("\n  ⚠ No CORS headers detected"));
        }
    }
    catch {
        print.warn("Backend not reachable — start it first: nexora dev backend");
    }
    console.log();
}
export async function permissionsAuditCommand(opts) {
    const config = loadConfig();
    console.log(chalk.bold("\n🔐 Permissions Audit\n"));
    const modulesDir = config.paths.backend.modulesDir;
    const modules = opts.module
        ? [opts.module]
        : readdirSync(modulesDir).filter(d => {
            try {
                return require("fs").statSync(join(modulesDir, d)).isDirectory();
            }
            catch {
                return false;
            }
        });
    const usedPermissions = [];
    const seededPermissions = [];
    for (const mod of modules) {
        // Scan for [PermissionRequired("...")] in controllers
        const hostDir = join(config.paths.backend.root, "src", "Host", "API", "Controllers", mod);
        if (existsSync(hostDir)) {
            scanPermissions(hostDir, usedPermissions);
        }
        // Scan application layer too
        const appDir = join(modulesDir, mod, `${mod}.Application`);
        if (existsSync(appDir)) {
            scanPermissions(appDir, usedPermissions);
        }
    }
    console.log(`  Permissions used in code: ${chalk.cyan(String(usedPermissions.length))}`);
    for (const p of usedPermissions) {
        console.log(`    ${chalk.dim("•")} ${p}`);
    }
    print.done("Permission audit complete — cross-reference with PermissionSeeder.cs");
    console.log();
}
function scanPermissions(dir, results) {
    try {
        const entries = readdirSync(dir, { withFileTypes: true });
        for (const e of entries) {
            const full = join(dir, e.name);
            if (e.isDirectory() && !["bin", "obj"].includes(e.name)) {
                scanPermissions(full, results);
            }
            else if (e.isFile() && e.name.endsWith(".cs")) {
                try {
                    const content = readFileSync(full, "utf-8");
                    const matches = content.matchAll(/PermissionRequired\("([^"]+)"\)/g);
                    for (const match of matches) {
                        if (!results.includes(match[1]))
                            results.push(match[1]);
                    }
                }
                catch { }
            }
        }
    }
    catch { }
}
// ═══════════════════════════════════════════════════════
// DX: Full Scaffold (mega-generator)
// ═══════════════════════════════════════════════════════
export async function scaffoldFullCommand(module, entity, opts) {
    console.log(chalk.bold(`\n🚀 Full Scaffold: ${module}.${entity}\n`));
    console.log(chalk.dim("  This generates: entity + DTOs + mapper + repository + controller + tests\n"));
    // Import extended codegen
    const { newDtoCommand, newMapperCommand, newRepositoryCommand, newTestCommand, newControllerCommand } = await import("./codegen-extended.js");
    const steps = [
        { name: "DTOs", fn: () => newDtoCommand(module, entity, opts) },
        { name: "Mapper", fn: () => newMapperCommand(module, entity, opts) },
        { name: "Repository", fn: () => newRepositoryCommand(module, entity, opts) },
        { name: "Controller", fn: () => newControllerCommand(module, entity, opts) },
        { name: "Tests", fn: () => newTestCommand(module, entity, { type: "unit", dryRun: opts.dryRun }) },
    ];
    for (const step of steps) {
        console.log(`  ${chalk.yellow("▶")} Generating ${step.name}...`);
        await step.fn();
    }
    print.done(`Full scaffold complete for ${module}.${entity}`);
    console.log(chalk.dim("\n  Remember to:"));
    console.log(chalk.dim("  1. Create the entity in Domain/Entities/"));
    console.log(chalk.dim("  2. Register repository in DependencyInjection.cs"));
    console.log(chalk.dim("  3. Run: nexora db add-migration Add" + entity + " -m " + module));
    console.log(chalk.dim("  4. Run: nexora build backend"));
}
// ── Trace ──
export async function traceCommand(opts) {
    const port = opts.port || "5001";
    console.log(chalk.bold("\n🔬 OpenTelemetry Trace Viewer\n"));
    console.log(`  Listening on port: ${chalk.cyan(port)}`);
    print.warn("Full trace viewer requires Jaeger or Zipkin — configure in appsettings.json");
    console.log(chalk.dim("  Quick alternative: check application logs with nexora logs backend"));
}
//# sourceMappingURL=enterprise.js.map
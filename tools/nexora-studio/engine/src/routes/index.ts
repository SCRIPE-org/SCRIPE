// ─── NEXORA Studio Engine — API Routes ────────────────────────────
// REST API endpoints for the Studio UI

import { Router, type Request, type Response } from "express";
import { resolve } from "path";
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from "fs";
import type { Server as SocketServer } from "socket.io";
import { executeCommand, killCommand, getRunningCommands } from "../services/cli-executor.js";
import { getRecentCommands, getRecentActivity, getHealthHistory, getPreference, setPreference, insertHealthSnapshot, upsertDocsPage, clearDocsPages, getDocsPagesByLang as dbGetDocsPagesByLang, getDocsStats as dbGetDocsStats, getDocsHealth as dbGetDocsHealth, getDocsStale as dbGetDocsStale, getAllDocsLangs as dbGetAllDocsLangs, getDatabase } from "../services/database.js";
import { scanModules, scanPermissions, scanEndpoints, scanAllFrontendModules } from "../services/solution-scanner.js";
import { scanConfig } from "../services/config-scanner.js";
import { runArchCheck, getRecentHistory as getRecentArchHistory, getScoreDelta as getArchScoreDelta } from "../services/arch-auditor.js";
import { exportDocx, exportHtml } from "../services/arch-rules/export-report.js";
import type { ClientToServerEvents, ServerToClientEvents } from "../types/index.js";
import { checkPort } from "../utils/port-checker.js";
import {
  sanitizeArg, sanitizeArgs, sanitizeOptional,
  validateIdentifier, validateEnvKey,
  validateDockerAction, validateUrl, validateTarget,
} from "../utils/sanitize.js";

// ─── Security: Command Whitelist ──────────────────────────────────
// Only these commands can be executed through the engine API.
const ALLOWED_COMMANDS = new Set([
  "nexora",
  "dotnet",
  "pnpm",
  "npm",
  "npx",
  "node",
  "docker",
  "git",
]);

// Patterns that are NEVER allowed in args (shell injection markers)
const BLOCKED_ARG_PATTERNS = [
  /[;&|`$]/,        // Shell operators
  /\.\.\//,         // Directory traversal
  /\bsudo\b/i,      // Privilege escalation
  /\brm\s/i,        // Delete commands embedded in args
  /\bdel\s/i,       // Windows delete
  /\bformat\s/i,    // Disk format
];

export function isCommandAllowed(command: string, args: string[]): { allowed: boolean; reason?: string } {
  if (!ALLOWED_COMMANDS.has(command)) {
    return { allowed: false, reason: `Command '${command}' is not in the whitelist. Allowed: ${[...ALLOWED_COMMANDS].join(", ")}` };
  }

  for (const arg of args) {
    for (const pattern of BLOCKED_ARG_PATTERNS) {
      if (pattern.test(arg)) {
        return { allowed: false, reason: `Argument contains blocked pattern: '${arg}'` };
      }
    }
  }

  return { allowed: true };
}

export function createRoutes(io: SocketServer<ClientToServerEvents, ServerToClientEvents>, nexoraRoot: string): Router {
  const router = Router();
  const backendRoot = resolve(nexoraRoot, "NEXORA-Backend");

  // ─── Health (public — no auth required) ───────────────────────
  router.get("/health", (_req: Request, res: Response) => {
    res.json({
      status: "ok",
      engine: "nexora-studio-engine",
      version: "1.0.0",
      uptime: process.uptime(),
      nexoraRoot,
    });
  });

  // ─── Config (reads real NEXORA settings) ────────────────────────
  router.get("/config", (_req: Request, res: Response) => {
    const config = scanConfig(nexoraRoot);
    res.json(config);
  });

  // ─── Commands ───────────────────────────────────────────────────

  // Execute a CLI command (with whitelist validation)
  router.post("/commands/execute", (req: Request, res: Response) => {
    const { command, args = [], module } = req.body;
    if (!command || typeof command !== "string") {
      res.status(400).json({ error: "command is required and must be a string" });
      return;
    }

    const sanitizedArgs = (Array.isArray(args) ? args : []).map(String);

    // Validate against whitelist
    const check = isCommandAllowed(command, sanitizedArgs);
    if (!check.allowed) {
      res.status(403).json({ error: check.reason });
      return;
    }

    const id = executeCommand(command, sanitizedArgs, io, { cwd: nexoraRoot, module: module as string });
    res.json({ id, command, args: sanitizedArgs });
  });

  // Kill a running command
  router.post("/commands/:id/kill", async (req: Request, res: Response) => {
    const success = await killCommand(String(req.params.id));
    res.json({ success });
  });

  // Get running commands
  router.get("/commands/running", (_req: Request, res: Response) => {
    const running = Array.from(getRunningCommands().values()).map((c) => ({
      id: c.id,
      command: c.command,
      startedAt: c.startedAt,
      outputLength: c.output.length,
    }));
    res.json(running);
  });

  // Get command history
  router.get("/commands/history", (req: Request, res: Response) => {
    const limit = Math.min(parseInt(String(req.query.limit ?? "20")) || 20, 200);
    res.json(getRecentCommands(limit));
  });

  // ─── Activity ───────────────────────────────────────────────────

  router.get("/activity", (req: Request, res: Response) => {
    const limit = Math.min(parseInt(String(req.query.limit ?? "30")) || 30, 200);
    res.json(getRecentActivity(limit));
  });

  // ─── Solution Explorer ──────────────────────────────────────────

  // Helper: read frontend-mappings with auto-migration from old string format to string[] format
  function getMappings(): Record<string, string[]> {
    const raw = getPreference("frontend-mappings");
    if (!raw) return {};
    try {
      const parsed = JSON.parse(raw);
      // Check if old format (Record<string, string>) and migrate
      let needsMigration = false;
      const result: Record<string, string[]> = {};
      for (const [key, value] of Object.entries(parsed)) {
        if (typeof value === "string") {
          result[key] = [value];
          needsMigration = true;
        } else if (Array.isArray(value)) {
          result[key] = value as string[];
        }
      }
      if (needsMigration) {
        setPreference("frontend-mappings", JSON.stringify(result));
      }
      return result;
    } catch { return {}; }
  }

  // List all modules (with frontend mapping overrides from preferences)
  router.get("/modules", (_req: Request, res: Response) => {
    const mappings = getMappings();
    const modules = scanModules(backendRoot, Object.keys(mappings).length > 0 ? mappings : undefined);
    res.json(modules);
  });

  // List all available frontend modules — includes which backend module each is mapped to
  router.get("/frontend-modules", (_req: Request, res: Response) => {
    const modules = scanAllFrontendModules(nexoraRoot);
    const mappings = getMappings();
    // Invert: frontendModule -> backendModule
    const reverseMap: Record<string, string> = {};
    for (const [backend, frontends] of Object.entries(mappings)) {
      for (const fe of frontends) {
        reverseMap[fe] = backend;
      }
    }
    const enriched = modules.map(m => ({ ...m, mappedTo: reverseMap[m.name] ?? null }));
    res.json(enriched);
  });

  // Get frontend mapping for a specific backend module (returns array)
  router.get("/modules/:name/frontend-mapping", (req: Request, res: Response) => {
    try {
      const moduleName = String(req.params.name);
      const mappings = getMappings();
      res.json({ backendModule: moduleName, frontendModules: mappings[moduleName] ?? [] });
    } catch (err: any) { res.status(500).json({ error: err.message }); }
  });

  // Add or remove a frontend module from this backend module's mapping
  // Body: { frontendModule: string, action: "add" | "remove" }
  // Exclusive: each frontend module can only belong to ONE backend module.
  // If adding a frontend already owned by another backend, it gets stolen (removed from old).
  router.put("/modules/:name/frontend-mapping", (req: Request, res: Response) => {
    try {
      const moduleName = String(req.params.name);
      const { frontendModule, action } = req.body;
      const mappings = getMappings();

      let previousOwner: string | null = null;

      if (action === "clear") {
        // Remove all mappings for this backend module
        delete mappings[moduleName];
      } else if (action === "remove" && frontendModule) {
        // Remove a specific frontend module from this backend module
        if (mappings[moduleName]) {
          mappings[moduleName] = mappings[moduleName].filter(f => f !== frontendModule);
          if (mappings[moduleName].length === 0) delete mappings[moduleName];
        }
      } else if (frontendModule && typeof frontendModule === "string") {
        // Add — check if this frontend is already owned by another backend (steal it)
        for (const [backend, frontends] of Object.entries(mappings)) {
          if (backend !== moduleName && frontends.includes(frontendModule)) {
            previousOwner = backend;
            mappings[backend] = frontends.filter(f => f !== frontendModule);
            if (mappings[backend].length === 0) delete mappings[backend];
            break;
          }
        }
        // Add to this backend's array (deduplicate)
        if (!mappings[moduleName]) mappings[moduleName] = [];
        if (!mappings[moduleName].includes(frontendModule)) {
          mappings[moduleName].push(frontendModule);
        }
      }

      setPreference("frontend-mappings", JSON.stringify(mappings));
      res.json({ success: true, backendModule: moduleName, frontendModules: mappings[moduleName] ?? [], previousOwner });
    } catch (err: any) { res.status(500).json({ error: err.message }); }
  });

  // List all permissions (now returns enriched objects)
  router.get("/permissions", (_req: Request, res: Response) => {
    const permissions = scanPermissions(backendRoot);
    res.json(permissions);
  });

  // List all API endpoints
  router.get("/endpoints", (_req: Request, res: Response) => {
    const endpoints = scanEndpoints(backendRoot);
    res.json(endpoints);
  });

  // ─── Environment Config Reader (.env + appsettings.json) ──────────
  router.get("/config/env", (_req: Request, res: Response) => {
    try {
      const envPath = resolve(nexoraRoot, "NEXORA-Frontend", ".env");
      const envLocalPath = resolve(nexoraRoot, "NEXORA-Frontend", ".env.local");
      const envDevPath = resolve(nexoraRoot, "NEXORA-Frontend", ".env.development");
      const backendEnvPath = resolve(nexoraRoot, "NEXORA-Backend", ".env");

      // Also read appsettings.json for backend config
      const appsettingsPath = resolve(nexoraRoot, "NEXORA-Backend", "src", "Host", "API", "appsettings.json");
      const appsettingsDevPath = resolve(nexoraRoot, "NEXORA-Backend", "src", "Host", "API", "appsettings.Development.json");

      // Pattern-based secret detection: any env key matching these patterns gets masked in the UI.
      // Uses SUBSTRING matching (not word boundaries) because appsettings keys are PascalCase/camelCase
      // (e.g. "SecretKey", "ClientSecret", "AwsAccessKey" — word boundaries fail on these).
      // To mark a new key as secret, either:
      //   1. Name it using one of these patterns (recommended), OR
      //   2. Add a new pattern to this regex.
      // Full reference of matched patterns is in tools/README.md → "Secret Key Naming Convention".
      const SENSITIVE_KEYS = /(secret|password|passwd|pwd|pass\b|connectionstring|apikey|accesskey|secretkey|token|credential|certificate|encryption|signing|authtoken|webhooksecret|sid\b)/i;

      function parseEnv(filePath: string): Array<{ key: string; value: string; masked: boolean }> {
        if (!existsSync(filePath)) return [];
        const content = readFileSync(filePath, "utf-8");
        return content
          .split("\n")
          .filter((line: string) => line.trim() && !line.startsWith("#"))
          .map((line: string) => {
            const eqIndex = line.indexOf("=");
            if (eqIndex === -1) return null;
            const key = line.slice(0, eqIndex).trim();
            const rawValue = line.slice(eqIndex + 1).trim();
            const isSensitive = SENSITIVE_KEYS.test(key);
            return { key, value: rawValue, masked: isSensitive };
          })
          .filter((e): e is { key: string; value: string; masked: boolean } => e !== null);
      }

      // Flatten JSON into key=value pairs (e.g. "Database.Provider" = "Oracle")
      // Handles nested objects and arrays with index-based keys
      function flattenJson(obj: any, prefix = ""): Array<{ key: string; value: string; masked: boolean }> {
        const entries: Array<{ key: string; value: string; masked: boolean }> = [];
        for (const [k, v] of Object.entries(obj)) {
          const fullKey = prefix ? `${prefix}.${k}` : k;
          if (v !== null && typeof v === "object" && !Array.isArray(v)) {
            entries.push(...flattenJson(v, fullKey));
          } else if (Array.isArray(v)) {
            // Handle arrays: expand each element with index-based keys
            for (let i = 0; i < v.length; i++) {
              const itemKey = `${fullKey}[${i}]`;
              const item = v[i];
              if (item !== null && typeof item === "object") {
                entries.push(...flattenJson(item, itemKey));
              } else {
                const isSensitive = SENSITIVE_KEYS.test(fullKey);
                entries.push({ key: itemKey, value: String(item ?? ""), masked: isSensitive });
              }
            }
          } else {
            const strVal = String(v ?? "");
            const isSensitive = SENSITIVE_KEYS.test(fullKey);
            entries.push({ key: fullKey, value: strVal, masked: isSensitive });
          }
        }
        return entries;
      }

      // Helper to safely parse JSON with BOM stripping
      function safeParseJson(filePath: string): any | null {
        try {
          const raw = readFileSync(filePath, "utf-8").replace(/^\uFEFF/, "");
          return JSON.parse(raw);
        } catch { return null; }
      }

      const result: Record<string, any> = {};

      // Frontend .env files
      for (const [label, path] of [
        ["frontend_env", envPath],
        ["frontend_env_local", envLocalPath],
        ["frontend_env_dev", envDevPath],
      ]) {
        if (existsSync(path)) {
          result[label] = { path, entries: parseEnv(path) };
        }
      }

      // Backend .env
      if (existsSync(backendEnvPath)) {
        result["backend_env"] = { path: backendEnvPath, entries: parseEnv(backendEnvPath) };
      }

      // Backend appsettings.json (flattened)
      if (existsSync(appsettingsPath)) {
        const json = safeParseJson(appsettingsPath);
        if (json) result["backend_appsettings"] = { path: appsettingsPath, entries: flattenJson(json) };
      }

      // Backend appsettings.Development.json
      if (existsSync(appsettingsDevPath)) {
        const json = safeParseJson(appsettingsDevPath);
        if (json) result["backend_appsettings_dev"] = { path: appsettingsDevPath, entries: flattenJson(json) };
      }

      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message ?? "Failed to read environment config" });
    }
  });

  // ─── Get buffered output of a running command ──────────────────────
  router.get("/commands/:id/output", (req: Request, res: Response) => {
    const cmd = getRunningCommands().get(String(req.params.id));
    if (!cmd) {
      res.status(404).json({ error: "Command not found or already completed" });
      return;
    }
    res.json({ id: cmd.id, command: cmd.command, lines: cmd.output.slice(-500) });
  });

  // ─── Health Score ───────────────────────────────────────────────

  router.get("/health-score/history", (req: Request, res: Response) => {
    const limit = Math.min(parseInt(String(req.query.limit ?? "50")) || 50, 500);
    res.json(getHealthHistory(limit));
  });

  // Compute a live health score from current platform state
  router.get("/health-score/current", async (_req: Request, res: Response) => {
    const config = scanConfig(nexoraRoot);
    const modules = scanModules(backendRoot);
    const running = getRunningCommands();
    const recentCommands = getRecentCommands(20);

    let score = 0;
    const details: Record<string, number> = {};

    // Config found? (+20)
    details.configFound = config.configFound ? 20 : 0;
    score += details.configFound;

    // Has modules? (+20)
    details.modulesDiscovered = modules.length > 0 ? 20 : 0;
    score += details.modulesDiscovered;

    // Has database configured? (+15)
    details.databaseConfigured = config.databaseProvider ? 15 : 0;
    score += details.databaseConfigured;

    // Recent commands success rate (+25)
    if (recentCommands.length > 0) {
      const successCount = recentCommands.filter(c => c.status === "success").length;
      details.commandSuccessRate = Math.round((successCount / recentCommands.length) * 25);
    } else {
      details.commandSuccessRate = 15; // Neutral if no history
    }
    score += details.commandSuccessRate;

    // Infrastructure configured? (+10 each, max 20)
    let infraScore = 0;
    if (config.cacheMode) infraScore += 5;
    if (config.backgroundJobsProvider) infraScore += 5;
    if (config.eventBusProvider) infraScore += 5;
    if (config.blobStorageProvider) infraScore += 5;
    details.infrastructure = Math.min(infraScore, 20);
    score += details.infrastructure;

    // Save snapshot
    insertHealthSnapshot(score, details);

    // Dynamic Live Port Checks (For UI Status)
    const backendPort = config.backendPort || 5001;
    const frontendPort = config.frontendPort || 3000;
    const isBackendAlive = await checkPort(backendPort);
    const isFrontendAlive = await checkPort(frontendPort);
    
    // Check docker by pinging localhost:6379 (Redis) which is common, or let deriveServiceStatus handle docker for now
    // Actually, checking port 6379 is a good standard for the typical NEXORA docker
    const isDockerCacheAlive = await checkPort(6379);

    res.json({ score, details, externalServices: { backend: isBackendAlive, frontend: isFrontendAlive, docker: isDockerCacheAlive } });
  });

  // ─── Preferences ───────────────────────────────────────────────

  router.get("/preferences/:key", (req: Request, res: Response) => {
    const value = getPreference(String(req.params.key));
    res.json({ key: req.params.key, value });
  });

  router.put("/preferences/:key", (req: Request, res: Response) => {
    const { value } = req.body;
    setPreference(String(req.params.key), typeof value === "string" ? value : JSON.stringify(value));
    res.json({ success: true });
  });

  // ─── Quick Actions (Convenience endpoints) ─────────────────────

  router.post("/actions/build-backend", (_req: Request, res: Response) => {
    const id = executeCommand("nexora", ["build", "backend"], io, { cwd: nexoraRoot });
    res.json({ id });
  });

  router.post("/actions/build-frontend", (_req: Request, res: Response) => {
    const id = executeCommand("nexora", ["build", "frontend"], io, { cwd: nexoraRoot });
    res.json({ id });
  });

  router.post("/actions/build-all", (_req: Request, res: Response) => {
    const id = executeCommand("nexora", ["build", "all"], io, { cwd: nexoraRoot });
    res.json({ id });
  });

  router.post("/actions/build-cli", (_req: Request, res: Response) => {
    const id = executeCommand("nexora", ["build", "cli"], io, { cwd: nexoraRoot });
    res.json({ id });
  });

  // ─── Dev Server Management ──────────────────────────────────────

  router.post("/actions/dev-frontend", (_req: Request, res: Response) => {
    const id = executeCommand("nexora", ["dev", "frontend"], io, { cwd: nexoraRoot });
    res.json({ id });
  });

  router.post("/actions/dev-backend", (_req: Request, res: Response) => {
    const id = executeCommand("nexora", ["dev", "backend"], io, { cwd: nexoraRoot });
    res.json({ id });
  });

  router.post("/actions/dev-all", (_req: Request, res: Response) => {
    const id = executeCommand("nexora", ["dev", "all"], io, { cwd: nexoraRoot });
    res.json({ id });
  });

  // ─── Production Server Management ─────────────────────────────

  router.post("/actions/start-frontend", (req: Request, res: Response) => {
    const args = ["start", "frontend", "--no-browser"];
    if (req.body.port) args.push("-p", String(Math.max(1000, Math.min(65535, parseInt(req.body.port) || 3000))));
    const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
    res.json({ id });
  });

  router.post("/actions/start-backend", (req: Request, res: Response) => {
    const args = ["start", "backend"];
    if (req.body.published) args.push("--published");
    const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
    res.json({ id });
  });

  router.post("/actions/start-all", (req: Request, res: Response) => {
    const args = ["start", "all", "--no-browser"];
    if (req.body.published) args.push("--published");
    if (req.body.port) args.push("-p", String(Math.max(1000, Math.min(65535, parseInt(req.body.port) || 3000))));
    const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
    res.json({ id });
  });

  router.post("/actions/seed", (req: Request, res: Response) => {
    try {
      const args = ["db", "seed"];
      if (req.body.dev) args.push("--dev");
      if (req.body.module) {
        const mod = validateIdentifier(String(req.body.module), "module");
        args.push("-m", mod);
      }
      if (req.body.reset) args.push("--reset");
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot, module: req.body.module });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/actions/check", (req: Request, res: Response) => {
    const args = ["check"];
    if (req.body.quick) args.push("--quick");
    if (req.body.fix) args.push("--fix");
    if (req.body.json) args.push("--json");
    const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
    res.json({ id });
  });

  router.post("/actions/doctor", (req: Request, res: Response) => {
    const args = ["doctor"];
    if (req.body.full) args.push("--full");
    if (req.body.json) args.push("--json");
    const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
    res.json({ id });
  });

  router.post("/actions/lint", (req: Request, res: Response) => {
    const args = ["lint"];
    if (req.body.fix) args.push("--fix");
    if (req.body.target) {
      try {
        validateTarget(req.body.target, ["frontend", "backend"], "lint target");
        args.push(req.body.target);
      } catch (err: any) { res.status(400).json({ error: err.message }); return; }
    }
    const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
    res.json({ id });
  });

  router.post("/actions/format", (_req: Request, res: Response) => {
    const id = executeCommand("nexora", ["format"], io, { cwd: nexoraRoot });
    res.json({ id });
  });

  router.post("/actions/docker/:action", (req: Request, res: Response) => {
    try {
      const action = validateDockerAction(String(req.params.action));
      const args: string[] = ["docker", action];
      if (req.body.services) args.push(...sanitizeArgs(req.body.services as string[], "docker service"));
      if (req.body.flags) args.push(...sanitizeArgs(req.body.flags as string[], "docker flag"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // ─── Module Operations ─────────────────────────────────────────

  router.post("/modules/create", (req: Request, res: Response) => {
    const { name, backendOnly, frontendOnly, withNoEntity, withWebhooks, entity, dryRun, noCache, noCleanerBgService } = req.body;
    if (!name || typeof name !== "string" || !/^[A-Za-z][A-Za-z0-9]*$/.test(name)) {
      res.status(400).json({ error: "Module name must be alphanumeric and start with a letter" });
      return;
    }
    const args = ["new-module", name];
    if (backendOnly) args.push("--backend-only");
    if (frontendOnly) args.push("--frontend-only");
    if (withNoEntity) args.push("--with-no-entity");
    if (withWebhooks) args.push("--with-webhooks");
    if (entity && typeof entity === "string" && /^[A-Za-z][A-Za-z0-9]*$/.test(entity)) args.push("--entity", entity);
    if (dryRun) args.push("--dry-run");
    if (noCache) args.push("--no-cache");
    if (noCleanerBgService) args.push("--no-cleaner-bg-service");
    const id = executeCommand("nexora", args, io, { cwd: nexoraRoot, module: name as string });
    res.json({ id });
  });

  router.post("/modules/:name/add-feature", (req: Request, res: Response) => {
    try {
      const { entity, properties, withWebhooks, backendOnly, frontendOnly, noController, noCache, noCleanerBgService, dryRun } = req.body;
      const moduleName = validateIdentifier(String(req.params.name), "module name");
      const safeEntity = sanitizeArg(String(entity), "entity name");
      const safeProps = sanitizeArg(String(properties), "properties");
      const args = ["new-feature", moduleName, safeEntity, "-p", `"${safeProps}"`];
      if (backendOnly) args.push("--backend-only");
      if (frontendOnly) args.push("--frontend-only");
      if (noController) args.push("--no-controller");
      if (noCache) args.push("--no-cache");
      if (noCleanerBgService) args.push("--no-cleaner-bg-service");
      if (withWebhooks) args.push("--with-webhooks");
      if (dryRun) args.push("--dry-run");
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot, module: moduleName });
      res.json({ id });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  router.delete("/modules/:name", (req: Request, res: Response) => {
    try {
      const moduleName = validateIdentifier(String(req.params.name), "module name");
      const args = ["remove-module", moduleName, "--confirm"];
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot, module: moduleName });
      res.json({ id });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // ─── Database Operations ───────────────────────────────────────

  router.post("/database/add-migration", (req: Request, res: Response) => {
    try {
      const safeName = sanitizeArg(String(req.body.name), "migration name");
      const safeModule = validateIdentifier(String(req.body.module), "module");
      const args = ["db", "add-migration", safeName, "-m", safeModule];
      if (req.body.provider) args.push("-p", validateTarget(String(req.body.provider), ["SqlServer", "Oracle", "PostgreSql"], "provider"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot, module: safeModule });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/database/update", (req: Request, res: Response) => {
    try {
      const args = ["db", "update"];
      if (req.body.module) args.push("-m", validateIdentifier(String(req.body.module), "module"));
      if (req.body.all) args.push("--all");
      if (req.body.provider) args.push("-p", validateTarget(String(req.body.provider), ["SqlServer", "Oracle", "PostgreSql"], "provider"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot, module: req.body.module });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/database/remove-migration", (req: Request, res: Response) => {
    try {
      const safeModule = validateIdentifier(String(req.body.module), "module");
      const args = ["db", "remove-migration", "-m", safeModule];
      if (req.body.provider) args.push("-p", validateTarget(String(req.body.provider), ["SqlServer", "Oracle", "PostgreSql"], "provider"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot, module: safeModule });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.get("/database/status", (req: Request, res: Response) => {
    try {
      const args = ["db", "status"];
      if (req.query.all) args.push("--all");
      if (req.query.module) args.push("-m", validateIdentifier(String(req.query.module), "module"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/database/backup", (req: Request, res: Response) => {
    try {
      const args = ["db", "backup"];
      if (req.body.all) args.push("--all");
      if (req.body.module) args.push("-m", validateIdentifier(String(req.body.module), "module"));
      if (req.body.output) args.push("-o", sanitizeArg(String(req.body.output), "output path"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot, module: req.body.module });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/database/reset", (req: Request, res: Response) => {
    try {
      const safeModule = validateIdentifier(String(req.body.module), "module");
      const args = ["db", "reset", "-m", safeModule, "--confirm"];
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot, module: safeModule });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // ─── Code Generators (with input sanitization — N9 fix) ──────

  router.post("/generators/event", (req: Request, res: Response) => {
    try {
      const { module, name, properties } = req.body;
      const args = ["new-event", validateIdentifier(module, "module"), sanitizeArg(name, "event name")];
      if (properties) args.push("-p", `"${sanitizeArg(properties, "properties")}"`);
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot, module });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/generators/spec", (req: Request, res: Response) => {
    try {
      const { module, entity, filter } = req.body;
      const args = ["new-spec", validateIdentifier(module, "module"), sanitizeArg(entity, "entity")];
      if (filter) args.push("--filter", `"${sanitizeArg(filter, "filter")}"`);
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot, module });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/generators/validator", (req: Request, res: Response) => {
    try {
      const { module, command, properties } = req.body;
      const args = ["new-validator", validateIdentifier(module, "module"), sanitizeArg(command, "command")];
      if (properties) args.push("-p", `"${sanitizeArg(properties, "properties")}"`);
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot, module });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/generators/enum", (req: Request, res: Response) => {
    try {
      const { module, name, values } = req.body;
      const args = ["new-enum", validateIdentifier(module, "module"), sanitizeArg(name, "enum name"), `"${sanitizeArg(values, "values")}"`];
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot, module });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/generators/middleware", (req: Request, res: Response) => {
    try {
      const { name, wire } = req.body;
      const args = ["new-middleware", sanitizeArg(name, "middleware name")];
      if (wire) args.push("--wire");
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/generators/hook", (req: Request, res: Response) => {
    try {
      const { module, name } = req.body;
      const args = ["new-hook", validateIdentifier(module, "module"), sanitizeArg(name, "hook name")];
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot, module });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/generators/component", (req: Request, res: Response) => {
    try {
      const { module, name, type } = req.body;
      const args = ["new-component", validateIdentifier(module, "module"), sanitizeArg(name, "component name")];
      if (type) args.push("--type", validateTarget(type, ["ui", "view"], "component type"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot, module });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/generators/page", (req: Request, res: Response) => {
    try {
      const { route, permission } = req.body;
      const args = ["new-page", sanitizeArg(route, "route")];
      if (permission) args.push("--permission", `"${sanitizeArg(permission, "permission")}"`);
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // ─── Module Feature Management ────────────────────────────────

  router.delete("/modules/:name/features/:entity", (req: Request, res: Response) => {
    try {
      const moduleName = validateIdentifier(String(req.params.name), "module name");
      const entity = sanitizeArg(String(req.params.entity), "entity name");
      const args = ["remove-feature", moduleName, entity, "--confirm"];
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot, module: moduleName });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/modules/:name/add-bg-service", (req: Request, res: Response) => {
    try {
      const moduleName = validateIdentifier(String(req.params.name), "module name");
      const args = ["add-bg-service", moduleName];
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot, module: moduleName });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.delete("/modules/:name/bg-service", (req: Request, res: Response) => {
    try {
      const moduleName = validateIdentifier(String(req.params.name), "module name");
      const args = ["remove-bg-service", moduleName, "--confirm"];
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot, module: moduleName });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // ─── Package Management ───────────────────────────────────────

  router.post("/packages/add", (req: Request, res: Response) => {
    try {
      const safeTarget = validateTarget(String(req.body.target), ["frontend", "backend"], "package target");
      const pkgs: string[] = sanitizeArgs(Array.isArray(req.body.packages) ? req.body.packages.map(String) : [String(req.body.packages)], "package name");
      const args: string[] = ["add", safeTarget, ...pkgs];
      if (req.body.dev) args.push("-D");
      if (req.body.module) args.push("-m", validateIdentifier(String(req.body.module), "module"));
      if (req.body.layer) args.push("-l", validateTarget(String(req.body.layer), ["Domain", "Application", "Infrastructure"], "layer"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot, module: req.body.module });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/packages/remove", (req: Request, res: Response) => {
    try {
      const safeTarget = validateTarget(String(req.body.target), ["frontend", "backend"], "package target");
      const pkgs: string[] = sanitizeArgs(Array.isArray(req.body.packages) ? req.body.packages.map(String) : [String(req.body.packages)], "package name");
      const args: string[] = ["remove-pkg", safeTarget, ...pkgs];
      if (req.body.module) args.push("-m", validateIdentifier(String(req.body.module), "module"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot, module: req.body.module });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.get("/packages/outdated", (req: Request, res: Response) => {
    try {
      const args: string[] = ["outdated"];
      if (req.query.target) args.push(validateTarget(String(req.query.target), ["frontend", "backend"], "target"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.get("/packages/deps", (req: Request, res: Response) => {
    try {
      const args = ["deps"];
      if (req.query.target) args.push(validateTarget(String(req.query.target), ["frontend", "backend"], "target"));
      if (req.query.module) args.push("-m", validateIdentifier(String(req.query.module), "module"));
      if (req.query.tree) args.push("--tree");
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // ─── Environment CRUD ─────────────────────────────────────────

  router.post("/config/env/write", (req: Request, res: Response) => {
    try {
      const { file, key, value } = req.body; // file: "frontend_env" | "backend_env" etc.
      const safeKey = validateEnvKey(String(key));
      const fileMap: Record<string, string> = {
        frontend_env: resolve(nexoraRoot, "NEXORA-Frontend", ".env"),
        frontend_env_local: resolve(nexoraRoot, "NEXORA-Frontend", ".env.local"),
        frontend_env_dev: resolve(nexoraRoot, "NEXORA-Frontend", ".env.development"),
        backend_env: resolve(nexoraRoot, "NEXORA-Backend", ".env"),
      };
      const filePath = fileMap[file];
      if (!filePath) { res.status(400).json({ error: `Unknown file key: ${file}` }); return; }

      let content = existsSync(filePath) ? readFileSync(filePath, "utf-8") : "";
      const lines = content.split("\n");
      // Strip newlines from value to prevent env key injection
      const safeValue = String(value).replace(/[\n\r]/g, "");
      const idx = lines.findIndex((l: string) => l.startsWith(`${safeKey}=`));
      if (idx >= 0) {
        lines[idx] = `${safeKey}=${safeValue}`;
      } else {
        lines.push(`${safeKey}=${safeValue}`);
      }
      writeFileSync(filePath, lines.join("\n"), "utf-8");
      res.json({ success: true });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  router.post("/config/env/delete", (req: Request, res: Response) => {
    try {
      const { file, key } = req.body;
      const safeKey = validateEnvKey(String(key));
      const fileMap: Record<string, string> = {
        frontend_env: resolve(nexoraRoot, "NEXORA-Frontend", ".env"),
        frontend_env_local: resolve(nexoraRoot, "NEXORA-Frontend", ".env.local"),
        frontend_env_dev: resolve(nexoraRoot, "NEXORA-Frontend", ".env.development"),
        backend_env: resolve(nexoraRoot, "NEXORA-Backend", ".env"),
      };
      const filePath = fileMap[file];
      if (!filePath || !existsSync(filePath)) { res.status(404).json({ error: "File not found" }); return; }

      const content = readFileSync(filePath, "utf-8");
      const filtered = content.split("\n").filter((l: string) => !l.startsWith(`${safeKey}=`)).join("\n");
      writeFileSync(filePath, filtered, "utf-8");
      res.json({ success: true });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  router.post("/config/env/generate", (_req: Request, res: Response) => {
    try {
      // Generate a .env file for the backend from appsettings.json
      const appsettingsPath = resolve(nexoraRoot, "NEXORA-Backend", "src", "Host", "API", "appsettings.json");
      const envOutPath = resolve(nexoraRoot, "NEXORA-Backend", ".env");
      if (!existsSync(appsettingsPath)) { res.status(404).json({ error: "appsettings.json not found" }); return; }

      // Strip BOM + safely remove // comments outside of quoted strings (preserves URLs like https://...)
      let rawContent = readFileSync(appsettingsPath, "utf-8").replace(/^\uFEFF/, "");
      rawContent = rawContent.replace(/("(?:[^"\\]|\\.)*")|\/{2}.*$/gm, (_, str) => str ?? "");
      const json = JSON.parse(rawContent);
      const brandingPrefix = json.Branding?.EnvironmentPrefix ?? "NEXORA_";

      // Flatten JSON to NEXORA_Database__Provider=Oracle format
      // Arrays use ASP.NET Core convention: Key__0, Key__1, etc.
      function flatten(obj: any, prefix = ""): string[] {
        const lines: string[] = [];
        for (const [k, v] of Object.entries(obj)) {
          const fullKey = prefix ? `${prefix}__${k}` : k;
          if (v !== null && typeof v === "object" && !Array.isArray(v)) {
            lines.push(...flatten(v, fullKey));
          } else if (Array.isArray(v)) {
            for (let i = 0; i < v.length; i++) {
              const item = v[i];
              if (item !== null && typeof item === "object") {
                lines.push(...flatten(item, `${fullKey}__${i}`));
              } else {
                lines.push(`${brandingPrefix}${fullKey}__${i}=${item ?? ""}`);
              }
            }
          } else {
            lines.push(`${brandingPrefix}${fullKey}=${v ?? ""}`);
          }
        }
        return lines;
      }

      const envContent = [
        `# Generated from appsettings.json on ${new Date().toISOString()}`,
        `# Prefix: ${brandingPrefix} (override priority: ENV > appsettings.Secrets.json > appsettings.json)`,
        "",
        ...flatten(json),
      ].join("\n");

      writeFileSync(envOutPath, envContent, "utf-8");
      res.json({ success: true, path: envOutPath, keyCount: flatten(json).length });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  router.post("/config/env/validate", (_req: Request, res: Response) => {
    const id = executeCommand("nexora", ["env", "validate"], io, { cwd: nexoraRoot });
    res.json({ id });
  });

  router.post("/config/env/init", (req: Request, res: Response) => {
    const args = ["env", "init"];
    if (req.body.force) args.push("--force");
    const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
    res.json({ id });
  });

  router.post("/config/secrets/generate", (req: Request, res: Response) => {
    const args = ["secrets", "generate"];
    if (req.body.apply) args.push("--apply");
    if (req.body.env) args.push("--env");
    const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
    res.json({ id });
  });

  // ─── Testing ──────────────────────────────────────────────────

  router.post("/actions/test", (req: Request, res: Response) => {
    try {
      const args = ["test"];
      if (req.body.target) {
        validateTarget(req.body.target, ["backend", "frontend", "e2e", "all"], "test target");
        args.push(req.body.target);
      }
      if (req.body.coverage) args.push("--coverage");
      if (req.body.watch) args.push("--watch");
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/actions/e2e", (req: Request, res: Response) => {
    try {
      const args = ["e2e"];
      if (req.body.headed) args.push("--headed");
      if (req.body.ui) args.push("--ui");
      if (req.body.debug) args.push("--debug");
      if (req.body.updateSnapshots) args.push("--update-snapshots");
      if (req.body.file) args.push(sanitizeArg(String(req.body.file), "test file"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // ─── Localization ─────────────────────────────────────────────

  router.post("/actions/validate-locales", (req: Request, res: Response) => {
    try {
      const args = ["validate-locales"];
      if (req.body.fix) args.push("--fix");
      if (req.body.docs) args.push("--docs");
      if (req.body.module) args.push("-m", validateIdentifier(String(req.body.module), "module"));
      if (req.body.deep) args.push("--deep");
      if (req.body.unused) args.push("--unused");
      if (req.body.missing) args.push("--missing");
      if (req.body.report) args.push("--report");
      if (req.body.dryRun) args.push("--dry-run");
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/locale/add", (req: Request, res: Response) => {
    try {
      const safeLang = sanitizeArg(String(req.body.lang), "language code");
      const args = ["locale", "add", safeLang];
      if (req.body.docs) args.push("--docs");
      if (req.body.dryRun) args.push("--dry-run");
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/locale/sync", (req: Request, res: Response) => {
    try {
      const args = ["locale", "sync"];
      if (req.body.module) args.push("-m", validateIdentifier(String(req.body.module), "module"));
      if (req.body.docs) args.push("--docs");
      if (req.body.dryRun) args.push("--dry-run");
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // Locale stats — key parity dashboard
  router.get("/locale/stats", (req: Request, res: Response) => {
    try {
      const args = ["locale", "stats", "--json"];
      if (req.query.module) args.push("-m", validateIdentifier(String(req.query.module), "module"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // Locale fix-undefined — scaffold [TODO] keys for undefined t() calls
  router.post("/locale/fix-undefined", (req: Request, res: Response) => {
    try {
      const args = ["locale", "fix-undefined"];
      if (req.body.module) args.push("-m", validateIdentifier(String(req.body.module), "module"));
      if (req.body.dryRun) args.push("--dry-run");
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // Locale export — export full audit JSON
  router.post("/locale/export", (req: Request, res: Response) => {
    try {
      const args = ["locale", "export"];
      if (req.body.module) args.push("-m", validateIdentifier(String(req.body.module), "module"));
      if (req.body.output) args.push("-o", sanitizeArg(String(req.body.output), "output path"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // ─── Diagnostics ──────────────────────────────────────────────

  router.get("/diagnostics/info", (_req: Request, res: Response) => {
    const id = executeCommand("nexora", ["info", "--json"], io, { cwd: nexoraRoot });
    res.json({ id });
  });

  router.get("/diagnostics/list/:type", (req: Request, res: Response) => {
    try {
      const safeType = validateTarget(
        String(req.params.type),
        ["modules", "features", "routes", "permissions", "endpoints", "events", "middleware", "seeders", "bg-jobs"],
        "list type"
      );
      const args = ["list", safeType];
      if (req.query.module) args.push(validateIdentifier(String(req.query.module), "module"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/actions/clean", (req: Request, res: Response) => {
    const args = ["clean"];
    if (req.body.deep) args.push("--deep");
    if (req.body.dryRun) args.push("--dry-run");
    const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
    res.json({ id });
  });

  // ─── Release ──────────────────────────────────────────────────

  router.post("/actions/release", (req: Request, res: Response) => {
    try {
      const safeLevel = validateTarget(String(req.body.level ?? "patch"), ["patch", "minor", "major"], "release level");
      const args = ["release", safeLevel];
      if (req.body.tag) args.push("--tag");
      if (req.body.dryRun) args.push("--dry-run");
      if (req.body.changelogOnly) args.push("--changelog-only");
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // ─── Install / Restore / Audit ────────────────────────────────

  router.post("/actions/install", (_req: Request, res: Response) => {
    const id = executeCommand("nexora", ["install"], io, { cwd: nexoraRoot });
    res.json({ id });
  });

  router.post("/actions/restore", (req: Request, res: Response) => {
    const args = ["restore"];
    if (req.body.frozen) args.push("--frozen");
    const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
    res.json({ id });
  });

  router.post("/actions/audit", (req: Request, res: Response) => {
    try {
      const args = ["audit"];
      if (req.body.target) args.push(validateTarget(String(req.body.target), ["frontend", "backend"], "audit target"));
      if (req.body.fix) args.push("--fix");
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // ─── Health Check Endpoints ───────────────────────────────────

  router.post("/actions/health-check", (req: Request, res: Response) => {
    try {
      const args = ["health"];
      if (req.body.ready) args.push("--ready");
      if (req.body.watch) args.push("--watch");
      if (req.body.url) args.push(validateUrl(String(req.body.url)));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // ─── Analyze ──────────────────────────────────────────────────

  router.post("/actions/analyze", (req: Request, res: Response) => {
    try {
      const args = ["analyze"];
      if (req.body.target) args.push(validateTarget(String(req.body.target), ["frontend", "backend"], "analyze target"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // ─── Format (with check mode) ─────────────────────────────────
  router.post("/actions/format-check", (_req: Request, res: Response) => {
    const id = executeCommand("nexora", ["format", "--check"], io, { cwd: nexoraRoot });
    res.json({ id });
  });

  // ─── Rebrand (N11 — sanitize name) ────────────────────────────
  router.post("/actions/rebrand", (req: Request, res: Response) => {
    try {
      const { name, prefix, domain, confirm, dryRun, skipRename } = req.body;
      const safeName = sanitizeArg(String(name), "brand name");
      const args = ["rebrand", "--name", safeName];
      if (prefix) args.push("--prefix", sanitizeArg(String(prefix), "prefix"));
      if (domain) args.push("--domain", sanitizeArg(String(domain), "domain"));
      if (skipRename) args.push("--skip-rename");
      if (confirm) args.push("--confirm");
      if (dryRun) args.push("--dry-run");
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // ─── Sync API (N12 — validate URL, sanitize module) ───────────
  router.post("/actions/sync-api", (req: Request, res: Response) => {
    try {
      const { swaggerUrl, module } = req.body;
      const safeUrl = validateUrl(String(swaggerUrl));
      const safeModule = validateIdentifier(String(module), "module");
      const args = ["sync-api", safeUrl, "-m", safeModule];
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot, module: safeModule });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // ─── Storybook ────────────────────────────────────────────────
  router.post("/actions/storybook", (req: Request, res: Response) => {
    const args = ["storybook"];
    if (req.body.build) args.push("--build");
    if (req.body.port) args.push("--port", String(Math.max(1000, Math.min(65535, parseInt(req.body.port) || 6006))));
    const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
    res.json({ id });
  });

  // ─── Logs (sanitize service name) ─────────────────────────────
  router.post("/actions/logs", (req: Request, res: Response) => {
    try {
      const args = ["logs"];
      if (req.body.target) args.push(validateTarget(req.body.target, ["backend", "docker"], "log source"));
      if (req.body.level) args.push("--level", sanitizeArg(String(req.body.level), "log level"));
      if (req.body.service) args.push(sanitizeArg(String(req.body.service), "service name"));
      if (req.body.since) args.push("--since", sanitizeArg(String(req.body.since), "since duration"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // ═══════════════════════════════════════════════════════
  // NEW v3.5 Routes (47 commands → 52 routes)
  // ═══════════════════════════════════════════════════════

  // NOTE: Extended generator routes (dto, mapper, repository, service, seeder, test, controller, job)
  // are defined individually below with proper validateIdentifier() sanitization.

  router.post("/generators/integration-test", (req: Request, res: Response) => {
    try {
      const args = ["new-integration-test", sanitizeArg(req.body.module, "module")];
      if (req.body.dryRun) args.push("--dry-run");
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/generators/full-scaffold", (req: Request, res: Response) => {
    try {
      const args = ["scaffold", "full", sanitizeArg(req.body.module, "module"), sanitizeArg(req.body.entity, "entity")];
      if (req.body.properties) args.push("-p", sanitizeArg(req.body.properties, "properties"));
      if (req.body.dryRun) args.push("--dry-run");
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/generators/dto", (req: Request, res: Response) => {
    try {
      const args = ["new-dto", sanitizeArg(req.body.module, "module"), sanitizeArg(req.body.entity, "entity")];
      if (req.body.properties) args.push("-p", sanitizeArg(req.body.properties, "properties"));
      if (req.body.dryRun) args.push("--dry-run");
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/generators/mapper", (req: Request, res: Response) => {
    try {
      const args = ["new-mapper", sanitizeArg(req.body.module, "module"), sanitizeArg(req.body.entity, "entity")];
      if (req.body.dryRun) args.push("--dry-run");
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/generators/repository", (req: Request, res: Response) => {
    try {
      const args = ["new-repository", sanitizeArg(req.body.module, "module"), sanitizeArg(req.body.entity, "entity")];
      if (req.body.dryRun) args.push("--dry-run");
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/generators/service", (req: Request, res: Response) => {
    try {
      const args = ["new-service", sanitizeArg(req.body.module, "module"), sanitizeArg(req.body.name, "name")];
      if (req.body.dryRun) args.push("--dry-run");
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/generators/seeder", (req: Request, res: Response) => {
    try {
      const args = ["new-seeder", sanitizeArg(req.body.module, "module"), sanitizeArg(req.body.name, "name")];
      if (req.body.dryRun) args.push("--dry-run");
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/generators/test", (req: Request, res: Response) => {
    try {
      const args = ["new-test", sanitizeArg(req.body.module, "module"), sanitizeArg(req.body.name || req.body.entity, "name")];
      if (req.body.type) args.push("--type", validateTarget(req.body.type, ["unit", "integration", "e2e"], "test type"));
      if (req.body.dryRun) args.push("--dry-run");
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/generators/controller", (req: Request, res: Response) => {
    try {
      const args = ["new-controller", sanitizeArg(req.body.module, "module"), sanitizeArg(req.body.name || req.body.entity, "name")];
      if (req.body.dryRun) args.push("--dry-run");
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/generators/job", (req: Request, res: Response) => {
    try {
      const args = ["new-job", sanitizeArg(req.body.module, "module"), sanitizeArg(req.body.name, "name")];
      if (req.body.schedule) args.push("--schedule", sanitizeArg(req.body.schedule, "schedule"));
      if (req.body.dryRun) args.push("--dry-run");
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // ── Architecture Intelligence ──
  router.get("/diagnostics/graph", (_req: Request, res: Response) => {
    const id = executeCommand("nexora", ["graph", "--json"], io, { cwd: nexoraRoot });
    res.json({ id });
  });

  router.get("/diagnostics/stats", (_req: Request, res: Response) => {
    const id = executeCommand("nexora", ["stats", "--json"], io, { cwd: nexoraRoot });
    res.json({ id });
  });

  router.post("/diagnostics/diff", (req: Request, res: Response) => {
    try {
      const args = ["diff", sanitizeArg(req.body.module, "module")];
      if (req.body.since) args.push("--since", sanitizeArg(req.body.since, "since"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.get("/diagnostics/inspect/:module", (req: Request, res: Response) => {
    try {
      const id = executeCommand("nexora", ["inspect", sanitizeArg(String(req.params.module), "module")], io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/diagnostics/unused", (req: Request, res: Response) => {
    try {
      const args = ["unused"];
      if (req.body.type) args.push("-t", sanitizeArg(req.body.type, "type"));
      if (req.body.module) args.push("-m", sanitizeArg(req.body.module, "module"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/diagnostics/complexity", (req: Request, res: Response) => {
    try {
      const args = ["complexity"];
      if (req.body.module) args.push("-m", sanitizeArg(req.body.module, "module"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/diagnostics/coverage-merge", (req: Request, res: Response) => {
    const id = executeCommand("nexora", ["coverage", "merge"], io, { cwd: nexoraRoot });
    res.json({ id });
  });

  // ── Architecture Compliance Auditor ──
  router.post("/diagnostics/arch-check", async (req: Request, res: Response) => {
    try {
      const options = {
        target: req.body.target || "all",
        depth: req.body.depth || "deep",
        modules: req.body.modules,
        exclude: req.body.exclude,
        features: req.body.features,
        rules: req.body.rules,
      };
      const report = await runArchCheck(nexoraRoot, options);
      res.json(report);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  router.post("/diagnostics/arch-check/export", async (req: Request, res: Response) => {
    try {
      const options = req.body.options || {};
      const format = req.body.format || "docx";
      const report = await runArchCheck(nexoraRoot, options);

      if (format === "docx") {
        const buffer = await exportDocx(report);
        res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
        res.setHeader("Content-Disposition", 'attachment; filename="nexora-arch-report.docx"');
        res.send(buffer);
      } else {
        const html = exportHtml(report);
        res.setHeader("Content-Type", "text/html");
        res.setHeader("Content-Disposition", 'attachment; filename="nexora-arch-report.html"');
        res.send(html);
      }
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  router.get("/diagnostics/arch-check/history", (_req: Request, res: Response) => {
    try {
      const history = getRecentArchHistory(nexoraRoot, 50);
      const delta = getArchScoreDelta(nexoraRoot);
      res.json({ entries: history, delta });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  router.get("/config/show", (_req: Request, res: Response) => {
    const id = executeCommand("nexora", ["config", "show", "--json"], io, { cwd: nexoraRoot });
    res.json({ id });
  });

  // ── Extended Database Commands ──
  router.post("/database/compare", (req: Request, res: Response) => {
    try {
      const args = ["db", "compare", sanitizeArg(req.body.source, "source"), sanitizeArg(req.body.target, "target")];
      if (req.body.module) args.push("-m", sanitizeArg(req.body.module, "module"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/database/snapshot", (req: Request, res: Response) => {
    try {
      const args = ["db", "snapshot"];
      if (req.body.module) args.push("-m", sanitizeArg(req.body.module, "module"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.get("/database/history", (req: Request, res: Response) => {
    try {
      const args = ["db", "history"];
      if (req.query.module) args.push("-m", sanitizeArg(String(req.query.module), "module"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/database/generate-seed", (req: Request, res: Response) => {
    try {
      const args = ["db", "generate-seed", sanitizeArg(req.body.module, "module"), sanitizeArg(req.body.entity, "entity")];
      if (req.body.dryRun) args.push("--dry-run");
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/database/anonymize", (req: Request, res: Response) => {
    try {
      const args = ["db", "anonymize"];
      if (req.body.module) args.push("-m", sanitizeArg(req.body.module, "module"));
      if (req.body.dryRun) args.push("--dry-run");
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/database/export", (req: Request, res: Response) => {
    try {
      const args = ["db", "export"];
      if (req.body.module) args.push("-m", sanitizeArg(req.body.module, "module"));
      if (req.body.format) args.push("--format", validateTarget(req.body.format, ["sql", "json"], "format"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/database/import", (req: Request, res: Response) => {
    try {
      const args = ["db", "import", sanitizeArg(req.body.file, "file")];
      if (req.body.module) args.push("-m", sanitizeArg(req.body.module, "module"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // ── Quality & DevOps ──
  router.post("/actions/benchmark", (req: Request, res: Response) => {
    try {
      const args = ["benchmark", sanitizeArg(req.body.url, "url")];
      if (req.body.rps) args.push("--rps", sanitizeArg(String(req.body.rps), "rps"));
      if (req.body.duration) args.push("--duration", sanitizeArg(String(req.body.duration), "duration"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/actions/changelog", (req: Request, res: Response) => {
    try {
      const args = ["changelog"];
      if (req.body.since) args.push("--since", sanitizeArg(req.body.since, "since"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/actions/publish", (req: Request, res: Response) => {
    try {
      const args = ["publish"];
      if (req.body.target) args.push("-t", validateTarget(req.body.target, ["docker", "zip", "azure"], "target"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/actions/init-contributor", (_req: Request, res: Response) => {
    const id = executeCommand("nexora", ["init-contributor"], io, { cwd: nexoraRoot });
    res.json({ id });
  });

  router.post("/actions/report", (req: Request, res: Response) => {
    try {
      const args = ["report"];
      if (req.body.format) args.push("--format", validateTarget(req.body.format, ["text", "json", "html"], "format"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/actions/ci-pipeline", (req: Request, res: Response) => {
    try {
      const args = ["ci-pipeline"];
      if (req.body.provider) args.push("-p", validateTarget(req.body.provider, ["github", "gitlab", "azure"], "provider"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/actions/upgrade", (_req: Request, res: Response) => {
    const id = executeCommand("nexora", ["upgrade"], io, { cwd: nexoraRoot });
    res.json({ id });
  });

  // ── Enterprise: Tenants ──
  router.get("/tenants", (_req: Request, res: Response) => {
    const id = executeCommand("nexora", ["tenant", "list", "--json"], io, { cwd: nexoraRoot });
    res.json({ id });
  });

  router.post("/tenants/:id/clone", (req: Request, res: Response) => {
    try {
      const args = ["tenant", "clone", sanitizeArg(String(req.params.id), "tenant id")];
      if (req.body.target) args.push("--target", sanitizeArg(req.body.target, "target"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/tenants/:id/export", (req: Request, res: Response) => {
    try {
      const args = ["tenant", "export", sanitizeArg(String(req.params.id), "tenant id")];
      if (req.body.format) args.push("--format", validateTarget(req.body.format, ["json", "sql"], "format"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // ── Enterprise: Cache ──
  router.post("/cache/flush", (req: Request, res: Response) => {
    try {
      const args = ["cache", "flush"];
      if (req.body.tenant) args.push("--tenant", sanitizeArg(req.body.tenant, "tenant"));
      if (req.body.prefix) args.push("--prefix", sanitizeArg(req.body.prefix, "prefix"));
      if (req.body.all) args.push("--all");
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.get("/cache/stats", (_req: Request, res: Response) => {
    const id = executeCommand("nexora", ["cache", "stats"], io, { cwd: nexoraRoot });
    res.json({ id });
  });

  // ── Enterprise: Webhooks & Features ──
  router.post("/webhooks/test", (req: Request, res: Response) => {
    try {
      const args = ["webhook", "test", sanitizeArg(req.body.eventType, "event type")];
      if (req.body.url) args.push("--url", sanitizeArg(req.body.url, "url"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/features/toggle", (req: Request, res: Response) => {
    try {
      const args = ["feature", "toggle", sanitizeArg(req.body.feature, "feature")];
      if (req.body.tenant) args.push("--tenant", sanitizeArg(req.body.tenant, "tenant"));
      if (req.body.enable) args.push("--enable");
      if (req.body.disable) args.push("--disable");
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.get("/features", (_req: Request, res: Response) => {
    const id = executeCommand("nexora", ["feature", "list", "--json"], io, { cwd: nexoraRoot });
    res.json({ id });
  });

  // ── DX Shortcuts ──
  router.post("/actions/search", (req: Request, res: Response) => {
    try {
      const args = ["search", sanitizeArg(req.body.query, "query")];
      if (req.body.scope) args.push("--scope", validateTarget(req.body.scope, ["backend", "frontend", "all"], "scope"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // ── Security & Compliance ──
  router.post("/security/license-check", (_req: Request, res: Response) => {
    const id = executeCommand("nexora", ["license", "check"], io, { cwd: nexoraRoot });
    res.json({ id });
  });

  router.post("/security/secret-scan", (_req: Request, res: Response) => {
    const id = executeCommand("nexora", ["secret-scan"], io, { cwd: nexoraRoot });
    res.json({ id });
  });

  router.post("/security/cors-check", (req: Request, res: Response) => {
    try {
      const args = ["cors", "check"];
      if (req.body.url) args.push("--url", sanitizeArg(req.body.url, "url"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  router.post("/security/permissions-audit", (req: Request, res: Response) => {
    try {
      const args = ["permissions", "audit"];
      if (req.body.module) args.push("-m", sanitizeArg(req.body.module, "module"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // ── Observability ──
  router.post("/actions/trace", (req: Request, res: Response) => {
    try {
      const args = ["trace"];
      if (req.body.port) args.push("--port", sanitizeArg(String(req.body.port), "port"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // ─── Docs Management ────────────────────────────────────────────

  const docsRoot = resolve(nexoraRoot, "docs");
  let docsTreeCache: any = null;
  let docsTreeCacheTime = 0;
  const DOCS_CACHE_TTL = 5000; // 5s

  // Safe path validator — prevents directory traversal
  function safeDocsPath(rel: string): string | null {
    const abs = resolve(docsRoot, rel);
    if (!abs.startsWith(docsRoot)) return null;
    return abs;
  }

  // Build docs tree node recursively
  function buildDocsTree(dir: string, relBase: string): any[] {
    if (!existsSync(dir)) return [];
    return readdirSync(dir, { withFileTypes: true })
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((entry) => {
        const rel = `${relBase}/${entry.name}`.replace(/^\//, "");
        const abs = resolve(dir, entry.name);
        if (entry.isDirectory()) {
          return { name: entry.name, path: rel, type: "dir", children: buildDocsTree(abs, rel) };
        }
        if (entry.name.endsWith(".md")) {
          const stat = statSync(abs);
          return { name: entry.name, path: rel, type: "file", size: stat.size, modified: stat.mtime };
        }
        return null;
      })
      .filter(Boolean);
  }

  // GET /api/docs/tree?lang=en
  router.get("/docs/tree", (req: Request, res: Response) => {
    const lang = String(req.query.lang || "en");
    const langDir = resolve(docsRoot, lang);
    if (!existsSync(langDir)) { res.json([]); return; }
    const cacheKey = `tree:${lang}`;
    const now = Date.now();
    if (docsTreeCache?._key === cacheKey && now - docsTreeCacheTime < DOCS_CACHE_TTL) {
      res.json(docsTreeCache.data);
      return;
    }
    const tree = buildDocsTree(langDir, "");
    docsTreeCache = { _key: cacheKey, data: tree };
    docsTreeCacheTime = now;
    res.json(tree);
  });

  // GET /api/docs/file?path=...&lang=en
  router.get("/docs/file", (req: Request, res: Response) => {
    const rel = String(req.query.path || "");
    const lang = String(req.query.lang || "en");
    const langDir = resolve(docsRoot, lang);
    const abs = resolve(langDir, rel);
    if (!abs.startsWith(docsRoot)) { res.status(403).json({ error: "Path traversal denied" }); return; }
    if (!existsSync(abs)) { res.status(404).json({ error: "File not found" }); return; }
    const content = readFileSync(abs, "utf-8");
    const stat = statSync(abs);
    res.json({ content, size: stat.size, modified: stat.mtime, path: rel, lang });
  });

  // GET /api/docs/stats?lang=en
  router.get("/docs/stats", (req: Request, res: Response) => {
    const lang = String(req.query.lang || "en");
    // Try SQLite first
    const dbStats = dbGetDocsStats(lang);
    if (dbStats.totalPages > 0) {
      res.json({
        totalPages: dbStats.totalPages, totalWords: dbStats.totalWords,
        avgHealth: dbStats.avgHealth,
        avgReadingTimeMin: Math.round(dbStats.totalWords / 200 / Math.max(dbStats.totalPages, 1) * 10) / 10,
      });
      return;
    }
    // Fallback: scan files
    const langDir = resolve(docsRoot, lang);
    if (!existsSync(langDir)) { res.json({ totalPages: 0, totalWords: 0, avgHealth: 0, avgReadingTimeMin: 0 }); return; }
    let totalPages = 0, totalWords = 0;
    function scan(dir: string) {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const full = resolve(dir, e.name);
        if (e.isDirectory()) { scan(full); continue; }
        if (!e.name.endsWith(".md") || e.name === "README.md") continue;
        totalPages++;
        totalWords += readFileSync(full, "utf-8").split(/\s+/).length;
      }
    }
    scan(langDir);
    res.json({ totalPages, totalWords, avgHealth: 0,
      avgReadingTimeMin: Math.round(totalWords / 200 / Math.max(totalPages, 1) * 10) / 10 });
  });

  // GET /api/docs/search?q=...&limit=20&lang=en
  router.get("/docs/search", (req: Request, res: Response) => {
    const q = String(req.query.q || "").toLowerCase();
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const lang = String(req.query.lang || "en");
    if (!q) { res.json([]); return; }
    const base = lang === "en" ? docsRoot : resolve(docsRoot, lang);
    const results: any[] = [];
    function scan(dir: string) {
      if (results.length >= limit) return;
      if (!existsSync(dir)) return;
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const full = resolve(dir, e.name);
        if (e.isDirectory()) { scan(full); continue; }
        if (!e.name.endsWith(".md")) continue;
        const content = readFileSync(full, "utf-8");
        const lines = content.split("\n");
        for (let i = 0; i < lines.length; i++) {
          if (lines[i].toLowerCase().includes(q)) {
            const rel = full.replace(base + "/", "").replace(base + "\\", "");
            results.push({ file: rel, line: i + 1, context: lines.slice(Math.max(0,i-1), i+3).join("\n") });
            break;
          }
        }
      }
    }
    scan(base);
    res.json(results.slice(0, limit));
  });

  // GET /api/docs/coverage
  router.get("/docs/coverage", (_req: Request, res: Response) => {
    try {
      const id = executeCommand("nexora", ["docs", "coverage", "--json"], io, { cwd: nexoraRoot });
      res.json({ id, message: "Coverage scan started — subscribe to command output" });
    } catch (err: any) { res.status(500).json({ error: err.message }); }
  });

  // GET /api/docs/stale?days=90&lang=en
  router.get("/docs/stale", (req: Request, res: Response) => {
    const days = Number(req.query.days) || 90;
    const lang = String(req.query.lang || "en");
    try {
      const stalePages = dbGetDocsStale(lang, days);
      res.json(stalePages.map(p => ({
        file: p.file_path, lastUpdated: p.last_updated || "unknown",
        daysSince: p.last_updated ? Math.floor((Date.now() - new Date(p.last_updated).getTime()) / 86400000) : 999,
      })));
    } catch {
      res.json([]);
    }
  });

  // GET /api/docs/health?category=&min=0
  router.get("/docs/health", (req: Request, res: Response) => {
    const min = Number(req.query.min) || 0;
    const health: any[] = [];
    if (!existsSync(docsRoot)) { res.json([]); return; }

    // Runtime health scorer — computes score from content when frontmatter is absent
    function computeHealthScore(content: string): { score: number; grade: string } {
      let score = 0;
      const lines = content.split("\n");
      const bodyLines = lines.filter(l => !l.startsWith("---"));
      const words = bodyLines.join(" ").split(/\s+/).filter(Boolean).length;

      // Word count (max 20)
      if (words >= 300) score += 20;
      else if (words >= 100) score += 10;
      else if (words >= 50) score += 5;

      // Has headings (max 15)
      const headings = bodyLines.filter(l => /^#{1,4}\s/.test(l)).length;
      if (headings >= 3) score += 15;
      else if (headings >= 1) score += 8;

      // Has code blocks (max 15)
      const codeBlocks = (content.match(/```/g) || []).length / 2;
      if (codeBlocks >= 2) score += 15;
      else if (codeBlocks >= 1) score += 8;

      // Has mermaid diagrams (max 15)
      const mermaid = (content.match(/```mermaid/g) || []).length;
      if (mermaid >= 1) score += 15;

      // Has tables (max 10)
      const tables = bodyLines.filter(l => /^\|.*\|$/.test(l.trim())).length;
      if (tables >= 4) score += 10;
      else if (tables >= 2) score += 5;

      // Has callouts/alerts (max 10)
      const callouts = bodyLines.filter(l => /^>\s*\[!/.test(l)).length;
      if (callouts >= 1) score += 10;

      // Has links/references (max 10)
      const links = bodyLines.filter(l => /\[.*\]\(.*\)/.test(l)).length;
      if (links >= 2) score += 10;
      else if (links >= 1) score += 5;

      // Has substantial intro paragraph after heading (max 5)
      const afterHeading = bodyLines.slice(1).find(l => l.trim().length > 30);
      if (afterHeading) score += 5;

      score = Math.min(score, 100);
      const grade = score >= 90 ? "Excellent" : score >= 70 ? "Good" : score >= 50 ? "Needs Work" : "Poor";
      return { score, grade };
    }

    // Try SQLite first
    const lang = String(req.query.lang || "en");
    const dbHealth = dbGetDocsHealth(lang, min > 0 ? min : undefined);
    if (dbHealth.length > 0) {
      const mapped = dbHealth.map(p => ({
        slug: p.slug, score: p.health_score, grade: p.health_grade,
        file: p.file_path,
      }));
      res.json(mapped.sort((a, b) => a.score - b.score));
      return;
    }
    // Fallback: scan files
    function scan(dir: string) {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const full = resolve(dir, e.name);
        if (e.isDirectory()) { scan(full); continue; }
        if (!e.name.endsWith(".md") || e.name === "README.md") continue;
        const content = readFileSync(full, "utf-8");
        const computed = computeHealthScore(content);
        const slug = e.name.replace(".md", "");
        if (computed.score >= min) {
          health.push({ slug, score: computed.score, grade: computed.grade, file: full.replace(docsRoot, "") });
        }
      }
    }
    const healthLangDir = resolve(docsRoot, lang);
    if (existsSync(healthLangDir)) scan(healthLangDir);
    res.json(health.sort((a, b) => a.score - b.score));
  });

  // GET /api/docs/health-detail?slug=X&lang=Y — per-page health breakdown
  router.get("/docs/health-detail", (req: Request, res: Response) => {
    const slug = String(req.query.slug || "");
    const lang = String(req.query.lang || "en");
    if (!slug) { res.status(400).json({ error: "slug is required" }); return; }

    // Find the file from SQLite
    const dbPages = dbGetDocsPagesByLang(lang);
    const page = dbPages.find(p => p.slug === slug);
    let filePath = "";
    if (page?.file_path) {
      filePath = resolve(docsRoot, lang, page.file_path.replace(/^[\\/]+/, ""));
    } else {
      // Fallback: scan for the slug in the language directory
      const langDir = resolve(docsRoot, lang);
      const slugEnd = slug.split("/").pop() || slug;
      function findFile(dir: string): string | null {
        if (!existsSync(dir)) return null;
        for (const e of readdirSync(dir, { withFileTypes: true })) {
          const full = resolve(dir, e.name);
          if (e.isDirectory()) { const r = findFile(full); if (r) return r; }
          else if (e.name.endsWith(".md") && e.name.includes(slugEnd)) return full;
        }
        return null;
      }
      filePath = findFile(langDir) || "";
    }

    if (!filePath || !existsSync(filePath)) {
      res.status(404).json({ error: `File not found for slug: ${slug}` });
      return;
    }

    const content = readFileSync(filePath, "utf-8");
    const lines = content.split("\n");
    const words = content.replace(/```[\s\S]*?```/g, "").replace(/[#*>`\[\]]/g, "").trim().split(/\s+/).filter(Boolean).length;
    const headings = lines.filter(l => /^#{1,4}\s/.test(l)).length;
    const codeBlocks = Math.floor((content.match(/```/g) || []).length / 2);
    const mermaid = (content.match(/```mermaid/g) || []).length;
    const tableRows = lines.filter(l => /^\|.*\|$/.test(l.trim())).length;
    const callouts = lines.filter(l => /^>\s*\[!/.test(l)).length;
    const links = lines.filter(l => /\[.*\]\(.*\)/.test(l)).length;
    const hasIntro = lines.slice(1).some(l => l.trim().length > 30 && !l.startsWith("#") && !l.startsWith("|") && !l.startsWith(">") && !l.startsWith("```"));
    const hasSeeAlso = content.includes("## See Also");

    // Determine if commercial (from slug or DB category)
    const isCommercial = filePath.includes("commercial-docs") || (page?.category || "").startsWith("commercial");

    const breakdown: Array<{ criterion: string; maxPoints: number; earned: number; status: "pass" | "fail"; priority: "high" | "medium" | "low"; suggestion?: string }> = [];
    let total = 0;

    // 1. Description / Intro (10 pts)
    const introEarned = hasIntro ? 10 : 0;
    total += introEarned;
    breakdown.push({ criterion: "Description / Intro", maxPoints: 10, earned: introEarned, status: introEarned > 0 ? "pass" : "fail", priority: "high", ...(!introEarned ? { suggestion: "Add an introductory paragraph after the title" } : {}) });

    // 2. Word Count (15 pts)
    const minWords = isCommercial ? 80 : 150;
    const wordEarned = words >= minWords ? 15 : 0;
    total += wordEarned;
    breakdown.push({ criterion: "Word Count", maxPoints: 15, earned: wordEarned, status: wordEarned > 0 ? "pass" : "fail", priority: "high", ...(!wordEarned ? { suggestion: `Expand content — currently ${words} words, aim for ${minWords}+` } : {}) });

    // 3. Code Examples (15 pts)
    const codeEarned = isCommercial ? 15 : (codeBlocks >= 1 ? 15 : 0);
    total += codeEarned;
    breakdown.push({ criterion: "Code Examples", maxPoints: 15, earned: codeEarned, status: codeEarned > 0 ? "pass" : "fail", priority: "high", ...(!codeEarned ? { suggestion: "Add code blocks with examples" } : {}) });

    // 4. Visual Aids (10 pts)
    const hasVisuals = mermaid > 0 || tableRows >= 4 || callouts > 0;
    const visualEarned = hasVisuals ? 10 : 0;
    total += visualEarned;
    breakdown.push({ criterion: "Visual Aids", maxPoints: 10, earned: visualEarned, status: visualEarned > 0 ? "pass" : "fail", priority: "medium", ...(!visualEarned ? { suggestion: "Add a diagram, table, or comparison" } : {}) });

    // 5. Reference Tables (10 pts)
    const tableEarned = tableRows >= 4 ? 10 : (isCommercial && links >= 2 ? 10 : 0);
    total += tableEarned;
    breakdown.push({ criterion: "Reference Tables", maxPoints: 10, earned: tableEarned, status: tableEarned > 0 ? "pass" : "fail", priority: "medium", ...(!tableEarned ? { suggestion: "Add a reference table for structured data" } : {}) });

    // 6. Related Links (10 pts)
    const linkEarned = hasSeeAlso || links >= 2 ? 10 : 0;
    total += linkEarned;
    breakdown.push({ criterion: "Related Links", maxPoints: 10, earned: linkEarned, status: linkEarned > 0 ? "pass" : "fail", priority: "low", ...(!linkEarned ? { suggestion: "Add relatedSlugs or cross-references" } : {}) });

    // 7. Freshness (10 pts) — use DB lastUpdated or assume fresh
    const lastUpdated = page?.last_updated;
    let freshnessEarned = 10;
    let freshnessSuggestion: string | undefined;
    if (lastUpdated) {
      const days = Math.floor((Date.now() - new Date(lastUpdated).getTime()) / 86400000);
      if (days > 90) { freshnessEarned = 0; freshnessSuggestion = `Content is ${days} days old — update lastUpdated`; }
    }
    total += freshnessEarned;
    breakdown.push({ criterion: "Freshness", maxPoints: 10, earned: freshnessEarned, status: freshnessEarned > 0 ? "pass" : "fail", priority: "high", ...(freshnessSuggestion ? { suggestion: freshnessSuggestion } : {}) });

    // 8. Section Depth (10 pts)
    const sections = lines.filter(l => /^#{2,4}\s/.test(l)).length;
    const depthEarned = sections >= 2 ? 10 : 0;
    total += depthEarned;
    breakdown.push({ criterion: "Section Depth", maxPoints: 10, earned: depthEarned, status: depthEarned > 0 ? "pass" : "fail", priority: "low", ...(!depthEarned ? { suggestion: "Add more sub-sections for depth" } : {}) });

    // 9. Heading Structure (5 pts)
    const headingEarned = headings >= 2 ? 5 : 0;
    total += headingEarned;
    breakdown.push({ criterion: "Heading Structure", maxPoints: 5, earned: headingEarned, status: headingEarned > 0 ? "pass" : "fail", priority: "low", ...(!headingEarned ? { suggestion: "Add heading hierarchy (## / ###)" } : {}) });

    // 10. Callouts / Tips (5 pts)
    const calloutEarned = callouts >= 1 ? 5 : 0;
    total += calloutEarned;
    breakdown.push({ criterion: "Callouts / Tips", maxPoints: 5, earned: calloutEarned, status: calloutEarned > 0 ? "pass" : "fail", priority: "low", ...(!calloutEarned ? { suggestion: "Add info boxes or tips (> [!NOTE])" } : {}) });

    const score = Math.min(total, 100);
    const grade = score >= 90 ? "Excellent" : score >= 70 ? "Good" : score >= 50 ? "Needs Work" : "Poor";

    res.json({ slug, score, grade, words, breakdown });
  });

  // POST /api/docs/reconcile — remove SQLite entries for files that no longer exist on disk
  router.post("/docs/reconcile", (req: Request, res: Response) => {
    try {
      const lang = String(req.body.lang || "en");
      const dbPages = dbGetDocsPagesByLang(lang);
      const langDir = resolve(docsRoot, lang);
      let removed = 0;
      if (!existsSync(langDir)) {
        // Entire lang folder gone — clear all
        clearDocsPages(lang);
        removed = dbPages.length;
      } else {
        for (const p of dbPages) {
          const fullPath = resolve(langDir, p.file_path.replace(/^[\\\/]+/, ""));
          if (!existsSync(fullPath)) {
            getDatabase().prepare("DELETE FROM docs_pages WHERE slug = ? AND lang = ?").run(p.slug, p.lang);
            removed++;
          }
        }
      }
      docsTreeCache = null;
      res.json({ reconciled: true, removed, remaining: dbPages.length - removed });
    } catch (err: any) { res.status(500).json({ error: err.message }); }
  });

  // GET /api/docs/languages
  router.get("/docs/languages", (_req: Request, res: Response) => {
    const langs = ["en", "ar", "fr", "ru", "zh", "es", "de"];
    // Merge file-system presence with SQLite counts
    const dbLangs = dbGetAllDocsLangs();
    const dbMap = new Map(dbLangs.map(l => [l.lang, l.pageCount]));
    const result = langs.map((code) => {
      const dir = resolve(docsRoot, code);
      let fsCount = 0;
      if (existsSync(dir)) {
        function count(d: string) {
          for (const e of readdirSync(d, { withFileTypes: true })) {
            if (e.isDirectory()) count(resolve(d, e.name));
            else if (e.name.endsWith(".md") && e.name !== "README.md") fsCount++;
          }
        }
        count(dir);
      }
      // Use the higher count between filesystem and DB (DB may be stale until reconcile)
      const pageCount = Math.max(fsCount, dbMap.get(code) || 0);
      return { code, synced: pageCount > 0, pageCount };
    });
    res.json(result);
  });

  // POST /api/docs/ingest — accepts CLI JSON output and populates SQLite
  router.post("/docs/ingest", (req: Request, res: Response) => {
    try {
      const { pages, lang } = req.body;
      if (!pages || !Array.isArray(pages)) {
        res.status(400).json({ error: "pages array is required" });
        return;
      }
      const targetLang = lang || "en";
      // Clear old entries for this lang, then insert new
      clearDocsPages(targetLang);
      for (const p of pages) {
        upsertDocsPage({
          slug: p.slug,
          lang: targetLang,
          title: p.title || "",
          description: p.description || null,
          category: p.category || "",
          page_order: p.order || 0,
          file_path: p.filePath || p.path || "",
          word_count: p.words || 0,
          section_count: p.sections || 0,
          health_score: p.health || p.healthScore || 0,
          health_grade: p.healthGrade || p.grade || "—",
          last_updated: p.lastUpdated || null,
        });
      }
      res.json({ inserted: pages.length, lang: targetLang });
    } catch (err: any) { res.status(500).json({ error: err.message }); }
  });

  // POST /api/actions/docs-sync
  router.post("/actions/docs-sync", (req: Request, res: Response) => {
    try {
      const args = ["docs", "sync"];
      if (req.body.clean)    args.push("--clean");
      if (req.body.dryRun)   args.push("--dry-run");
      if (req.body.json)     args.push("--json");
      if (req.body.category) args.push("--category", sanitizeArg(req.body.category, "category"));
      if (req.body.scope)    args.push("--scope", sanitizeArg(req.body.scope, "scope"));
      if (req.body.lang)     args.push("--lang", sanitizeArg(req.body.lang, "lang"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      docsTreeCache = null;
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // POST /api/actions/docs-validate
  router.post("/actions/docs-validate", (req: Request, res: Response) => {
    try {
      const args = ["docs", "validate"];
      if (req.body.strict)   args.push("--strict");
      if (req.body.category) args.push("--category", sanitizeArg(req.body.category, "category"));
      if (req.body.scope)    args.push("--scope", sanitizeArg(req.body.scope, "scope"));
      if (req.body.lang)     args.push("--lang", sanitizeArg(req.body.lang, "lang"));
      args.push("--json");
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // POST /api/actions/docs-export
  router.post("/actions/docs-export", (req: Request, res: Response) => {
    try {
      const args = ["docs", "export"];
      if (req.body.format)     args.push("--format", sanitizeArg(req.body.format, "format"));
      if (req.body.scope)      args.push("--scope", sanitizeArg(req.body.scope, "scope"));
      if (req.body.lang)       args.push("--lang", sanitizeArg(req.body.lang, "lang"));
      if (req.body.book)       args.push("--book");
      if (req.body.page)       args.push("--page", sanitizeArg(req.body.page, "page"));
      if (req.body.toc)        args.push("--toc");
      if (req.body.cover)      args.push("--cover");
      if (req.body.theme)      args.push("--theme", sanitizeArg(req.body.theme, "theme"));
      if (req.body.noLogo)     args.push("--no-logo");
      if (req.body.noHeader)   args.push("--no-header");
      if (req.body.output)     args.push("--out", sanitizeArg(req.body.output, "output"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // POST /api/actions/docs-new
  router.post("/actions/docs-new", (req: Request, res: Response) => {
    try {
      const { category, slug, title, template } = req.body;
      if (!category || !slug) { res.status(400).json({ error: "category and slug are required" }); return; }
      const args = ["docs", "new",
        sanitizeArg(category, "category"),
        sanitizeArg(slug, "slug"),
      ];
      if (title)    args.push("--title", sanitizeArg(title, "title"));
      if (template) args.push("--template", sanitizeArg(template, "template"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      docsTreeCache = null;
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // POST /api/actions/docs-clean
  router.post("/actions/docs-clean", (req: Request, res: Response) => {
    try {
      const args = ["docs", "clean"];
      if (req.body.dryRun)      args.push("--dry-run");
      if (req.body.orphansOnly) args.push("--orphans-only");
      if (req.body.scope)       args.push("--scope", sanitizeArg(req.body.scope, "scope"));
      if (req.body.lang)        args.push("--lang", sanitizeArg(req.body.lang, "lang"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      docsTreeCache = null;
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // POST /api/actions/docs-coverage
  router.post("/actions/docs-coverage", (req: Request, res: Response) => {
    try {
      const args = ["docs", "coverage", "--json"];
      if (req.body.category) args.push("--category", sanitizeArg(req.body.category, "category"));
      if (req.body.scope)    args.push("--scope", sanitizeArg(req.body.scope, "scope"));
      if (req.body.lang)     args.push("--lang", sanitizeArg(req.body.lang, "lang"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // POST /api/actions/docs-diff
  router.post("/actions/docs-diff", (req: Request, res: Response) => {
    try {
      const args = ["docs", "diff"];
      if (req.body.since) args.push("--since", sanitizeArg(req.body.since, "since"));
      if (req.body.stat)  args.push("--stat");
      if (req.body.lang)  args.push("--lang", sanitizeArg(req.body.lang, "lang"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // POST /api/actions/docs-list
  router.post("/actions/docs-list", (req: Request, res: Response) => {
    try {
      const args = ["docs", "list"];
      if (req.body.orphans)   args.push("--orphans");
      if (req.body.stale)     args.push("--stale");
      if (req.body.lowHealth) args.push("--low-health");
      if (req.body.category)  args.push("--category", sanitizeArg(req.body.category, "category"));
      if (req.body.scope)     args.push("--scope", sanitizeArg(req.body.scope, "scope"));
      if (req.body.lang)      args.push("--lang", sanitizeArg(req.body.lang, "lang"));
      if (req.body.sort)      args.push("--sort", sanitizeArg(req.body.sort, "sort"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  // POST /api/actions/docs-ci
  router.post("/actions/docs-ci", (req: Request, res: Response) => {
    try {
      const args = ["docs", "ci", "--json"];
      if (req.body.failOnDrift)    args.push("--fail-on-drift");
      if (req.body.failOnOrphans)  args.push("--fail-on-orphans");
      if (req.body.failOnCoverage) args.push("--fail-on-coverage");
      if (req.body.failOnHealth)   args.push("--fail-on-health", String(req.body.failOnHealth));
      if (req.body.scope)          args.push("--scope", sanitizeArg(req.body.scope, "scope"));
      if (req.body.lang)           args.push("--lang", sanitizeArg(req.body.lang, "lang"));
      const id = executeCommand("nexora", args, io, { cwd: nexoraRoot });
      res.json({ id });
    } catch (err: any) { res.status(400).json({ error: err.message }); }
  });

  return router;
}

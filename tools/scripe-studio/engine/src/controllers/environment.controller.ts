// ─── Environment Controller ───────────────────────────────────────
// Environment config read/write/delete, .env generation, secrets, validation.

import type { Request, Response } from "express";
import type { IController, ControllerContext } from "../interfaces/index.js";
import { executeCommand } from "../services/cli-executor.js";
import { resolve } from "path";
import { readFileSync, writeFileSync, existsSync } from "fs";
import { validateEnvKey } from "../utils/sanitize.js";

export class EnvironmentController implements IController {
  readonly name = "Environment";

  register({ router, io, scripeRoot }: ControllerContext): void {

    // Pattern-based secret detection
    const SENSITIVE_KEYS = /(secret|password|passwd|pwd|pass\b|connectionstring|apikey|accesskey|secretkey|token|credential|certificate|encryption|signing|authtoken|webhooksecret|sid\b)/i;

    function parseEnv(filePath: string): Array<{ key: string; value: string; masked: boolean }> {
      if (!existsSync(filePath)) return [];
      const content = readFileSync(filePath, "utf-8");
      return content.split("\n")
        .filter((line: string) => line.trim() && !line.startsWith("#"))
        .map((line: string) => {
          const eqIndex = line.indexOf("=");
          if (eqIndex === -1) return null;
          const key = line.slice(0, eqIndex).trim();
          const rawValue = line.slice(eqIndex + 1).trim();
          return { key, value: rawValue, masked: SENSITIVE_KEYS.test(key) };
        })
        .filter((e): e is { key: string; value: string; masked: boolean } => e !== null);
    }

    function flattenJson(obj: any, prefix = ""): Array<{ key: string; value: string; masked: boolean }> {
      const entries: Array<{ key: string; value: string; masked: boolean }> = [];
      for (const [k, v] of Object.entries(obj)) {
        const fullKey = prefix ? `${prefix}.${k}` : k;
        if (v !== null && typeof v === "object" && !Array.isArray(v)) {
          entries.push(...flattenJson(v, fullKey));
        } else if (Array.isArray(v)) {
          for (let i = 0; i < v.length; i++) {
            const item = v[i];
            const itemKey = `${fullKey}[${i}]`;
            if (item !== null && typeof item === "object") {
              entries.push(...flattenJson(item, itemKey));
            } else {
              entries.push({ key: itemKey, value: String(item ?? ""), masked: SENSITIVE_KEYS.test(fullKey) });
            }
          }
        } else {
          entries.push({ key: fullKey, value: String(v ?? ""), masked: SENSITIVE_KEYS.test(fullKey) });
        }
      }
      return entries;
    }

    function safeParseJson(filePath: string): any | null {
      try {
        const raw = readFileSync(filePath, "utf-8").replace(/^\uFEFF/, "");
        const cleanJson = raw.replace(/("(?:[^"\\]|\\.)*")|\/\*[\s\S]*?\*\/|\/\/.*/g, (m, g1) => g1 ?? "");
        return JSON.parse(cleanJson);
      } catch {
        return null;
      }
    }

    const fileMap: Record<string, string> = {
      frontend_env: resolve(scripeRoot, "SCRIPE-Frontend", ".env"),
      frontend_env_local: resolve(scripeRoot, "SCRIPE-Frontend", ".env.local"),
      frontend_env_dev: resolve(scripeRoot, "SCRIPE-Frontend", ".env.development"),
      backend_env: resolve(scripeRoot, "SCRIPE-Backend", ".env"),
    };

    // Read all environment configs
    router.get("/config/env", (_req: Request, res: Response) => {
      try {
        const result: Record<string, any> = {};
        for (const [label, path] of Object.entries(fileMap)) {
          if (existsSync(path)) result[label] = { path, entries: parseEnv(path) };
        }
        const appsettingsPath = resolve(scripeRoot, "SCRIPE-Backend", "src", "Host", "API", "appsettings.json");
        const appsettingsDevPath = resolve(scripeRoot, "SCRIPE-Backend", "src", "Host", "API", "appsettings.Development.json");
        if (existsSync(appsettingsPath)) {
          const json = safeParseJson(appsettingsPath);
          if (json) result["backend_appsettings"] = { path: appsettingsPath, entries: flattenJson(json) };
        }
        if (existsSync(appsettingsDevPath)) {
          const json = safeParseJson(appsettingsDevPath);
          if (json) result["backend_appsettings_dev"] = { path: appsettingsDevPath, entries: flattenJson(json) };
        }
        res.json(result);
      } catch (err: any) { res.status(500).json({ error: err.message }); }
    });

    // Write env key
    router.post("/config/env/write", (req: Request, res: Response) => {
      try {
        const { file, key, value } = req.body;
        const safeKey = validateEnvKey(String(key));
        const filePath = fileMap[file];
        if (!filePath) { res.status(400).json({ error: `Unknown file key: ${file}` }); return; }
        let content = existsSync(filePath) ? readFileSync(filePath, "utf-8") : "";
        const lines = content.split("\n");
        const safeValue = String(value).replace(/[\n\r]/g, "");
        const idx = lines.findIndex((l: string) => l.startsWith(`${safeKey}=`));
        if (idx >= 0) { lines[idx] = `${safeKey}=${safeValue}`; } else { lines.push(`${safeKey}=${safeValue}`); }
        writeFileSync(filePath, lines.join("\n"), "utf-8");
        res.json({ success: true });
      } catch (err: any) { res.status(400).json({ error: err.message }); }
    });

    // Delete env key
    router.post("/config/env/delete", (req: Request, res: Response) => {
      try {
        const { file, key } = req.body;
        const safeKey = validateEnvKey(String(key));
        const filePath = fileMap[file];
        if (!filePath || !existsSync(filePath)) { res.status(404).json({ error: "File not found" }); return; }
        const content = readFileSync(filePath, "utf-8");
        const filtered = content.split("\n").filter((l: string) => !l.startsWith(`${safeKey}=`)).join("\n");
        writeFileSync(filePath, filtered, "utf-8");
        res.json({ success: true });
      } catch (err: any) { res.status(400).json({ error: err.message }); }
    });

    // Generate .env from appsettings.json
    router.post("/config/env/generate", (_req: Request, res: Response) => {
      try {
        const appsettingsPath = resolve(scripeRoot, "SCRIPE-Backend", "src", "Host", "API", "appsettings.json");
        const envOutPath = resolve(scripeRoot, "SCRIPE-Backend", ".env");
        if (!existsSync(appsettingsPath)) { res.status(404).json({ error: "appsettings.json not found" }); return; }
        const rawContent = readFileSync(appsettingsPath, "utf-8").replace(/^\uFEFF/, "");
        const cleanJson = rawContent.replace(/("(?:[^"\\]|\\.)*")|\/\*[\s\S]*?\*\/|\/\/.*/g, (m, g1) => g1 ?? "");
        const json = JSON.parse(cleanJson);
        const brandingPrefix = json.Branding?.EnvironmentPrefix ?? "SCRIPE_";
        function flatten(obj: any, prefix = ""): string[] {
          const lines: string[] = [];
          for (const [k, v] of Object.entries(obj)) {
            const fullKey = prefix ? `${prefix}__${k}` : k;
            if (v !== null && typeof v === "object" && !Array.isArray(v)) {
              lines.push(...flatten(v, fullKey));
            } else if (Array.isArray(v)) {
              for (let i = 0; i < v.length; i++) {
                const item = v[i];
                if (item !== null && typeof item === "object") lines.push(...flatten(item, `${fullKey}__${i}`));
                else lines.push(`${brandingPrefix}${fullKey}__${i}=${item ?? ""}`);
              }
            } else { lines.push(`${brandingPrefix}${fullKey}=${v ?? ""}`); }
          }
          return lines;
        }
        const envLines = flatten(json);
        const envContent = [`# Generated from appsettings.json on ${new Date().toISOString()}`, `# Prefix: ${brandingPrefix}`, "", ...envLines].join("\n");
        writeFileSync(envOutPath, envContent, "utf-8");
        res.json({ success: true, path: envOutPath, keyCount: envLines.length });
      } catch (err: any) { res.status(500).json({ error: err.message }); }
    });

    // Validate / Init / Secrets
    router.post("/config/env/validate", (_req: Request, res: Response) => {
      const id = executeCommand("scripe", ["env", "validate"], io, { cwd: scripeRoot });
      res.json({ id });
    });
    router.post("/config/env/init", (req: Request, res: Response) => {
      const args = ["env", "init"];
      if (req.body.force) args.push("--force");
      const id = executeCommand("scripe", args, io, { cwd: scripeRoot });
      res.json({ id });
    });
    router.post("/config/secrets/generate", (req: Request, res: Response) => {
      const args = ["secrets", "generate"];
      if (req.body.apply) args.push("--apply");
      if (req.body.env) args.push("--env");
      const id = executeCommand("scripe", args, io, { cwd: scripeRoot });
      res.json({ id });
    });
  }
}

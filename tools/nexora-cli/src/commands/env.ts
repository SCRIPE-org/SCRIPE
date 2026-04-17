/**
 * nexora env init / nexora env validate — Environment management
 */

import chalk from "chalk";
import { loadConfig } from "../config/nexora-config.js";
import { existsSync, readFileSync, copyFileSync } from "fs";
import { join } from "path";
import * as print from "../utils/printer.js";

export async function envInitCommand(opts?: { force?: boolean; dryRun?: boolean }): Promise<void> {
      const config = loadConfig();
      const envFile = join(config.paths.frontend.root, ".env");
      const envExample = join(config.paths.frontend.root, ".env.example");

      if (!existsSync(envExample)) {
            print.error(".env.example not found");
            process.exit(1);
      }

      if (existsSync(envFile) && !opts?.force) {
            print.warn(".env already exists. Use --force to overwrite.");
            return;
      }

      if (opts?.dryRun) {
            print.dryRunBanner();
            print.fileAction(existsSync(envFile) ? "MODIFY" : "CREATE", envFile, "copy from .env.example");
            return;
      }

      copyFileSync(envExample, envFile);
      print.done(".env created from .env.example");
      console.log(chalk.dim("  Edit the values to match your environment."));
}

export async function envValidateCommand(opts?: { backend?: boolean; json?: boolean }): Promise<void> {
      const config = loadConfig();
      const results: { section: string; key: string; ok: boolean; value?: string; detail?: string }[] = [];

      // ── Frontend .env ──
      const envFile = join(config.paths.frontend.root, ".env");
      const envExample = join(config.paths.frontend.root, ".env.example");

      if (existsSync(envExample)) {
            const exampleVars = parseEnvFile(envExample);
            const actualVars = existsSync(envFile) ? parseEnvFile(envFile) : {};

            for (const key of Object.keys(exampleVars)) {
                  const actual = actualVars[key];
                  results.push({
                        section: ".env (Frontend)",
                        key,
                        ok: !!actual,
                        value: actual ? truncateValue(actual) : "[MISSING]",
                  });
            }
      }

      // ── Backend appsettings.json ──
      if (opts?.backend !== false) {
            const appSettingsPath = join(config.paths.backend.hostDir, "appsettings.json");
            if (existsSync(appSettingsPath)) {
                  try {
                        let content = readFileSync(appSettingsPath, "utf-8").replace(/^\uFEFF/, "");
                        // Strip single-line comments only outside of quoted strings
                        content = content.replace(/("(?:[^"\\]|\\.)*")|\/\/.*$/gm, (_, str) => str ?? "");
                        const settings = JSON.parse(content);

                        // Required keys
                        const requiredKeys: [string, string[]][] = [
                              ["Database.Provider", ["Database", "Provider"]],
                              ["Database.ConnectionString", ["Database", "ConnectionString"]],
                              ["Jwt.Secret", ["Jwt", "Secret"]],
                              ["IdEncryption.Key", ["IdEncryption", "Key"]],
                        ];

                        const defaultSecrets = ["YourSuperSecretKeyHere", "CHANGE-THIS", "default", ""];

                        for (const [label, path] of requiredKeys) {
                              const val = getNestedValue(settings, path);
                              const isDefault = typeof val === "string" && defaultSecrets.some((d) =>
                                    val.toLowerCase().includes(d.toLowerCase())
                              );

                              results.push({
                                    section: "appsettings.json (Backend)",
                                    key: label,
                                    ok: val && !isDefault ? true : val ? "warn" as any : false,
                                    value: val ? "[SET]" : "[MISSING]",
                                    detail: isDefault ? "using default! Change for production" : undefined,
                              });
                        }
                  } catch {
                        results.push({ section: "appsettings.json", key: "parse", ok: false, detail: "invalid JSON" });
                  }
            }
      }

      // ── Output ──
      if (opts?.json) {
            console.log(JSON.stringify(results, null, 2));
            return;
      }

      print.header("Environment Validation", "🔍");

      let currentSection = "";
      let hasErrors = false;

      for (const r of results) {
            if (r.section !== currentSection) {
                  currentSection = r.section;
                  console.log();
                  print.section(currentSection);
            }
            print.statusLine(r.ok as any, r.key, r.value, r.detail);
            if (r.ok === false) hasErrors = true;
      }

      console.log();
      if (hasErrors) {
            print.error("Some environment variables are missing or invalid");
            process.exit(1);
      } else {
            print.success("Environment configuration looks good!");
      }
}

// ── Helpers ──

function parseEnvFile(filePath: string): Record<string, string> {
      const vars: Record<string, string> = {};
      const content = readFileSync(filePath, "utf-8");
      for (const line of content.split("\n")) {
            const trimmed = line.trim();
            if (!trimmed || trimmed.startsWith("#")) continue;
            const eq = trimmed.indexOf("=");
            if (eq === -1) continue;
            const key = trimmed.substring(0, eq).trim();
            const value = trimmed.substring(eq + 1).trim();
            vars[key] = value;
      }
      return vars;
}

function getNestedValue(obj: any, path: string[]): any {
      let current = obj;
      for (const key of path) {
            if (current == null || typeof current !== "object") return undefined;
            current = current[key];
      }
      return current;
}

function truncateValue(val: string): string {
      if (val.length <= 40) return val;
      return val.substring(0, 37) + "...";
}

/**
 * nexora secrets generate — Cryptographic secret generation
 * nexora audit — Security vulnerability scan
 */

import chalk from "chalk";
import { randomBytes } from "crypto";
import { loadConfig } from "../config/nexora-config.js";
import { existsSync, readFileSync, writeFileSync } from "fs";
import { join } from "path";
import { tryRun } from "../utils/runner.js";
import * as print from "../utils/printer.js";

// ── Secrets Generate ──

export async function secretsGenerateCommand(opts: {
      jwt?: boolean;
      aes?: boolean;
      apply?: boolean;
      env?: boolean;
      dryRun?: boolean;
}): Promise<void> {
      const generateAll = !opts.jwt && !opts.aes;
      const secrets: { label: string; key: string; value: string }[] = [];

      if (generateAll || opts.jwt) {
            secrets.push({
                  label: "JWT Secret",
                  key: "Jwt.Secret",
                  value: randomBytes(32).toString("base64"),
            });
      }

      if (generateAll || opts.aes) {
            secrets.push({
                  label: "AES Encryption Key",
                  key: "IdEncryption.Key",
                  value: randomBytes(32).toString("base64"),
            });
      }

      if (generateAll) {
            secrets.push({
                  label: "Refresh Token Secret",
                  key: "Jwt.RefreshSecret",
                  value: randomBytes(32).toString("base64"),
            });
      }

      if (opts.dryRun) {
            print.dryRunBanner();
            for (const s of secrets) {
                  console.log(`  Would generate: ${chalk.bold(s.label)}`);
                  if (opts.apply) console.log(`    → Write to appsettings.json`);
                  if (opts.env) console.log(`    → Write to .env`);
            }
            return;
      }

      print.header("Secret Generation", "🔑");

      for (const s of secrets) {
            console.log(`\n  ${chalk.bold(s.label)}`);
            console.log(`  ${chalk.dim("Key:")} ${s.key}`);
            console.log(`  ${chalk.green("Value:")} ${s.value}`);
      }

      // Apply to appsettings.json
      if (opts.apply) {
            const config = loadConfig();
            const appSettingsPath = join(config.paths.backend.hostDir, "appsettings.json");
            try {
                  let content = readFileSync(appSettingsPath, "utf-8");
                  for (const s of secrets) {
                        // Simple replacement pattern
                        const parts = s.key.split(".");
                        if (parts.length === 2) {
                              const regex = new RegExp(`("${parts[1]}"\\s*:\\s*)"[^"]*"`, "g");
                              content = content.replace(regex, `$1"${s.value}"`);
                        }
                  }
                  writeFileSync(appSettingsPath, content, "utf-8");
                  print.success("Secrets written to appsettings.json");
            } catch (err: any) {
                  print.error(`Failed to update appsettings.json: ${err.message}`);
            }
      }

      // Apply to .env
      if (opts.env) {
            const config = loadConfig();
            const envPath = join(config.paths.frontend.root, ".env");
            if (existsSync(envPath)) {
                  try {
                        let content = readFileSync(envPath, "utf-8");
                        for (const s of secrets) {
                              const envKey = s.key.replace(/\./g, "_").toUpperCase();
                              if (content.includes(envKey)) {
                                    content = content.replace(new RegExp(`${envKey}=.*`), `${envKey}=${s.value}`);
                              } else {
                                    content += `\n${envKey}=${s.value}`;
                              }
                        }
                        writeFileSync(envPath, content, "utf-8");
                        print.success("Secrets written to .env");
                  } catch (err: any) {
                        print.error(`Failed to update .env: ${err.message}`);
                  }
            }
      }

      if (!opts.apply && !opts.env) {
            console.log(chalk.dim("\n  Use --apply to write to appsettings.json, --env for .env"));
      }
}

// ── Audit ──

export async function auditCommand(
      target?: "frontend" | "backend",
      opts?: { json?: boolean; fix?: boolean; dryRun?: boolean }
): Promise<void> {
      const config = loadConfig();

      if (opts?.dryRun) {
            print.dryRunBanner();
            if (!target || target === "frontend") console.log(`  Would run: pnpm audit${opts.fix ? " --fix" : ""}`);
            if (!target || target === "backend") console.log(`  Would run: dotnet list package --vulnerable`);
            return;
      }

      print.header("Security Audit", "🔒");
      let hasVulns = false;

      // Frontend
      if (!target || target === "frontend") {
            console.log(chalk.blue("  [Frontend] ") + chalk.dim("pnpm audit"));
            const fix = opts?.fix ? " --fix" : "";
            const result = tryRun(`pnpm audit${fix}`, { cwd: config.paths.frontend.root });
            if (result.output.includes("found 0")) {
                  print.statusLine(true, "Frontend", "no vulnerabilities");
            } else {
                  hasVulns = true;
                  console.log(result.output);
            }
            console.log();
      }

      // Backend
      if (!target || target === "backend") {
            console.log(chalk.green("  [Backend] ") + chalk.dim("dotnet list package --vulnerable"));
            const result = tryRun(
                  `dotnet list "${config.paths.backend.solutionFile}" package --vulnerable`,
                  { cwd: config.paths.backend.root }
            );
            if (result.output.includes("no vulnerable packages")) {
                  print.statusLine(true, "Backend", "no vulnerabilities");
            } else if (result.output.includes("has the following vulnerable")) {
                  hasVulns = true;
                  console.log(result.output);
            } else {
                  print.statusLine(true, "Backend", "clean");
            }
      }

      if (hasVulns) {
            print.warn("Vulnerabilities found! Review and update affected packages.");
            process.exit(1);
      } else {
            print.done("No vulnerabilities found");
      }
}

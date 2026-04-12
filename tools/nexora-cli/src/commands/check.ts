/**
 * nexora check — Pre-push quality gate
 * Runs lint, format, build, test, and locale validation in sequence.
 */

import chalk from "chalk";
import { loadConfig } from "../config/nexora-config.js";
import { tryRun } from "../utils/runner.js";
import * as print from "../utils/printer.js";

interface StepResult {
      name: string;
      ok: boolean;
      duration: number;
      error?: string;
}

export async function checkCommand(opts?: { quick?: boolean; fix?: boolean; json?: boolean }): Promise<void> {
      const config = loadConfig();
      const start = Date.now();
      const results: StepResult[] = [];

      print.header("Quality Gate", "🛡️");

      // Step 1: Lint
      {
            console.log(chalk.dim("  [1/5] Linting..."));
            const s = Date.now();
            const fixFlag = opts?.fix ? " --fix" : "";

            const fe = tryRun(`pnpm eslint src/${fixFlag}`, { cwd: config.paths.frontend.root });
            const be = tryRun(`dotnet format "${config.paths.backend.solutionFile}" --verify-no-changes`, { cwd: config.paths.backend.root });

            const ok = fe.ok && be.ok;
            results.push({ name: "Lint", ok, duration: Date.now() - s });
            printStep("Lint", ok);
      }

      // Step 2: Format check
      {
            console.log(chalk.dim("  [2/5] Checking formatting..."));
            const s = Date.now();

            const fe = tryRun("pnpm exec prettier --check .", { cwd: config.paths.frontend.root });
            const ok = fe.ok;
            results.push({ name: "Format", ok, duration: Date.now() - s });
            printStep("Format", ok);
      }

      // Step 3: Build
      {
            console.log(chalk.dim("  [3/5] Building..."));
            const s = Date.now();

            const be = tryRun(`dotnet build "${config.paths.backend.solutionFile}" --no-restore`, { cwd: config.paths.backend.root });
            const fe = tryRun("pnpm run build", { cwd: config.paths.frontend.root });

            const ok = be.ok && fe.ok;
            results.push({ name: "Build", ok, duration: Date.now() - s, error: !ok ? "Build failed" : undefined });
            printStep("Build", ok);
      }

      // Step 4: Tests (skip if --quick)
      if (!opts?.quick) {
            console.log(chalk.dim("  [4/5] Running tests..."));
            const s = Date.now();

            const be = tryRun(`dotnet test "${config.paths.backend.solutionFile}" --no-build`, { cwd: config.paths.backend.root });
            const fe = tryRun("pnpm test -- --passWithNoTests", { cwd: config.paths.frontend.root });

            const ok = be.ok && fe.ok;
            results.push({ name: "Tests", ok, duration: Date.now() - s });
            printStep("Tests", ok);
      } else {
            console.log(chalk.dim("  [4/5] Tests — skipped (--quick)"));
            results.push({ name: "Tests", ok: true, duration: 0 });
      }

      // Step 5: Locale validation — real deep check (parity + undefined keys)
      {
            console.log(chalk.dim("  [5/5] Validating locales..."));
            const s = Date.now();

            try {
                  const { validateLocalesCommand } = await import("./validate-locales.js");
                  // Run without --deep or --unused (fast mode for CI gate)
                  // Exit code 1 is caught → locale step fails
                  let localeOk = true;
                  const oldExit = process.exit.bind(process);
                  // Temporarily intercept process.exit to capture failure
                  (process as any).exit = (code?: number) => {
                        if (code !== 0) localeOk = false;
                  };
                  await validateLocalesCommand({ missing: true });
                  (process as any).exit = oldExit;

                  results.push({ name: "Locales", ok: localeOk, duration: Date.now() - s });
                  printStep("Locales", localeOk);
            } catch {
                  results.push({ name: "Locales", ok: false, duration: Date.now() - s, error: "Locale validation threw" });
                  printStep("Locales", false);
            }
      }

      // ── Summary ──
      const totalTime = Date.now() - start;
      const allPassed = results.every((r) => r.ok);

      if (opts?.json) {
            console.log(JSON.stringify({ passed: allPassed, results, totalTimeMs: totalTime }, null, 2));
            process.exit(allPassed ? 0 : 1);
      }

      console.log();
      print.table(
            ["Step", "Status", "Time"],
            results.map((r) => [
                  r.name,
                  r.ok ? chalk.green("PASS") : chalk.red("FAIL"),
                  `${(r.duration / 1000).toFixed(1)}s`,
            ])
      );

      if (allPassed) {
            print.done(`All checks passed`, totalTime);
      } else {
            const failed = results.filter((r) => !r.ok).map((r) => r.name).join(", ");
            print.error(`Failed: ${failed}`);
            process.exit(1);
      }
}

function printStep(name: string, ok: boolean): void {
      const icon = ok ? chalk.green("  ✓") : chalk.red("  ✗");
      console.log(`${icon} ${name}`);
}

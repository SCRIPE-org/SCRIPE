/**
 * nexora dev all — Start frontend + backend concurrently with labeled output
 */

import chalk from "chalk";
import { loadConfig } from "../config/nexora-config.js";
import { spawnPrefixed } from "../utils/runner.js";
import * as print from "../utils/printer.js";

export async function devAllCommand(opts: { docker?: boolean; noBrowser?: boolean }): Promise<void> {
      const config = loadConfig();

      print.header("Starting Development Servers", "🚀");

      const children: ReturnType<typeof spawnPrefixed>[] = [];

      // Optionally start Docker services first
      if (opts.docker) {
            console.log(chalk.dim("  Starting Docker services..."));
            const docker = spawnPrefixed(
                  "docker", ["compose", "up", "-d", "redis", "rabbitmq"],
                  { cwd: config.rootDir, prefix: "DOCKER", color: chalk.magenta }
            );
            await new Promise<void>((resolve) => docker.on("close", resolve));
            console.log(chalk.green("  ✓ Docker services started\n"));
      }

      // Start backend
      console.log(chalk.green(`  [BE] `) + chalk.dim(`dotnet watch run — ${config.paths.backend.hostDir}`));
      const backend = spawnPrefixed(
            "dotnet", ["watch", "run"],
            { cwd: config.paths.backend.hostDir, prefix: "BE", color: chalk.green }
      );
      children.push(backend);

      // Start frontend
      const feArgs = opts.noBrowser ? ["run", "dev", "--", "--no-open"] : ["run", "dev"];
      const fePkgManager = "pnpm";
      console.log(chalk.blue(`  [FE] `) + chalk.dim(`${fePkgManager} dev — ${config.paths.frontend.root}`));
      const frontend = spawnPrefixed(
            fePkgManager, feArgs,
            { cwd: config.paths.frontend.root, prefix: "FE", color: chalk.blue }
      );
      children.push(frontend);

      console.log(chalk.dim("\n  Press Ctrl+C to stop both servers\n"));

      // Handle graceful shutdown
      const cleanup = () => {
            console.log(chalk.yellow("\n\n  Stopping servers..."));
            for (const child of children) {
                  try { child.kill("SIGTERM"); } catch { /* ignore */ }
            }
            setTimeout(() => process.exit(0), 2000);
      };

      process.on("SIGINT", cleanup);
      process.on("SIGTERM", cleanup);

      // Wait for either to exit
      await Promise.race(
            children.map((c) => new Promise<void>((resolve) => c.on("close", resolve)))
      );

      cleanup();
}

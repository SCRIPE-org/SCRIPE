// ─── nexora studio — Launch NEXORA Studio ──────────────────────────
// Production mode: nexora studio
// Dev mode:        nexora studio --dev

import { resolve } from "path";
import { execSync, spawn } from "child_process";
import { existsSync } from "fs";
import chalk from "chalk";

interface StudioOptions {
  dev?: boolean;
  port?: string;
  enginePort?: string;
}

export function registerStudioCommand(program: any) {
  program
    .command("studio")
    .description("Launch NEXORA Studio (visual developer dashboard)")
    .option("--dev", "Run in development mode with hot-reload")
    .option("--port <port>", "UI port (default: 4200)", "4200")
    .option("--engine-port <port>", "Engine port (default: 4201)", "4201")
    .action(async (options: StudioOptions) => {
      const root = process.cwd();
      const studioDir = resolve(root, "tools", "nexora-studio");

      if (!existsSync(studioDir)) {
        console.error(chalk.red("✗ Studio not found at:"), studioDir);
        console.log(chalk.dim("  Make sure you're running from the NEXORA root"));
        process.exit(1);
      }

      const uiDir = resolve(studioDir, "ui");
      const engineDir = resolve(studioDir, "engine");

      // Check dependencies
      if (!existsSync(resolve(studioDir, "node_modules"))) {
        console.log(chalk.cyan("⟳ Installing Studio dependencies..."));
        execSync("pnpm install", { cwd: studioDir, stdio: "inherit" });
      }

      if (options.dev) {
        // ─── Dev Mode ─────────────────────────────────────────
        console.log(chalk.cyan.bold("\n  ⚡ NEXORA Studio — Dev Mode\n"));
        console.log(chalk.dim("  Engine:  ") + chalk.cyan(`http://localhost:${options.enginePort}`));
        console.log(chalk.dim("  UI:      ") + chalk.magenta(`http://localhost:${options.port}`));
        console.log(chalk.dim("  Press Ctrl+C to stop\n"));

        const studio = spawn("pnpm", ["run", "dev"], {
          cwd: studioDir,
          stdio: "inherit",
          shell: true,
          env: {
            ...process.env,
            PORT: options.port,
            ENGINE_PORT: options.enginePort,
            NEXORA_ROOT: root,
          },
        });

        studio.on("error", (err) => {
          console.error(chalk.red("Failed to start Studio:"), err.message);
          process.exit(1);
        });
      } else {
        // ─── Production Mode ──────────────────────────────────
        console.log(chalk.cyan("\n  ⟳ Building Studio for production...\n"));

        // Build engine
        if (!existsSync(resolve(engineDir, "dist", "server.js"))) {
          console.log(chalk.dim("  Building engine..."));
          execSync("pnpm run build", { cwd: engineDir, stdio: "inherit" });
        }

        // Build UI
        if (!existsSync(resolve(uiDir, ".next"))) {
          console.log(chalk.dim("  Building UI..."));
          execSync("pnpm run build", { cwd: uiDir, stdio: "inherit" });
        }

        console.log(chalk.green.bold("\n  ✓ NEXORA Studio — Production Mode\n"));
        console.log(chalk.dim("  Engine:  ") + chalk.cyan(`http://localhost:${options.enginePort}`));
        console.log(chalk.dim("  UI:      ") + chalk.magenta(`http://localhost:${options.port}`));
        console.log(chalk.dim("  Press Ctrl+C to stop\n"));

        const studio = spawn("pnpm", ["run", "start"], {
          cwd: studioDir,
          stdio: "inherit",
          shell: true,
          env: {
            ...process.env,
            PORT: options.port,
            ENGINE_PORT: options.enginePort,
            NEXORA_ROOT: root,
          },
        });

        studio.on("error", (err) => {
          console.error(chalk.red("Failed to start Studio:"), err.message);
          process.exit(1);
        });
      }
    });
}

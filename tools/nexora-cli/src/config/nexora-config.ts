/**
 * NEXORA CLI Configuration Loader
 *
 * Reads nexora.config.json from the project root and resolves all paths
 * to absolute paths for the generators.
 */

import { readFileSync, existsSync } from "fs";
import { resolve, join } from "path";

export interface NexoraConfig {
      backend: {
            root: string;
            solutionFile: string;
            modulesDir: string;
            hostDir: string;
            coreDir: string;
      };
      frontend: {
            root: string;
            modulesDir: string;
            appDir: string;
            coreDir: string;
            localesDir: string;
      };
      defaults: {
            targetFramework: string;
            languages: string[];
      };
}

export interface ResolvedConfig extends NexoraConfig {
      /** Absolute path to the NEXORA root directory */
      rootDir: string;
      /** Resolved absolute paths */
      paths: {
            backend: {
                  root: string;
                  solutionFile: string;
                  modulesDir: string;
                  hostDir: string;
                  programCs: string;
                  apiCsproj: string;
                  coreDir: string;
            };
            frontend: {
                  root: string;
                  modulesDir: string;
                  appDir: string;
                  coreDir: string;
                  localesDir: string;
            };
            cli: {
                  templatesDir: string;
            };
      };
}

/**
 * Find the project root by walking up from CWD looking for nexora.config.json
 */
function findProjectRoot(): string {
      let dir = process.cwd();
      const root = resolve("/");

      while (dir !== root) {
            if (existsSync(join(dir, "nexora.config.json"))) {
                  return dir;
            }
            dir = resolve(dir, "..");
      }

      throw new Error(
            "Could not find nexora.config.json. Run this command from within the NEXORA project."
      );
}

/**
 * Load and resolve the NEXORA configuration
 */
export function loadConfig(): ResolvedConfig {
      const rootDir = findProjectRoot();
      const configPath = join(rootDir, "nexora.config.json");
      const raw = readFileSync(configPath, "utf-8");
      const config: NexoraConfig = JSON.parse(raw);

      const backendRoot = resolve(rootDir, config.backend.root);
      const frontendRoot = resolve(rootDir, config.frontend.root);
      const cliDir = resolve(rootDir, "tools", "nexora-cli");

      return {
            ...config,
            rootDir,
            paths: {
                  backend: {
                        root: backendRoot,
                        solutionFile: join(backendRoot, config.backend.solutionFile),
                        modulesDir: join(backendRoot, config.backend.modulesDir),
                        hostDir: join(backendRoot, config.backend.hostDir),
                        programCs: join(backendRoot, config.backend.hostDir, "Program.cs"),
                        apiCsproj: join(backendRoot, config.backend.hostDir, "API.csproj"),
                        coreDir: join(backendRoot, config.backend.coreDir),
                  },
                  frontend: {
                        root: frontendRoot,
                        modulesDir: join(frontendRoot, config.frontend.modulesDir),
                        appDir: join(frontendRoot, config.frontend.appDir),
                        coreDir: join(frontendRoot, config.frontend.coreDir),
                        localesDir: join(frontendRoot, config.frontend.localesDir),
                  },
                  cli: {
                        templatesDir: join(cliDir, "templates"),
                  },
            },
      };
}

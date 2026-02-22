import { join } from "path";
import { execSync } from "child_process";
import { loadConfig } from "../config/nexora-config.js";
import { log } from "../utils/logger.js";
import { toPascalCase } from "../utils/naming.js";

const PROVIDERS = ["SqlServer", "Oracle", "PostgreSql"];

export async function dbAddMigrationCommand(name: string, moduleNameRaw: string) {
      const moduleName = toPascalCase(moduleNameRaw);
      const config = loadConfig();

      log.header(`NEXORA CLI — DB Add-Migration: ${name} for ${moduleName}`);

      const moduleDir = join(config.paths.backend.modulesDir, moduleName, `${moduleName}.Infrastructure`);
      const apiProjectDir = config.paths.backend.hostDir;

      for (const provider of PROVIDERS) {
            log.info(`Generating migration for ${provider}...`);

            const contextName = `${provider}${moduleName}DbContext`;
            const outputDir = `Migrations/${provider}`;

            const cmd = `dotnet ef migrations add ${name} --project "${moduleDir}" --startup-project "${apiProjectDir}" --context ${contextName} --output-dir ${outputDir}`;

            try {
                  log.info(`> ${cmd}`);
                  execSync(cmd, { stdio: "inherit" });
                  log.success(`Successfully generated ${provider} migration.`);
            } catch (error) {
                  log.error(`Failed to generate ${provider} migration: ${(error as Error).message}`);
                  process.exit(1);
            }
      }

      log.summary("Multi-Database Migrations added successfully!", [
            { label: "Providers", value: PROVIDERS.join(", ") },
            { label: "Migration Name", value: name }
      ]);
}

export async function dbUpdateCommand(moduleNameRaw: string, provider: string, migration?: string) {
      const moduleName = toPascalCase(moduleNameRaw);
      const config = loadConfig();

      log.header(`NEXORA CLI — DB Update: ${moduleName} (${provider})`);

      const moduleDir = join(config.paths.backend.modulesDir, moduleName, `${moduleName}.Infrastructure`);
      const apiProjectDir = config.paths.backend.hostDir;
      const contextName = `${provider}${moduleName}DbContext`;

      let cmd = `dotnet ef database update`;
      if (migration) {
            cmd += ` ${migration}`;
      }
      cmd += ` --project "${moduleDir}" --startup-project "${apiProjectDir}" --context ${contextName}`;

      try {
            log.info(`> ${cmd}`);
            execSync(cmd, { stdio: "inherit" });
            log.success(`Successfully updated ${provider} database for ${moduleName}.`);
      } catch (error) {
            log.error(`Failed to update ${provider} database: ${(error as Error).message}`);
            process.exit(1);
      }
}

import { join } from "node:path";
import { loadConfig } from "D:/01_PROJECTS/SCRIPE/SCRIPE-Dev-Tools/scripe-cli/src/config/scripe-config.ts";
import { generateBackendModule } from "D:/01_PROJECTS/SCRIPE/SCRIPE-Dev-Tools/scripe-cli/src/generators/backend/module-generator.ts";
async function main() {
  const root = "D:/01_PROJECTS/SCRIPE/SCRIPE_SHARED_FOUNDATIONS_DELIVERY/07_SCAFFOLDING_CAPABILITIES_2026-10-21/fixtures/lookup-contract-20261021";
  const config = loadConfig();
  config.paths.backend.root = join(root, "backend");
  config.paths.backend.modulesDir = join(root, "backend", "src", "Modules");
  config.paths.backend.hostDir = join(root, "backend", "src", "Host", "API");
  config.paths.backend.solutionFile = join(root, "backend", "SCRIPE-Backend.slnx");
  config.paths.backend.apiCsproj = join(config.paths.backend.hostDir, "API.csproj");
  config.paths.backend.moduleRegistrationCs = join(config.paths.backend.hostDir, "ModuleRegistration.cs");
  config.paths.cli.templatesDir = "D:/01_PROJECTS/SCRIPE/SCRIPE-Dev-Tools/scripe-cli/templates";
  const result = await generateBackendModule("LookupFixture", config, false, { lookupProvider: true, entityName: "Asset" });
  console.log(`Generated ${result.filesCreated.length} files; modified ${result.filesModified.length} fixture files.`);
}
main().catch((error) => { console.error(error); process.exitCode = 1; });

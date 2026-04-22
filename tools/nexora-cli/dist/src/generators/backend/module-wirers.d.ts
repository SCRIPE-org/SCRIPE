/**
 * Backend Module Auto-Wirers
 * Extracted from module-generator.ts.
 *
 * Each function wires a newly generated module into an existing project file:
 * - wireApiCsproj      → adds ProjectReferences to API.csproj
 * - wireProgramCs      → adds using + module registration to ModuleRegistration.cs
 * - wirePermissionSeeder → seeds CRUD permissions in PermissionSeeder.cs
 * - wireCleanupJobRegistration → registers soft-delete job in BackgroundJobsConfiguration.cs
 * - wireAppsettingsDatabase   → adds module DB config to appsettings.json
 * - wireDockerCompose         → adds service block to docker-compose.yml
 * - wireServiceDiscovery      → registers module URL in ServiceDiscovery config
 * - wireGatewayDockerEnv      → adds env vars to gateway service in docker-compose.yml
 * - wireFrontendEnv           → adds NEXT_PUBLIC_* env vars to .env / .env.example
 */
import type { NamingContext } from "../../utils/naming.js";
/**
 * Add ProjectReferences from API.csproj → Infrastructure.csproj & Application.csproj
 */
export declare function wireApiCsproj(apiCsprojPath: string, moduleName: string): void;
/**
 * Add module registration to ModuleRegistration.cs (extracted from Program.cs):
 * 1. Add "using {Module}.Infrastructure;" import
 * 2. Add a conditional block with mediatR assembly + module services registration
 */
export declare function wireProgramCs(moduleRegPath: string, moduleName: string): void;
/**
 * Append CRUD permissions for the new module to Identity's PermissionSeeder.cs.
 */
export declare function wirePermissionSeeder(seederPath: string, naming: NamingContext, moduleName: string): void;
/**
 * Wire the module's SoftDeleteCleanupJob into BackgroundJobsConfiguration.cs.
 */
export declare function wireCleanupJobRegistration(bgConfigPath: string, naming: NamingContext): void;
/**
 * Wire the module's database configuration into appsettings.json.
 */
export declare function wireAppsettingsDatabase(appsettingsPath: string, moduleName: string): void;
/**
 * Wire a new service block into docker-compose.yml for microservice mode.
 */
export declare function wireDockerCompose(dockerPath: string, naming: NamingContext): void;
/**
 * Wire ServiceDiscovery entry in appsettings.json for the API gateway.
 * Returns the port number assigned, or 0 if skipped.
 */
export declare function wireServiceDiscovery(appsettingsPath: string, moduleName: string): number;
/**
 * Wire the gateway service section in docker-compose.yml with ServiceDiscovery env var.
 */
export declare function wireGatewayDockerEnv(dockerPath: string, naming: NamingContext): void;
/**
 * Wire frontend .env and .env.example with module-specific API URL.
 */
export declare function wireFrontendEnv(frontendRoot: string, naming: NamingContext, port?: number): void;
//# sourceMappingURL=module-wirers.d.ts.map
/**
 * Backend Module Generator
 *
 * Creates the 3-project backend module structure and performs auto-wiring
 * into the solution file, ModuleRegistration.cs, and API.csproj.
 */
import type { ResolvedConfig } from "../../config/nexora-config.js";
export interface BackendModuleResult {
    filesCreated: string[];
    filesModified: string[];
}
export interface BackendModuleOptions {
    /** Whether queries/commands should include cache interfaces (default: true) */
    cacheable?: boolean;
    /** Whether to generate a soft-delete cleanup background job (default: true) */
    cleanerBgService?: boolean;
    /** Explicit first entity name (overrides auto-singularization) */
    entityName?: string;
    /** Skip first entity creation entirely â€” bare module skeleton */
    withNoEntity?: boolean;
    /** Whether to include IWebhookEmitter on generated CRUD commands */
    withWebhooks?: boolean;
}
/**
 * Generate the complete backend module (3-project structure + auto-wiring).
 */
export declare function generateBackendModule(moduleName: string, config: ResolvedConfig, dryRun?: boolean, moduleOptions?: BackendModuleOptions): Promise<BackendModuleResult>;
//# sourceMappingURL=module-generator.d.ts.map
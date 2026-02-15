/**
 * Backend Module Generator
 *
 * Creates the 3-project backend module structure and performs auto-wiring
 * into the solution file, Program.cs, and API.csproj.
 */
import type { ResolvedConfig } from "../../config/nexora-config.js";
export interface BackendModuleResult {
    filesCreated: string[];
    filesModified: string[];
}
export interface BackendModuleOptions {
    /** Whether the module should include audit logging support (default: true) */
    auditable?: boolean;
    /** Whether the module should include notification support (default: true) */
    notifiable?: boolean;
    /** Whether queries/commands should include cache interfaces (default: true) */
    cacheable?: boolean;
}
/**
 * Generate the complete backend module (3-project structure + auto-wiring).
 */
export declare function generateBackendModule(moduleName: string, config: ResolvedConfig, dryRun?: boolean, moduleOptions?: BackendModuleOptions): Promise<BackendModuleResult>;
//# sourceMappingURL=module-generator.d.ts.map
/**
 * Frontend Module Generator
 *
 * Creates the frontend module structure with domain, data, and presentation layers.
 */
import type { ResolvedConfig } from "../../config/nexora-config.js";
export interface FrontendModuleResult {
    filesCreated: string[];
    filesModified: string[];
}
/**
 * Generate the complete frontend module structure.
 */
export declare function generateFrontendModule(moduleName: string, config: ResolvedConfig, dryRun?: boolean): Promise<FrontendModuleResult>;
//# sourceMappingURL=module-generator.d.ts.map
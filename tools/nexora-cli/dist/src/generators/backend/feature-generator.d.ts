/**
 * Backend Feature Generator
 *
 * Generates a complete CRUD entity within an EXISTING backend module.
 * Unlike the module-generator (which creates a new module), this adds
 * an entity to a module that already exists — wiring into its DbContext,
 * DI container, and locale files.
 */
import type { ResolvedConfig } from "../../config/nexora-config.js";
import type { ParsedProperty } from "../../parsers/property-parser.js";
export interface BackendFeatureResult {
    filesCreated: string[];
    filesModified: string[];
}
/**
 * Generate a complete CRUD feature (entity) within an existing backend module.
 */
export declare function generateBackendFeature(moduleName: string, entityName: string, properties: ParsedProperty[], config: ResolvedConfig, dryRun?: boolean): Promise<BackendFeatureResult>;
//# sourceMappingURL=feature-generator.d.ts.map
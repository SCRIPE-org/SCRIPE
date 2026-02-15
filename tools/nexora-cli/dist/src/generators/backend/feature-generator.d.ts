import type { ResolvedConfig } from "../../config/nexora-config.js";
import type { ParsedProperty } from "../../parsers/property-parser.js";
export interface BackendFeatureResult {
    filesCreated: string[];
    filesModified: string[];
}
export interface BackendFeatureOptions {
    /** Whether queries/commands should include cache interfaces (default: true) */
    cacheable?: boolean;
}
/**
 * Generate a complete CRUD feature (entity) within an existing backend module.
 */
export declare function generateBackendFeature(moduleName: string, entityName: string, properties: ParsedProperty[], config: ResolvedConfig, dryRun?: boolean, featureOptions?: BackendFeatureOptions): Promise<BackendFeatureResult>;
//# sourceMappingURL=feature-generator.d.ts.map
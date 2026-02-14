/**
 * Frontend Feature Generator
 *
 * Generates frontend CRUD files for a feature entity within an EXISTING module.
 * Wires into the module's DI container and creates a route page.
 */
import type { ResolvedConfig } from "../../config/nexora-config.js";
import type { ParsedProperty } from "../../parsers/property-parser.js";
export interface FrontendFeatureResult {
    filesCreated: string[];
    filesModified: string[];
}
/**
 * Generate frontend CRUD files for a feature entity within an existing module.
 */
export declare function generateFrontendFeature(moduleName: string, entityName: string, properties: ParsedProperty[], config: ResolvedConfig, dryRun?: boolean): Promise<FrontendFeatureResult>;
//# sourceMappingURL=feature-generator.d.ts.map
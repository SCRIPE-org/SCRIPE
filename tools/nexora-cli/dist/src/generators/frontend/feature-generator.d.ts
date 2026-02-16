/**
 * Frontend Feature Generator
 *
 * Generates frontend CRUD files for a feature entity within an EXISTING module.
 * Creates a nested sub-module structure: module/feature-name/src/...
 * Wires Service + Repository into the module's DI container.
 */
import type { ResolvedConfig } from "../../config/nexora-config.js";
import type { ParsedProperty } from "../../parsers/property-parser.js";
export interface FrontendFeatureResult {
    filesCreated: string[];
    filesModified: string[];
}
/**
 * Generate frontend CRUD files for a feature entity within an existing module.
 *
 * Creates a nested sub-module structure:
 *   module/
 *   ├── di.ts                           ← parent DI (modified)
 *   └── feature-name/
 *       └── src/
 *           ├── domain/entities/
 *           ├── domain/interfaces/
 *           ├── data/models/
 *           ├── data/mappers/
 *           ├── data/services/
 *           ├── data/repositories/
 *           └── presentation/viewmodels/
 *               presentation/views/
 */
export declare function generateFrontendFeature(moduleName: string, entityName: string, properties: ParsedProperty[], config: ResolvedConfig, dryRun?: boolean): Promise<FrontendFeatureResult>;
//# sourceMappingURL=feature-generator.d.ts.map
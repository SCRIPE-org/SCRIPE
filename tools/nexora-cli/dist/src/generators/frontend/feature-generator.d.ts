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
 *   â”œâ”€â”€ di.ts                           â† parent DI (modified)
 *   â””â”€â”€ feature-name/
 *       â””â”€â”€ src/
 *           â”œâ”€â”€ domain/entities/
 *           â”œâ”€â”€ domain/interfaces/
 *           â”œâ”€â”€ data/models/
 *           â”œâ”€â”€ data/mappers/
 *           â”œâ”€â”€ data/services/
 *           â”œâ”€â”€ data/repositories/
 *           â””â”€â”€ presentation/viewmodels/
 *               presentation/views/
 */
export declare function generateFrontendFeature(moduleName: string, entityName: string, properties: ParsedProperty[], config: ResolvedConfig, dryRun?: boolean): Promise<FrontendFeatureResult>;
//# sourceMappingURL=feature-generator.d.ts.map
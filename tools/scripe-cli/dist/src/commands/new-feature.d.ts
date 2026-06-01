/**
 * new-feature Command
 *
 * Generates complete CRUD files for a new entity within an existing module.
 *
 * Usage:
 *   scripe new-feature Products Invoice --properties "Title:string:required:max(200),Amount:decimal:required:min(0)"
 *   scripe new-feature Products Invoice --properties "Title:string:required" --backend-only
 *   scripe new-feature Products Invoice --properties "Title:string:required" --dry-run
 */
export declare function newFeatureCommand(module: string, entity: string, options: Record<string, unknown>): Promise<void>;
//# sourceMappingURL=new-feature.d.ts.map
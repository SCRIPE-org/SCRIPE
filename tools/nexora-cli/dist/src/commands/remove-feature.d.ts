/**
 * remove-feature Command
 *
 * Removes a CRUD entity (feature) from an existing module.
 *
 * Usage:
 *   nexora remove-feature Products Invoice
 *   nexora remove-feature Products Invoice --dry-run
 *   nexora remove-feature Products Invoice --confirm
 *   nexora remove-feature Products --last    # Removes last created entity
 */
interface RemoveFeatureOptions {
    dryRun?: boolean;
    confirm?: boolean;
    last?: boolean;
}
export declare function removeFeatureCommand(moduleName: string, entityName: string | undefined, options: RemoveFeatureOptions): Promise<void>;
export {};
//# sourceMappingURL=remove-feature.d.ts.map
/**
 * remove-feature Command
 *
 * Removes a CRUD entity (feature) from an existing module (backend + frontend).
 *
 * Usage:
 *   scripe remove-feature Products Invoice
 *   scripe remove-feature Products Invoice --dry-run
 *   scripe remove-feature Products Invoice --confirm        # Skip confirmation
 *   scripe remove-feature Products Invoice --backend-only   # Only remove backend
 *   scripe remove-feature Products Invoice --frontend-only  # Only remove frontend
 *   scripe remove-feature Products --last                   # Remove last created entity
 */
interface RemoveFeatureOptions {
    dryRun?: boolean;
    confirm?: boolean;
    last?: boolean;
    backendOnly?: boolean;
    frontendOnly?: boolean;
}
export declare function removeFeatureCommand(moduleName: string, entityName: string | undefined, options: RemoveFeatureOptions): Promise<void>;
export {};
//# sourceMappingURL=remove-feature.d.ts.map
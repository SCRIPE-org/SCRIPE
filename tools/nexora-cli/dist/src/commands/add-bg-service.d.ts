/**
 * add-bg-service Command
 *
 * Adds a soft-delete cleanup background service to an existing module.
 * Uses the IAutoRegisteredJob pattern — jobs are auto-discovered by all providers.
 *
 * Usage:
 *   nexora add-bg-service Products
 *   nexora add-bg-service Products --dry-run
 */
export interface AddBgServiceOptions {
    dryRun?: boolean;
}
export declare function addBgServiceCommand(moduleName: string, options: AddBgServiceOptions): Promise<void>;
//# sourceMappingURL=add-bg-service.d.ts.map
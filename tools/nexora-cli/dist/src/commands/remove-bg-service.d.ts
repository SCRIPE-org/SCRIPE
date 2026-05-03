/**
 * remove-bg-service Command
 *
 * Removes the soft-delete cleanup background service from an existing module.
 * Cleans up both the job file and the IAutoRegisteredJob DI registrations.
 *
 * Usage:
 *   nexora remove-bg-service Products
 *   nexora remove-bg-service Products --dry-run
 *   nexora remove-bg-service Products --confirm   # Skip confirmation prompt
 */
export interface RemoveBgServiceOptions {
    dryRun?: boolean;
    confirm?: boolean;
}
export declare function removeBgServiceCommand(moduleName: string, options: RemoveBgServiceOptions): Promise<void>;
//# sourceMappingURL=remove-bg-service.d.ts.map
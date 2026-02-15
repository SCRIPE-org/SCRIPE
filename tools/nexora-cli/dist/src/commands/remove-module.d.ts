/**
 * remove-module Command
 *
 * Removes a backend module and undoes all auto-wiring.
 *
 * Usage:
 *   nexora remove-module Products
 *   nexora remove-module Products --dry-run
 *   nexora remove-module Products --confirm   # Skip confirmation prompt
 *   nexora remove-module --last               # Removes last created module
 */
interface RemoveModuleOptions {
    dryRun?: boolean;
    confirm?: boolean;
    last?: boolean;
}
export declare function removeModuleCommand(name: string | undefined, options: RemoveModuleOptions): Promise<void>;
export {};
//# sourceMappingURL=remove-module.d.ts.map
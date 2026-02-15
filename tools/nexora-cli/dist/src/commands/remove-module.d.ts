/**
 * remove-module Command
 *
 * Removes a module and undoes all auto-wiring (backend + frontend).
 *
 * Usage:
 *   nexora remove-module Products
 *   nexora remove-module Products --dry-run
 *   nexora remove-module Products --confirm           # Skip confirmation prompt
 *   nexora remove-module Products --backend-only      # Only remove backend
 *   nexora remove-module Products --frontend-only     # Only remove frontend
 *   nexora remove-module --last                       # Remove last created module (both)
 */
interface RemoveModuleOptions {
    dryRun?: boolean;
    confirm?: boolean;
    last?: boolean;
    backendOnly?: boolean;
    frontendOnly?: boolean;
}
export declare function removeModuleCommand(name: string | undefined, options: RemoveModuleOptions): Promise<void>;
export {};
//# sourceMappingURL=remove-module.d.ts.map
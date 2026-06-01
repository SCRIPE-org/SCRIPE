/**
 * remove-module Command
 *
 * Removes a module and undoes all auto-wiring (backend + frontend).
 *
 * Usage:
 *   scripe remove-module Products
 *   scripe remove-module Products --dry-run
 *   scripe remove-module Products --confirm           # Skip confirmation prompt
 *   scripe remove-module Products --backend-only      # Only remove backend
 *   scripe remove-module Products --frontend-only     # Only remove frontend
 *   scripe remove-module --last                       # Remove last created module (both)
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
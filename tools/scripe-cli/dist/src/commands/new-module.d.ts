/**
 * new-module Command
 *
 * Orchestrates backend + frontend module generation.
 *
 * Usage:
 *   scripe new-module Products
 *   scripe new-module Products --backend-only
 *   scripe new-module Products --frontend-only
 *   scripe new-module Products --dry-run
 */
interface NewModuleOptions {
    backendOnly?: boolean;
    frontendOnly?: boolean;
    noCache?: boolean;
    noCleanerBgService?: boolean;
    entity?: string;
    withNoEntity?: boolean;
    withWebhooks?: boolean;
    dryRun?: boolean;
}
export declare function newModuleCommand(name: string, options: NewModuleOptions): Promise<void>;
export {};
//# sourceMappingURL=new-module.d.ts.map
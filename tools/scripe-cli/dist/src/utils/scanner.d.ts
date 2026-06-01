/**
 * Shared CLI Scanner Utility
 * Directory/file scanning helpers for module discovery and resource listing.
 */
import type { ResolvedConfig } from "../config/scripe-config.js";
export interface ModuleInfo {
    name: string;
    hasBackend: boolean;
    hasFrontend: boolean;
    entities: string[];
    backendPath?: string;
    frontendPath?: string;
}
/**
 * Discover all modules (backend + frontend)
 */
export declare function discoverModules(config: ResolvedConfig): ModuleInfo[];
/**
 * Scan Next.js route pages
 */
export declare function scanRoutes(appDir: string, prefix?: string): string[];
/**
 * Scan permissions from permissions.ts
 */
export declare function scanPermissions(coreDir: string): string[];
/**
 * Scan controllers for API endpoints
 */
export declare function scanEndpoints(hostDir: string): {
    method: string;
    path: string;
    controller: string;
}[];
/**
 * Scan middleware files
 */
export declare function scanMiddleware(hostDir: string): string[];
/**
 * Scan background jobs
 */
export declare function scanBackgroundJobs(modulesDir: string): {
    module: string;
    job: string;
}[];
/**
 * Scan domain events
 */
export declare function scanDomainEvents(modulesDir: string): {
    module: string;
    event: string;
}[];
/**
 * Scan seeders
 */
export declare function scanSeeders(modulesDir: string, hostDir: string): {
    location: string;
    name: string;
}[];
/**
 * Calculate directory size recursively
 */
export declare function dirSize(dirPath: string): number;
/**
 * Count files recursively matching a pattern
 */
export declare function countFiles(dirPath: string, ext: string): number;
/**
 * Get frontend module submodules (e.g., system's 20 submodules)
 */
export declare function scanSubmodules(modulePath: string): string[];
//# sourceMappingURL=scanner.d.ts.map
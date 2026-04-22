/**
 * Module Unwiring Helpers
 *
 * Functions that remove module references from various configuration files
 * during `nexora remove-module`. Each function is idempotent and safe to
 * call even if the target file doesn't contain the module reference.
 */
import type { NamingContext } from "../utils/naming.js";
export declare function unwireSlnFile(slnPath: string, moduleName: string): void;
export declare function unwireApiCsproj(csprojPath: string, moduleName: string): void;
export declare function unwireProgramCs(moduleRegPath: string, moduleName: string): void;
export declare function unwireAppsettings(appsettingsPath: string, moduleName: string): void;
export declare function unwireDockerCompose(dockerPath: string, naming: NamingContext): void;
export declare function unwireBackgroundJobs(bgConfigPath: string, naming: NamingContext): void;
export declare function unwirePermissionSeeder(seederPath: string, naming: NamingContext): void;
export declare function unwireFrontendEnv(frontendRoot: string, naming: NamingContext): void;
export declare function unwireFrontendPermissions(permissionsPath: string, naming: NamingContext): void;
export declare function unwireFrontendFeaturePermissions(permissionsPath: string, entity: NamingContext): void;
export declare function unwireModuleRegistry(registryPath: string, naming: NamingContext): void;
//# sourceMappingURL=remove-module-unwire.d.ts.map
/**
 * Frontend Module & Feature Auto-Wirers
 * Shared between frontend/module-generator.ts and frontend/feature-generator.ts.
 *
 * - wireDIContainer     → wires Service + Repository into module's di.ts
 * - wirePermissionsTs   → adds permissions to permissions.ts (module-level)
 * - wireEntityPermissions → adds permissions to permissions.ts (feature-level)
 * - wireModuleRegistry  → registers module locale imports in module-registry.ts
 */
import type { NamingContext } from "../../utils/naming.js";
/**
 * Wire the new entity Service + Repository into the module's DI container (di.ts).
 */
export declare function wireDIContainer(moduleDir: string, module: NamingContext, entity: NamingContext): void;
/**
 * Append module permission constants and route mapping to permissions.ts.
 * Used by the module generator.
 */
export declare function wirePermissionsTs(permissionsPath: string, naming: NamingContext): void;
/**
 * Append entity permission constants and route mapping to permissions.ts.
 * Used by the feature generator.
 */
export declare function wireEntityPermissions(permissionsPath: string, module: NamingContext, entity: NamingContext): void;
/**
 * Append module locale imports to the eager-loading module-registry.ts.
 */
export declare function wireModuleRegistry(registryPath: string, naming: NamingContext): void;
//# sourceMappingURL=module-wirers.d.ts.map
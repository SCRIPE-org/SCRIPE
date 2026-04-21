/**
 * remove-feature Helpers
 * Entity discovery, confirmation, and backend/frontend unwiring functions.
 */
import type { NamingContext } from "../utils/naming.js";
export declare function findLastEntity(moduleDir: string, moduleName: string): string | undefined;
export declare function findLastFrontendEntity(frontendModuleDir: string): string | undefined;
export declare function askConfirmation(prompt: string): Promise<boolean>;
export declare function unwireDbSet(dbContextPath: string, entity: NamingContext): void;
export declare function unwireDI(diPath: string, entity: NamingContext): void;
export declare function unwirePermissions(seederPath: string, entity: NamingContext): void;
export declare function unwireFrontendPermissions(permissionsPath: string, entity: NamingContext): void;
//# sourceMappingURL=remove-feature-helpers.d.ts.map
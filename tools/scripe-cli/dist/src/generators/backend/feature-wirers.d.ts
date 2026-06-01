/**
 * Backend Feature Auto-Wirers
 * Extracted from feature-generator.ts.
 *
 * Handles wiring a newly generated entity into existing module files:
 * - wireDbContext        → adds DbSet<Entity> to the module DbContext
 * - wireDI              → adds repository registration to Infrastructure DI
 * - wirePermissionSeeder → seeds CRUD permissions in PermissionSeeder.cs
 * - wireWebhookEvents    → registers lifecycle events in WebhookEventCatalog.cs
 * - wireWebhookRegistry  → wires IWebhookEventRegistry in Infrastructure DI
 */
import type { NamingContext } from "../../utils/naming.js";
/**
 * Add DbSet<Entity> to the existing module DbContext.
 */
export declare function wireDbContext(infraDir: string, module: NamingContext, entity: NamingContext): void;
/**
 * Add repository registration to the existing module Infrastructure DI.
 */
export declare function wireDI(infraDir: string, module: NamingContext, entity: NamingContext): void;
/**
 * Add explicit mapper rule registration to the existing module Application DI.
 */
export declare function wireApplicationMappingRule(appDir: string, _module: NamingContext, entity: NamingContext): void;
/**
 * Append CRUD permissions for the new entity to Identity's PermissionSeeder.cs.
 */
export declare function wirePermissionSeeder(seederPath: string, naming: NamingContext, moduleName: string): void;
/**
 * Register webhook events for a new entity in the module's WebhookEventCatalog.cs.
 */
export declare function wireWebhookEvents(appDiPath: string, module: NamingContext, entity: NamingContext): void;
/**
 * Ensure the Infrastructure DI resolves IWebhookEventRegistry and passes it to Application DI.
 */
export declare function wireWebhookRegistry(infraDiPath: string, module: NamingContext): void;
//# sourceMappingURL=feature-wirers.d.ts.map
/**
 * sync-api Command
 *
 * Fetches a Swagger/OpenAPI JSON document and generates frontend code:
 * - TypeScript interfaces for all schemas
 * - Zod validation schemas
 * - Repository method stubs grouped by tag
 *
 * Usage:
 *   nexora sync-api https://localhost:5001/swagger/v1/swagger.json -m Products
 *   nexora sync-api ./swagger.json -m Products --dry-run
 */
export declare function syncApiCommand(url: string, options: Record<string, unknown>): Promise<void>;
//# sourceMappingURL=sync-api.d.ts.map
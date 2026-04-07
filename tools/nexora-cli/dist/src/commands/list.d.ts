/**
 * nexora list — Resource discovery (modules, features, routes, permissions, etc.)
 */
type ListType = "modules" | "features" | "routes" | "permissions" | "endpoints" | "events" | "migrations" | "seeders" | "middleware" | "bg-jobs";
export declare function listCommand(type: ListType, target?: string, opts?: {
    json?: boolean;
}): Promise<void>;
export {};
//# sourceMappingURL=list.d.ts.map
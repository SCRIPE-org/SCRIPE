/**
 * nexora add / nexora remove / nexora outdated — Package management
 */
export declare function addPackageCommand(target: "frontend" | "backend" | "cli", packages: string[], opts?: {
    dev?: boolean;
    module?: string;
    layer?: string;
    dryRun?: boolean;
}): Promise<void>;
export declare function removePackageCommand(target: "frontend" | "backend" | "cli", packages: string[], opts?: {
    module?: string;
    layer?: string;
    dryRun?: boolean;
}): Promise<void>;
export declare function outdatedCommand(target?: "frontend" | "backend" | "cli", opts?: {
    json?: boolean;
}): Promise<void>;
//# sourceMappingURL=packages.d.ts.map
/**
 * nexora lint / nexora format — Code quality commands
 */
export declare function lintCommand(target?: "frontend" | "backend", opts?: {
    fix?: boolean;
    dryRun?: boolean;
}): Promise<void>;
export declare function formatCommand(target?: "frontend" | "backend", opts?: {
    check?: boolean;
    dryRun?: boolean;
}): Promise<void>;
//# sourceMappingURL=code-quality.d.ts.map
/**
 * nexora env init / nexora env validate — Environment management
 */
export declare function envInitCommand(opts?: {
    force?: boolean;
    dryRun?: boolean;
}): Promise<void>;
export declare function envValidateCommand(opts?: {
    backend?: boolean;
    json?: boolean;
}): Promise<void>;
//# sourceMappingURL=env.d.ts.map
/**
 * nexora db seed / nexora db reset / nexora db status / nexora db backup
 * Extended database lifecycle commands
 */
export declare function dbSeedCommand(opts: {
    module?: string;
    dev?: boolean;
    reset?: boolean;
    dryRun?: boolean;
}): Promise<void>;
export declare function dbResetCommand(opts: {
    module?: string;
    all?: boolean;
    confirm?: boolean;
    dryRun?: boolean;
}): Promise<void>;
export declare function dbStatusCommand(opts: {
    module?: string;
    all?: boolean;
    json?: boolean;
}): Promise<void>;
export declare function dbBackupCommand(opts: {
    module?: string;
    all?: boolean;
    output?: string;
    dryRun?: boolean;
}): Promise<void>;
//# sourceMappingURL=db-lifecycle.d.ts.map
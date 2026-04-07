/**
 * nexora docker — Docker compose management
 * Subcommands: up, down, build, logs, status
 */
export declare function dockerUpCommand(services: string[], opts: {
    monolith?: boolean;
    observability?: boolean;
    monitoring?: boolean;
    all?: boolean;
    detach?: boolean;
    file?: string;
    dryRun?: boolean;
}): Promise<void>;
export declare function dockerDownCommand(opts: {
    monolith?: boolean;
    all?: boolean;
    volumes?: boolean;
    dryRun?: boolean;
}): Promise<void>;
export declare function dockerBuildCommand(service?: string, opts?: {
    noCache?: boolean;
    dryRun?: boolean;
}): Promise<void>;
export declare function dockerLogsCommand(service?: string, opts?: {
    follow?: boolean;
    tail?: string;
}): Promise<void>;
export declare function dockerStatusCommand(opts?: {
    json?: boolean;
}): Promise<void>;
//# sourceMappingURL=docker.d.ts.map
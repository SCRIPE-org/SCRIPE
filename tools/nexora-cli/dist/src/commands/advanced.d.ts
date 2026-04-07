/**
 * Remaining Phase 3 commands:
 * nexora storybook / e2e / restore / deps / analyze / release / locale / health / logs
 */
export declare function storybookCommand(opts?: {
    build?: boolean;
    port?: string;
}): Promise<void>;
export declare function e2eCommand(suite?: string, opts?: {
    headed?: boolean;
    ui?: boolean;
    debug?: boolean;
    updateSnapshots?: boolean;
}): Promise<void>;
export declare function restoreCommand(target?: "frontend" | "backend", opts?: {
    frozen?: boolean;
}): Promise<void>;
export declare function depsCommand(target?: "frontend" | "backend", opts?: {
    module?: string;
    tree?: boolean;
    json?: boolean;
}): Promise<void>;
export declare function analyzeCommand(target?: "frontend" | "backend", opts?: {
    size?: boolean;
    deps?: boolean;
}): Promise<void>;
export declare function releaseCommand(type: "patch" | "minor" | "major", opts?: {
    tag?: boolean;
    changelogOnly?: boolean;
    dryRun?: boolean;
}): Promise<void>;
export declare function localeAddCommand(lang: string, opts?: {
    docs?: boolean;
    dryRun?: boolean;
}): Promise<void>;
export declare function localeSyncCommand(opts?: {
    docs?: boolean;
    module?: string;
    dryRun?: boolean;
}): Promise<void>;
export declare function healthCommand(url?: string, opts?: {
    ready?: boolean;
    watch?: boolean;
    json?: boolean;
}): Promise<void>;
export declare function logsCommand(source: "backend" | "docker", service?: string, opts?: {
    level?: string;
    since?: string;
    json?: boolean;
}): Promise<void>;
//# sourceMappingURL=advanced.d.ts.map
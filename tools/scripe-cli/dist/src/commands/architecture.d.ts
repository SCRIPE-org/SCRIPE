/**
 * Architecture intelligence commands:
 * scripe graph / stats / diff / inspect / unused / complexity / coverage
 */
export declare function graphCommand(opts: {
    format?: string;
    json?: boolean;
}): Promise<void>;
export declare function statsCommand(opts: {
    json?: boolean;
}): Promise<void>;
export declare function diffCommand(module: string, opts: {
    since?: string;
}): Promise<void>;
export declare function inspectCommand(module: string): Promise<void>;
export declare function unusedCommand(opts: {
    type?: string;
    module?: string;
}): Promise<void>;
export declare function complexityCommand(opts: {
    module?: string;
}): Promise<void>;
export declare function coverageMergeCommand(opts: {
    output?: string;
}): Promise<void>;
export declare function configShowCommand(opts: {
    resolved?: boolean;
    json?: boolean;
}): Promise<void>;
export declare function searchCommand(query: string, opts: {
    scope?: string;
    maxResults?: string;
}): Promise<void>;
export declare function openCommand(target: string): Promise<void>;
//# sourceMappingURL=architecture.d.ts.map
/**
 * Extended database commands:
 * scripe db compare / snapshot / history / generate-seed / anonymize / export / import
 */
export declare function dbCompareCommand(source: string, target: string, opts: {
    module?: string;
}): Promise<void>;
export declare function dbSnapshotCommand(opts: {
    module?: string;
}): Promise<void>;
export declare function dbHistoryCommand(opts: {
    module?: string;
}): Promise<void>;
export declare function dbGenerateSeedCommand(module: string, entity: string, opts: {
    dryRun?: boolean;
}): Promise<void>;
export declare function dbAnonymizeCommand(opts: {
    module?: string;
    dryRun?: boolean;
}): Promise<void>;
export declare function dbExportCommand(opts: {
    module?: string;
    format?: string;
    output?: string;
}): Promise<void>;
export declare function dbImportCommand(file: string, opts: {
    module?: string;
}): Promise<void>;
//# sourceMappingURL=db-extended.d.ts.map
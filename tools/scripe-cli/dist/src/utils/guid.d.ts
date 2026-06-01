/**
 * GUID Generator
 *
 * Generates deterministic GUIDs for .sln file entries.
 * Uses v5 UUIDs (namespace-based) so the same module name
 * always produces the same GUIDs -- making the .sln diffs clean.
 */
/**
 * Generate a deterministic GUID for a solution folder.
 * Same module name → same GUID, always.
 */
export declare function solutionFolderGuid(moduleName: string): string;
/**
 * Generate a deterministic GUID for a Domain project.
 */
export declare function domainProjectGuid(moduleName: string): string;
/**
 * Generate a deterministic GUID for an Application project.
 */
export declare function applicationProjectGuid(moduleName: string): string;
/**
 * Generate a deterministic GUID for an Infrastructure project.
 */
export declare function infrastructureProjectGuid(moduleName: string): string;
/** Well-known GUIDs from the existing .sln */
export declare const SLN_GUIDS: {
    /** C# project type GUID */
    csharpProject: string;
    /** Solution folder type GUID */
    solutionFolder: string;
    /** Existing "Modules" solution folder GUID from SCRIPE-Backend.sln */
    modulesSolutionFolder: string;
    /** Existing "src" solution folder */
    srcSolutionFolder: string;
};
//# sourceMappingURL=guid.d.ts.map
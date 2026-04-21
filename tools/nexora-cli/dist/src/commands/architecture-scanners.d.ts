/**
 * Architecture Scanner Helpers
 * Private scanning utilities extracted from architecture.ts.
 * Handles file counting, complexity analysis, and directory traversal.
 */
export declare function countFiles(dir: string, exts: string[], stats: {
    backendFiles: number;
    frontendFiles: number;
    backendLoc: number;
    frontendLoc: number;
}, target: "backend" | "frontend"): void;
export declare function countDirFiles(dir: string, filter: (f: string) => boolean, cb: () => void): void;
export interface ComplexityResult {
    file: string;
    methods: number;
    maxDepth: number;
}
export declare function scanComplexity(dir: string, results: ComplexityResult[]): void;
//# sourceMappingURL=architecture-scanners.d.ts.map
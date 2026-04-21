import type { DocFile, ExportConfig } from "./types.js";
export declare function collectFiles(cfg: ExportConfig): DocFile[];
export declare function splitByScope(files: DocFile[]): {
    tech: DocFile[];
    comm: DocFile[];
};
export declare function orderFiles(files: DocFile[], scope: string): DocFile[];
export declare function groupByDirectory(files: DocFile[]): Map<string, DocFile[]>;
export declare function slugify(relPath: string): string;
export declare function prettifyFolder(name: string): string;
//# sourceMappingURL=collector.d.ts.map
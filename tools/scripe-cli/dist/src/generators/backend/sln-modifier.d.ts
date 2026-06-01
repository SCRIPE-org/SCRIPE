/**
 * SLN File Modifier
 *
 * Programmatically adds new projects and solution folders to the
 * Visual Studio .sln file, matching the existing GUID and nesting patterns.
 */
export interface SlnProject {
    name: string;
    relativePath: string;
    guid: string;
    typeGuid: string;
}
/**
 * Add a new module (3 projects + solution folder) to the .sln file.
 */
export declare function addModuleToSln(slnPath: string, moduleName: string): void;
//# sourceMappingURL=sln-modifier.d.ts.map
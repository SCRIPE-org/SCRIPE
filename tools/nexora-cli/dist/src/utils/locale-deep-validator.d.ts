/**
 * locale-deep-validator.ts
 * â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
 * Deep locale audit engine for NEXORA.
 *
 * Solves 3 fundamental problems the old validator couldn't handle:
 *
 * 1. STRUCTURAL KEY EXTRACTION â€” Parses TS object literals recursively to
 *    build full dot-paths (e.g., "admin.role.assigned"), not just leaf names.
 *
 * 2. USAGE-VS-DEFINITION AUDIT â€” Scans all source .ts/.tsx files for t("key")
 *    calls and cross-references them against every locale definition.
 *
 * 3. CROSS-MODULE AWARENESS â€” Understands that the i18n registry merges all
 *    modules + core into a single flat namespace, so cross-module key usage
 *    is valid but worth flagging as an informational note.
 */
export interface LocaleModuleRecord {
    /** Display name, e.g. "identity/admin" */
    name: string;
    enPath: string | null;
    arPath: string | null;
    /** Full dot-path keys extracted from EN file */
    enKeys: Set<string>;
    /** Full dot-path keys extracted from AR file */
    arKeys: Set<string>;
    /** Source directories (.ts/.tsx) belonging to this module */
    srcDirs: string[];
}
export interface UsageAuditResult {
    /** Key used in code that exists nowhere: not in this module, not in core or any other module */
    undefinedKeys: {
        key: string;
        file: string;
        line: number;
    }[];
    /** Key used in this module's code but defined in a different module or core (cross-ref) */
    crossModuleRefs: {
        key: string;
        file: string;
        definedIn: string;
    }[];
    /** Key defined in EN locale but never referenced in any source file */
    deadKeys: string[];
}
export interface ModuleAuditResult {
    name: string;
    /** EN keys missing from AR (dot-path accurate) */
    missingInAr: string[];
    /** AR keys not present in EN â€” probably orphaned */
    extraInAr: string[];
    usage: UsageAuditResult;
}
export interface GlobalAuditResult {
    modules: ModuleAuditResult[];
    coreAudit: ModuleAuditResult | null;
    /** All keys across all modules (for resolving cross-module refs) */
    globalKeyMap: Map<string, string>;
}
/**
 * Parses a TypeScript locale file (exports `export const en = { ... }` or
 * `export const ar = { ... }`) and returns the full set of dot-path keys.
 *
 * Strategy: recursive descent over the object literal text, tracking brace
 * depth and accumulating the current key path prefix.
 *
 * Handles:
 * - Nested objects: `{ admin: { role: { assigned: "..." } } }` â†’ "admin.role.assigned"
 * - Quoted keys: `{ "message-templates": "..." }` â†’ "message-templates"
 * - Unquoted keys: `{ username: "..." }` â†’ "username"
 * - Mixed nesting depth
 *
 * Does NOT try to handle: computed keys, spread operators, template literals
 * as keys (not used in this codebase's locale files).
 */
export declare function extractDeepKeys(filePath: string): Set<string>;
/**
 * Recursively traverse an object literal string, building dot-path keys.
 *
 * @param text   â€” remaining string starting at `{`
 * @param prefix â€” accumulated dot-path prefix (e.g., "admin.role")
 * @param out    â€” output set for collecting leaf keys
 * @returns      â€” number of characters consumed
 */
export declare function scanUsedKeys(dirs: string[]): Map<string, {
    file: string;
    line: number;
}[]>;
export declare function discoverModuleLocales(modulesDir: string, filterModule?: string): LocaleModuleRecord[];
/**
 * Audit a single module's locale parity + usage vs definition.
 *
 * @param mod         â€” the module locale record
 * @param globalKeyMap  â€” flat map of all defined keys â†’ module name (for resolving cross-refs)
 * @param allSourceDirs â€” additional dirs to include in usage scan (e.g., core/ui for core audit)
 */
export declare function auditModule(mod: LocaleModuleRecord, globalKeyMap: Map<string, string>, allSourceDirs?: string[]): ModuleAuditResult;
/**
 * Heuristic: some keys are used in shared components or consumed indirectly.
 * Skip flagging as "dead" if the top-level namespace looks like it belongs
 * to a shared/core concern (like `common`, `errors`, `table`, etc.).
 * This prevents false positives for core locale keys.
 */
export declare function buildGlobalKeyMap(modules: LocaleModuleRecord[], coreEnPath: string | null, coreArPath: string | null): Map<string, string>;
export interface DocsLocaleDiff {
    module: string;
    lang: string;
    missingKeys: string[];
}
/**
 * Validate docs module locale files (7-language support).
 * These use a different naming convention: {section}.{lang}.ts
 */
export declare function validateDocsLocales(localesDir: string): DocsLocaleDiff[];
//# sourceMappingURL=locale-deep-validator.d.ts.map
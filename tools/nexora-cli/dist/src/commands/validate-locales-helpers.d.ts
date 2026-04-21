/**
 * Locale Validator Helpers — rendering, fixing, dry-run preview, report building.
 * Extracted from validate-locales.ts to keep the command entry point thin.
 */
import type { LocaleModuleRecord, ModuleAuditResult } from "../utils/locale-deep-validator.js";
export declare function renderResults(results: ModuleAuditResult[], opts: {
    showDeep?: boolean;
    showUnused?: boolean;
}): boolean;
export declare function applyFixes(results: ModuleAuditResult[], moduleRecords: LocaleModuleRecord[], coreRecord: LocaleModuleRecord): void;
export declare function renderWhatWouldFix(results: ModuleAuditResult[], moduleRecords: LocaleModuleRecord[], coreRecord: LocaleModuleRecord): void;
export declare function buildReport(results: ModuleAuditResult[]): {
    summary: {
        totalModules: number;
        totalMissingAr: number;
        totalUndefinedKeys: number;
        totalDeadKeys: number;
        totalExtraInAr: number;
        healthy: boolean;
    };
    modules: {
        name: string;
        missingInAr: string[];
        extraInAr: string[];
        undefinedKeys: string[];
        deadKeys: string[];
        crossModuleRefs: string[];
    }[];
};
//# sourceMappingURL=validate-locales-helpers.d.ts.map
/**
 * nexora locale â€” Localization sub-commands
 *
 * locale stats         â€” Dashboard: key counts, parity %, health scores per module
 * locale fix-undefined â€” Scaffold all undefined keys (used in code, not in any locale) into EN files
 * locale export        â€” Export the full audit JSON to a file
 */
export declare function localeStatsCommand(opts?: {
    module?: string;
    json?: boolean;
}): Promise<void>;
/**
 * Scans all src files for t("key") calls that don't exist in any locale,
 * then scaffolds those keys into the correct module's EN locale file with
 * a `"[TODO]"` placeholder so translators can fill them in.
 *
 * This is the counterpart to `--fix` (which handles missing AR keys).
 * fix-undefined handles MISSING keys (used in code but not defined anywhere).
 */
export declare function localeFixUndefinedCommand(opts?: {
    module?: string;
    dryRun?: boolean;
}): Promise<void>;
export declare function localeExportCommand(opts?: {
    output?: string;
    module?: string;
}): Promise<void>;
//# sourceMappingURL=locale-commands.d.ts.map
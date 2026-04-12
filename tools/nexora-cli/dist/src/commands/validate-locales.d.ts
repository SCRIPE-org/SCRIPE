/**
 * nexora validate-locales — Deep locale health checker + auto-fixer
 *
 * Replaces the old flat regex-based parity checker with a fully accurate deep audit.
 *
 * NEW capabilities:
 *  ✅ Full dot-path key extraction (admin.role.assigned, not just "role" or "assigned")
 *  ✅ Usage audit — finds t() keys used in code that don't exist in ANY locale
 *  ✅ Cross-module reference tracking (informational)
 *  ✅ Dead key detection (defined in locale, never used)
 *  ✅ Core locale (en.ts ↔ ar.ts) validation
 *  ✅ --fix actually writes missing keys to AR files
 *  ✅ --deep enables full usage/definition cross-reference
 *  ✅ --report outputs machine-readable JSON
 */
export declare function validateLocalesCommand(opts?: {
    docs?: boolean;
    module?: string;
    fix?: boolean;
    deep?: boolean;
    unused?: boolean;
    missing?: boolean;
    report?: boolean;
    dryRun?: boolean;
}): Promise<void>;
//# sourceMappingURL=validate-locales.d.ts.map
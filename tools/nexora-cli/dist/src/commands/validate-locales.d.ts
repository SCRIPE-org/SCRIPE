/**
 * nexora validate-locales â€” Deep locale health checker + auto-fixer
 *
 * Replaces the old flat regex-based parity checker with a fully accurate deep audit.
 *
 * NEW capabilities:
 *  âœ… Full dot-path key extraction (admin.role.assigned, not just "role" or "assigned")
 *  âœ… Usage audit â€” finds t() keys used in code that don't exist in ANY locale
 *  âœ… Cross-module reference tracking (informational)
 *  âœ… Dead key detection (defined in locale, never used)
 *  âœ… Core locale (en.ts â†” ar.ts) validation
 *  âœ… --fix actually writes missing keys to AR files
 *  âœ… --deep enables full usage/definition cross-reference
 *  âœ… --report outputs machine-readable JSON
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
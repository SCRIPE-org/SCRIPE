/**
 * NEXORA CLI — Architecture Compliance Audit Command
 *
 * Usage:
 *   nexora arch-check                          # Full deep scan
 *   nexora arch-check --target frontend        # Frontend only
 *   nexora arch-check --target backend -m Identity  # Backend specific module
 *   nexora arch-check --depth quick            # Structure-only scan
 *   nexora arch-check --exclude docs,home      # Exclude modules
 *   nexora arch-check --rules FE-001,BE-007    # Specific rules only
 *   nexora arch-check --export docx -o ./reports/   # Export DOCX
 *   nexora arch-check --json                   # Raw JSON output
 */
interface ArchCheckCliOpts {
    target?: string;
    depth?: string;
    module?: string[];
    exclude?: string[];
    rules?: string[];
    export?: string;
    output?: string;
    json?: boolean;
}
export declare function archCheckCommand(opts: ArchCheckCliOpts): Promise<void>;
export {};
//# sourceMappingURL=arch-check.d.ts.map
/**
 * SCRIPE CLI Architecture Compliance Audit Command
 *
 * Usage:
 *   scripe arch-check                          # Full deep scan
 *   scripe arch-check --target frontend        # Frontend only
 *   scripe arch-check --target backend -m Identity  # Backend specific module
 *   scripe arch-check --depth quick            # Structure-only scan
 *   scripe arch-check --exclude docs,home      # Exclude modules
 *   scripe arch-check --rules FE-001,BE-007    # Specific rules only
 *   scripe arch-check --export docx -o ./reports/   # Export DOCX
 *   scripe arch-check --json                   # Raw JSON output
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
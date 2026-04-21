/**
 * nexora rebrand Ã¢â‚¬â€ Full platform rebranding command
 *
 * Performs a 100% comprehensive rebrand across the entire codebase:
 *   1. Find-and-replace in ALL source files (content)
 *   2. Rename files/directories with the old brand name
 *   3. Update CLI binary name in package.json
 *   4. Update config file references
 *
 * After running this, ZERO instances of the old brand will remain.
 *
 * Usage:
 *   nexora rebrand --name "ACME" --prefix "acme" --domain "acme.com"
 *   nexora rebrand --name "ACME" --dry-run    # Preview changes without applying
 */
interface RebrandOptions {
    name: string;
    prefix?: string;
    domain?: string;
    dryRun?: boolean;
    skipRename?: boolean;
    confirm?: boolean;
}
export declare function rebrandCommand(options: RebrandOptions): Promise<void>;
export {};
//# sourceMappingURL=rebrand.d.ts.map
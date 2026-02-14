/**
 * Logger
 *
 * Styled terminal output using Chalk + Ora.
 * Provides consistent formatting for all CLI commands.
 */
import { type Ora } from "ora";
export declare const log: {
    /** Section header */
    header(text: string): void;
    /** Success message with green checkmark */
    success(text: string): void;
    /** Created file */
    created(filePath: string): void;
    /** Modified existing file */
    modified(filePath: string): void;
    /** Skipped (already exists) */
    skipped(filePath: string): void;
    /** Warning */
    warn(text: string): void;
    /** Error */
    error(text: string): void;
    /** Info */
    info(text: string): void;
    /** Dry run indicator */
    dryRun(text: string): void;
    /** Start a spinner */
    spinner(text: string): Ora;
    /** Final summary */
    summary(title: string, items: {
        label: string;
        value: string | number;
    }[]): void;
    /** Blank line */
    blank(): void;
};
//# sourceMappingURL=logger.d.ts.map
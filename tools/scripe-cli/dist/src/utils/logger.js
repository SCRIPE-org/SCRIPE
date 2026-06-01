/**
 * Logger
 *
 * Styled terminal output using Chalk + Ora.
 * Provides consistent formatting for all CLI commands.
 */
import chalk from "chalk";
import ora from "ora";
export const log = {
    /** Section header */
    header(text) {
        console.log();
        console.log(chalk.bold.cyan(`━━━ ${text} ━━━`));
        console.log();
    },
    /** Success message with green checkmark */
    success(text) {
        console.log(chalk.green("  ✓ ") + text);
    },
    /** Created file */
    created(filePath) {
        console.log(chalk.green("  + ") + chalk.dim(filePath));
    },
    /** Modified existing file */
    modified(filePath) {
        console.log(chalk.yellow("  ↻ ") + chalk.dim(filePath));
    },
    /** Skipped (already exists) */
    skipped(filePath) {
        console.log(chalk.gray("  ○ ") + chalk.dim(`${filePath} (already exists)`));
    },
    /** Warning */
    warn(text) {
        console.log(chalk.yellow("  ⚠ ") + text);
    },
    /** Error */
    error(text) {
        console.log(chalk.red("  ✗ ") + text);
    },
    /** Info */
    info(text) {
        console.log(chalk.blue("  ℹ ") + text);
    },
    /** Dry run indicator */
    dryRun(text) {
        console.log(chalk.magenta("  ◇ ") + chalk.dim(text));
    },
    /** Start a spinner */
    spinner(text) {
        return ora({ text, color: "cyan" }).start();
    },
    /** Final summary */
    summary(title, items) {
        console.log();
        console.log(chalk.bold.green(`🎉 ${title}`));
        console.log();
        for (const item of items) {
            console.log(chalk.dim("   ") + chalk.white(item.label + ": ") + chalk.bold.cyan(String(item.value)));
        }
        console.log();
    },
    /** Blank line */
    blank() {
        console.log();
    },
};
//# sourceMappingURL=logger.js.map
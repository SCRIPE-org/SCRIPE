/**
 * Shared CLI Printer Utility
 * Rich formatted output -- tables, trees, status badges, sections.
 */
import chalk from "chalk";
/**
 * Print a section header
 */
export function header(title, emoji = "🚀") {
    console.log();
    console.log(`${emoji} ${chalk.bold.white(title)}`);
    console.log();
}
/**
 * Print a sub-section title with a line
 */
export function section(title) {
    console.log(`  ${chalk.bold(title)}`);
    console.log(`  ${chalk.dim("─".repeat(45))}`);
}
/**
 * Print a status badge line
 */
export function statusLine(ok, label, value, detail) {
    const icon = ok === true ? chalk.green("✅") : ok === "warn" ? chalk.yellow("⚠️") : chalk.red("❌");
    const val = value ? chalk.dim(" ") + chalk.white(value) : "";
    const det = detail ? chalk.dim(` -- ${detail}`) : "";
    console.log(`  ${icon} ${chalk.white(label)}${val}${det}`);
}
/**
 * Print a key-value pair
 */
export function kv(key, value, indent = 2) {
    const pad = " ".repeat(indent);
    console.log(`${pad}${chalk.dim(key + ":")} ${chalk.white(value)}`);
}
/**
 * Print a bulleted list
 */
export function bulletList(items, indent = 4) {
    for (const item of items) {
        console.log(`${" ".repeat(indent)}${chalk.dim("●")} ${item}`);
    }
}
/**
 * Print a table
 */
export function table(headers, rows, opts) {
    const indent = opts?.indent ?? 2;
    const pad = " ".repeat(indent);
    // Calculate column widths
    const widths = headers.map((h, i) => {
        const maxData = Math.max(...rows.map((r) => stripAnsi(r[i] ?? "").length), 0);
        return Math.max(stripAnsi(h).length, maxData);
    });
    // Header
    const headerLine = headers.map((h, i) => chalk.bold(padRight(h, widths[i]))).join("  ");
    console.log(`${pad}${headerLine}`);
    console.log(`${pad}${widths.map((w) => "─".repeat(w)).join("──")}`);
    // Rows
    for (const row of rows) {
        const line = row.map((cell, i) => padRight(cell, widths[i])).join("  ");
        console.log(`${pad}${line}`);
    }
}
/**
 * Format bytes to human readable
 */
export function formatBytes(bytes) {
    if (bytes === 0)
        return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}
/**
 * Print a success message
 */
export function success(msg) {
    console.log(`\n${chalk.green("✅")} ${chalk.bold.green(msg)}`);
}
/**
 * Print an error message
 */
export function error(msg) {
    console.log(`\n${chalk.red("❌")} ${chalk.bold.red(msg)}`);
}
/**
 * Print a warning message
 */
export function warn(msg) {
    console.log(`${chalk.yellow("⚠️")} ${chalk.yellow(msg)}`);
}
/**
 * Print a dry-run banner
 */
export function dryRunBanner() {
    console.log();
    console.log(chalk.bgYellow.black(" DRY RUN ") + chalk.yellow(" -- no changes will be made"));
    console.log();
}
/**
 * Print a file action line (for dry-run output)
 */
export function fileAction(action, path, detail) {
    const colors = { CREATE: chalk.green, DELETE: chalk.red, MODIFY: chalk.yellow };
    const det = detail ? chalk.dim(` (${detail})`) : "";
    console.log(`  ${colors[action](action.padEnd(7))} ${path}${det}`);
}
/**
 * Print completion summary
 */
export function done(message, timeMs) {
    const time = timeMs ? chalk.dim(` (${(timeMs / 1000).toFixed(1)}s)`) : "";
    console.log(`\n${chalk.green("✅")} ${chalk.bold(message)}${time}`);
}
// ── Internal helpers ──
function stripAnsi(str) {
    // eslint-disable-next-line no-control-regex
    return str.replace(/\x1b\[[0-9;]*m/g, "");
}
function padRight(str, width) {
    const len = stripAnsi(str).length;
    return str + " ".repeat(Math.max(0, width - len));
}
//# sourceMappingURL=printer.js.map
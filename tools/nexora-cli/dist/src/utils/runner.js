/**
 * Shared CLI Runner Utility
 * Standardized shell command execution with spinners, colors, and error handling.
 */
import { execSync, spawn } from "child_process";
import chalk from "chalk";
/**
 * Run a shell command synchronously with labeled output
 */
export function run(cmd, opts) {
    const label = opts.label ? chalk.bold.cyan(`[${opts.label}]`) + " " : "";
    if (opts.stdio === "inherit") {
        console.log(`${label}${chalk.dim("$")} ${chalk.white(cmd)}`);
    }
    try {
        const result = execSync(cmd, {
            cwd: opts.cwd,
            stdio: opts.stdio ?? "pipe",
            encoding: "utf-8",
            env: { ...process.env, ...opts.env },
        });
        return typeof result === "string" ? result.trim() : "";
    }
    catch (err) {
        if (opts.ignoreError) {
            return err.stdout?.toString()?.trim() ?? "";
        }
        if (opts.stdio !== "inherit") {
            const stderr = err.stderr?.toString()?.trim();
            if (stderr)
                console.error(chalk.red(stderr));
        }
        throw err;
    }
}
/**
 * Run a command and return success/failure without throwing
 */
export function tryRun(cmd, opts) {
    try {
        const output = run(cmd, { ...opts, stdio: "pipe" });
        return { ok: true, output };
    }
    catch (err) {
        const output = err.stdout?.toString()?.trim() ?? err.stderr?.toString()?.trim() ?? "";
        return { ok: false, output };
    }
}
/**
 * Check if a command exists in PATH
 */
export function commandExists(cmd) {
    try {
        const check = process.platform === "win32" ? `where ${cmd}` : `which ${cmd}`;
        execSync(check, { stdio: "pipe" });
        return true;
    }
    catch {
        return false;
    }
}
/**
 * Get a command's version string
 */
export function getVersion(cmd, flag = "--version") {
    try {
        const output = execSync(`${cmd} ${flag}`, {
            stdio: "pipe",
            encoding: "utf-8",
            timeout: 10000,
        }).trim();
        // Extract version number pattern
        const match = output.match(/(\d+\.\d+[\.\d]*)/);
        return match ? match[1] : output.split("\n")[0];
    }
    catch {
        return null;
    }
}
/**
 * Spawn a long-running process with prefixed output
 */
export function spawnPrefixed(cmd, args, opts) {
    const child = spawn(cmd, args, {
        cwd: opts.cwd,
        stdio: ["ignore", "pipe", "pipe"],
        shell: true,
        env: process.env,
    });
    const prefix = opts.color(`[${opts.prefix}]`);
    child.stdout?.on("data", (data) => {
        const lines = data.toString().split("\n").filter(Boolean);
        for (const line of lines) {
            console.log(`${prefix} ${line}`);
        }
    });
    child.stderr?.on("data", (data) => {
        const lines = data.toString().split("\n").filter(Boolean);
        for (const line of lines) {
            console.error(`${prefix} ${chalk.red(line)}`);
        }
    });
    return child;
}
/**
 * Check TCP port connectivity (e.g., Redis, RabbitMQ)
 */
export async function checkPort(host, port, timeoutMs = 3000) {
    const { createConnection } = await import("net");
    return new Promise((resolve) => {
        const socket = createConnection({ host, port });
        socket.setTimeout(timeoutMs);
        socket.on("connect", () => { socket.destroy(); resolve(true); });
        socket.on("timeout", () => { socket.destroy(); resolve(false); });
        socket.on("error", () => { socket.destroy(); resolve(false); });
    });
}
//# sourceMappingURL=runner.js.map
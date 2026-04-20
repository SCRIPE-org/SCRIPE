/**
 * Shared CLI Runner Utility
 * Standardized shell command execution with spinners, colors, and error handling.
 */
import { type ChildProcess } from "child_process";
export interface RunOptions {
    /** Working directory */
    cwd: string;
    /** Label for output */
    label?: string;
    /** If true, pipe stdio directly */
    stdio?: "inherit" | "pipe";
    /** If true, don't throw on non-zero exit */
    ignoreError?: boolean;
    /** Environment variables to merge */
    env?: Record<string, string>;
}
/**
 * Run a shell command synchronously with labeled output
 */
export declare function run(cmd: string, opts: RunOptions): string;
/**
 * Run a command and return success/failure without throwing
 */
export declare function tryRun(cmd: string, opts: RunOptions): {
    ok: boolean;
    output: string;
};
/**
 * Check if a command exists in PATH
 */
export declare function commandExists(cmd: string): boolean;
/**
 * Get a command's version string
 */
export declare function getVersion(cmd: string, flag?: string): string | null;
/**
 * Spawn a long-running process with prefixed output
 */
/**
 * Build a clean env that strips pnpm-injected npm config keys
 * (prevents "npm warn Unknown env config" noise)
 */
export declare function cleanEnv(): NodeJS.ProcessEnv;
export declare function spawnPrefixed(cmd: string, args: string[], opts: {
    cwd: string;
    prefix: string;
    color: (s: string) => string;
}): ChildProcess;
/**
 * Check TCP port connectivity (e.g., Redis, RabbitMQ)
 */
export declare function checkPort(host: string, port: number, timeoutMs?: number): Promise<boolean>;
//# sourceMappingURL=runner.d.ts.map
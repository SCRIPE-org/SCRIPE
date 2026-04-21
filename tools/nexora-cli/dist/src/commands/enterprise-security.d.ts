/**
 * Enterprise Security & Compliance Helpers
 * Secret scanning, CORS check, permissions audit, and license check internals.
 */
export declare function scanForSecrets(dir: string, patterns: {
    name: string;
    regex: RegExp;
}[], root: string, onFound: (file: string, pattern: {
    name: string;
    regex: RegExp;
}, lineNum: number) => void): void;
export declare function secretScanCommand(): Promise<void>;
export declare function corsCheckCommand(opts: {
    url?: string;
}): Promise<void>;
export declare function permissionsAuditCommand(opts: {
    module?: string;
}): Promise<void>;
export declare function licenseCheckCommand(): Promise<void>;
export declare function ciPipelineCommand(opts: {
    provider?: string;
}): Promise<void>;
//# sourceMappingURL=enterprise-security.d.ts.map
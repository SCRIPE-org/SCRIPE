/**
 * nexora secrets generate — Cryptographic secret generation
 * nexora audit — Security vulnerability scan
 */
export declare function secretsGenerateCommand(opts: {
    jwt?: boolean;
    aes?: boolean;
    apply?: boolean;
    env?: boolean;
    dryRun?: boolean;
}): Promise<void>;
export declare function auditCommand(target?: "frontend" | "backend", opts?: {
    json?: boolean;
    fix?: boolean;
    dryRun?: boolean;
}): Promise<void>;
//# sourceMappingURL=security.d.ts.map
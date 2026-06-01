/**
 * Enterprise, tenant, cache, webhook, and feature commands:
 * scripe tenant list/clone/export, cache flush/stats, webhook test, feature toggle/list
 * scripe benchmark, changelog, publish, init-contributor, report, ci-pipeline, upgrade
 * scripe license check, secret-scan, cors check, permissions audit
 * scripe scaffold full, trace
 */
export { secretScanCommand, corsCheckCommand, permissionsAuditCommand, licenseCheckCommand, ciPipelineCommand } from "./enterprise-security.js";
export declare function tenantListCommand(opts: {
    json?: boolean;
}): Promise<void>;
export declare function tenantCloneCommand(id: string, opts: {
    target?: string;
}): Promise<void>;
export declare function tenantExportCommand(id: string, opts: {
    format?: string;
    output?: string;
}): Promise<void>;
export declare function cacheFlushCommand(opts: {
    tenant?: string;
    prefix?: string;
    all?: boolean;
}): Promise<void>;
export declare function cacheStatsCommand(): Promise<void>;
export declare function webhookTestCommand(eventType: string, opts: {
    url?: string;
}): Promise<void>;
export declare function featureToggleCommand(feature: string, opts: {
    tenant?: string;
    value?: string;
    enable?: boolean;
    disable?: boolean;
}): Promise<void>;
export declare function featureListCommand(opts: {
    tenant?: string;
    json?: boolean;
}): Promise<void>;
export declare function benchmarkCommand(url: string, opts: {
    rps?: string;
    duration?: string;
}): Promise<void>;
export declare function changelogCommand(opts: {
    since?: string;
    output?: string;
}): Promise<void>;
export declare function publishCommand(opts: {
    target?: string;
    tag?: boolean;
}): Promise<void>;
export declare function initContributorCommand(): Promise<void>;
export declare function reportCommand(opts: {
    format?: string;
    output?: string;
}): Promise<void>;
export declare function upgradeCommand(): Promise<void>;
export declare function scaffoldFullCommand(module: string, entity: string, opts: {
    properties?: string;
    dryRun?: boolean;
}): Promise<void>;
export declare function traceCommand(opts: {
    port?: string;
}): Promise<void>;
//# sourceMappingURL=enterprise.d.ts.map
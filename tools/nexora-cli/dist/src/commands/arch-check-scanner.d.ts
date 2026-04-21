/**
 * NEXORA Architecture Compliance — Scanner Engine
 *
 * Self-contained scanner logic (frontend + backend) so the CLI
 * doesn't depend on the Studio engine project at runtime.
 * Exported and consumed by arch-check.ts.
 */
export interface Violation {
    id: string;
    severity: "critical" | "warning" | "info";
    module: string;
    feature?: string;
    rule: string;
    message: string;
    file?: string;
    line?: number;
    expected?: string;
    actual?: string;
    fix?: string;
}
export interface ArchReport {
    timestamp: string;
    duration_ms: number;
    options: {
        target: string;
        depth: string;
        modules?: string[];
        exclude?: string[];
    };
    overallScore: number;
    frontendScore: number | null;
    backendScore: number | null;
    totalViolations: number;
    bySeverity: {
        critical: number;
        warning: number;
        info: number;
    };
    modules: Array<{
        module: string;
        target: string;
        score: number;
        criticalCount: number;
        warningCount: number;
        infoCount: number;
        featureScores: Array<{
            feature: string;
            score: number;
            criticalCount: number;
            warningCount: number;
            infoCount: number;
        }>;
    }>;
    violations: Violation[];
}
export declare function calculateScore(violations: Violation[]): number;
export declare function discoverFrontendModules(frontendRoot: string): Array<{
    module: string;
    features: Array<{
        name: string;
        srcPath: string;
    }>;
}>;
export declare function scanFrontendFeature(srcPath: string, featureName: string, moduleName: string, depth: string): Violation[];
export declare function discoverBackendModules(backendRoot: string): string[];
export declare function scanBackendModule(modulesDir: string, moduleName: string, depth: string, nexoraRoot: string): Violation[];
export declare function findFiles(dir: string, ext: string): string[];
//# sourceMappingURL=arch-check-scanner.d.ts.map
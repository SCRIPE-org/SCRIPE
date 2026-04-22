/**
 * NEXORA CLI Configuration Loader
 *
 * Reads nexora.config.json from the project root and resolves all paths
 * to absolute paths for the generators.
 */
export interface NexoraConfig {
    backend: {
        root: string;
        solutionFile: string;
        modulesDir: string;
        hostDir: string;
        coreDir: string;
    };
    frontend: {
        root: string;
        modulesDir: string;
        appDir: string;
        coreDir: string;
        localesDir: string;
    };
    defaults: {
        targetFramework: string;
        languages: string[];
    };
}
export interface ResolvedConfig extends NexoraConfig {
    /** Absolute path to the NEXORA root directory */
    rootDir: string;
    /** Resolved absolute paths */
    paths: {
        backend: {
            root: string;
            solutionFile: string;
            modulesDir: string;
            hostDir: string;
            programCs: string;
            moduleRegistrationCs: string;
            apiCsproj: string;
            coreDir: string;
        };
        frontend: {
            root: string;
            modulesDir: string;
            appDir: string;
            coreDir: string;
            localesDir: string;
        };
        cli: {
            templatesDir: string;
        };
    };
}
/**
 * Load and resolve the platform configuration
 */
export declare function loadConfig(): ResolvedConfig;
//# sourceMappingURL=nexora-config.d.ts.map
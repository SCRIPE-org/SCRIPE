/**
 * SCRIPE CLI Configuration Loader
 *
 * Reads scripe.config.json from the project root and resolves all paths
 * to absolute paths for the generators.
 */
import { readFileSync, readdirSync } from "fs";
import { resolve, join } from "path";
/**
 * Find the project root by walking up from CWD looking for a platform config file.
 * Supports both the original scripe.config.json and any rebranded variant (e.g., sofa.config.json).
 */
function findProjectRoot() {
    let dir = process.cwd();
    const root = resolve("/");
    while (dir !== root) {
        // Check for any *.config.json file that matches the platform pattern
        try {
            const entries = readdirSync(dir);
            const configFile = entries.find((e) => e.endsWith(".config.json") && !e.startsWith("tsconfig") && !e.startsWith("."));
            if (configFile) {
                return { rootDir: dir, configName: configFile };
            }
        }
        catch {
            // skip unreadable dirs
        }
        dir = resolve(dir, "..");
    }
    throw new Error("Could not find a platform config file (*.config.json). Run this command from within the project.");
}
/**
 * Load and resolve the platform configuration
 */
export function loadConfig() {
    const { rootDir, configName } = findProjectRoot();
    const configPath = join(rootDir, configName);
    const raw = readFileSync(configPath, "utf-8");
    const config = JSON.parse(raw);
    const backendRoot = resolve(rootDir, config.backend.root);
    const frontendRoot = resolve(rootDir, config.frontend.root);
    // Find the CLI tools dir dynamically (supports rebranded names)
    const toolsDir = join(rootDir, "tools");
    let cliDir = resolve(rootDir, "tools", "scripe-cli");
    try {
        const toolEntries = readdirSync(toolsDir);
        const cliFolder = toolEntries.find((e) => e.endsWith("-cli"));
        if (cliFolder)
            cliDir = join(toolsDir, cliFolder);
    }
    catch {
        // fallback to default
    }
    return {
        ...config,
        rootDir,
        paths: {
            backend: {
                root: backendRoot,
                solutionFile: join(backendRoot, config.backend.solutionFile),
                modulesDir: join(backendRoot, config.backend.modulesDir),
                hostDir: join(backendRoot, config.backend.hostDir),
                programCs: join(backendRoot, config.backend.hostDir, "Program.cs"),
                moduleRegistrationCs: join(backendRoot, config.backend.hostDir, "Extensions", "ModuleRegistration.cs"),
                apiCsproj: join(backendRoot, config.backend.hostDir, "API.csproj"),
                coreDir: join(backendRoot, config.backend.coreDir),
            },
            frontend: {
                root: frontendRoot,
                modulesDir: join(frontendRoot, config.frontend.modulesDir),
                appDir: join(frontendRoot, config.frontend.appDir),
                coreDir: join(frontendRoot, config.frontend.coreDir),
                localesDir: join(frontendRoot, config.frontend.localesDir),
            },
            cli: {
                templatesDir: join(cliDir, "templates"),
            },
        },
    };
}
//# sourceMappingURL=scripe-config.js.map
/**
 * NEXORA CLI — Architecture Compliance Audit Command
 *
 * Usage:
 *   nexora arch-check                          # Full deep scan
 *   nexora arch-check --target frontend        # Frontend only
 *   nexora arch-check --target backend -m Identity  # Backend specific module
 *   nexora arch-check --depth quick            # Structure-only scan
 *   nexora arch-check --exclude docs,home      # Exclude modules
 *   nexora arch-check --rules FE-001,BE-007    # Specific rules only
 *   nexora arch-check --export docx -o ./reports/   # Export DOCX
 *   nexora arch-check --json                   # Raw JSON output
 */
import chalk from "chalk";
import { writeFileSync, mkdirSync, existsSync, readdirSync, statSync, readFileSync } from "fs";
import { join, resolve, basename } from "path";
import { loadConfig } from "../config/nexora-config.js";
import * as print from "../utils/printer.js";
// ── Severity rendering ────────────────────────────
function severityIcon(s) {
    return s === "critical" ? chalk.red("🔴") : s === "warning" ? chalk.yellow("🟡") : chalk.blue("🔵");
}
function scoreColor(score) {
    if (score >= 80)
        return chalk.green;
    if (score >= 50)
        return chalk.yellow;
    return chalk.red;
}
function scoreLabel(score) {
    if (score >= 90)
        return "Excellent";
    if (score >= 80)
        return "Good";
    if (score >= 60)
        return "Needs Work";
    if (score >= 40)
        return "Poor";
    return "Critical";
}
// ── Inline Scanner ────────────────────────────────
// Self-contained scanner logic so the CLI doesn't depend on the engine project.
function calculateScore(violations) {
    // Weighted category scoring matching Studio engine
    const archWeight = 0.50; // Architecture violations (dependency direction, isolation)
    const patternWeight = 0.35; // Pattern compliance (ICommand, UoW, controller logic)
    const orgWeight = 0.15; // Organizational (DTOs, barrel exports, validators)
    const archRules = ["BE-001", "BE-002", "BE-008", "BE-009", "FE-001", "FE-002", "FE-003", "FE-004", "FE-006", "FE-007", "FE-008", "FE-009", "FE-011", "FE-012"];
    const patternRules = ["BE-003", "BE-004", "BE-005", "BE-007", "BE-010", "BE-011", "BE-012", "FE-010", "FE-013"];
    // Everything else is organizational
    let archScore = 100, patternScore = 100, orgScore = 100;
    let archViolations = 0, patternViolations = 0, orgViolations = 0;
    for (const v of violations) {
        const ruleId = v.rule.split(":")[0];
        const penalty = v.severity === "critical" ? 15 : v.severity === "warning" ? 5 : 1;
        if (archRules.includes(ruleId)) {
            archViolations++;
            archScore = Math.max(0, archScore - penalty);
        }
        else if (patternRules.includes(ruleId)) {
            patternViolations++;
            patternScore = Math.max(0, patternScore - penalty);
        }
        else {
            orgViolations++;
            orgScore = Math.max(0, orgScore - penalty);
        }
    }
    return Math.round((archScore * archWeight) +
        (patternScore * patternWeight) +
        (orgScore * orgWeight));
}
function discoverFrontendModules(frontendRoot) {
    const results = [];
    const modulesDir = join(frontendRoot, "src", "modules");
    if (!existsSync(modulesDir))
        return results;
    // Scan category folders (system, etc.)
    for (const category of readdirSync(modulesDir).filter(d => statSync(join(modulesDir, d)).isDirectory())) {
        const catDir = join(modulesDir, category);
        for (const mod of readdirSync(catDir).filter(d => statSync(join(catDir, d)).isDirectory())) {
            const modDir = join(catDir, mod);
            const srcDir = join(modDir, "src");
            if (!existsSync(srcDir))
                continue;
            // Each module IS a feature in this context
            results.push({ module: `${category}/${mod}`, features: [{ name: mod, srcPath: srcDir }] });
        }
    }
    return results;
}
function scanFrontendFeature(srcPath, featureName, moduleName, depth) {
    const violations = [];
    let idCounter = 0;
    const vid = () => `FE-V${String(++idCounter).padStart(3, "0")}`;
    const checkDir = (sub) => existsSync(join(srcPath, sub)) && readdirSync(join(srcPath, sub)).length > 0;
    const checkFile = (sub, pattern) => {
        const dir = join(srcPath, sub);
        if (!existsSync(dir))
            return false;
        return readdirSync(dir).some(f => pattern.test(f));
    };
    // ── Utility module detection ──
    // Modules that have no domain/ and no data/ layers are presentation-only (auth/core, auth/signin, etc.)
    const hasDomain = existsSync(join(srcPath, "domain"));
    const hasData = existsSync(join(srcPath, "data"));
    const UTILITY_CATEGORIES = ["auth", "docs"];
    const category = moduleName.split("/")[0] ?? moduleName;
    const isUtility = (!hasDomain && !hasData) ||
        (UTILITY_CATEGORIES.includes(category) && !existsSync(join(srcPath, "domain", "entities")));
    // ── Quick checks (structure) — skip for utility modules ──
    if (!isUtility) {
        if (!checkDir("domain/entities"))
            violations.push({ id: vid(), severity: "critical", module: moduleName, feature: featureName, rule: "FE-001: Entity", message: "No entity class in domain/entities/", fix: "Create a domain entity class in src/domain/entities/" });
        if (!checkFile("domain/interfaces", /^I.*Service/))
            violations.push({ id: vid(), severity: "critical", module: moduleName, feature: featureName, rule: "FE-002: IService", message: "No IService interface in domain/interfaces/", fix: "Create IService interface in src/domain/interfaces/" });
        if (!checkFile("domain/interfaces", /^I.*Repository/))
            violations.push({ id: vid(), severity: "critical", module: moduleName, feature: featureName, rule: "FE-003: IRepository", message: "No IRepository interface in domain/interfaces/", fix: "Create IRepository interface in src/domain/interfaces/" });
        if (!checkDir("data/models"))
            violations.push({ id: vid(), severity: "critical", module: moduleName, feature: featureName, rule: "FE-004: Models", message: "No data models in data/models/", fix: "Create DTO models in src/data/models/" });
        if (!checkDir("data/mappers"))
            violations.push({ id: vid(), severity: "warning", module: moduleName, feature: featureName, rule: "FE-005: Mapper", message: "No mapper in data/mappers/", fix: "Create mapper with static toEntity() in src/data/mappers/" });
        if (!checkDir("data/services"))
            violations.push({ id: vid(), severity: "critical", module: moduleName, feature: featureName, rule: "FE-006: Service", message: "No service implementation in data/services/", fix: "Create service class in src/data/services/" });
        if (!checkDir("data/repositories"))
            violations.push({ id: vid(), severity: "critical", module: moduleName, feature: featureName, rule: "FE-007: Repository", message: "No repository implementation in data/repositories/", fix: "Create repository class in src/data/repositories/" });
        if (!checkDir("presentation/viewmodels"))
            violations.push({ id: vid(), severity: "critical", module: moduleName, feature: featureName, rule: "FE-008: ViewModel", message: "No viewmodel hook in presentation/viewmodels/", fix: "Create useXxxViewModel hook in src/presentation/viewmodels/" });
        if (!checkDir("presentation/views"))
            violations.push({ id: vid(), severity: "critical", module: moduleName, feature: featureName, rule: "FE-009: View", message: "No view component in presentation/views/", fix: "Create view component in src/presentation/views/" });
    }
    if (depth === "quick")
        return violations;
    // ── Standard checks (imports) ──
    const scanFilesForImport = (dir, pattern) => {
        const results = [];
        const fullDir = join(srcPath, dir);
        if (!existsSync(fullDir))
            return results;
        for (const file of readdirSync(fullDir).filter(f => /\.(ts|tsx)$/.test(f))) {
            const filePath = join(fullDir, file);
            const lines = readFileSync(filePath, "utf-8").split("\n");
            lines.forEach((line, idx) => {
                if (pattern.test(line))
                    results.push({ file: filePath, line: idx + 1, text: line.trim() });
            });
        }
        return results;
    };
    // FE-011: ViewModel imports IApiService (skip for auth/utility modules)
    if (!isUtility) {
        const vmApiImports = scanFilesForImport("presentation/viewmodels", /import.*(?:IApiService|getModuleApiService|api-factory)/);
        for (const hit of vmApiImports) {
            violations.push({ id: vid(), severity: "critical", module: moduleName, feature: featureName, rule: "FE-011: VM→ApiService", message: "ViewModel directly imports IApiService or api-factory", file: hit.file, line: hit.line, actual: hit.text, fix: "Use repository from DI container instead of direct API calls" });
        }
    }
    // FE-012: View imports data layer
    const viewDataImports = scanFilesForImport("presentation/views", /import.*(?:\/data\/|\/services\/|\/repositories\/|\/models\/)/);
    for (const hit of viewDataImports) {
        violations.push({ id: vid(), severity: "critical", module: moduleName, feature: featureName, rule: "FE-012: View→Data", message: "View directly imports from data layer", file: hit.file, line: hit.line, actual: hit.text, fix: "Views should only use viewmodel hooks, not data layer directly" });
    }
    // FE-015: Barrel export
    const modRoot = resolve(srcPath, "..");
    if (!existsSync(join(modRoot, "index.ts"))) {
        violations.push({ id: vid(), severity: "info", module: moduleName, feature: featureName, rule: "FE-015: Barrel Export", message: "No index.ts barrel export at module root", fix: "Create index.ts re-exporting public API" });
    }
    if (depth === "standard")
        return violations;
    // FE-010: Entity has constructor + copyWith
    if (!isUtility) {
        const entitiesDir = join(srcPath, "domain", "entities");
        if (existsSync(entitiesDir)) {
            for (const file of readdirSync(entitiesDir).filter(f => /\.ts$/.test(f) && f !== "index.ts" && !/Requests?\.ts$/i.test(f))) {
                const content = readFileSync(join(entitiesDir, file), "utf-8");
                // Skip files that are just type/interface exports (no class)
                if (!content.includes("class "))
                    continue;
                if (!content.includes("constructor(") || !content.includes("copyWith(")) {
                    violations.push({ id: vid(), severity: "warning", module: moduleName, feature: featureName, rule: "FE-010: Entity Pattern", message: `Entity ${file} missing constructor() or copyWith()`, file: join(entitiesDir, file), fix: "Add constructor(private readonly data: XData) and copyWith(updates)" });
                }
            }
        }
    }
    // FE-013: Service takes IApiService in constructor
    const servicesDir = join(srcPath, "data", "services");
    if (existsSync(servicesDir)) {
        for (const file of readdirSync(servicesDir).filter(f => /\.ts$/.test(f))) {
            const content = readFileSync(join(servicesDir, file), "utf-8");
            if (content.includes("class ") && !content.includes("IApiService")) {
                violations.push({ id: vid(), severity: "warning", module: moduleName, feature: featureName, rule: "FE-013: Service DI", message: `Service ${file} doesn't inject IApiService`, file: join(servicesDir, file), fix: "Constructor should accept IApiService parameter" });
            }
        }
    }
    return violations;
}
function discoverBackendModules(backendRoot) {
    const modulesDir = join(backendRoot, "src", "Modules");
    if (!existsSync(modulesDir))
        return [];
    return readdirSync(modulesDir).filter(d => {
        const p = join(modulesDir, d);
        return statSync(p).isDirectory() && !d.startsWith("_") && !d.startsWith(".");
    });
}
function scanBackendModule(modulesDir, moduleName, depth, nexoraRoot) {
    const violations = [];
    let idCounter = 0;
    const vid = () => `BE-V${String(++idCounter).padStart(3, "0")}`;
    const modDir = join(modulesDir, moduleName);
    // BE-001: 3-project layout
    const domain = join(modDir, `${moduleName}.Domain`);
    const application = join(modDir, `${moduleName}.Application`);
    const infrastructure = join(modDir, `${moduleName}.Infrastructure`);
    if (!existsSync(domain))
        violations.push({ id: vid(), severity: "critical", module: moduleName, rule: "BE-001: Domain Project", message: `Missing ${moduleName}.Domain project`, fix: "Create Domain project with Entities/, Enums/, Events/, Interfaces/" });
    if (!existsSync(application))
        violations.push({ id: vid(), severity: "critical", module: moduleName, rule: "BE-001: Application Project", message: `Missing ${moduleName}.Application project`, fix: "Create Application project with Commands/, Queries/, DTOs/" });
    if (!existsSync(infrastructure))
        violations.push({ id: vid(), severity: "critical", module: moduleName, rule: "BE-001: Infrastructure Project", message: `Missing ${moduleName}.Infrastructure project`, fix: "Create Infrastructure project with Persistence/, Migrations/" });
    if (depth === "quick")
        return violations;
    // BE-002: Entity inherits AuditableEntity (or AggregateRoot, which extends it)
    // Severity: WARNING (not critical) — some entities intentionally use simple inheritance
    const entitiesDir = join(domain, "Entities");
    if (existsSync(entitiesDir)) {
        for (const file of readdirSync(entitiesDir).filter(f => f.endsWith(".cs"))) {
            const content = readFileSync(join(entitiesDir, file), "utf-8");
            if (content.includes("abstract class") || content.includes("enum ") || content.includes("static class"))
                continue;
            if (!content.includes("class "))
                continue;
            // Auto-detect join/mapping entities (2+ FK properties, minimal business props)
            const fkCount = (content.match(/public\s+Guid\s+\w+Id\s*\{/g) || []).length;
            const allProps = (content.match(/public\s+(?!virtual\s)(?:(?:string|int|long|bool|DateTime|decimal|double|float|Guid)\??\s+\w+\s*\{)/g) || []).length;
            const businessProps = allProps - fkCount;
            if (fkCount >= 2 && businessProps <= 2)
                continue; // Skip join entities
            const validBases = [": AuditableEntity", ": BaseEntity", ": AggregateRoot", ": Entity<", ": Entity "];
            if (!validBases.some(base => content.includes(base))) {
                violations.push({ id: vid(), severity: "warning", module: moduleName, rule: "BE-002: Entity Inheritance", message: `Entity ${file} doesn't inherit AuditableEntity or AggregateRoot`, file: join(entitiesDir, file), fix: "Entity should inherit from AuditableEntity or AggregateRoot<Guid>" });
            }
        }
    }
    // BE-003: Entity Id must be Guid
    if (existsSync(entitiesDir)) {
        for (const file of readdirSync(entitiesDir).filter(f => f.endsWith(".cs"))) {
            const content = readFileSync(join(entitiesDir, file), "utf-8");
            if (content.includes("abstract class") || content.includes("enum ") || content.includes("record "))
                continue;
            if (!content.includes("class "))
                continue;
            const idMatch = content.match(/public\s+(\w+)\s+Id\s*\{/);
            if (idMatch && idMatch[1] !== "Guid" && !content.includes(": AuditableEntity") && !content.includes(": BaseEntity") && !content.includes(": AggregateRoot")) {
                // Only flag if the entity declares its own Id property with a non-Guid type
                violations.push({ id: vid(), severity: "warning", module: moduleName, rule: "BE-003: Entity Id Type", message: `Entity ${file} uses ${idMatch[1]} for Id instead of Guid`, file: join(entitiesDir, file), fix: "Use Guid for entity Id (inherited from BaseEntity)" });
            }
        }
    }
    // BE-004: Commands use ICommand (or IRequest<Result<T>>)
    const commandsDir = join(application, "Commands");
    if (existsSync(commandsDir)) {
        const csFiles = findFiles(commandsDir, ".cs");
        for (const file of csFiles) {
            if (file.includes("Handler") || file.includes("Validator"))
                continue;
            const content = readFileSync(file, "utf-8");
            if (content.includes("record ") && content.includes("Command") && !content.includes("ICommand") && !content.includes("IRequest<")) {
                violations.push({ id: vid(), severity: "critical", module: moduleName, rule: "BE-004: ICommand", message: `Command in ${file} doesn't implement ICommand<T> or IRequest<Result<T>>`, file, fix: "Command record should implement ICommand<T> or IRequest<Result<T>>" });
            }
        }
    }
    // BE-005: Queries use IQuery (or IRequest<Result<T>>)
    const queriesDir = join(application, "Queries");
    if (existsSync(queriesDir)) {
        const csFiles = findFiles(queriesDir, ".cs");
        for (const file of csFiles) {
            if (file.includes("Handler"))
                continue;
            const content = readFileSync(file, "utf-8");
            if (content.includes("record ") && content.includes("Query") && !content.includes("IQuery") && !content.includes("IRequest<")) {
                violations.push({ id: vid(), severity: "critical", module: moduleName, rule: "BE-005: IQuery", message: `Query in ${file} doesn't implement IQuery<T> or IRequest<Result<T>>`, file, fix: "Query record should implement IQuery<T> or IRequest<Result<T>>" });
            }
        }
    }
    // BE-006: DTOs exist
    const dtosDir = join(application, "DTOs");
    if (!existsSync(dtosDir) || readdirSync(dtosDir).length === 0) {
        violations.push({ id: vid(), severity: "warning", module: moduleName, rule: "BE-006: DTOs", message: "No DTOs folder or empty DTOs", fix: "Create DTOs for each entity (Response, ListResponse, CreateRequest, UpdateRequest)" });
    }
    // BE-008: Application → Infrastructure dependency
    const appCsproj = join(application, `${moduleName}.Application.csproj`);
    if (existsSync(appCsproj)) {
        const content = readFileSync(appCsproj, "utf-8");
        if (content.includes(`${moduleName}.Infrastructure`)) {
            violations.push({ id: vid(), severity: "critical", module: moduleName, rule: "BE-008: Dependency Direction", message: "Application references Infrastructure (violates Clean Architecture)", file: appCsproj, fix: "Remove Infrastructure project reference from Application.csproj" });
        }
    }
    // BE-009: Domain has no module references
    const domainCsproj = join(domain, `${moduleName}.Domain.csproj`);
    if (existsSync(domainCsproj)) {
        const content = readFileSync(domainCsproj, "utf-8");
        const refs = [...content.matchAll(/ProjectReference.*?Include="(.*?)"/g)];
        const moduleRefs = refs.filter(r => r[1].includes("Modules"));
        if (moduleRefs.length > 0) {
            violations.push({ id: vid(), severity: "critical", module: moduleName, rule: "BE-009: Domain Isolation", message: "Domain has project references to other modules", file: domainCsproj, fix: "Domain layer should have zero project references to module projects" });
        }
    }
    if (depth === "standard")
        return violations;
    // ── Deep checks ──
    // BE-007: Controller dispatches to ISender only — auto-discover Host directory
    const backendRoot = resolve(modulesDir, "..", "..");
    let controllersDir = "";
    // Dynamically find the Host/API/Controllers/{Module} directory
    for (const hostCandidate of ["Host", "NEXORA-API", "API"]) {
        const candidatePath = join(backendRoot, "src", hostCandidate, "API", "Controllers", moduleName);
        if (existsSync(candidatePath)) {
            controllersDir = candidatePath;
            break;
        }
        // Also try direct Controllers/{Module} under Host
        const candidatePath2 = join(backendRoot, "src", hostCandidate, "Controllers", moduleName);
        if (existsSync(candidatePath2)) {
            controllersDir = candidatePath2;
            break;
        }
    }
    if (controllersDir && existsSync(controllersDir)) {
        const controllerFiles = findFiles(controllersDir, ".cs");
        // Allowed patterns that are NOT business logic
        const allowedPatterns = [
            /HttpContext/,
            /Request\./,
            /Headers\[/,
            /new\s+StreamReader/,
            /ControllerBase/,
            /ActionResult/,
        ];
        for (const file of controllerFiles) {
            const content = readFileSync(file, "utf-8");
            // Check for direct repository field injection (readonly IXxxRepository)
            if (/\breadonly\s+I\w*Repository\b/.test(content)) {
                violations.push({ id: vid(), severity: "warning", module: moduleName, rule: "BE-007: Controller Logic", message: `Controller ${basename(file)} directly injects a repository — should use ISender/MediatR`, file, fix: "Remove repository injection; dispatch commands/queries via ISender" });
            }
            // Check for business logic patterns
            const businessLogicPatterns = [
                /\.Where\s*\(/, /\.Select\s*\(/, /\.Any\s*\(/,
                /\.SaveChangesAsync/, /\.AddAsync\s*\(/, /\.UpdateAsync\s*\(/,
                /\.DeleteAsync\s*\(/, /\.RemoveRange\s*\(/,
            ];
            const isAllowed = allowedPatterns.some(p => p.test(content));
            if (!isAllowed) {
                for (const pattern of businessLogicPatterns) {
                    if (pattern.test(content)) {
                        violations.push({ id: vid(), severity: "warning", module: moduleName, rule: "BE-007: Controller Logic", message: `Controller ${basename(file)} contains business logic (${pattern.source})`, file, fix: "Move business logic to a Command/Query handler" });
                        break;
                    }
                }
            }
        }
    }
    // BE-012: Command handlers should use IUnitOfWork (or module-specific variant)
    if (existsSync(commandsDir)) {
        const handlerFiles = findFiles(commandsDir, ".cs").filter(f => f.includes("Handler"));
        for (const file of handlerFiles) {
            const content = readFileSync(file, "utf-8");
            if (!content.includes("IRequestHandler") && !content.includes("ICommandHandler"))
                continue;
            // Check for any UnitOfWork variant (IUnitOfWork, IIdentityUnitOfWork, etc.)
            const hasUnitOfWork = /I\w*UnitOfWork/i.test(content);
            const hasSaveChanges = content.includes("SaveChangesAsync") ||
                content.includes("CommitTransactionAsync") ||
                content.includes("BeginTransactionAsync");
            // Bulk operations manage their own saves
            const hasBulkOps = /\.Bulk\w+Async/.test(content);
            if (!hasUnitOfWork && !hasSaveChanges && !hasBulkOps) {
                // Only flag if the handler actually does write operations
                const doesWrites = /\.(Add|Update|Delete|Remove|Insert|Create)(?:Async)?\s*\(/.test(content) ||
                    /\.\w+Repository\.\w*(Add|Update|Delete|Remove|Insert|Create)/.test(content);
                if (doesWrites) {
                    violations.push({ id: vid(), severity: "warning", module: moduleName, rule: "BE-012: UnitOfWork", message: `Handler ${basename(file)} performs writes without IUnitOfWork`, file, fix: `Inject I${moduleName}UnitOfWork or IUnitOfWork and call SaveChangesAsync/CommitTransactionAsync` });
                }
            }
        }
    }
    // BE-013: EF entity configurations (accept both EntityConfigurations/ and Configurations/)
    const configDir1 = join(infrastructure, "Persistence", "EntityConfigurations");
    const configDir2 = join(infrastructure, "Persistence", "Configurations");
    const hasConfigs = (existsSync(configDir1) && readdirSync(configDir1).filter(f => f.endsWith(".cs")).length > 0) ||
        (existsSync(configDir2) && readdirSync(configDir2).filter(f => f.endsWith(".cs")).length > 0);
    if (!hasConfigs) {
        violations.push({ id: vid(), severity: "info", module: moduleName, rule: "BE-013: EF Configs", message: "No entity configurations in Persistence/EntityConfigurations/ or Configurations/", fix: "Add IEntityTypeConfiguration<T> for each entity" });
    }
    // BE-014: FluentValidation validators
    const hasValidators = existsSync(commandsDir) && findFiles(commandsDir, ".cs").some(f => readFileSync(f, "utf-8").includes("AbstractValidator"));
    if (!hasValidators) {
        violations.push({ id: vid(), severity: "info", module: moduleName, rule: "BE-014: Validators", message: "No FluentValidation validators found for commands", fix: "Add AbstractValidator<T> for each command with input validation" });
    }
    return violations;
}
function findFiles(dir, ext) {
    const results = [];
    if (!existsSync(dir))
        return results;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const fullPath = join(dir, entry.name);
        if (entry.isDirectory())
            results.push(...findFiles(fullPath, ext));
        else if (entry.name.endsWith(ext))
            results.push(fullPath);
    }
    return results;
}
// ── Main Command ──────────────────────────────────
export async function archCheckCommand(opts) {
    const config = loadConfig();
    const nexoraRoot = process.cwd();
    console.log("");
    console.log(chalk.bold("🏗️  NEXORA Architecture Compliance Auditor"));
    console.log(chalk.gray("━".repeat(50)));
    console.log("");
    const target = opts.target ?? "all";
    const depth = opts.depth ?? "deep";
    console.log(chalk.gray(`  Target: ${chalk.white(target)}  |  Depth: ${chalk.white(depth)}`));
    if (opts.module?.length)
        console.log(chalk.gray(`  Modules: ${chalk.white(opts.module.join(", "))}`));
    if (opts.exclude?.length)
        console.log(chalk.gray(`  Exclude: ${chalk.white(opts.exclude.join(", "))}`));
    console.log("");
    console.log(chalk.gray("  Scanning..."));
    console.log("");
    const startTime = Date.now();
    const allViolations = [];
    const moduleScores = [];
    try {
        // ── Frontend Scan ──
        if (target === "all" || target === "frontend") {
            const frontendModules = discoverFrontendModules(config.paths.frontend.root);
            for (const mod of frontendModules) {
                if (opts.module?.length && !opts.module.some(m => mod.module.toLowerCase().includes(m.toLowerCase())))
                    continue;
                if (opts.exclude?.some(e => mod.module.toLowerCase().includes(e.toLowerCase())))
                    continue;
                const modViolations = [];
                const featureScores = [];
                for (const feat of mod.features) {
                    const featureViolations = scanFrontendFeature(feat.srcPath, feat.name, mod.module, depth);
                    modViolations.push(...featureViolations);
                    featureScores.push({
                        feature: feat.name,
                        score: calculateScore(featureViolations),
                        criticalCount: featureViolations.filter(v => v.severity === "critical").length,
                        warningCount: featureViolations.filter(v => v.severity === "warning").length,
                        infoCount: featureViolations.filter(v => v.severity === "info").length,
                    });
                }
                allViolations.push(...modViolations);
                moduleScores.push({
                    module: mod.module,
                    target: "frontend",
                    score: calculateScore(modViolations),
                    criticalCount: modViolations.filter(v => v.severity === "critical").length,
                    warningCount: modViolations.filter(v => v.severity === "warning").length,
                    infoCount: modViolations.filter(v => v.severity === "info").length,
                    featureScores,
                });
            }
        }
        // ── Backend Scan ──
        if (target === "all" || target === "backend") {
            const backendModules = discoverBackendModules(config.paths.backend.root);
            const modulesDir = join(config.paths.backend.root, "src", "Modules");
            for (const modName of backendModules) {
                if (opts.module?.length && !opts.module.some(m => modName.toLowerCase().includes(m.toLowerCase())))
                    continue;
                if (opts.exclude?.some(e => modName.toLowerCase().includes(e.toLowerCase())))
                    continue;
                const modViolations = scanBackendModule(modulesDir, modName, depth, nexoraRoot);
                allViolations.push(...modViolations);
                moduleScores.push({
                    module: modName,
                    target: "backend",
                    score: calculateScore(modViolations),
                    criticalCount: modViolations.filter(v => v.severity === "critical").length,
                    warningCount: modViolations.filter(v => v.severity === "warning").length,
                    infoCount: modViolations.filter(v => v.severity === "info").length,
                    featureScores: [{ feature: modName, score: calculateScore(modViolations), criticalCount: modViolations.filter(v => v.severity === "critical").length, warningCount: modViolations.filter(v => v.severity === "warning").length, infoCount: modViolations.filter(v => v.severity === "info").length }],
                });
            }
        }
        const durationMs = Date.now() - startTime;
        // ── Build report ──
        const frontendModulesArr = moduleScores.filter(m => m.target === "frontend");
        const backendModulesArr = moduleScores.filter(m => m.target === "backend");
        const frontendScore = frontendModulesArr.length > 0 ? Math.round(frontendModulesArr.reduce((s, m) => s + m.score, 0) / frontendModulesArr.length) : null;
        const backendScore = backendModulesArr.length > 0 ? Math.round(backendModulesArr.reduce((s, m) => s + m.score, 0) / backendModulesArr.length) : null;
        const scores = [frontendScore, backendScore].filter((s) => s !== null);
        const overallScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 100;
        const report = {
            timestamp: new Date().toISOString(),
            duration_ms: durationMs,
            options: { target, depth, modules: opts.module, exclude: opts.exclude },
            overallScore,
            frontendScore,
            backendScore,
            totalViolations: allViolations.length,
            bySeverity: {
                critical: allViolations.filter(v => v.severity === "critical").length,
                warning: allViolations.filter(v => v.severity === "warning").length,
                info: allViolations.filter(v => v.severity === "info").length,
            },
            modules: moduleScores.sort((a, b) => a.score - b.score),
            violations: allViolations.sort((a, b) => {
                const sev = { critical: 0, warning: 1, info: 2 };
                return (sev[a.severity] ?? 2) - (sev[b.severity] ?? 2);
            }),
        };
        // ── JSON output ──
        if (opts.json) {
            console.log(JSON.stringify(report, null, 2));
            process.exitCode = report.bySeverity.critical > 0 ? 1 : 0;
            return;
        }
        // ── Pretty output ──
        const sc = scoreColor(report.overallScore);
        console.log(chalk.bold("📊 Results"));
        console.log(chalk.gray("━".repeat(50)));
        console.log("");
        console.log(`  Overall Score: ${sc.bold(`${report.overallScore}/100`)} ${sc(scoreLabel(report.overallScore))}`);
        if (report.frontendScore !== null)
            console.log(`  Frontend:      ${scoreColor(report.frontendScore).bold(`${report.frontendScore}/100`)}`);
        if (report.backendScore !== null)
            console.log(`  Backend:       ${scoreColor(report.backendScore).bold(`${report.backendScore}/100`)}`);
        console.log("");
        console.log(`  ${chalk.red.bold(`🔴 ${report.bySeverity.critical} Critical`)}  |  ${chalk.yellow.bold(`🟡 ${report.bySeverity.warning} Warning`)}  |  ${chalk.blue.bold(`🔵 ${report.bySeverity.info} Info`)}`);
        console.log(`  ${chalk.gray(`Scanned in ${report.duration_ms}ms`)}`);
        console.log("");
        // ── Module table ──
        if (report.modules.length > 0) {
            console.log(chalk.bold("  Module Scores"));
            console.log(chalk.gray("  " + "─".repeat(60)));
            console.log(chalk.gray(`  ${"Module".padEnd(25)} ${"Target".padEnd(10)} ${"Score".padEnd(8)} ${"🔴".padEnd(5)} ${"🟡".padEnd(5)} 🔵`));
            console.log(chalk.gray("  " + "─".repeat(60)));
            for (const m of report.modules) {
                const msc = scoreColor(m.score);
                console.log(`  ${chalk.white(m.module.padEnd(25))} ${m.target.padEnd(10)} ${msc.bold(String(m.score).padEnd(8))} ${String(m.criticalCount).padEnd(5)} ${String(m.warningCount).padEnd(5)} ${m.infoCount}`);
            }
            console.log(chalk.gray("  " + "─".repeat(60)));
            console.log("");
        }
        // ── Violations ──
        if (report.violations.length > 0) {
            const criticals = report.violations.filter(v => v.severity === "critical");
            if (criticals.length > 0) {
                console.log(chalk.red.bold(`  🔴 CRITICAL VIOLATIONS (${criticals.length})`));
                console.log(chalk.gray("  " + "━".repeat(50)));
                for (const v of criticals)
                    printViolation(v);
                console.log("");
            }
            const warnings = report.violations.filter(v => v.severity === "warning");
            if (warnings.length > 0) {
                console.log(chalk.yellow.bold(`  🟡 WARNINGS (${warnings.length})`));
                console.log(chalk.gray("  " + "━".repeat(50)));
                for (const v of warnings)
                    printViolation(v);
                console.log("");
            }
            const infos = report.violations.filter(v => v.severity === "info");
            if (infos.length > 0) {
                console.log(chalk.blue.bold(`  🔵 INFO (${infos.length})`));
                console.log(chalk.gray("  " + "━".repeat(50)));
                for (const v of infos)
                    printViolation(v);
                console.log("");
            }
        }
        else {
            console.log(chalk.green.bold("  ✅ No violations found — architecture is fully compliant!"));
            console.log("");
        }
        // ── Export ──
        if (opts.export) {
            const outputDir = resolve(opts.output ?? "./reports");
            if (!existsSync(outputDir))
                mkdirSync(outputDir, { recursive: true });
            const format = opts.export.toLowerCase();
            const dateStr = new Date().toISOString().slice(0, 10);
            if (format === "json") {
                const filePath = join(outputDir, `arch-report-${dateStr}.json`);
                writeFileSync(filePath, JSON.stringify(report, null, 2));
                console.log(chalk.green(`  📄 JSON report saved to: ${filePath}`));
            }
            else {
                console.log(chalk.yellow(`  ⚠️  DOCX/HTML export is available via Studio (nexora studio → Quality → Architecture Compliance → Export)`));
                // Fallback: export as JSON
                const filePath = join(outputDir, `arch-report-${dateStr}.json`);
                writeFileSync(filePath, JSON.stringify(report, null, 2));
                console.log(chalk.green(`  📄 JSON fallback saved to: ${filePath}`));
            }
            console.log("");
        }
        // Set exit code for CI
        process.exitCode = report.bySeverity.critical > 0 ? 1 : 0;
    }
    catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        print.error(`Architecture check failed: ${message}`);
        process.exitCode = 2;
    }
}
function printViolation(v) {
    const location = v.feature ? `${v.module}/${v.feature}` : v.module;
    console.log("");
    console.log(`    ${severityIcon(v.severity)} ${chalk.bold(v.id)}  ${chalk.gray(location)}`);
    console.log(`      ${v.message}`);
    if (v.file)
        console.log(`      ${chalk.gray(`📁 ${v.file}${v.line ? `:${v.line}` : ""}`)}`);
    if (v.actual)
        console.log(`      ${chalk.red(`Found: ${v.actual}`)}`);
    if (v.expected)
        console.log(`      ${chalk.green(`Expected: ${v.expected}`)}`);
    if (v.fix)
        console.log(`      ${chalk.cyan(`💡 ${v.fix}`)}`);
}
//# sourceMappingURL=arch-check.js.map
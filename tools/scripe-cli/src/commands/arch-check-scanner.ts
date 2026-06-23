/**
 * SCRIPE Architecture Compliance Scanner Engine
 *
 * Self-contained scanner logic (frontend + backend) so the CLI
 * doesn't depend on the Studio engine project at runtime.
 * Exported and consumed by arch-check.ts.
 */

import { existsSync, readdirSync, statSync, readFileSync } from "fs";
import { join, resolve, basename } from "path";

// ── Types ──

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
  options: { target: string; depth: string; modules?: string[]; exclude?: string[] };
  overallScore: number;
  frontendScore: number | null;
  backendScore: number | null;
  totalViolations: number;
  bySeverity: { critical: number; warning: number; info: number };
  modules: Array<{
    module: string; target: string; score: number;
    criticalCount: number; warningCount: number; infoCount: number;
    featureScores: Array<{ feature: string; score: number; criticalCount: number; warningCount: number; infoCount: number }>;
  }>;
  violations: Violation[];
}

// ── Score Calculation ──

export function calculateScore(violations: Violation[]): number {
  const archWeight = 0.50;
  const patternWeight = 0.35;
  const orgWeight = 0.15;

  const archRules = ["BE-001", "BE-002", "BE-008", "BE-009", "FE-001", "FE-002", "FE-003", "FE-004", "FE-006", "FE-007", "FE-008", "FE-009", "FE-011", "FE-012"];
  const patternRules = ["BE-003", "BE-004", "BE-005", "BE-007", "BE-010", "BE-011", "BE-012", "FE-010", "FE-013"];

  let archScore = 100, patternScore = 100, orgScore = 100;

  for (const v of violations) {
    const ruleId = v.rule.split(":")[0];
    const penalty = v.severity === "critical" ? 15 : v.severity === "warning" ? 5 : 1;
    if (archRules.includes(ruleId)) archScore = Math.max(0, archScore - penalty);
    else if (patternRules.includes(ruleId)) patternScore = Math.max(0, patternScore - penalty);
    else orgScore = Math.max(0, orgScore - penalty);
  }

  return Math.round((archScore * archWeight) + (patternScore * patternWeight) + (orgScore * orgWeight));
}

// ── Frontend Scanner ──────────────────────────────────────────────

export function discoverFrontendModules(frontendRoot: string): Array<{ module: string; features: Array<{ name: string; srcPath: string }> }> {
  const results: Array<{ module: string; features: Array<{ name: string; srcPath: string }> }> = [];
  const modulesDir = join(frontendRoot, "src", "modules");
  if (!existsSync(modulesDir)) return results;

  for (const category of readdirSync(modulesDir).filter(d => statSync(join(modulesDir, d)).isDirectory())) {
    const catDir = join(modulesDir, category);
    for (const mod of readdirSync(catDir).filter(d => statSync(join(catDir, d)).isDirectory())) {
      const srcDir = join(catDir, mod, "src");
      if (!existsSync(srcDir)) continue;
      results.push({ module: `${category}/${mod}`, features: [{ name: mod, srcPath: srcDir }] });
    }
  }
  return results;
}

export function scanFrontendFeature(srcPath: string, featureName: string, moduleName: string, depth: string): Violation[] {
  const violations: Violation[] = [];
  let idCounter = 0;
  const vid = () => `FE-V${String(++idCounter).padStart(3, "0")}`;

  const checkDir = (sub: string) => existsSync(join(srcPath, sub)) && readdirSync(join(srcPath, sub)).length > 0;
  const checkFile = (sub: string, pattern: RegExp) => {
    const dir = join(srcPath, sub);
    if (!existsSync(dir)) return false;
    return readdirSync(dir).some(f => pattern.test(f));
  };

  const hasDomain = existsSync(join(srcPath, "domain"));
  const hasData = existsSync(join(srcPath, "data"));
  const UTILITY_CATEGORIES = ["auth", "docs"];
  const category = moduleName.split("/")[0] ?? moduleName;
  const isUtility = (!hasDomain && !hasData) ||
    (UTILITY_CATEGORIES.includes(category) && !existsSync(join(srcPath, "domain", "entities")));

  // ── Quick checks (structure) ──
  if (!isUtility) {
    if (!checkDir("domain/entities"))               violations.push({ id: vid(), severity: "critical", module: moduleName, feature: featureName, rule: "FE-001: Entity", message: "No entity class in domain/entities/", fix: "Create a domain entity class in src/domain/entities/" });
    if (!checkFile("domain/interfaces", /^I.*Service/)) violations.push({ id: vid(), severity: "critical", module: moduleName, feature: featureName, rule: "FE-002: IService", message: "No IService interface in domain/interfaces/", fix: "Create IService interface in src/domain/interfaces/" });
    if (!checkFile("domain/interfaces", /^I.*Repository/)) violations.push({ id: vid(), severity: "critical", module: moduleName, feature: featureName, rule: "FE-003: IRepository", message: "No IRepository interface in domain/interfaces/", fix: "Create IRepository interface in src/domain/interfaces/" });
    if (!checkDir("data/models"))                   violations.push({ id: vid(), severity: "critical", module: moduleName, feature: featureName, rule: "FE-004: Models", message: "No data models in data/models/", fix: "Create DTO models in src/data/models/" });
    if (!checkDir("data/mappers"))                  violations.push({ id: vid(), severity: "warning", module: moduleName, feature: featureName, rule: "FE-005: Mapper", message: "No mapper in data/mappers/", fix: "Create mapper with static toEntity() in src/data/mappers/" });
    if (!checkDir("data/services"))                 violations.push({ id: vid(), severity: "critical", module: moduleName, feature: featureName, rule: "FE-006: Service", message: "No service implementation in data/services/", fix: "Create service class in src/data/services/" });
    if (!checkDir("data/repositories"))             violations.push({ id: vid(), severity: "critical", module: moduleName, feature: featureName, rule: "FE-007: Repository", message: "No repository implementation in data/repositories/", fix: "Create repository class in src/data/repositories/" });
    if (!checkDir("presentation/viewmodels"))       violations.push({ id: vid(), severity: "critical", module: moduleName, feature: featureName, rule: "FE-008: ViewModel", message: "No viewmodel hook in presentation/viewmodels/", fix: "Create useXxxViewModel hook in src/presentation/viewmodels/" });
    if (!checkDir("presentation/views"))            violations.push({ id: vid(), severity: "critical", module: moduleName, feature: featureName, rule: "FE-009: View", message: "No view component in presentation/views/", fix: "Create view component in src/presentation/views/" });
  }

  if (depth === "quick") return violations;

  // ── Standard checks (import violations) ──
  const scanFilesForImport = (dir: string, pattern: RegExp): Array<{ file: string; line: number; text: string }> => {
    const hits: Array<{ file: string; line: number; text: string }> = [];
    const fullDir = join(srcPath, dir);
    if (!existsSync(fullDir)) return hits;
    for (const file of readdirSync(fullDir).filter(f => /\.(ts|tsx)$/.test(f))) {
      const filePath = join(fullDir, file);
      readFileSync(filePath, "utf-8").split("\n").forEach((line, idx) => {
        if (pattern.test(line)) hits.push({ file: filePath, line: idx + 1, text: line.trim() });
      });
    }
    return hits;
  };

  if (!isUtility) {
    for (const hit of scanFilesForImport("presentation/viewmodels", /import.*(?:IApiService|getModuleApiService|api-factory)/)) {
 violations.push({ id: vid(), severity: "critical", module: moduleName, feature: featureName, rule: "FE-011: VMApiService", message: "ViewModel directly imports IApiService or api-factory", file: hit.file, line: hit.line, actual: hit.text, fix: "Use repository from DI container instead of direct API calls" });
    }
  }
  for (const hit of scanFilesForImport("presentation/views", /import.*(?:\/data\/|\/services\/|\/repositories\/|\/models\/)/)) {
 violations.push({ id: vid(), severity: "critical", module: moduleName, feature: featureName, rule: "FE-012: ViewData", message: "View directly imports from data layer", file: hit.file, line: hit.line, actual: hit.text, fix: "Views should only use viewmodel hooks, not data layer directly" });
  }

  const modRoot = resolve(srcPath, "..");
  if (!existsSync(join(modRoot, "index.ts"))) {
    violations.push({ id: vid(), severity: "info", module: moduleName, feature: featureName, rule: "FE-015: Barrel Export", message: "No index.ts barrel export at module root", fix: "Create index.ts re-exporting public API" });
  }

  if (depth === "standard") return violations;

  // ── Deep checks ──
  if (!isUtility) {
    const entitiesDir = join(srcPath, "domain", "entities");
    if (existsSync(entitiesDir)) {
      for (const file of readdirSync(entitiesDir).filter(f => /\.ts$/.test(f) && f !== "index.ts" && !/Requests?\.ts$/i.test(f))) {
        const content = readFileSync(join(entitiesDir, file), "utf-8");
        if (!content.includes("class ")) continue;
        if (!content.includes("constructor(") || !content.includes("copyWith(")) {
          violations.push({ id: vid(), severity: "warning", module: moduleName, feature: featureName, rule: "FE-010: Entity Pattern", message: `Entity ${file} missing constructor() or copyWith()`, file: join(entitiesDir, file), fix: "Add constructor(private readonly data: XData) and copyWith(updates)" });
        }
      }
    }
  }

  const servicesDir = join(srcPath, "data", "services");
  if (existsSync(servicesDir)) {
    for (const file of readdirSync(servicesDir).filter(f => /\.ts$/.test(f))) {
      const content = readFileSync(join(servicesDir, file), "utf-8");
      if (content.includes("class ") && !content.includes("IApiService")) {
        violations.push({ id: vid(), severity: "warning", module: moduleName, feature: featureName, rule: "FE-013: Service DI", message: `Service ${file} doesn't inject IApiService`, file: join(servicesDir, file), fix: "Constructor should accept IApiService parameter" });
      }
    }
  }

  // FE-016: View file size check (views/ ~200 lines max to encourage modular splitting)
  const viewsDir = join(srcPath, "presentation", "views");
  if (existsSync(viewsDir)) {
    for (const file of readdirSync(viewsDir).filter(f => /\.(ts|tsx)$/.test(f))) {
      const filePath = join(viewsDir, file);
      const content = readFileSync(filePath, "utf-8");
      const lineCount = content.split(/\r?\n/).length;
      if (lineCount > 200) {
        violations.push({
          id: vid(),
          severity: "warning",
          module: moduleName,
          feature: featureName,
          rule: "FE-016: View File Size",
          message: `View file ${file} is too large (${lineCount} lines, exceeds 200 lines limit)`,
          file: filePath,
          actual: `${lineCount} lines`,
          expected: "<= 200 lines",
          fix: "Split view into multiple smaller sub-components inside the components/ directory",
        });
      }
    }
  }

  return violations;
}

// ── Backend Scanner ──

export function discoverBackendModules(backendRoot: string): string[] {
  const modulesDir = join(backendRoot, "src", "Modules");
  if (!existsSync(modulesDir)) return [];
  return readdirSync(modulesDir).filter(d => {
    const p = join(modulesDir, d);
    return statSync(p).isDirectory() && !d.startsWith("_") && !d.startsWith(".");
  });
}

export function scanBackendModule(modulesDir: string, moduleName: string, depth: string, scripeRoot: string): Violation[] {
  const violations: Violation[] = [];
  let idCounter = 0;
  const vid = () => `BE-V${String(++idCounter).padStart(3, "0")}`;
  const modDir = join(modulesDir, moduleName);

  const domain = join(modDir, `${moduleName}.Domain`);
  const application = join(modDir, `${moduleName}.Application`);
  const infrastructure = join(modDir, `${moduleName}.Infrastructure`);

  if (!existsSync(domain))         violations.push({ id: vid(), severity: "critical", module: moduleName, rule: "BE-001: Domain Project", message: `Missing ${moduleName}.Domain project`, fix: "Create Domain project with Entities/, Enums/, Events/, Interfaces/" });
  if (!existsSync(application))    violations.push({ id: vid(), severity: "critical", module: moduleName, rule: "BE-001: Application Project", message: `Missing ${moduleName}.Application project`, fix: "Create Application project with Commands/, Queries/, DTOs/" });
  if (!existsSync(infrastructure)) violations.push({ id: vid(), severity: "critical", module: moduleName, rule: "BE-001: Infrastructure Project", message: `Missing ${moduleName}.Infrastructure project`, fix: "Create Infrastructure project with Persistence/, Migrations/" });

  // BE-000: SCRIPE-owned mediator and mapper only
  const backendFiles = [...findFiles(modDir, ".cs"), ...findFiles(modDir, ".csproj")];
  for (const file of backendFiles) {
    const content = readFileSync(file, "utf-8");
    if (/\busing\s+(AstraFlow.Mediator|AstraFlow.Mapper)\s*;/.test(content) || /PackageReference\s+Include="(?:AstraFlow.Mediator|AstraFlow|AstraFlow.Mapper|AstraFlow.Mapper[^"]*)"/.test(content)) {
      violations.push({
        id: vid(),
        severity: "critical",
        module: moduleName,
        rule: "BE-000: Owned CQRS/Mapping",
        message: `${basename(file)} references retired mediator/mapper packages`,
        file,
        fix: "Use AstraFlow.Mediator and AstraFlow.Mapper.",
      });
    }
  }

  if (depth === "quick") return violations;

  // BE-002: Entity inheritance
  const entitiesDir = join(domain, "Entities");
  if (existsSync(entitiesDir)) {
    for (const file of readdirSync(entitiesDir).filter(f => f.endsWith(".cs"))) {
      const content = readFileSync(join(entitiesDir, file), "utf-8");
      if (content.includes("abstract class") || content.includes("enum ") || content.includes("static class") || !content.includes("class ")) continue;
      const fkCount = (content.match(/public\s+Guid\s+\w+Id\s*\{/g) || []).length;
      const allProps = (content.match(/public\s+(?!virtual\s)(?:(?:string|int|long|bool|DateTime|decimal|double|float|Guid)\??\s+\w+\s*\{)/g) || []).length;
      if (fkCount >= 2 && (allProps - fkCount) <= 2) continue; // skip join entities
      const validBases = [": AuditableEntity", ": BaseEntity", ": AggregateRoot", ": Entity<", ": Entity "];
      if (!validBases.some(base => content.includes(base))) {
        violations.push({ id: vid(), severity: "warning", module: moduleName, rule: "BE-002: Entity Inheritance", message: `Entity ${file} doesn't inherit AuditableEntity or AggregateRoot`, file: join(entitiesDir, file), fix: "Entity should inherit from AuditableEntity or AggregateRoot<Guid>" });
      }
    }
  }

  // BE-003: Guid Id
  if (existsSync(entitiesDir)) {
    for (const file of readdirSync(entitiesDir).filter(f => f.endsWith(".cs"))) {
      const content = readFileSync(join(entitiesDir, file), "utf-8");
      if (content.includes("abstract class") || content.includes("enum ") || content.includes("record ") || !content.includes("class ")) continue;
      const idMatch = content.match(/public\s+(\w+)\s+Id\s*\{/);
      if (idMatch && idMatch[1] !== "Guid" && !content.includes(": AuditableEntity") && !content.includes(": BaseEntity") && !content.includes(": AggregateRoot")) {
        violations.push({ id: vid(), severity: "warning", module: moduleName, rule: "BE-003: Entity Id Type", message: `Entity ${file} uses ${idMatch[1]} for Id instead of Guid`, file: join(entitiesDir, file), fix: "Use Guid for entity Id (inherited from BaseEntity)" });
      }
    }
  }

  // BE-004: Commands implement ICommand
  const commandsDir = join(application, "Commands");
  if (existsSync(commandsDir)) {
    for (const file of findFiles(commandsDir, ".cs")) {
      if (file.includes("Handler") || file.includes("Validator")) continue;
      const content = readFileSync(file, "utf-8");
      if (content.includes("record ") && content.includes("Command") && !content.includes("ICommand")) {
        violations.push({ id: vid(), severity: "critical", module: moduleName, rule: "BE-004: ICommand", message: `Command in ${file} doesn't implement ICommand<T>`, file, fix: "Command record should implement ICommand<T> or ICommand" });
      }
    }
  }

  // BE-005: Queries implement IQuery
  const queriesDir = join(application, "Queries");
  if (existsSync(queriesDir)) {
    for (const file of findFiles(queriesDir, ".cs")) {
      if (file.includes("Handler")) continue;
      const content = readFileSync(file, "utf-8");
      if (content.includes("record ") && content.includes("Query") && !content.includes("IQuery")) {
        violations.push({ id: vid(), severity: "critical", module: moduleName, rule: "BE-005: IQuery", message: `Query in ${file} doesn't implement IQuery<T>`, file, fix: "Query record should implement IQuery<T>" });
      }
    }
  }

  // BE-006: DTOs exist
  const dtosDir = join(application, "DTOs");
  if (!existsSync(dtosDir) || readdirSync(dtosDir).length === 0) {
    violations.push({ id: vid(), severity: "warning", module: moduleName, rule: "BE-006: DTOs", message: "No DTOs folder or empty DTOs", fix: "Create DTOs for each entity (Response, ListResponse, CreateRequest, UpdateRequest)" });
  }

  // BE-008: Application must not reference Infrastructure
  const appCsproj = join(application, `${moduleName}.Application.csproj`);
  if (existsSync(appCsproj)) {
    const content = readFileSync(appCsproj, "utf-8");
    if (content.includes(`${moduleName}.Infrastructure`)) {
      violations.push({ id: vid(), severity: "critical", module: moduleName, rule: "BE-008: Dependency Direction", message: "Application references Infrastructure (violates Clean Architecture)", file: appCsproj, fix: "Remove Infrastructure project reference from Application.csproj" });
    }
  }

  // BE-009: Domain isolation
  const domainCsproj = join(domain, `${moduleName}.Domain.csproj`);
  if (existsSync(domainCsproj)) {
    const content = readFileSync(domainCsproj, "utf-8");
    const refs = [...content.matchAll(/ProjectReference.*?Include="(.*?)"/g)];
    if (refs.filter(r => r[1].includes("Modules")).length > 0) {
      violations.push({ id: vid(), severity: "critical", module: moduleName, rule: "BE-009: Domain Isolation", message: "Domain has project references to other modules", file: domainCsproj, fix: "Domain layer should have zero project references to module projects" });
    }
  }

  if (depth === "standard") return violations;

  // ── Deep checks ──

  // BE-007: Controller dispatches only via ISender
  const backendRoot = resolve(modulesDir, "..", "..");
  let controllersDir = "";
  for (const hostCandidate of ["Host", "SCRIPE-API", "API"]) {
    const p1 = join(backendRoot, "src", hostCandidate, "API", "Controllers", moduleName);
    if (existsSync(p1)) { controllersDir = p1; break; }
    const p2 = join(backendRoot, "src", hostCandidate, "Controllers", moduleName);
    if (existsSync(p2)) { controllersDir = p2; break; }
  }
  if (controllersDir && existsSync(controllersDir)) {
    const allowedPatterns = [/HttpContext/, /Request\./, /Headers\[/, /new\s+StreamReader/, /ControllerBase/, /ActionResult/];
    const businessLogicPatterns = [/\.Where\s*\(/, /\.Select\s*\(/, /\.Any\s*\(/, /\.SaveChangesAsync/, /\.AddAsync\s*\(/, /\.UpdateAsync\s*\(/, /\.DeleteAsync\s*\(/, /\.RemoveRange\s*\(/];
    for (const file of findFiles(controllersDir, ".cs")) {
      const content = readFileSync(file, "utf-8");
      if (/\breadonly\s+I\w*Repository\b/.test(content)) {
 violations.push({ id: vid(), severity: "warning", module: moduleName, rule: "BE-007: Controller Logic", message: `Controller ${basename(file)} directly injects a repository should use ISender/SCRIPE mediator`, file, fix: "Remove repository injection; dispatch commands/queries via ISender" });
      }
      if (!allowedPatterns.some(p => p.test(content))) {
        for (const pattern of businessLogicPatterns) {
          if (pattern.test(content)) {
            violations.push({ id: vid(), severity: "warning", module: moduleName, rule: "BE-007: Controller Logic", message: `Controller ${basename(file)} contains business logic (${pattern.source})`, file, fix: "Move business logic to a Command/Query handler" });
            break;
          }
        }
      }
    }
  }

  // BE-012: Command handlers use IUnitOfWork
  if (existsSync(commandsDir)) {
    for (const file of findFiles(commandsDir, ".cs").filter(f => f.includes("Handler"))) {
      const content = readFileSync(file, "utf-8");
      if (!content.includes("ICommandHandler")) continue;
      const hasUoW = /I\w*UnitOfWork/i.test(content);
      const hasSave = content.includes("SaveChangesAsync") || content.includes("CommitTransactionAsync") || content.includes("BeginTransactionAsync");
      const hasBulk = /\.Bulk\w+Async/.test(content);
      if (!hasUoW && !hasSave && !hasBulk) {
        const doesWrites = /\.(Add|Update|Delete|Remove|Insert|Create)(?:Async)?\s*\(/.test(content) || /\.\w+Repository\.\w*(Add|Update|Delete|Remove|Insert|Create)/.test(content);
        if (doesWrites) {
          violations.push({ id: vid(), severity: "warning", module: moduleName, rule: "BE-012: UnitOfWork", message: `Handler ${basename(file)} performs writes without IUnitOfWork`, file, fix: `Inject I${moduleName}UnitOfWork or IUnitOfWork and call SaveChangesAsync` });
        }
      }
    }
  }

  // BE-013: EF entity configurations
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

  // Suppress scripeRoot unused warning
  void scripeRoot;

  return violations;
}

// ── Utility ──

export function findFiles(dir: string, ext: string): string[] {
  const results: string[] = [];
  if (!existsSync(dir)) return results;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) results.push(...findFiles(fullPath, ext));
    else if (entry.name.endsWith(ext)) results.push(fullPath);
  }
  return results;
}

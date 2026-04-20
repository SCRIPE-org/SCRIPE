// ─── Engine API Client ────────────────────────────────────────────
// Typed HTTP client for communicating with the Studio Engine

// ─── Types ────────────────────────────────────────────────────────
export interface NexoraConfig {
  backendPort: number | null;
  backendFramework: string;
  architectureMode: string | null;
  frontendPort: number | null;
  databaseProvider: string | null;
  databaseMode: string | null;
  databaseModules: Array<{
    name: string;
    provider: string;
    hasConnectionString: boolean;
    schema: string | null;
  }>;
  backgroundJobsProvider: string | null;
  cacheMode: string | null;
  eventBusProvider: string | null;
  blobStorageProvider: string | null;
  distributedLockProvider: string | null;
  configSource: string | null;
  configFound: boolean;
}

export interface FrontendModuleDetail {
  pages: string[];
  components: string[];
  hooks: string[];
  views: string[];
  services: string[];
}

export interface ModuleInfo {
  name: string;
  hasBackend: boolean;
  hasFrontend: boolean;
  entityCount: number;
  entities: string[];
  migrationCount: number;
  pendingMigrations: number;
  frontend?: FrontendModuleDetail;
  frontendModuleNames?: string[];
  frontendDetailsMap?: Record<string, FrontendModuleDetail>;
}

export interface FrontendModuleEntry {
  name: string;
  path: string;
  subModuleCount: number;
  hasIndex: boolean;
  hasDi: boolean;
  mappedTo: string | null;  // Which backend module has claimed this, or null
}

export interface ActivityItem {
  id?: number;
  type: string;
  title: string;
  detail?: string;
  status: "success" | "failed" | "warning" | "info";
  created_at?: string;
  createdAt?: string;
}

export interface CommandRecord {
  id: number;
  command: string;
  args?: string[];
  status: "running" | "success" | "failed";
  exit_code?: number;
  duration_ms?: number;
  output?: string;
  started_at: string;
  finished_at?: string;
  module?: string;
}

export interface RunningCommand {
  id: string;
  command: string;
  startedAt: number;
  outputLength: number;
}

export interface EndpointInfo {
  method: string;
  route: string;
  controller: string;
}

export interface PermissionDef {
  resource: string;
  action: string;
  key: string;
  category?: string;
  nameEn?: string;
}

export interface HealthScore {
  score: number;
  details: Record<string, number>;
  externalServices?: { backend: boolean; frontend: boolean; docker: boolean; };
}

export interface EnvEntry {
  key: string;
  value: string;
  masked: boolean;
}

export interface EnvFileInfo {
  path: string;
  entries: EnvEntry[];
}

export interface EnvConfig {
  frontend_env?: EnvFileInfo;
  frontend_env_local?: EnvFileInfo;
  frontend_env_dev?: EnvFileInfo;
  backend_env?: EnvFileInfo;
  backend_appsettings?: EnvFileInfo;
  backend_appsettings_dev?: EnvFileInfo;
}

export interface CommandOutput {
  id: string;
  command: string;
  lines: string[];
}

// ── Architecture Compliance Auditor Types ─────────────────────────
export interface ArchViolation {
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

export interface ArchFeatureScore {
  feature: string;
  score: number;
  criticalCount: number;
  warningCount: number;
  infoCount: number;
  violations: ArchViolation[];
}

export interface ArchModuleScore {
  module: string;
  target: "frontend" | "backend";
  score: number;
  criticalCount: number;
  warningCount: number;
  infoCount: number;
  featureScores: ArchFeatureScore[];
}

export interface ArchCheckReport {
  timestamp: string;
  duration_ms: number;
  options: {
    target: string;
    depth: string;
    modules?: string[];
    exclude?: string[];
    features?: string[];
    rules?: string[];
  };
  overallScore: number;
  frontendScore: number | null;
  backendScore: number | null;
  totalViolations: number;
  bySeverity: { critical: number; warning: number; info: number };
  modules: ArchModuleScore[];
  violations: ArchViolation[];
}

export interface ArchHistoryEntry {
  timestamp: string;
  duration_ms: number;
  target: string;
  depth: string;
  overallScore: number;
  frontendScore: number | null;
  backendScore: number | null;
  totalViolations: number;
  bySeverity: { critical: number; warning: number; info: number };
  modules: {
    module: string;
    target: "frontend" | "backend";
    score: number;
    criticalCount: number;
    warningCount: number;
    infoCount: number;
  }[];
}

export interface ArchHistoryResponse {
  entries: ArchHistoryEntry[];
  delta: {
    overall: number;
    modules: { module: string; target: string; delta: number }[];
  } | null;
}

// ─── Engine URL ───────────────────────────────────────────────────
const ENGINE_URL = process.env.NEXT_PUBLIC_ENGINE_URL ?? "http://localhost:4201";
export function getEnginePort(): string {
  try {
    return new URL(ENGINE_URL).port || "4201";
  } catch {
    return "4201";
  }
}

// ─── Auth Token Cache ─────────────────────────────────────────────
let cachedToken: string | null = null;

async function fetchToken(): Promise<string> {
  if (cachedToken) return cachedToken;
  try {
    // Read token from local Next.js API route (reads .studio/token from filesystem)
    const res = await fetch(`/api/token`);
    if (res.ok) {
      const data = await res.json();
      cachedToken = data.token;
      return cachedToken!;
    }
  } catch {}
  return "";
}

function clearToken() {
  cachedToken = null;
}

// ─── HTTP Request Helper ──────────────────────────────────────────
async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const token = await fetchToken();
  const res = await fetch(`${ENGINE_URL}/api${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
    ...options,
  });

  if (res.status === 401) {
    clearToken();
    throw new Error("Engine authentication failed — restart the engine");
  }

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Engine API error: ${res.status} ${res.statusText} ${body}`);
  }
  return res.json();
}

export const engineApi = {
  // ─── Health (public) ────────────────────────────────────────────
  health: () => request<{ status: string; version: string; uptime: number }>("/health"),

  // ─── Config ─────────────────────────────────────────────────────
  getConfig: () => request<NexoraConfig>("/config"),
  getEnvConfig: () => request<EnvConfig>("/config/env"),

  // ─── Commands ───────────────────────────────────────────────────
  executeCommand: (command: string, args?: string[], module?: string) =>
    request<{ id: string }>("/commands/execute", {
      method: "POST",
      body: JSON.stringify({ command, args, module }),
    }),
  killCommand: (id: string) =>
    request<{ success: boolean }>(`/commands/${id}/kill`, { method: "POST" }),
  getRunningCommands: () =>
    request<RunningCommand[]>("/commands/running"),
  getCommandHistory: (limit = 20) =>
    request<CommandRecord[]>(`/commands/history?limit=${limit}`),
  getCommandOutput: (id: string) =>
    request<CommandOutput>(`/commands/${id}/output`),

  // ─── Activity ───────────────────────────────────────────────────
  getActivity: (limit = 30) => request<ActivityItem[]>(`/activity?limit=${limit}`),

  // ─── Modules ────────────────────────────────────────────────────
  getModules: () => request<ModuleInfo[]>("/modules"),
  createModule: (name: string, options?: {
    backendOnly?: boolean; frontendOnly?: boolean; withNoEntity?: boolean; withWebhooks?: boolean;
    entity?: string; dryRun?: boolean; noCache?: boolean; noCleanerBgService?: boolean;
  }) =>
    request<{ id: string }>("/modules/create", {
      method: "POST",
      body: JSON.stringify({ name, ...options }),
    }),
  deleteModule: (name: string) =>
    request<{ id: string }>(`/modules/${name}`, { method: "DELETE" }),
  addFeature: (moduleName: string, entity: string, properties: string, options?: {
    backendOnly?: boolean; frontendOnly?: boolean; noController?: boolean;
    noCache?: boolean; noCleanerBgService?: boolean; withWebhooks?: boolean; dryRun?: boolean;
  }) =>
    request<{ id: string }>(`/modules/${moduleName}/add-feature`, {
      method: "POST",
      body: JSON.stringify({ entity, properties, ...options }),
    }),
  removeFeature: (moduleName: string, entity: string) =>
    request<{ id: string }>(`/modules/${moduleName}/features/${entity}`, { method: "DELETE" }),
  addBgService: (moduleName: string) =>
    request<{ id: string }>(`/modules/${moduleName}/add-bg-service`, { method: "POST" }),
  removeBgService: (moduleName: string) =>
    request<{ id: string }>(`/modules/${moduleName}/bg-service`, { method: "DELETE" }),

  // ─── Frontend Module Mapping ────────────────────────────────────
  getFrontendModules: () =>
    request<FrontendModuleEntry[]>("/frontend-modules"),
  getFrontendMapping: (backendModule: string) =>
    request<{ backendModule: string; frontendModules: string[] }>(`/modules/${backendModule}/frontend-mapping`),
  addFrontendMapping: (backendModule: string, frontendModule: string) =>
    request<{ success: boolean; frontendModules: string[]; previousOwner: string | null }>(`/modules/${backendModule}/frontend-mapping`, {
      method: "PUT",
      body: JSON.stringify({ frontendModule, action: "add" }),
    }),
  removeFrontendMapping: (backendModule: string, frontendModule: string) =>
    request<{ success: boolean; frontendModules: string[] }>(`/modules/${backendModule}/frontend-mapping`, {
      method: "PUT",
      body: JSON.stringify({ frontendModule, action: "remove" }),
    }),
  clearFrontendMappings: (backendModule: string) =>
    request<{ success: boolean }>(`/modules/${backendModule}/frontend-mapping`, {
      method: "PUT",
      body: JSON.stringify({ action: "clear" }),
    }),

  // ─── Solution ───────────────────────────────────────────────────
  getPermissions: () => request<PermissionDef[]>("/permissions"),
  getEndpoints: () => request<EndpointInfo[]>("/endpoints"),

  // ─── Quick Actions ──────────────────────────────────────────────
  buildBackend: () => request<{ id: string }>("/actions/build-backend", { method: "POST" }),
  buildFrontend: () => request<{ id: string }>("/actions/build-frontend", { method: "POST" }),
  buildAll: () => request<{ id: string }>("/actions/build-all", { method: "POST" }),
  buildCli: () => request<{ id: string }>("/actions/build-cli", { method: "POST" }),

  // ─── Dev Servers ────────────────────────────────────────────────
  devFrontend: () => request<{ id: string }>("/actions/dev-frontend", { method: "POST" }),
  devBackend: () => request<{ id: string }>("/actions/dev-backend", { method: "POST" }),
  devAll: () => request<{ id: string }>("/actions/dev-all", { method: "POST" }),

  // ─── Production Servers ───────────────────────────────────────
  startFrontend: (options?: { port?: number }) =>
    request<{ id: string }>("/actions/start-frontend", {
      method: "POST",
      body: JSON.stringify(options ?? {}),
    }),
  startBackend: (options?: { published?: boolean }) =>
    request<{ id: string }>("/actions/start-backend", {
      method: "POST",
      body: JSON.stringify(options ?? {}),
    }),
  startAll: (options?: { published?: boolean; port?: number }) =>
    request<{ id: string }>("/actions/start-all", {
      method: "POST",
      body: JSON.stringify(options ?? {}),
    }),

  seed: (options?: { dev?: boolean; module?: string; reset?: boolean }) =>
    request<{ id: string }>("/actions/seed", {
      method: "POST",
      body: JSON.stringify(options ?? {}),
    }),
  check: (options?: { quick?: boolean; fix?: boolean; json?: boolean }) =>
    request<{ id: string }>("/actions/check", {
      method: "POST",
      body: JSON.stringify(options ?? {}),
    }),
  doctor: (options?: { full?: boolean; json?: boolean }) =>
    request<{ id: string }>("/actions/doctor", {
      method: "POST",
      body: JSON.stringify(options ?? {}),
    }),
  lint: (options?: { fix?: boolean; target?: string }) =>
    request<{ id: string }>("/actions/lint", {
      method: "POST",
      body: JSON.stringify(options ?? {}),
    }),
  format: () => request<{ id: string }>("/actions/format", { method: "POST" }),
  formatCheck: () => request<{ id: string }>("/actions/format-check", { method: "POST" }),
  install: () => request<{ id: string }>("/actions/install", { method: "POST" }),
  restore: (options?: { frozen?: boolean }) =>
    request<{ id: string }>("/actions/restore", {
      method: "POST",
      body: JSON.stringify(options ?? {}),
    }),
  audit: (options?: { target?: string; fix?: boolean }) =>
    request<{ id: string }>("/actions/audit", {
      method: "POST",
      body: JSON.stringify(options ?? {}),
    }),
  healthCheck: (options?: { ready?: boolean; watch?: boolean; url?: string }) =>
    request<{ id: string }>("/actions/health-check", {
      method: "POST",
      body: JSON.stringify(options ?? {}),
    }),
  analyze: (target?: string) =>
    request<{ id: string }>("/actions/analyze", {
      method: "POST",
      body: JSON.stringify({ target }),
    }),
  clean: (options?: { deep?: boolean; dryRun?: boolean }) =>
    request<{ id: string }>("/actions/clean", {
      method: "POST",
      body: JSON.stringify(options ?? {}),
    }),

  // ─── Rebrand ────────────────────────────────────────────────────
  rebrand: (name: string, options?: { prefix?: string; domain?: string; skipRename?: boolean; confirm?: boolean; dryRun?: boolean }) =>
    request<{ id: string }>("/actions/rebrand", {
      method: "POST",
      body: JSON.stringify({ name, ...options }),
    }),

  // ─── Sync API ───────────────────────────────────────────────────
  syncApi: (swaggerUrl: string, module: string) =>
    request<{ id: string }>("/actions/sync-api", {
      method: "POST",
      body: JSON.stringify({ swaggerUrl, module }),
    }),

  // ─── Storybook ──────────────────────────────────────────────────
  storybook: (options?: { build?: boolean; port?: number }) =>
    request<{ id: string }>("/actions/storybook", {
      method: "POST",
      body: JSON.stringify(options ?? {}),
    }),

  // ─── Logs ───────────────────────────────────────────────────────
  viewLogs: (options?: { target?: string; level?: string; service?: string; since?: string }) =>
    request<{ id: string }>("/actions/logs", {
      method: "POST",
      body: JSON.stringify(options ?? {}),
    }),

  // ─── Docker ─────────────────────────────────────────────────────
  dockerAction: (action: string, services?: string[], flags?: string[]) =>
    request<{ id: string }>(`/actions/docker/${action}`, {
      method: "POST",
      body: JSON.stringify({ services, flags }),
    }),

  // ─── Database ───────────────────────────────────────────────────
  addMigration: (name: string, module: string, provider?: string) =>
    request<{ id: string }>("/database/add-migration", {
      method: "POST",
      body: JSON.stringify({ name, module, provider }),
    }),
  updateDatabase: (module?: string, all?: boolean, provider?: string) =>
    request<{ id: string }>("/database/update", {
      method: "POST",
      body: JSON.stringify({ module, all, provider }),
    }),
  removeMigration: (module: string, provider?: string) =>
    request<{ id: string }>("/database/remove-migration", {
      method: "POST",
      body: JSON.stringify({ module, provider }),
    }),
  databaseStatus: (module?: string, all?: boolean) =>
    request<{ id: string }>(`/database/status?${all ? "all=true" : ""}${module ? `&module=${module}` : ""}`),
  databaseBackup: (options?: { module?: string; all?: boolean; output?: string }) =>
    request<{ id: string }>("/database/backup", {
      method: "POST",
      body: JSON.stringify(options ?? {}),
    }),
  databaseReset: (module: string) =>
    request<{ id: string }>("/database/reset", {
      method: "POST",
      body: JSON.stringify({ module }),
    }),

  // ─── Code Generators ───────────────────────────────────────────
  generateEvent: (module: string, name: string, properties?: string) =>
    request<{ id: string }>("/generators/event", {
      method: "POST",
      body: JSON.stringify({ module, name, properties }),
    }),
  generateSpec: (module: string, entity: string, filter?: string) =>
    request<{ id: string }>("/generators/spec", {
      method: "POST",
      body: JSON.stringify({ module, entity, filter }),
    }),
  generateValidator: (module: string, command: string, properties?: string) =>
    request<{ id: string }>("/generators/validator", {
      method: "POST",
      body: JSON.stringify({ module, command, properties }),
    }),
  generateEnum: (module: string, name: string, values: string) =>
    request<{ id: string }>("/generators/enum", {
      method: "POST",
      body: JSON.stringify({ module, name, values }),
    }),
  generateMiddleware: (name: string, wire?: boolean) =>
    request<{ id: string }>("/generators/middleware", {
      method: "POST",
      body: JSON.stringify({ name, wire }),
    }),
  generateHook: (module: string, name: string) =>
    request<{ id: string }>("/generators/hook", {
      method: "POST",
      body: JSON.stringify({ module, name }),
    }),
  generateComponent: (module: string, name: string, type?: string) =>
    request<{ id: string }>("/generators/component", {
      method: "POST",
      body: JSON.stringify({ module, name, type }),
    }),
  generatePage: (route: string, permission?: string) =>
    request<{ id: string }>("/generators/page", {
      method: "POST",
      body: JSON.stringify({ route, permission }),
    }),

  // ─── Package Management ─────────────────────────────────────────
  addPackage: (target: string, packages: string[], options?: { dev?: boolean; module?: string; layer?: string }) =>
    request<{ id: string }>("/packages/add", {
      method: "POST",
      body: JSON.stringify({ target, packages, ...options }),
    }),
  removePackage: (target: string, packages: string[], module?: string) =>
    request<{ id: string }>("/packages/remove", {
      method: "POST",
      body: JSON.stringify({ target, packages, module }),
    }),
  outdatedPackages: (target?: string) =>
    request<{ id: string }>(`/packages/outdated${target ? `?target=${target}` : ""}`),
  packageDeps: (target?: string, module?: string, tree?: boolean) =>
    request<{ id: string }>(`/packages/deps?${target ? `target=${target}` : ""}${module ? `&module=${module}` : ""}${tree ? "&tree=true" : ""}`),

  // ─── Environment CRUD ───────────────────────────────────────────
  writeEnvKey: (file: string, key: string, value: string) =>
    request<{ success: boolean }>("/config/env/write", {
      method: "POST",
      body: JSON.stringify({ file, key, value }),
    }),
  deleteEnvKey: (file: string, key: string) =>
    request<{ success: boolean }>("/config/env/delete", {
      method: "POST",
      body: JSON.stringify({ file, key }),
    }),
  generateEnvFromAppsettings: () =>
    request<{ success: boolean; path: string; keyCount: number }>("/config/env/generate", { method: "POST" }),
  validateEnv: () => request<{ id: string }>("/config/env/validate", { method: "POST" }),
  initEnv: (force?: boolean) =>
    request<{ id: string }>("/config/env/init", {
      method: "POST",
      body: JSON.stringify({ force }),
    }),
  generateSecrets: (options?: { apply?: boolean; env?: boolean }) =>
    request<{ id: string }>("/config/secrets/generate", {
      method: "POST",
      body: JSON.stringify(options ?? {}),
    }),

  // ─── Testing ────────────────────────────────────────────────────
  runTests: (options?: { target?: string; coverage?: boolean; watch?: boolean }) =>
    request<{ id: string }>("/actions/test", {
      method: "POST",
      body: JSON.stringify(options ?? {}),
    }),
  runE2e: (options?: { headed?: boolean; ui?: boolean; debug?: boolean; updateSnapshots?: boolean; file?: string }) =>
    request<{ id: string }>("/actions/e2e", {
      method: "POST",
      body: JSON.stringify(options ?? {}),
    }),

  // ─── Localization ───────────────────────────────────────────────
  validateLocales: (options?: {
    fix?: boolean; docs?: boolean; module?: string;
    deep?: boolean; unused?: boolean; missing?: boolean; report?: boolean; dryRun?: boolean;
  }) =>
    request<{ id: string }>("/actions/validate-locales", {
      method: "POST",
      body: JSON.stringify(options ?? {}),
    }),
  addLocale: (lang: string, options?: { docs?: boolean; dryRun?: boolean }) =>
    request<{ id: string }>("/locale/add", {
      method: "POST",
      body: JSON.stringify({ lang, ...options }),
    }),
  syncLocales: (options?: { module?: string; docs?: boolean; dryRun?: boolean }) =>
    request<{ id: string }>("/locale/sync", {
      method: "POST",
      body: JSON.stringify(options ?? {}),
    }),
  localeStats: (module?: string) =>
    request<{ id: string }>(`/locale/stats${module ? `?module=${module}` : ""}`),
  localeFixUndefined: (options?: { module?: string; dryRun?: boolean }) =>
    request<{ id: string }>("/locale/fix-undefined", {
      method: "POST",
      body: JSON.stringify(options ?? {}),
    }),
  localeExport: (options?: { module?: string; output?: string }) =>
    request<{ id: string }>("/locale/export", {
      method: "POST",
      body: JSON.stringify(options ?? {}),
    }),

  // ─── Diagnostics ────────────────────────────────────────────────
  getInfo: () => request<{ id: string }>("/diagnostics/info"),
  listDiagnostics: (type: string, module?: string) =>
    request<{ id: string }>(`/diagnostics/list/${type}${module ? `?module=${module}` : ""}`),

  // ─── Release ────────────────────────────────────────────────────
  release: (options: { level: string; tag?: boolean; dryRun?: boolean; changelogOnly?: boolean }) =>
    request<{ id: string }>("/actions/release", {
      method: "POST",
      body: JSON.stringify(options),
    }),

  // ─── Preferences ────────────────────────────────────────────────
  getPreference: (key: string) => request<{ key: string; value: string | null }>(`/preferences/${key}`),
  setPreference: (key: string, value: unknown) =>
    request<{ success: boolean }>(`/preferences/${key}`, {
      method: "PUT",
      body: JSON.stringify({ value }),
    }),

  // ─── Health Score ───────────────────────────────────────────────
  getHealthScore: () => request<HealthScore>("/health-score/current"),
  getHealthHistory: (limit = 50) => request<HealthScore[]>(`/health-score/history?limit=${limit}`),

  // ═══════════════════════════════════════════════════════
  // NEW v3.5 Client Methods (49 total)
  // ═══════════════════════════════════════════════════════

  // ── Extended Generators ──
  generateDto: (module: string, entity: string, opts?: { properties?: string; dryRun?: boolean }) =>
    request<{ id: string }>("/generators/dto", { method: "POST", body: JSON.stringify({ module, entity, ...opts }) }),
  generateMapper: (module: string, entity: string, opts?: { dryRun?: boolean }) =>
    request<{ id: string }>("/generators/mapper", { method: "POST", body: JSON.stringify({ module, entity, ...opts }) }),
  generateRepository: (module: string, entity: string, opts?: { dryRun?: boolean }) =>
    request<{ id: string }>("/generators/repository", { method: "POST", body: JSON.stringify({ module, entity, ...opts }) }),
  generateService: (module: string, name: string, opts?: { dryRun?: boolean }) =>
    request<{ id: string }>("/generators/service", { method: "POST", body: JSON.stringify({ module, name, ...opts }) }),
  generateSeeder: (module: string, name: string, opts?: { dryRun?: boolean }) =>
    request<{ id: string }>("/generators/seeder", { method: "POST", body: JSON.stringify({ module, name, ...opts }) }),
  generateTest: (module: string, entity: string, opts?: { type?: string; dryRun?: boolean }) =>
    request<{ id: string }>("/generators/test", { method: "POST", body: JSON.stringify({ module, entity: entity, name: entity, ...opts }) }),
  generateController: (module: string, entity: string, opts?: { dryRun?: boolean }) =>
    request<{ id: string }>("/generators/controller", { method: "POST", body: JSON.stringify({ module, entity: entity, name: entity, ...opts }) }),
  generateJob: (module: string, name: string, opts?: { schedule?: string; dryRun?: boolean }) =>
    request<{ id: string }>("/generators/job", { method: "POST", body: JSON.stringify({ module, name, ...opts }) }),
  generateIntegrationTest: (module: string, opts?: { dryRun?: boolean }) =>
    request<{ id: string }>("/generators/integration-test", { method: "POST", body: JSON.stringify({ module, ...opts }) }),
  fullScaffold: (module: string, entity: string, opts?: { properties?: string; dryRun?: boolean }) =>
    request<{ id: string }>("/generators/full-scaffold", { method: "POST", body: JSON.stringify({ module, entity, ...opts }) }),

  // ── Architecture Intelligence ──
  getGraph: () => request<{ id: string }>("/diagnostics/graph"),
  getStats: () => request<{ id: string }>("/diagnostics/stats"),
  getDiff: (module: string, since?: string) =>
    request<{ id: string }>("/diagnostics/diff", { method: "POST", body: JSON.stringify({ module, since }) }),
  inspectModule: (module: string) => request<{ id: string }>(`/diagnostics/inspect/${module}`),
  scanUnused: (opts?: { type?: string; module?: string }) =>
    request<{ id: string }>("/diagnostics/unused", { method: "POST", body: JSON.stringify(opts ?? {}) }),
  getComplexity: (module?: string) =>
    request<{ id: string }>("/diagnostics/complexity", { method: "POST", body: JSON.stringify({ module }) }),
  mergeCoverage: () =>
    request<{ id: string }>("/diagnostics/coverage-merge", { method: "POST" }),
  showConfig: () => request<{ id: string }>("/config/show"),

  // ── Architecture Compliance Auditor ──
  archCheck: (opts?: { target?: string; depth?: string; modules?: string[]; exclude?: string[]; features?: string[]; rules?: string[] }) =>
    request<ArchCheckReport>("/diagnostics/arch-check", { method: "POST", body: JSON.stringify(opts ?? {}) }),
  archCheckExport: async (opts: { target?: string; depth?: string; modules?: string[]; exclude?: string[]; features?: string[]; rules?: string[] }, format: "docx" | "html" = "docx") => {
    const token = await fetchToken();
    const res = await fetch(`${ENGINE_URL}/api/diagnostics/arch-check/export`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ options: opts, format }),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Export failed: ${res.status} ${text}`);
    }
    return res.blob();
  },
  archCheckHistory: () =>
    request<ArchHistoryResponse>("/diagnostics/arch-check/history"),

  // ── Extended Database ──
  dbCompare: (source: string, target: string, module?: string) =>
    request<{ id: string }>("/database/compare", { method: "POST", body: JSON.stringify({ source, target, module }) }),
  dbSnapshot: (module?: string) =>
    request<{ id: string }>("/database/snapshot", { method: "POST", body: JSON.stringify({ module }) }),
  dbHistory: (module?: string) =>
    request<{ id: string }>(`/database/history${module ? `?module=${module}` : ""}`),
  dbGenerateSeed: (module: string, entity: string, dryRun?: boolean) =>
    request<{ id: string }>("/database/generate-seed", { method: "POST", body: JSON.stringify({ module, entity, dryRun }) }),
  dbAnonymize: (opts?: { module?: string; dryRun?: boolean }) =>
    request<{ id: string }>("/database/anonymize", { method: "POST", body: JSON.stringify(opts ?? {}) }),
  dbExport: (opts?: { module?: string; format?: string }) =>
    request<{ id: string }>("/database/export", { method: "POST", body: JSON.stringify(opts ?? {}) }),
  dbImport: (file: string, module?: string) =>
    request<{ id: string }>("/database/import", { method: "POST", body: JSON.stringify({ file, module }) }),

  // ── Quality & DevOps ──
  benchmark: (url?: string, opts?: { rps?: string; duration?: string }) =>
    request<{ id: string }>("/actions/benchmark", { method: "POST", body: JSON.stringify({ url, ...opts }) }),
  generateChangelog: (since?: string) =>
    request<{ id: string }>("/actions/changelog", { method: "POST", body: JSON.stringify({ since }) }),
  publish: (target?: string) =>
    request<{ id: string }>("/actions/publish", { method: "POST", body: JSON.stringify({ target }) }),
  initContributor: () =>
    request<{ id: string }>("/actions/init-contributor", { method: "POST" }),
  generateReport: (format?: string) =>
    request<{ id: string }>("/actions/report", { method: "POST", body: JSON.stringify({ format }) }),
  generateCiPipeline: (provider?: string) =>
    request<{ id: string }>("/actions/ci-pipeline", { method: "POST", body: JSON.stringify({ provider }) }),
  upgradeCli: () =>
    request<{ id: string }>("/actions/upgrade", { method: "POST" }),

  // ── Enterprise: Tenants ──
  getTenants: () => request<{ id: string }>("/tenants"),
  cloneTenant: (id: string, target?: string) =>
    request<{ id: string }>(`/tenants/${id}/clone`, { method: "POST", body: JSON.stringify({ target }) }),
  exportTenant: (id: string, format?: string) =>
    request<{ id: string }>(`/tenants/${id}/export`, { method: "POST", body: JSON.stringify({ format }) }),

  // ── Enterprise: Cache ──
  flushCache: (opts?: { tenant?: string; prefix?: string; all?: boolean }) =>
    request<{ id: string }>("/cache/flush", { method: "POST", body: JSON.stringify(opts ?? {}) }),
  getCacheStats: () => request<{ id: string }>("/cache/stats"),

  // ── Enterprise: Webhooks & Features ──
  testWebhook: (eventType: string, url?: string) =>
    request<{ id: string }>("/webhooks/test", { method: "POST", body: JSON.stringify({ eventType, url }) }),
  toggleFeature: (feature: string, opts?: { tenant?: string; enable?: boolean; disable?: boolean }) =>
    request<{ id: string }>("/features/toggle", { method: "POST", body: JSON.stringify({ feature, ...opts }) }),
  getFeatures: () => request<{ id: string }>("/features"),

  // ── DX ──
  searchCodebase: (query: string, scope?: string) =>
    request<{ id: string }>("/actions/search", { method: "POST", body: JSON.stringify({ query, scope }) }),
  trace: (port?: number) =>
    request<{ id: string }>("/actions/trace", { method: "POST", body: JSON.stringify({ port }) }),

  // ── Security ──
  licenseCheck: () =>
    request<{ id: string }>("/security/license-check", { method: "POST" }),
  secretScan: () =>
    request<{ id: string }>("/security/secret-scan", { method: "POST" }),
  corsCheck: (url?: string) =>
    request<{ id: string }>("/security/cors-check", { method: "POST", body: JSON.stringify({ url }) }),
  permissionsAudit: (module?: string) =>
    request<{ id: string }>("/security/permissions-audit", { method: "POST", body: JSON.stringify({ module }) }),

  // ── Docs Management ──
  docsSync: (opts?: { clean?: boolean; dryRun?: boolean; category?: string; lang?: string; force?: boolean; verbose?: boolean }) =>
    request<{ id: string }>("/actions/docs-sync", { method: "POST", body: JSON.stringify(opts ?? {}) }),
  docsValidate: (opts?: { strict?: boolean; category?: string; lang?: string; fix?: boolean }) =>
    request<{ id: string }>("/actions/docs-validate", { method: "POST", body: JSON.stringify(opts ?? {}) }),
  docsExport: (opts?: { format?: string; scope?: string; lang?: string; book?: boolean; page?: string; toc?: boolean; cover?: boolean; theme?: string; noLogo?: boolean; noHeader?: boolean; selfContained?: boolean; flat?: boolean; output?: string }) =>
    request<{ id: string }>("/actions/docs-export", { method: "POST", body: JSON.stringify(opts ?? {}) }),
  docsNew: (category: string, slug: string, opts?: { title?: string; template?: string }) =>
    request<{ id: string }>("/actions/docs-new", { method: "POST", body: JSON.stringify({ category, slug, ...opts }) }),
  docsClean: (opts?: { dryRun?: boolean; orphansOnly?: boolean; lang?: string }) =>
    request<{ id: string }>("/actions/docs-clean", { method: "POST", body: JSON.stringify(opts ?? {}) }),
  docsCoverage: (opts?: { category?: string; lang?: string }) =>
    request<{ id: string }>("/actions/docs-coverage", { method: "POST", body: JSON.stringify(opts ?? {}) }),
  docsDiff: (opts?: { since?: string; stat?: boolean; lang?: string }) =>
    request<{ id: string }>("/actions/docs-diff", { method: "POST", body: JSON.stringify(opts ?? {}) }),
  docsList: (opts?: { orphans?: boolean; stale?: boolean; lowHealth?: boolean; category?: string; lang?: string; sort?: string }) =>
    request<{ id: string }>("/actions/docs-list", { method: "POST", body: JSON.stringify(opts ?? {}) }),
  docsCi: (opts?: { failOnDrift?: boolean; failOnOrphans?: boolean; failOnCoverage?: boolean; failOnHealth?: number; lang?: string }) =>
    request<{ id: string }>("/actions/docs-ci", { method: "POST", body: JSON.stringify(opts ?? {}) }),
  getDocsTree: (lang?: string) =>
    request<any[]>(`/docs/tree${lang ? `?lang=${lang}` : "?lang=en"}`),
  getDocsFile: (filePath: string, lang?: string) =>
    request<{ content: string; size: number; modified: string; path: string; lang: string }>(
      `/docs/file?path=${encodeURIComponent(filePath)}&lang=${lang || "en"}`
    ),
  getDocsStats: (opts?: { lang?: string; scope?: string }) =>
    request<{ totalPages: number; totalWords: number; avgHealth: number; totalReadingTimeMin: number }>(
      `/docs/stats?lang=${opts?.lang || "en"}&scope=${opts?.scope || "both"}`
    ),
  searchDocs: (q: string, opts?: { limit?: number; lang?: string }) =>
    request<{ file: string; line: number; context: string }[]>(
      `/docs/search?q=${encodeURIComponent(q)}${opts?.limit ? `&limit=${opts.limit}` : ""}${opts?.lang ? `&lang=${opts.lang}` : "&lang=en"}`
    ),
  getDocsHealth: (opts?: { min?: number; lang?: string; scope?: string }) =>
    request<{ slug: string; score: number; grade: string; file: string }[]>(
      `/docs/health?lang=${opts?.lang || "en"}&scope=${opts?.scope || "both"}${opts?.min !== undefined ? `&min=${opts.min}` : ""}`
    ),
  getDocsHealthDetail: (slug: string, lang?: string) =>
    request<{
      slug: string; score: number; grade: string; words: number;
      breakdown: Array<{ criterion: string; maxPoints: number; earned: number; status: "pass" | "fail"; priority: "high" | "medium" | "low"; suggestion?: string }>;
    }>(`/docs/health-detail?slug=${encodeURIComponent(slug)}&lang=${lang || "en"}`),
  getDocsStale: (opts?: { days?: number; lang?: string }) =>
    request<{ file: string; lastUpdated: string; daysSince: number }[]>(
      `/docs/stale?lang=${opts?.lang || "en"}${opts?.days ? `&days=${opts.days}` : ""}`
    ),
  getDocsLanguages: () =>
    request<{ code: string; synced: boolean; pageCount: number }[]>("/docs/languages"),
  reconcileDocs: (lang: string) =>
    request<{ reconciled: boolean; removed: number; remaining: number }>("/docs/reconcile", {
      method: "POST",
      body: JSON.stringify({ lang }),
    }),
};

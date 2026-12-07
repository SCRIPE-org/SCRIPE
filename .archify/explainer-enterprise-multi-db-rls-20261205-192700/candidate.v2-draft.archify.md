# How does SCRIPE enforce Multi-DB Row-Level Security? {#enterprise-multi-db-rls}

**SCRIPE now enforces fail-closed, 7-layer Multi-DB Row-Level Security (RLS) across all 22 DbContexts, 377 entities, and 3 database engines.** Even if application code calls `.IgnoreQueryFilters()` or raw SQL, the database blocks cross-tenant reads and writes under a restricted `scripe_app` runtime role.

- Four scoped EF Core interceptors stamp transaction-local tenant context on every command, explicit transaction, `SplitQuery`, and `SaveChanges` call without rewriting SQL.[](source:rls-cmd-interceptor)
- A central `RlsPolicyRegistry` classifies all 377 entities across 10 `RlsTableTier` policies (including `PlatformOnly`, `PlatformGlobalWriteFenced`, and `OutboxWriteAppend`) and generates 3-provider DDL directly from compiled EF `IModel` metadata.[](source:rls-sql-adapter)
- Dual connection strings separate least-privilege runtime traffic (`scripe_app` on Supavisor `:6543`) from session-pinned DDL (`postgres` / `scripe_migrator` on `:5432`) via `MigratorDbContextFactory`.[](source:cutover-runbook)
- Four `scripe db rls` commands, `BE-044`/`BE-045` static gates, and Frontend EN/AR `TENANT_ISOLATION_VIOLATION` 403 handling close the end-to-end loop.[](source:cli-db-rls)

@answer scope="22 DbContexts · 377 entities · PG / SQL / Oracle"
@meta locale=en style=editorial
@source rls-cmd-interceptor title="RlsDbCommandInterceptor ambient-tx & SplitQuery engine" path=SCRIPE-Backend/src/Core/Core.Infrastructure/RowLevelSecurity/RlsDbCommandInterceptor.cs lines=1:573
@source rls-sql-adapter title="RlsProviderSqlAdapter 3-provider parameterized stamping" path=SCRIPE-Backend/src/Core/Core.Infrastructure/RowLevelSecurity/RlsProviderSqlAdapter.cs lines=1:427
@source write-guard title="TenantWriteGuardInterceptor SaveChanges fencing" path=SCRIPE-Backend/src/Core/Core.Infrastructure/RowLevelSecurity/TenantWriteGuardInterceptor.cs lines=1:387
@source role-verifier title="RlsRuntimeRoleVerifier startup privilege gate" path=SCRIPE-Backend/src/Core/Core.Infrastructure/RowLevelSecurity/RlsRuntimeRoleVerifier.cs lines=1:395
@source rls-tiers title="RlsTableTier & RlsElevationReason domain contracts" path=SCRIPE-Backend/src/Core/Core.Domain/RowLevelSecurity/RlsTableTier.cs lines=1:80
@source cutover-runbook title="Zero-Downtime Supabase SCRIPE-Platform Cutover Runbook" path=SCRIPE-Backend/docs/security/enterprise-assurance/SUPABASE_MULTI_DB_RLS_CUTOVER_RUNBOOK.md lines=1:669
@source cli-db-rls title="scripe db rls CLI toolchain" path=SCRIPE-Dev-Tools/scripe-cli/src/commands/db-rls.ts lines=1:120
@source arch-check-rls title="BE-044 & BE-045 static security gates" path=SCRIPE-Dev-Tools/scripe-cli/src/commands/arch-check-security-rules.ts lines=379:608
@source fe-403-handler title="Frontend TENANT_ISOLATION_VIOLATION EN/AR 403 handler" path=SCRIPE-Frontend/src/core/services/api.service.ts lines=409:435

## How do all 7 defense-in-depth layers isolate every request? {#seven-layer-defense}

Tenant isolation runs as a seven-layer chain from HTTP ingress down to the database storage engine. Every layer fails closed when tenant identity is absent, mismatched, or over-privileged.

@architecture id=rls-seven-layer-arch title="SCRIPE 7-layer Multi-DB RLS defense-in-depth"
| ingress | HTTP & Auth Edge | security |
| cqrs | AstraFlow & PBAC | backend |
| ef-read | EF Query Filters | backend |
| write-guard | Tenant Write Guard | security | source:write-guard |
| rls-pipe | Scoped RLS Interceptors | security | source:rls-cmd-interceptor |
| role-gate | Runtime Role Gate | security | source:role-verifier |
| db-engine | Native DB RLS | database | source:rls-sql-adapter |
| ingress > cqrs | JWT & scope | security |
| cqrs > ef-read | LINQ query |
| cqrs > write-guard | SaveChanges |
| ef-read > rls-pipe | DbCommand |
| write-guard > rls-pipe | Checked write |
| rls-pipe > role-gate | Least-priv role | security |
| role-gate > db-engine | Forced policy | emphasis |

@steps id=seven-layer-steps
| l1 | HTTP & Auth Edge | Validates JWT claims, active tenant state, and `X-Tenant-Context` headers; Frontend `ApiService` intercepts `TENANT_ISOLATION_VIOLATION` 403s, clears stale context, and shows EN/AR errors. | rls-seven-layer-arch | ingress |
| l2 | AstraFlow & PBAC | Checks module feature entitlements, permission grants, operational scope, and field-level security; `PreAuthRlsElevationBehavior` and `ISovereignSelfAccountRequest` gate narrow scopes. | rls-seven-layer-arch | cqrs |
| l3 | EF Query Filters | Appends `TenantId == CurrentTenantId` via `BaseDbContext.ApplyTenantFilters` across all 21 module `DbContext` types. | rls-seven-layer-arch | ef-read |
| l4 | Tenant Write Guard | `TenantWriteGuardInterceptor` auto-stamps empty inserts, rejects foreign `TenantId` writes, honors `AllowSovereignHomeTenant`, and blocks `DbSet.Update()` re-parenting with HTTP 403 `TENANT_ISOLATION_VIOLATION`. | rls-seven-layer-arch | write-guard |
| l5 | Scoped RLS Interceptors | `RlsDbTransactionInterceptor`, `RlsDbCommandInterceptor`, and `RlsDbConnectionInterceptor` stamp five session values per provider, clear savepoint/failed state, and clean pools on close. | rls-seven-layer-arch | rls-pipe |
| l6 | Runtime Role Gate | `RlsRuntimeRoleVerifier` probes all distinct runtime connections for `rolsuper OR rolbypassrls` (PG), `sysadmin`/`db_owner`/`ALTER ANY SECURITY POLICY` (SQL), or `EXEMPT ACCESS POLICY` (Oracle). | rls-seven-layer-arch | role-gate |
| l7 | Native DB RLS | Database policies (`ENABLE` + `FORCE ROW LEVEL SECURITY`, SQL `FILTER`/`BLOCK PREDICATE`, Oracle `DBMS_RLS`) fence reads, writes, platform catalogs, outbox appends, and bulk updates. | rls-seven-layer-arch | db-engine |

@callout level=note title="Audited elevation scopes replace ad-hoc filter bypasses"
| `IRlsElevationScope.Begin(RlsElevationReason)` sets an `AsyncLocal` elevation across 13 typed reasons beyond `None` (`14` enum members total: `SystemSeeder`, `PreAuthLookup`, `WebhookIngress`, `BackgroundJob`, `PlatformCrossTenant`, `HierarchyRead`, `SovereignSelfAccount`, `DataExchange`, `ComplianceDsr`, `HealthCheck`, `TestFixture`, `AuditWrite`, and `IdentityResolution`). |
| `HierarchyRead` never sets `app.rls_bypass = 'true'` and never bypasses writes in `TenantWriteGuardInterceptor` or native DB write predicates. `BE-045` bans `RlsElevationReason.TestFixture` from all `src/` files. |

## How does Supavisor `:6543` stay safe without SQL rewriting? {#supavisor-lifecycle}

PostgreSQL transaction pooling on Supavisor `:6543` rotates physical backend processes between transactions. Session-level `SET` leaks across tenants, while prefixing `SELECT set_config(...)` onto `CommandText` shifts EF result sets.

SCRIPE avoids both traps by keeping all five PostgreSQL GUCs transaction-local (`is_local = true`). `RlsDbCommandInterceptor` wraps standalone reads, `SplitQuery` batches, and bulk writes in a lightweight ADO.NET transaction tracked in a `ConditionalWeakTable<DbCommand, DbTransaction>`, never swallowing commit exceptions.[](source:rls-cmd-interceptor)

@sequence id=supavisor-tx-sequence title="Supavisor :6543 ambient-tx vs explicit-tx RLS lifecycle"
| actor ef | EF Core DbContext | backend |
| actor rls | RlsDbCommandInterceptor | security | source:rls-cmd-interceptor |
| actor pool | Supavisor :6543 | cloud |
| actor pg | PostgreSQL 17/18 | database | source:rls-sql-adapter |
| phase | Path A: Standalone Read, SplitQuery, or Bulk Write (command.Transaction == null) |
| ef | rls | ReaderExecutingAsync(cmd) |
| rls | pg | BeginTransaction + set_config(5 GUCs, true) | security |
| rls | ef | Attach tx + track in ConditionalWeakTable | return |
| ef | pool | Execute parameterized SQL inside tx |
| pool | pg | Route pinned backend & eval InitPlan RLS | emphasis |
| pg | ef | Return tenant-fenced rows | return |
| ef | rls | DataReaderClosingAsync / Executed / Failed |
| rls | pg | Close reader -> Commit (rethrow on error) or Rollback | security |
| phase | Path B: Explicit Transaction (UnitOfWork.ExecuteInTransactionAsync) |
| ef | rls | TransactionStartedAsync(tx) |
| rls | pg | Stamp 5 GUCs once + cache fingerprint | security |
| ef | pg | Run 1..N queries (0 extra stamps if unchanged) |
| rls | pg | Re-stamp only if IRlsElevationScope shifts | dashed |
| ef | pg | Commit -> all local GUCs auto-expire | return |

@steps id=supavisor-steps
| s-ef | EF Core DbContext | Uses scoped `AddDbContext` (never `AddDbContextPool` / `AddPooledDbContextFactory`) with `SplitQuery` and retry-safe `UnitOfWork.ExecuteInTransactionAsync`. | supavisor-tx-sequence | ef |
| s-rls | RlsDbCommandInterceptor | Opens an ADO.NET `DbTransaction` when `Transaction.Current` is null, marks faulted leases on error/cancel, and rethrows any commit failure rather than losing writes silently. | supavisor-tx-sequence | rls |
| s-pool | Supavisor :6543 | Runs with `No Reset On Close=true;Max Auto Prepare=0;`, removing `DISCARD ALL` latency and cross-backend prepared-statement collisions. | supavisor-tx-sequence | pool |
| s-pg | PostgreSQL 17/18 | Evaluates `core.rls_*()` `STABLE` functions once per query as an `InitPlan`, preserving existing tenant B-tree index scans; GUCs vanish at `COMMIT`/`ROLLBACK`. | supavisor-tx-sequence | pg |

@facts
| Supavisor runtime port (`scripe_app`) | `:6543` Transaction Mode (`No Reset On Close=true;Max Auto Prepare=0;SSL Mode=Require;` or `VerifyFull`) |
| Migration & DDL port (`postgres` / `scripe_migrator`) | `:5432` Direct or Supavisor Session Mode (IPv4) via `MigratorDbContextFactory` |
| Raw ADO.NET (`SequenceGenerator`) | Stamps `RlsProviderSqlAdapter.ApplyContextAsync` directly inside its transaction/connection |
| Non-PostgreSQL pool hygiene | `RlsDbConnectionInterceptor.ConnectionClosing` clears SQL Server `SESSION_CONTEXT` and Oracle `SCRIPE_RLS_CTX` |

## How are all 377 entities classified across SCRIPE's 10 RLS tiers? {#entity-taxonomy}

An exhaustive snapshot audit of all 22 `DbContext` families (`1 Core + 21 Modules`) reconciles **377 of 377 EF-mapped entities under active RLS (`0` unprotected `PlatformGlobal` tables)**: `76 + 146 + 17 + 28 + 23 + 2 + 31 + 22 + 32 = 377`. `BE-044` fails CI if any tenant-bearing `DbSet<T>` is omitted from `RlsPolicyRegistry.cs`.[](source:rls-tiers)

```mermaid title="377/377 EF-mapped entities under active RLS across SCRIPE's 9 active tiers (0 unprotected)"
xychart-beta horizontal
  x-axis ["HybridStrict", "StrictTenant", "GlobalWriteFenced", "PlatformOnly", "ChildParentScoped", "PlatformInfra", "OutboxAppend", "GlobalInheritRead", "CrossTenantId"]
  y-axis "Entities" 0 --> 160
  bar "Mapped Entities" [146, 76, 32, 31, 28, 23, 22, 17, 2]
```

| RLS Tier (`RlsTableTier`) | Count | Isolation Rule & Super-Hardening Coverage |
| --- | --- | --- |
| `StrictTenant` | 76 | Non-nullable `Guid TenantId` (includes `4` denormalized `ApiKey*` & `InvoiceLineItem` child tables). Read and write require `tenant_id = current_tenant_id`; `HierarchyRead` adds read-only descendant visibility. {good:Direct B-tree} |
| `HybridStrict` | 146 | Nullable `Guid? TenantId` (`12` sovereign tables with `AllowSovereignHomeTenant = true`: `Admin`, `AdminDelegation`, `AdminPreference`, `AdminRole`, `AdminSecurityProfile`, `AdminWorkspacePin`, `PersonalAccessToken`, `DeviceRegistration`, `RefreshToken`, `OtpCode`, `AdminPasskey`, `ScopeGrant`; plus `IdentityProvider` & `OAuthApplication`). |
| `HybridGlobalInheritedRead` | 17 | `9` `CustomFields` + `MessageTemplate`, `RetentionPolicy`, `DataInventoryItem`, `Role`, `UserGroup`, `DashboardPreset`, `MediaFile` (branding), and `PluginDefinition` (`DeveloperTenantId` + `Status=4`). Reads allow global rows; writes fence to caller tenant. {caution:Read-only global} |
| `ChildParentScoped` | 28 | Pure-join & developer-scoped child tables (`PluginVersion`, `AppListing`/`Pricing`/`Screenshot`/`InstallCount`/`CategoryMapping`, `RetentionExecution`, `WebAuthnChallenge`) enforced via correlated parent-FK `EXISTS` policies. |
| `PlatformInfraTenantScoped` & `CrossTenantIdentity` | 25 | `23` `Guid.Empty`-sentinel infra tables (`22` `ModuleIdempotencyReceipt` + `CoreSequenceCounter`) plus `2` cross-tenant Identity tables (`PasswordResetToken`, `TenantMembership`). |
| `PlatformOnly` | 31 | Strict platform-only isolation (`isPlat OR bypass` for read AND write): `22` `InboxMessage`, `OpenIddict` Application/Authorization/Token, `PendingSignupSession`, `SignupSessionAnswer`, `OperationalAlert`, `AnalyticsReportPreference`, `StripeEventLog`, `PaymobEventLog`. {good:Zero tenant read} |
| `OutboxWriteAppend` | 22 | All `22` `OutboxMessage` tables allow tenant `INSERT` for domain-event emission while restricting `SELECT`/`UPDATE`/`DELETE` strictly to `isPlat OR bypass`. |
| `PlatformGlobalWriteFenced` | 32 | All `32` platform config/catalog tables (`Tenant`, `SystemSettings`, `Edition*`, `Feature`, `Permission`, `MenuItem`, `Workspace`, `LoginTheme`, `Sport`, `Discipline`) allow global `SELECT` while fencing all writes to `isPlat OR bypass`. {good:Write-fenced} |

@callout level=warning title="Tier C 12 denormalized child tables & Tier E pre-auth overlay"
| **12 Denormalized Child Tables (CLI Migrations + EF LINQ Backfill):** Integrations, Entitlements, and Compliance add `TenantId` to `webhook_delivery_logs`, `api_key_usage_logs`, `api_key_daily_stats`, `api_key_scope_change_logs`, `invoice_line_items`, `dsr_module_executions`, and `dsr_status_histories`; Identity adds `TenantId` to `device_registrations`, `refresh_tokens`, `otp_codes`, `admin_passkeys`, and `scope_grants`. All 12 multi-DB migrations are generated purely via `scripe db add-migration` (zero hand-edited `migrationBuilder.Sql`), and existing rows are backfilled with fail-closed `Guid.Empty` orphan checks via provider-agnostic EF Core LINQ seeders (`scripe db seed`). |
| **Tier E (`PreAuthLookup`):** Overlaps Tiers A–D across 8 anonymous surfaces: Login/2FA, OIDC/SAML SSO, Custom-Domain Branding, and QR/Passkeys. It also covers API-Key/PAT/Plugin Exchange, Payment Webhooks, Self-Service Signup, and Guest/Athlete Cards under narrow `IRlsElevationScope` blocks. |

## How does SCRIPE maintain parity across PostgreSQL, SQL Server, and Oracle? {#multidb-parity}

SCRIPE never computes physical table or column names from C# strings when building RLS DDL. `RlsPolicyRegistry.ResolveAllFromModel` reads physical `(schema, table, column)` tuples directly from the compiled provider EF `IModel`, eliminating Oracle double-snake-case drift and casing mismatches.[](source:rls-sql-adapter)

| Capability | PostgreSQL / Supabase (Primary) | SQL Server (`SqlServer`) |
| --- | --- | --- |
| Session context (`RlsProviderSqlAdapter`) | `pg_catalog.set_config('app.*', @val, true)` (5 transaction-local GUCs) {good:Supavisor safe} | `sys.sp_set_session_context @key = N'scripe_*', @value = @val, @read_only = 0` (cleared on close) |
| GUID parsing & planner safety | `core.rls_*()` `LANGUAGE sql STABLE PARALLEL SAFE SET search_path = ''` wrapped in `(SELECT ...)` `InitPlan` {good:Index Scan} | `TRY_CONVERT(uniqueidentifier, SESSION_CONTEXT(N'scripe_tenant_id'))` inside `SCHEMABINDING` inline TVF |
| Read & write policy enforcement | `ENABLE` + `FORCE ROW LEVEL SECURITY`, read-only `allowed_tenant_ids`, `PlatformOnly` / `PlatformGlobalWriteFenced` / `OutboxWriteAppend` | `CREATE SECURITY POLICY` with `ADD FILTER PREDICATE` + 4 write `BLOCK PREDICATE`s (read-only hierarchy) |
| Runtime role & startup probe | `scripe_app` (`rolsuper = false` AND `rolbypassrls = false`); probed via `pg_catalog.pg_roles` | Non-`sysadmin`, non-`db_owner`, no `ALTER ANY SECURITY POLICY` |

## How does Oracle 19c+ VPD achieve byte-exact parity? {#oracle-vpd-parity}

Oracle stores `.NET Guid` values as mixed-endian `RAW(16)` bytes and caps policy identifiers. SCRIPE encodes every context value via `Guid.ToByteArray()`, hashes VPD names to stay within 30 characters, and uses `DBMS_RLS.CONTEXT_SENSITIVE`.

| Oracle VPD Dimension | Implemented Contract | Why It Matters |
| --- | --- | --- |
| `RAW(16)` mixed-endian byte order | `RlsProviderSqlAdapter.ToOracleRaw16Hex(guid)` sends `Convert.ToHexString(guid.ToByteArray())`; policy reads `HEXTORAW(SYS_CONTEXT('SCRIPE_RLS_CTX', 'TENANT_ID_HEX'))` {good:Exact match} | ODP.NET stores `.NET Guid` in Microsoft mixed-endian `RAW(16)` order, not RFC 4122 big-endian hex. Naive `REPLACE(guid, '-', '')` returns 0 rows. |
| Identifier length cap (`<=30` chars) | Deterministic hashed context, package, and policy names (`SCRIPE_RLS_CTX`, `SCRIPE_RLS_PKG`, `RLS_P_<hash8>`, `F_RLS_<hash8>`) + `PUBLIC SYNONYM` | Prevents Oracle identifier overflow across long module/table pairs while physical table names come directly from `Oracle*DbContext` `IModel`. |
| Policy & privilege enforcement | `DBMS_RLS.ADD_POLICY` (`CONTEXT_SENSITIVE`, `update_check => TRUE`) with explicit error if `ALL_TABLES` misses target | `RlsRuntimeRoleVerifier` checks `SESSION_PRIVS` for `EXEMPT ACCESS POLICY`; runtime user holds `CREATE SESSION`, DML, and `EXECUTE` on `SCRIPE_RLS_PKG` only. |

## How does the zero-downtime Supabase cutover run? {#supabase-cutover}

Live Supabase `SCRIPE-Platform` (`rtpucujpmkkxbchwuokp`, PostgreSQL `17.11`) hosts `371` tables across `24` schemas (`22` SCRIPE schemas, `hangfire`, and `public` holding only `"__EFMigrationsHistory"`). Because Supabase's `postgres` login has `rolsuper = false` yet **`rolbypassrls = true`**, SCRIPE deploys policies in `Audit`, switches policies to `--mode enforce`, verifies a canary under `scripe_app`, and cuts over atomically with zero downtime.[](source:cutover-runbook)

@workflow id=supabase-cutover-workflow title="Zero-downtime Supabase SCRIPE-Platform 4-phase cutover & dual-role topology"
| lane prep | 1. Prep & SQL |
| lane canary | 2. Canary Audit |
| lane cutover | 3. Prod Enforce |
| lane verify | 4. Verify / Rollback |
| backup | Snapshot & CI Gates | security | prep |
| deploy-audit | Deploy Audit on postgres | backend | prep |
| sql-blocks | Run SQL Blocks 1-4 | database | prep |
| canary-app | Canary scripe_app :6543 | cloud | canary |
| smoke-ok | All 7 Paths Clean? | security | canary |
| flip-prod | Flip Prod to Enforce | backend | cutover |
| verify-cli | CLI Verify & Advisor | security | verify |
| rollback | Zero-DDL Env Rollback | external | verify |
| backup > deploy-audit | :5432 migrations |
| deploy-audit > sql-blocks | Apply policies |
| sql-blocks > canary-app | Enforce policies |
| canary-app > smoke-ok | 7-path smoke |
| smoke-ok > flip-prod | yes | emphasis |
| smoke-ok > rollback | no | dashed |
| flip-prod > verify-cli | /health/ready 200 | security |

@steps id=cutover-steps
| c-backup | Snapshot & CI Gates | Capture a Supabase restore point, verify `BE-043`/`BE-044`/`BE-045` = `0`, confirm `scripe db diff --all-providers` = `0`, and apply Tier C migrations on `:5432`. | supabase-cutover-workflow | backup |
| c-audit | Deploy Audit on postgres | Deploy Railway with `EnforcementMode=Audit` while `Database__ConnectionString` stays on `postgres` (`rolbypassrls = true` keeps live traffic unaffected). | supabase-cutover-workflow | deploy-audit |
| c-sql | Run SQL Blocks 1-4 | On `:5432`, create `scripe_app` (omitting `NOSUPERUSER`/`NOBYPASSRLS` flags for managed Supabase + post-check assertion), grant 23 schemas + `hangfire`, lock `public."__EFMigrationsHistory"`, harden 6 `tr_guardian_*_fn`, install `core.rls_*()`, and run `scripe db rls apply --all -e production --mode enforce --confirm`. | supabase-cutover-workflow | sql-blocks |
| c-canary | Canary scripe_app :6543 | Point staging/canary to `scripe_app.rtpucujpmkkxbchwuokp` on Supavisor `:6543` (`No Reset On Close=true;Max Auto Prepare=0;`) and confirm startup log prints `rolsuper=false, rolbypassrls=false`. | supabase-cutover-workflow | canary-app |
| c-smoke | All 7 Paths Clean? | Test Tenant CRUD, Platform Admin, Hierarchy drill-down, Standing Membership, Pre-Auth/Webhooks, Guardian triggers (`identity.roles` Tier B2), and Hangfire/`SequenceGenerator`. | supabase-cutover-workflow | smoke-ok |
| c-flip | Flip Prod to Enforce | Atomically set Railway `Database__ConnectionString` to `scripe_app` `:6543` and `EnforcementMode=Enforce` via zero-downtime `/health/ready` swap. | supabase-cutover-workflow | flip-prod |
| c-verify | CLI Verify & Advisor | Run `scripe db rls verify --all -e production --json` and confirm Supabase Security Advisor reports `0` `0011_function_search_path_mutable` and `0` `0013_rls_disabled_in_public` warnings. | supabase-cutover-workflow | verify-cli |
| c-rollback | Zero-DDL Env Rollback | Never drop RLS policies: Level 1 sets `EnforcementMode=Audit` (~15s); Level 2 switches runtime back to `postgres` + `Audit` (~30s) while keeping policies intact. | supabase-cutover-workflow | rollback |

## How do CLI tools, static gates, and adversarial tests prove RLS? {#cli-and-verification}

Operational safety rests on four `scripe db rls` commands (`202` CLI leaf commands), two static `arch-check` security gates wired into `scripe check`, and a zero-mock CI pipeline.[](source:cli-db-rls)

| CLI Command or Gate | Safety Tier / Rule | What It Enforces |
| --- | --- | --- |
| `scripe db rls status` | `READ_ONLY` | Reports per-module `ENABLE`+`FORCE` policy coverage and runtime role posture (`--json` supported). |
| `scripe db rls apply` | `OPERATIONAL_MUTATING` | Applies compiled `IModel` RLS DDL via `MigrationConnectionString`; requires `--confirm` in Production (`--dry-run` preview skips restore). {caution:Prod confirm} |
| `scripe db rls verify` | `READ_ONLY` | Probes least-privilege role, verifies real enforced policies (not `1=1` allow-all), and runs a non-empty fail-closed canary query expecting `0` rows. {good:Live proof} |
| `scripe db rls setup-dev-role` | `OPERATIONAL_MUTATING` | Provisions local `scripe_app` and `scripe_migrator` roles (supports `--app-role`/`--migrator-role`); permanently blocked in Production. |
| `arch-check BE-044` | `Critical` static gate | Scans every tenant-bearing `DbSet<T>` (`TenantId`, `ScopedTenantId`, `MemberTenantId`) against `RlsPolicyRegistry.cs` and bans `AddDbContextPool`/`AddPooledDbContextFactory`.[](source:arch-check-rls) |
| `arch-check BE-045` | `Critical` static gate | Enforces normalized repo-relative raw-SQL allowlists, bans `TestFixture` in `src/`, and blocks privileged credentials or RLS-disablement flags in non-dev `appsettings*.json`.[](source:arch-check-rls) |

## How does the 2-tier zero-mock matrix verify RLS? {#verification-matrix}

Verified after final commit (`SCRIPE-Backend` `63822abc4`, `SCRIPE-Dev-Tools` `704afddc8`, `SCRIPE-Frontend` `455ea4264`) with zero mocks and zero skipped tests:

| Verification Tier | Target & Scope | Verified Invariants & Evidence |
| --- | --- | --- |
| Tier 1 — Unit, Model Parity & Static Gates | `Core.Application.Tests` (`119/119` incl. 66-model zero-drift across 22 contexts × 3 DBs), `API.UnitTests` `TierCTenantBackfillSeederTests` (`4/4`), `Venue.Application.Tests` (`3/3`), `SCRIPE-Dev-Tools` (`700/700`), `SCRIPE-Frontend` (`36/36`), `arch-check BE-036,BE-043,BE-044,BE-045` (`100/100`) | Proves pure EF Core LINQ backfill idempotency & orphan failure, ambient-tx savepoints, `TenantWriteGuardInterceptor`, Oracle `RAW(16)` encoding, Frontend EN/AR `TENANT_ISOLATION_VIOLATION` 403 handling, and zero pending EF drift. {good:Zero regressions} |
| Tier 2 — Live Multi-DB Adversarial (`Category=RlsVerification`) | Unmocked PostgreSQL `18.6` (all `22` modules / `377` tables) & SQL Server `17` (`MSSQL$SCRIPE`) under `scripe_app` (`NOSUPERUSER NOBYPASSRLS`) **24/24 Passed** (`0` failed, `0` skipped) + CLI `db rls status/verify --all --json` (`coveragePercent: 100`, `canaryIsolationPassed: true`) | Proves `.IgnoreQueryFilters()` and raw SQL return `0` foreign rows, `SplitQuery` stamps every statement, `PlatformOnly` & `PlatformGlobalWriteFenced` block tampering, `HierarchyRead` stays read-only, live HTTP E2E (`ForceChangePassword`, cookie refresh, `X-Tenant-Context` 403->200), and ephemeral pool hygiene. {good:Zero mocks} |

## What must engineers verify before every RLS release? {#release-checklist}

- [ ] Run `scripe build backend` (`0` errors) and `scripe arch-check --target backend --rules BE-036,BE-043,BE-044,BE-045 --json` (`0` violations).
- [ ] Run `scripe db diff --all-providers` and confirm zero pending EF model drift across PostgreSQL, SQL Server, and Oracle (`0` hand-edited `migrationBuilder.Sql`).
- [ ] Run `scripe db update --all` and `scripe db seed` (EF Core LINQ Tier C backfill seeders) before switching runtime connections to `scripe_app` + `EnforcementMode=Enforce`.
- [ ] Run `scripe db rls setup-dev-role` locally (non-production) and execute `scripe test backend` (`Category=RlsVerification`, `Passed > 0 && Skipped == 0`).
- [ ] Before any Production cutover on Supabase `SCRIPE-Platform`, preview with `scripe db rls apply --all -e production --mode enforce --dry-run` and follow all four phases of `SUPABASE_MULTI_DB_RLS_CUTOVER_RUNBOOK.md`.

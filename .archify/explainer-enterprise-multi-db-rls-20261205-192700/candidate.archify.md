# How does SCRIPE enforce Multi-DB Row-Level Security? {#enterprise-multi-db-rls}

**SCRIPE now enforces fail-closed, 7-layer Multi-DB Row-Level Security (RLS) across all 22 DbContexts, 377 entities, and 3 database engines.** Even if application code calls `.IgnoreQueryFilters()` or raw SQL, the database blocks cross-tenant reads and writes under a restricted `scripe_app` runtime role.

- Four scoped EF Core interceptors stamp transaction-local tenant context on every command, explicit transaction, `SplitQuery`, and `SaveChanges` call without rewriting SQL.[](source:rls-cmd-interceptor)
- A central `RlsPolicyRegistry` classifies all 377 entities across 5 tiers and drives idempotent DDL for PostgreSQL, SQL Server, and Oracle VPD from compiled EF `IModel` metadata.[](source:rls-sql-adapter)
- Dual connection strings separate least-privilege runtime traffic (`scripe_app` on Supavisor `:6543`) from session-pinned DDL (`postgres` / `scripe_migrator` on `:5432`).[](source:cutover-runbook)
- Four `scripe db rls` commands and two `arch-check` rules (`BE-044`, `BE-045`) enforce policy coverage, ban `AddDbContextPool`, and block privileged production configs.[](source:cli-db-rls)

@answer scope="22 DbContexts · 377 entities · PG / SQL / Oracle"
@meta locale=en style=editorial
@source rls-cmd-interceptor title="RlsDbCommandInterceptor ambient-tx & SplitQuery engine" path=SCRIPE-Backend/src/Core/Core.Infrastructure/RowLevelSecurity/RlsDbCommandInterceptor.cs lines=1:573
@source rls-sql-adapter title="RlsProviderSqlAdapter 3-provider parameterized stamping" path=SCRIPE-Backend/src/Core/Core.Infrastructure/RowLevelSecurity/RlsProviderSqlAdapter.cs lines=1:427
@source write-guard title="TenantWriteGuardInterceptor SaveChanges fencing" path=SCRIPE-Backend/src/Core/Core.Infrastructure/RowLevelSecurity/TenantWriteGuardInterceptor.cs lines=1:387
@source role-verifier title="RlsRuntimeRoleVerifier startup privilege gate" path=SCRIPE-Backend/src/Core/Core.Infrastructure/RowLevelSecurity/RlsRuntimeRoleVerifier.cs lines=1:395
@source rls-tiers title="RlsTableTier & RlsElevationReason domain contracts" path=SCRIPE-Backend/src/Core/Core.Domain/RowLevelSecurity/RlsTableTier.cs lines=1:51
@source cutover-runbook title="Zero-Downtime Supabase SCRIPE-Platform Cutover Runbook" path=SCRIPE-Backend/docs/security/enterprise-assurance/SUPABASE_MULTI_DB_RLS_CUTOVER_RUNBOOK.md lines=1:625
@source cli-db-rls title="scripe db rls CLI toolchain" path=SCRIPE-Dev-Tools/scripe-cli/src/commands/db-rls.ts lines=1:120
@source arch-check-rls title="BE-044 & BE-045 static security gates" path=SCRIPE-Dev-Tools/scripe-cli/src/commands/arch-check-security-rules.ts lines=379:608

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
| l1 | HTTP & Auth Edge | Validates JWT claims, active tenant state, and `X-Tenant-Context` drill-down or membership headers before ambient tenant scope opens. | rls-seven-layer-arch | ingress |
| l2 | AstraFlow & PBAC | Checks module feature entitlements, permission grants, operational scope, and field-level security inside CQRS behaviors and handlers. | rls-seven-layer-arch | cqrs |
| l3 | EF Query Filters | Appends `TenantId == CurrentTenantId` via `BaseDbContext.ApplyTenantFilters` across all 21 module `DbContext` types. | rls-seven-layer-arch | ef-read |
| l4 | Tenant Write Guard | `TenantWriteGuardInterceptor` auto-stamps empty inserts, rejects foreign `TenantId` writes, and blocks `DbSet.Update()` tenant re-parenting with HTTP 403. | rls-seven-layer-arch | write-guard |
| l5 | Scoped RLS Interceptors | `RlsDbTransactionInterceptor`, `RlsDbCommandInterceptor`, and `RlsDbConnectionInterceptor` stamp five session values per provider and clear pools on close. | rls-seven-layer-arch | rls-pipe |
| l6 | Runtime Role Gate | `RlsRuntimeRoleVerifier` probes `rolsuper OR rolbypassrls` (PG), `sysadmin` (SQL), or `EXEMPT ACCESS POLICY` (Oracle) and blocks boot in `Enforce` mode. | rls-seven-layer-arch | role-gate |
| l7 | Native DB RLS | Database policies (`ENABLE` + `FORCE ROW LEVEL SECURITY`, SQL `FILTER`/`BLOCK PREDICATE`, Oracle `DBMS_RLS`) fence reads and all 130 `ExecuteUpdate`/`ExecuteDelete` calls. | rls-seven-layer-arch | db-engine |

@callout level=note title="Audited elevation scopes replace ad-hoc filter bypasses"
| `IRlsElevationScope.Begin(RlsElevationReason)` sets an `AsyncLocal` elevation across 11 typed reasons (`SystemSeeder`, `PreAuthLookup`, `WebhookIngress`, `BackgroundJob`, `PlatformCrossTenant`, `HierarchyRead`, `SovereignSelfAccount`, `DataExchange`, `ComplianceDsr`, `HealthCheck`, and `TestFixture`). |
| `HierarchyRead` stays read-only: `TenantWriteGuardInterceptor` refuses to bypass writes during hierarchical reads, and `BE-045` bans `RlsElevationReason.TestFixture` from all `src/` files. |

## How does Supavisor `:6543` stay safe without SQL rewriting? {#supavisor-lifecycle}

PostgreSQL transaction pooling on Supavisor `:6543` rotates physical backend processes between transactions. Session-level `SET` leaks across tenants, while prefixing `SELECT set_config(...)` onto `CommandText` shifts EF result sets.

SCRIPE avoids both traps by keeping all five PostgreSQL GUCs transaction-local (`is_local = true`). `RlsDbCommandInterceptor` wraps standalone reads, `SplitQuery` batches, and bulk writes in a lightweight ADO.NET transaction tracked in a `ConditionalWeakTable<DbCommand, DbTransaction>`.[](source:rls-cmd-interceptor)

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
| ef | rls | DataReaderDisposing / Executed / Failed |
| rls | pg | Close reader -> Commit (or Rollback) & Dispose | security |
| phase | Path B: Explicit Transaction (UnitOfWork.ExecuteInTransactionAsync) |
| ef | rls | TransactionStartedAsync(tx) |
| rls | pg | Stamp 5 GUCs once + cache fingerprint | security |
| ef | pg | Run 1..N queries (0 extra stamps if unchanged) |
| rls | pg | Re-stamp only if IRlsElevationScope shifts | dashed |
| ef | pg | Commit -> all local GUCs auto-expire | return |

@steps id=supavisor-steps
| s-ef | EF Core DbContext | Uses scoped `AddDbContext` (never `AddDbContextPool`) with `QuerySplittingBehavior.SplitQuery` so each scope shares one `IRlsContextAccessor`. | supavisor-tx-sequence | ef |
| s-rls | RlsDbCommandInterceptor | Opens an ADO.NET `DbTransaction` on `command.Connection` (avoiding EF retry strategy conflicts) and tracks it via `ConditionalWeakTable<DbCommand, DbTransaction>`. | supavisor-tx-sequence | rls |
| s-pool | Supavisor :6543 | Runs with `No Reset On Close=true;Max Auto Prepare=0;`, removing `DISCARD ALL` latency and cross-backend prepared-statement collisions. | supavisor-tx-sequence | pool |
| s-pg | PostgreSQL 17/18 | Evaluates five `core.rls_*()` `STABLE` functions once per query as an `InitPlan`, preserving existing tenant B-tree index scans; GUCs vanish at `COMMIT`/`ROLLBACK`. | supavisor-tx-sequence | pg |

@facts
| Supavisor runtime port (`scripe_app`) | `:6543` Transaction Mode (`No Reset On Close=true;Max Auto Prepare=0;SSL Mode=Require;`) |
| Migration & DDL port (`postgres` / `scripe_migrator`) | `:5432` Direct or Session Mode only (EF migrations, `OutboxTableInitializer`, `GuardianTriggerSeeder`, `scripe db rls apply`) |
| Raw ADO.NET (`SequenceGenerator`) | Stamps `RlsProviderSqlAdapter.ApplyContextAsync` directly inside its transaction/connection |
| Non-PostgreSQL pool hygiene | `RlsDbConnectionInterceptor.ConnectionClosing` clears SQL Server `SESSION_CONTEXT` and Oracle `SCRIPE_RLS_CTX` |

## How are all 377 entities classified across the 5 RLS tiers? {#entity-taxonomy}

An exhaustive snapshot audit of all 22 `DbContext` families (`1 Core + 21 Modules`) reconciles **exactly 377 EF-mapped entities** with zero omissions: `72 + 136 + 18 + 37 + 114 = 377`. `RlsPolicyRegistry` stores every classification explicitly, and `BE-044` fails CI if a new tenant-bearing `DbSet<T>` is omitted.[](source:rls-tiers)

```mermaid title="377 EF-mapped entities across SCRIPE's 5 RLS tiers (verified from 22 snapshots)"
xychart-beta horizontal
  x-axis ["Tier B1 Hybrid Strict", "Tier D Global & Infra", "Tier A Strict Tenant", "Tier C Child & Split", "Tier B2 Global Read"]
  y-axis "Entities" 0 --> 150
  bar "Mapped Entities" [136, 114, 72, 37, 18]
```

| Tier & Enum | Count | Isolation Rule & Breakdown |
| --- | --- | --- |
| Tier A (`StrictTenant`) | 72 | Non-nullable `Guid TenantId`. Read and write require `tenant_id = current_tenant_id` (plus verified `allowed_tenant_ids` on `HierarchyRead`). {good:Direct B-tree} |
| Tier B1 (`HybridStrict`) | 136 | Nullable `Guid? TenantId` (`32` platform+tenant hybrid + `104` tenant-only). Platform sees `NULL` only; tenants see own rows only. Sovereign home-tenant flag on 5 Identity tables. |
| Tier B2 (`HybridGlobalInheritedRead`) | 18 | `9` `CustomFields` DbContext-enforced + `9` repo/spec-enforced (`MessageTemplate`, `RetentionPolicy`, `DataInventoryItem`, `IdentityProvider`, `OAuthApplication`, `Role`, `UserGroup`, `AdminRole`, `DashboardPreset`). Reads allow `NULL`; writes fence strictly to caller tenant. {caution:Read-only global} |
| Tier C (Denormalized + Parent-FK) | 37 | Hybrid rollout: `12` high-risk child tables denormalized with direct `TenantId` + B-tree index; `23` pure-join tables use `ChildParentScoped` parent-FK `EXISTS`; `2` Identity tables (`PasswordResetToken`, `TenantMembership`) use `CrossTenantIdentity`. {good:Zero blind joins} |
| Tier D (`PlatformGlobal` & `PlatformInfraTenantScoped`) | 114 | `66` per-module infra (`22` Outbox, `22` Inbox, `22` `ModuleIdempotencyReceipt`) + `1` `CoreSequenceCounter` + `1` `PendingSignupSession` + `46` global catalogs (`Tenant`, `Edition`, `Sport`, `LoginTheme`). The `23` `Guid.Empty`-sentinel tables match platform scope. |

@callout level=warning title="Tier C 12 denormalized child tables & Tier E pre-auth overlay"
| **12 Denormalized Child Tables:** Integrations, Entitlements, and Compliance add `TenantId` to `webhook_delivery_logs`, `api_key_usage_logs`, `api_key_daily_stats`, `api_key_scope_change_logs`, `invoice_line_items`, `dsr_module_executions`, and `dsr_status_histories`. Identity adds `TenantId` to `device_registrations`, `refresh_tokens`, `otp_codes`, `admin_passkeys`, and `scope_grants`. |
| **Tier E (`PreAuthLookup`):** Overlaps Tiers A–D across 8 anonymous surfaces: Login/2FA, OIDC/SAML SSO, Custom-Domain Branding, and QR/Passkeys. It also covers API-Key/PAT/Plugin Exchange, Payment Webhooks, Self-Service Signup, and Guest/Athlete Cards under narrow `IRlsElevationScope` blocks. |

## How does SCRIPE maintain parity across PostgreSQL, SQL Server, and Oracle? {#multidb-parity}

SCRIPE never computes physical table or column names from C# strings when building RLS DDL. `RlsPolicyRegistry.ResolveAllFromModel` reads physical `(schema, table, column)` tuples directly from the compiled provider EF `IModel`, eliminating Oracle double-snake-case drift and casing mismatches.[](source:rls-sql-adapter)

| Capability | PostgreSQL / Supabase (Primary) | SQL Server (`SqlServer`) |
| --- | --- | --- |
| Session context (`RlsProviderSqlAdapter`) | `pg_catalog.set_config('app.*', @val, true)` (5 transaction-local GUCs) {good:Supavisor safe} | `sys.sp_set_session_context @key = N'scripe_*', @value = @val, @read_only = 0` (cleared on close) |
| GUID parsing & planner safety | `core.rls_*()` `LANGUAGE sql STABLE PARALLEL SAFE SET search_path = ''` wrapped in `(SELECT ...)` `InitPlan` {good:Index Scan} | `TRY_CONVERT(uniqueidentifier, SESSION_CONTEXT(N'scripe_tenant_id'))` inside `SCHEMABINDING` inline TVF |
| Read & write policy enforcement | `ENABLE` + `FORCE ROW LEVEL SECURITY`, `SELECT USING`, `INSERT/UPDATE/DELETE WITH CHECK` | `CREATE SECURITY POLICY` with `ADD FILTER PREDICATE` + `AFTER INSERT`, `BEFORE/AFTER UPDATE`, `BEFORE DELETE` `BLOCK PREDICATE` |
| Runtime role & startup probe | `scripe_app` (`rolsuper = false` AND `rolbypassrls = false`); probed via `pg_catalog.pg_roles` | Non-`sysadmin`, non-`db_owner` (`db_datareader` + `db_datawriter`); probed via `IS_SRVROLEMEMBER('sysadmin')` |

## How does Oracle 19c+ VPD achieve byte-exact parity? {#oracle-vpd-parity}

Oracle stores `.NET Guid` values as mixed-endian `RAW(16)` bytes and caps policy identifiers. SCRIPE encodes every context value via `Guid.ToByteArray()` and hashes VPD names to stay within 30 characters.

| Oracle VPD Dimension | Implemented Contract | Why It Matters |
| --- | --- | --- |
| `RAW(16)` mixed-endian byte order | `RlsProviderSqlAdapter.ToOracleRaw16Hex(guid)` sends `Convert.ToHexString(guid.ToByteArray())`; policy reads `HEXTORAW(SYS_CONTEXT('SCRIPE_RLS_CTX', 'TENANT_ID_HEX'))` {good:Exact match} | ODP.NET stores `.NET Guid` in Microsoft mixed-endian `RAW(16)` order, not RFC 4122 big-endian hex. Naive `REPLACE(guid, '-', '')` returns 0 rows. |
| Identifier length cap (`<=30` chars) | Deterministic hashed context, package, and policy names (`SCRIPE_RLS_CTX`, `SCRIPE_RLS_PKG`, `RLS_P_<hash8>`, `F_RLS_<hash8>`) | Prevents Oracle identifier overflow across long module/table pairs while physical table names come directly from `Oracle*DbContext` `IModel`. |
| Policy & privilege enforcement | `DBMS_RLS.ADD_POLICY` (`SELECT,INSERT,UPDATE,DELETE`, `update_check => TRUE`) + `SCRIPE_RLS_PKG.CLEAR_CONTEXT` on pool close | `RlsRuntimeRoleVerifier` checks `SESSION_PRIVS` for `EXEMPT ACCESS POLICY`; runtime user holds `CREATE SESSION`, DML, and `EXECUTE` on `SCRIPE_RLS_PKG` only. |

## How does the zero-downtime Supabase cutover run? {#supabase-cutover}

Live Supabase `SCRIPE-Platform` (`rtpucujpmkkxbchwuokp`, PostgreSQL `17.11`) hosts `371` tables across `24` schemas (`22` SCRIPE schemas, `hangfire`, and `public` holding only `"__EFMigrationsHistory"`). Because Supabase's `postgres` login has `rolsuper = false` yet **`rolbypassrls = true`**, SCRIPE deploys policies while traffic still connects as `postgres`, verifies a canary under `scripe_app`, and cuts over atomically with zero downtime.[](source:cutover-runbook)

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
| sql-blocks > canary-app | 0 audit warns |
| canary-app > smoke-ok | 7-path smoke |
| smoke-ok > flip-prod | yes | emphasis |
| smoke-ok > rollback | no | dashed |
| flip-prod > verify-cli | /health/ready 200 | security |

@steps id=cutover-steps
| c-backup | Snapshot & CI Gates | Capture a Supabase restore point, verify `BE-043`/`BE-044`/`BE-045` = `0`, confirm `scripe db diff --all-providers` = `0`, and apply Tier C migrations on `:5432`. | supabase-cutover-workflow | backup |
| c-audit | Deploy Audit on postgres | Deploy Railway with `EnforcementMode=Audit` while `Database__ConnectionString` stays on `postgres` (`rolbypassrls = true` keeps live traffic unaffected). | supabase-cutover-workflow | deploy-audit |
| c-sql | Run SQL Blocks 1-4 | On `:5432`, create `scripe_app` (`NOSUPERUSER NOBYPASSRLS`) + 23-schema grants + `ALTER DEFAULT PRIVILEGES`, lock `public."__EFMigrationsHistory"`, add `SET search_path = ''` to all 6 `identity.tr_guardian_*_fn`, install 5 `core.rls_*()` helpers, and run `scripe db rls apply --all -e production --confirm`. | supabase-cutover-workflow | sql-blocks |
| c-canary | Canary scripe_app :6543 | Point staging/canary to `scripe_app.rtpucujpmkkxbchwuokp` on Supavisor `:6543` (`No Reset On Close=true;Max Auto Prepare=0;`) and confirm startup log prints `rolsuper=false, rolbypassrls=false`. | supabase-cutover-workflow | canary-app |
| c-smoke | All 7 Paths Clean? | Test Tenant CRUD, Platform Admin, Hierarchy drill-down, Standing Membership, Pre-Auth/Webhooks, Guardian triggers (`identity.roles` Tier B2), and Hangfire/`SequenceGenerator`. | supabase-cutover-workflow | smoke-ok |
| c-flip | Flip Prod to Enforce | Atomically set Railway `Database__ConnectionString` to `scripe_app` `:6543` and `EnforcementMode=Enforce` via zero-downtime `/health/ready` swap. | supabase-cutover-workflow | flip-prod |
| c-verify | CLI Verify & Advisor | Run `scripe db rls verify --all -e production --json` and confirm Supabase Security Advisor reports `0` `0011_function_search_path_mutable` and `0` `0013_rls_disabled_in_public` warnings. | supabase-cutover-workflow | verify-cli |
| c-rollback | Zero-DDL Env Rollback | Never drop RLS policies: Level 1 sets `EnforcementMode=Audit` (~15s); Level 2 switches runtime back to `postgres` + `Audit` (~30s) while keeping policies intact. | supabase-cutover-workflow | rollback |

## How do CLI tools, static gates, and adversarial tests prove RLS? {#cli-and-verification}

Operational safety rests on four `scripe db rls` commands (bringing the CLI manifest to `202` leaf commands), two static `arch-check` security gates, and a two-tier zero-mock verification matrix.[](source:cli-db-rls)

| CLI Command or Gate | Safety Tier / Rule | What It Enforces |
| --- | --- | --- |
| `scripe db rls status` | `READ_ONLY` | Reports per-module `ENABLE`/`FORCE` policy coverage and runtime role posture (`--json` supported). |
| `scripe db rls apply` | `OPERATIONAL_MUTATING` | Applies compiled `IModel` RLS DDL via `MigrationConnectionString`; requires `--confirm` in Production (`--dry-run` preview supported). {caution:Prod confirm} |
| `scripe db rls verify` | `READ_ONLY` | Probes `rolsuper=false` and `rolbypassrls=false`, checks 100% Tier A/B/C coverage, and runs a fail-closed canary query expecting `0` rows. {good:Live proof} |
| `scripe db rls setup-dev-role` | `OPERATIONAL_MUTATING` | Provisions local `scripe_app` and `scripe_migrator` roles; permanently blocked in Production (`db-rls.ts`). |
| `arch-check BE-044` | `Critical` static gate | Scans every `DbSet<T>` with `TenantId` against `RlsPolicyRegistry.cs` and bans `AddDbContextPool` across all backend projects.[](source:arch-check-rls) |
| `arch-check BE-045` | `Critical` static gate | Blocks `FromSqlRaw`/`SqlQueryRaw` outside allowlists, bans `RlsElevationReason.TestFixture` in `src/`, and rejects `MigrationConnectionString`, `postgres`, or `sa` in `appsettings.Production*.json`.[](source:arch-check-rls) |

## How does the 2-tier zero-mock matrix verify RLS? {#verification-matrix}

Every RLS invariant runs through two verification tiers before merge: fast unit and static contract checks, followed by live zero-mock adversarial database probes under `scripe_app`.

| Verification Tier | Target & Scope | Verified Invariants & Evidence |
| --- | --- | --- |
| Tier 1 — Unit & Static Contracts | `Core.Application.Tests` (`858` passed), `SCRIPE-Dev-Tools` Vitest (`72` files / `698` tests incl. `12` `db-rls` + `6` `arch-check-rls`), `arch-check BE-044,BE-045` (`100/100`, `0` violations) | Proves `TenantWriteGuardInterceptor` blocks cross-tenant inserts/updates/re-parenting, `RlsProviderSqlAdapter` emits exact mixed-endian Oracle `RAW(16)` hex, `RlsElevationScope` nests cleanly, and `resolveBackendTestFilter` routes RLS suites. {good:Zero regressions} |
| Tier 2 — Live Multi-DB Adversarial (`Category=RlsVerification`) | Unmocked PostgreSQL `18.6` (`localhost:5432`) & SQL Server (`MSSQL$SCRIPE`) under `scripe_app` (`NOSUPERUSER NOBYPASSRLS`) via `SCRIPE_RLS_APP_POSTGRESQL_TEST` | Proves `.IgnoreQueryFilters()` and raw SQL return `0` foreign rows and `SplitQuery` stamps every statement. Cross-tenant writes and `ExecuteUpdateAsync` fail closed, Tier B2 blocks global writes, and pool reuse never leaks context. {good:Zero mocks} |

## What must engineers verify before every RLS release? {#release-checklist}

- [ ] Run `scripe build backend` (`0` errors) and `scripe arch-check --target backend --rules BE-043,BE-044,BE-045 --json` (`0` violations).
- [ ] Run `scripe db diff --all-providers` and confirm zero pending EF model drift across PostgreSQL, SQL Server, and Oracle.
- [ ] Run `scripe db rls setup-dev-role` locally (non-production) so Development runs in `EnforcementMode=Enforce` under `scripe_app` per founder policy.
- [ ] Run `scripe test backend` with `SCRIPE_RLS_APP_POSTGRESQL_TEST` set to execute live zero-mock `Category=RlsVerification` adversarial proofs.
- [ ] Before any Production cutover on Supabase `SCRIPE-Platform`, preview with `scripe db rls apply --all -e production --dry-run` and follow all four phases of `SUPABASE_MULTI_DB_RLS_CUTOVER_RUNBOOK.md`.

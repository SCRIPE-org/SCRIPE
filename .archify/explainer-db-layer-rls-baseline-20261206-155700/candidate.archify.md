# Pre-RLS Baseline Audit: Was DB-layer RLS enabled in SCRIPE? {#db-rls-audit}

**Historical Pre-RLS Baseline (Superseded by Enterprise Multi-DB RLS Architecture).** At commit `f5cf4a3e9`, database-layer Row-Level Security (DB-RLS) was not yet enabled in SCRIPE; multi-tenant isolation lived strictly in the .NET 10 application layer.

- All 21 domain module `DbContext` classes enforced tenant reads with EF Core `HasQueryFilter`, not database RLS policies.[](source:base-dbcontext)
- `DatabaseExtensions` registered only audit interceptors (`AuditableEntityInterceptor` and `AuditableEntityTransactionInterceptor`) with zero RLS connection or command interceptors.[](source:db-extensions)
- Zero `ENABLE ROW LEVEL SECURITY`, `CREATE POLICY`, `CREATE SECURITY POLICY`, `SESSION_CONTEXT`, or Oracle `DBMS_RLS` statements existed in migrations or SQL.
- The only database-layer security artifacts were 6 `GuardianTriggerSeeder` DML triggers protecting internal tenants, locked roles, and protected super admins.[](source:guardian-pg)

@answer scope="Historical Pre-RLS Baseline · f5cf4a3e9 · Superseded"
@meta locale=en style=editorial
@source base-dbcontext title="BaseDbContext tenant & row filters" path=SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs lines=440:572
@source db-extensions title="DatabaseExtensions EF interceptor wiring" path=SCRIPE-Backend/src/Core/Core.Infrastructure/Database/DatabaseExtensions.cs lines=277:345
@source tenant-middleware title="TenantContextMiddleware X-Tenant-Context gate" path=SCRIPE-Backend/src/Host/API/Middleware/TenantContextMiddleware.cs lines=82:160
@source guardian-pg title="GuardianTriggerSeeder PostgreSQL DML triggers" path=SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Persistence/Seeding/GuardianTriggerSeeder.Postgres.cs lines=36:158
@source integrations-ctx title="IntegrationsDbContext WebhookDeliveryLog filter" path=SCRIPE-Backend/src/Modules/Integrations/Integrations.Infrastructure/Persistence/IntegrationsDbContext.cs lines=45:66

## Where did tenant isolation run before the RLS rollout? {#current-isolation-flow}

@callout level=warning title="Historical snapshot — superseded by Enterprise Multi-DB RLS Architecture"
| This page records the pre-RLS baseline audit at `f5cf4a3e9` that motivated SCRIPE's Multi-DB RLS rollout. |
| For the live, implemented 7-layer Multi-DB RLS architecture (PostgreSQL/Supavisor `:6543`, SQL Server, Oracle VPD, 377-entity registry, `scripe db rls`, and `BE-044`/`BE-045`), open the Enterprise Multi-DB RLS Architecture explainer (`/archify/enterprise-multi-db-rls-architecture`). |

Every tenant check executed inside the .NET 10 process before SQL reached the database engine. Once a query left EF Core, the database ran it under a single shared login with zero row-level enforcement.

@architecture id=rls-boundary-arch title="SCRIPE multi-tenant enforcement boundary (current state)"
| client | Client Request | frontend |
| mw | Tenant Context Gate | security | source:tenant-middleware |
| handler | CQRS & Policy Guards | backend |
| ef | EF Core Query Filters | backend | source:base-dbcontext |
| db | Shared DB Engine | database |
| triggers | Guardian DML Triggers | database | source:guardian-pg |
| client > mw | JWT + header | security |
| mw > handler | Tenant scope |
| handler > ef | EF query |
| ef > db | SQL (no RLS) | emphasis |
| db > triggers | DML guard | dashed |

@steps id=rls-boundary-steps
| step-mw | Tenant Context Gate | Validates JWT claims, active tenant status, and `X-Tenant-Context` drill-down or membership switch permissions before ambient scope is set. | rls-boundary-arch | mw |
| step-handler | CQRS & Policy Guards | Enforces PBAC permissions, feature entitlements, operational scope, and field-level security inside AstraFlow behaviors and handlers. | rls-boundary-arch | handler |
| step-ef | EF Core Query Filters | Appends `WHERE TenantId = @CurrentTenantId` via `BaseDbContext.ApplyTenantFilters` on 21 domain `DbContext`s, plus owner/dept filters on `CRM` and `DataTransfer`. | rls-boundary-arch | ef |
| step-db | Shared DB Engine | Runs queries in per-module schemas (`identity`, `finance`, `crm`) with zero RLS policies, zero session variables, and a privileged DB login (`postgres`). | rls-boundary-arch | db |
| step-triggers | Guardian DML Triggers | Blocks deleting protected admins, locked roles, or internal tenants at the DB layer, but does not isolate tenant rows. | rls-boundary-arch | triggers |

## What did the deep code audit find? {#audit-findings}

| Control Layer | Current SCRIPE State | Verdict |
| --- | --- | --- |
| App-layer read isolation | `BaseDbContext.ApplyTenantFilters` wired on 21 of 21 domain `DbContext`s; custom filters on `Integrations` and `CustomFields` | Strong app filter {good:Active} |
| App-layer owner/dept RLS | `BaseDbContext.ApplyRowSecurityFilters` wired only on `CRMDbContext` and `DataTransferDbContext`; CRM adds `ICrmRecordVisibilityPolicy` | Selective {caution:2 of 21} |
| App-layer write guard | `BaseDbContext.SaveChangesAsync` runs outbox and audit logic only; no check that entity `TenantId` matches `CurrentTenantId` | Missing guard {bad:Gap} |
| DB connection session context | Zero `DbConnectionInterceptor` or `DbCommandInterceptor`; no `set_config`, `sp_set_session_context`, or `DBMS_SESSION` | Not wired {bad:Missing} |
| Native DB RLS policies | Zero `ENABLE ROW LEVEL SECURITY`, `CREATE POLICY`, `CREATE SECURITY POLICY`, or `DBMS_RLS` across migrations and SQL | Disabled {bad:None} |
| Database role privilege | Connection configs use privileged roles (`Username=postgres`, `User Id=SCRIPE`) that bypass PostgreSQL RLS by default | Over-privileged {bad:Bypasses RLS} |
| Database guardian triggers | 6 idempotent DML triggers via `GuardianTriggerSeeder` across PostgreSQL, SQL Server, and Oracle | Integrity only {caution:Not RLS} |

## Why does missing DB-layer RLS matter? {#risk-surface}

Application-layer filters are strong when every code path obeys them, yet a single developer mistake bypasses the entire wall because the database trusts the app blindly.

@facts id=risk-metrics
| `.IgnoreQueryFilters()` call sites in `src/` | 1,002 total (438 Seeding, 284 Repositories, 69 Services, 62 Jobs/Outbox, 23 CQRS Handlers, 126 Compliance/DataExchange/Other) |
| Domain entity files without a `TenantId` property | 76 files (mix of global catalogs like `Edition` and child tables like `InvoiceLineItem`, `DeliveryAttempt`, `AdminPasskey`) |
| `FromSql` / `Dapper` / `SqlQuery` usage | 0 occurrences (lowers raw-SQL bypass risk; 31 `ExecuteSqlRawAsync` calls are DDL/trigger/hierarchy maintenance) |
| Multi-DB mode isolation | `Database:Mode=Multi` splits databases **per module**, never per tenant — all tenants still share tables |

@callout level=warning title="Four concrete bypass paths without DB-layer RLS"
| Any missing manual `WHERE TenantId = ...` predicate after `.IgnoreQueryFilters()` leaks cross-tenant data with zero database resistance (1,002 call sites exist today). |
| Any child entity without a direct `TenantId` column is silently skipped by `BaseDbContext.ApplyTenantFilters`, as happened with `WebhookDeliveryLog` before its manual fix. |
| Because `SaveChangesAsync` does not assert `entity.TenantId == CurrentTenantId`, a handler bug copying a foreign `TenantId` writes straight into another tenant's partition. |
| Compromised credentials, a future raw-SQL analytics query, or a misconfigured background job can read every tenant in one query because the DB enforces no tenant boundary. |

## How does multi-DB RLS work across SCRIPE's 3 providers? {#multidb-rls-design}

SCRIPE supports PostgreSQL, SQL Server, and Oracle with zero provider lock-in. Implementing true defense-in-depth DB-RLS requires a shared `TenantSessionDbConnectionInterceptor` plus provider-specific policy DDL.

| Capability | PostgreSQL (Primary) | SQL Server |
| --- | --- | --- |
| Session variable | `SELECT set_config('app.current_tenant_id', @tid, true)` per transaction | `EXEC sp_set_session_context N'TenantId', @tid, @read_only = 0` |
| Policy DDL | `ALTER TABLE ... ENABLE/FORCE ROW LEVEL SECURITY` + `CREATE POLICY` | `CREATE SECURITY POLICY ... ADD FILTER/BLOCK PREDICATE` |
| Privilege prerequisite | Dedicated `NOSUPERUSER NOBYPASSRLS` app role (never `postgres`) | Non-`dbo` app login without `CONTROL` / `sysadmin` |

@callout level=note title="Oracle VPD parity & connection-pool safety"
| On Oracle, enforce row isolation via `DBMS_RLS.ADD_POLICY` (Virtual Private Database) reading `SYS_CONTEXT('SCRIPE_CTX', 'TENANT_ID')` populated in a logon/connection interceptor via `DBMS_SESSION.SET_CONTEXT`. |
| Always reset or scope tenant session state inside every transaction (`SET LOCAL` on PostgreSQL, `ConnectionReset`/command-open reset on SQL Server and Oracle) so ADO.NET connection pooling never leaks Tenant A's session context to Tenant B. |
| Provide an explicit, audited `app.rls_bypass = 'on'` (or dedicated `scripe_system` pool) strictly for pre-auth login discovery, migrations, seeders, and cross-tenant outbox workers — fail-closed (`NULL` returns 0 rows) by default. |

## What should we do next to harden SCRIPE? {#action-plan}

- [ ] **Immediate quick win (App write-guard):** Add a `TenantWriteGuardInterceptor` in `BaseDbContext.SaveChangesAsync` that rejects inserting or updating any `ITenantAwareEntity` whose `TenantId` does not match `CurrentTenantId` (unless inside an explicit `SystemTenantScope`).
- [ ] **Audit child tables:** Review the 76 domain entity files lacking `TenantId` and either denormalize `TenantId` onto tenant-owned child rows (`InvoiceLineItem`, `DeliveryAttempt`, `AdminPasskey`) or add explicit parent-navigation filters like `WebhookDeliveryLog`.
- [ ] **Split DB roles:** Create a least-privilege `scripe_app` (`NOSUPERUSER NOBYPASSRLS`) role for runtime traffic and keep `scripe_migrator` strictly for EF migrations and seeders.
- [ ] **Add `TenantSessionInterceptor` + PostgreSQL RLS first:** Ship a `DbConnectionInterceptor` / `DbTransactionInterceptor` setting transaction-local `app.current_tenant_id`, plus an idempotent `RlsPolicySeeder` (mirroring `GuardianTriggerSeeder`) with `ENABLE` + `FORCE ROW LEVEL SECURITY` across all 21 module schemas.
- [ ] **Extend to SQL Server & Oracle + CI Gate:** Mirror policies with `CREATE SECURITY POLICY` and Oracle `DBMS_RLS`. Add a `scripe arch-check` rule and live DB test proving `.IgnoreQueryFilters()` returns 0 foreign rows under `scripe_app`.

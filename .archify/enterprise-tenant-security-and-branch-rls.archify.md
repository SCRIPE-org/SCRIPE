# How SCRIPE Fixes Tenant Drill-Down Isolation, Impersonation & Branch RLS {#tenant-security-branch-rls}

Track 1 (`SCRIPE-1189`) eliminates **four root-cause session/context failures**, closes **P0 impersonation and cross-branch read exploits**, and locks the **ADR-052** roadmap for Customer Lockbox and Phase-1 `BranchId` DB-level RLS across PostgreSQL, SQL Server, and Oracle.

- Root `<TenantContextProvider>` previously stayed mounted across SPA logout while `forceLogout()` skipped `scr_tenant_ctx`, leaving stale drill-down active on re-login.
- Refreshing `/hrms` or clicking `Switch Here ->` triggered SQL 3VL `NULL = NULL` `404` lockouts on `GET /v1/auth/user/principal` without `ISovereignSelfAccountRequest` or `app.is_platform_home_actor`.
- Impersonation reloads lost `scr_active_principal_key` before `window.location.href = "/"`, kicking operators to `/login`, while `IsSystemProtectedUser` could impersonate tenant users with an 8h TTL and no target grant.
- Tracks 2-4 implement Customer Lockbox + Knock-to-Enter + Smart Four-Eyes Break-Glass, `ADR-013` M:N `BranchDepartment`, and native `(TenantId, BranchId)` DB-level RLS (`ADR-052` superseding `ADR-048` section 2.3).

@answer scope="SCRIPE Track 1 (SCRIPE-1189) · Epic SCRIPE-1188 · ADR-052 · PostgreSQL, SQL Server & Oracle"
@meta locale=en
@source adr052 title="ADR-052: 4-Plane Context Isolation, Lockbox & Phase-1 Branch DB RLS" path="docs/adr/ADR-052-branch-db-rls-and-enterprise-support-lockbox.md"
@source adr048 title="ADR-048: Line-Level Financial Scope & Coarse-RLS Placement" path="docs/adr/ADR-048-line-level-financial-scope-organization-core-enforcement-and-rls-placement.md"

## Root Causes & Track 1 Fixes {#root-causes}

@sequence id=drilldown-recovery-flow title="Fixed Logout, Reload & Switch Here Recovery"
| actor browser | Browser SPA | frontend |
| actor guard | RouteGuard & Store | frontend |
| actor api | TenantContextMiddleware | security |
| actor db | Multi-DB RLS | database |
| browser | guard | Logout / Cross-tab event |
| guard | browser | resetTenantContext() + broadcast(null) | return |
| browser | api | Reload with X-Tenant-Context |
| api | db | Set app.is_platform_home_actor=true |
| db | api | Sovereign user row (no NULL=NULL lockout) | return |
| api | browser | 200 OK Principal + isImpersonating claims | return |
| api | guard | 403 TENANT_CONTEXT_* (stale header) | security |
| guard | api | Clear context + retry home scope once | emphasis |

@steps id=drilldown-steps
| clear | Reset on Logout | `resetTenantContext()` clears React state, `sessionStorage`, and broadcasted headers on `!isAuthenticated`, `scripe:auth-logout`, and cross-tab events. | drilldown-recovery-flow | guard |
| bypass | Auth Route Bypass | `TenantContextMiddleware` skips `/auth/user/logout` and `/auth/user/refresh`, and blocks PAT or impersonating callers with `403 TENANT_CONTEXT_AUTH_METHOD_FORBIDDEN`. | drilldown-recovery-flow | api |
| rls | Platform Home Actor | `app.is_platform_home_actor`, `scripe_is_platform_home_actor`, and `IS_PLATFORM_HOME_ACTOR` prevent `NULL = NULL` lockout on sovereign `Identity` tables without touching `StrictTenant`. | drilldown-recovery-flow | db |
| retry | Recoverable Rejection | `classifyAuthSessionFailure()` classifies `TENANT_CONTEXT_*` and `MFA_ENROLLMENT_REQUIRED` as `tenant_context_rejected`, clearing context and retrying `getCurrentPrincipal()` once. | drilldown-recovery-flow | guard |

## Four Strict Context Planes (ADR-052) {#context-planes}

| Plane | Purpose & Boundary | Switcher Rule |
| --- | --- | --- |
| Plane 1: Platform | Non-PII lifecycle ops (editions, status, quotas) | Static Platform badge {good:No quick-jump} |
| Plane 2: Support Access | Customer Lockbox or Knock-to-Enter break-glass | From `Tenants -> Support Access` only {caution:No lateral hop} |
| Plane 3: Multi-Org Member | Users with `>= 2` active `TenantMembership` rows | Standing membership switcher {good:Tenant-scoped} |
| Plane 4: Operational Scope | `[Org] > [Branch] [Dept]` narrowing inside tenant | Static badge if 1 branch {good:Bound to orgScope} |

## Security Hardening Before vs After {#security-deltas}

| Control | Before Track 1 | After Track 1 (`SCRIPE-1189`) |
| --- | --- | --- |
| Impersonation grant & TTL | `IsSystemProtectedUser` bypassed grant; 8h TTL {bad:High risk} | Active `TenantContext` grant required; 60m cap {good:Zero standing} |
| `GrantOperationalScope` | Allowed during drill-down/impersonation; no cap {bad:Escalation} | Blocked in drill-down/impersonation; `<= 24h` {good:Fail-closed} |
| `GetSwitchableTenants` | Stale wildcard `ScopeGrant(all_tenants)` {bad:Over-broad} | Explicit target `TenantContext` grants only {good:Least privilege} |
| HRMS & OrgCore reads | 18 HRMS read IDORs + `GetTeamMembers` leak {bad:Cross-branch} | `HrmsBranchScopeHelper` & `OrganizationBranchScopeHelper` {good:Fail-closed} |
| Impersonation UI state | Tab-local `sessionStorage` + lost reload key {bad:Kicked to /login} | Signed server `UserResponse` claims + transition key {good:Multi-tab safe} |

## Track Roadmap & Verification {#roadmap}

@facts
| Track 1 (`SCRIPE-1189`) | P0 — Active: Session lifecycle, RLS `IsPlatformHomeActor`, impersonation/grant/PAT hardening, 18 HRMS reads & `OrgCore.GetTeamMembers` |
| Track 2 (`SCRIPE-1190`) | P1 — Customer Lockbox + Knock-to-Enter + Smart Four-Eyes + Impersonation retirement + Hard Deny-List + Kill-Switch |
| Track 3 (`SCRIPE-1191`) | P1 — `ADR-013` M:N `BranchDepartment` + Phase-1 `(TenantId, BranchId)` DB RLS (PG/SQL/Oracle) + `ODB-07/08` |
| Track 4 (`SCRIPE-1192`) | P2 — `Contacts`, `CRM`, `Analytics`, `WorkManagement`, `Communication`, `Media`, `Integrations` `TokenCeiling`, Delegated Branch Admin |

@callout level=warning title="Strict Multi-DB RLS Placement Boundary"
| `IsPlatformHomeActor` applies strictly to `HybridStrict` (`AllowSovereignHomeTenant = true`), `CrossTenantIdentity`, and `User`-rooted `ChildParentScoped` tables. It never weakens `StrictTenant` or `PlatformInfraTenantScoped` policies, and never uses `IS NOT DISTINCT FROM`. |

## Track 1 Sign-Off Checklist {#checklist}

- [ ] `Core.Application.Tests`, `Identity.Application.Tests`, `API.UnitTests`, `Hrms.Application.Tests`, and `OrganizationCore.Application.Tests` pass in Release.
- [ ] `SCRIPE-Frontend` Vitest regression suites and `scripe build frontend --strict` pass with 0 errors.
- [ ] Unmocked Playwright UAT proves logout/login clean platform, `/hrms` reload persistence, `Switch Here` recovery, impersonation banner in new tab, and Branch A vs B HRMS isolation.
- [ ] `scripe arch-check --changed --base origin/development` and `scripe db diff --all-providers` report 0 errors.
- [ ] `SCRIPE-1189` and subtasks `SCRIPE-1193..1196` move to `Code Review` only (never `Done` before merge and founder approval).

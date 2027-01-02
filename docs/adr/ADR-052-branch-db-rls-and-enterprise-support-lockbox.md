# ADR-052: 4-Plane Context Isolation, Enterprise Customer Lockbox Support Access, M:N Branch-Department Model & Hybrid Phase-1 Branch DB RLS

- **Status:** Accepted *(Partially Supersedes `ADR-048` §2.3)*
- **Date:** 2027-01-02
- **Deciders:** SCRIPE Founder & Platform Architecture Board
- **Tracking:** Epic `SCRIPE-1188` | Track 1 `SCRIPE-1189` (P0) | Track 2 `SCRIPE-1190` (P1) | Track 3 `SCRIPE-1191` (P1) | Track 4 `SCRIPE-1192` (P2)
- **Modules Affected:** `Core`, `Identity`, `OrganizationCore`, `Hrms`, `Finance`, `CatalogPricing`, `Venue`, `Academy`, `Contacts`, `CRM`, `Analytics`, `WorkManagement`, `Communication`, `Media`, `Integrations`, `SCRIPE-Frontend`
- **Supersedes:** `ADR-048` §2.3 (*Tenant-only DB RLS prohibition on pushing `BranchId` into DB predicates*) — only for Phase-1 `BranchId` native RLS; retains `ADR-048` App-PDP ownership for M:N `DepartmentId`, `SiteId`, `FacilityResourceProfileId`, and Consolidated Invoice redaction.
- **Complements:** `ADR-013`, `ADR-015`, `ADR-019`, `ADR-025`, `ADR-030`, `ADR-032`, `ADR-037`, `ADR-046`, `ADR-048`

---

## 1. Context

A comprehensive cross-stack security and architecture investigation (`SCRIPE-1188`) identified four structural root causes behind drill-down persistence across logout/login, reload fallback to `Platform` scope, `Switch Here →` logout loops, impersonation reload eviction, standing privilege risks, and uneven Branch/Department isolation:

1. **Client-Side Context Split-Brain & Auth Failure Misclassification:** `<TenantContextProvider>` remained mounted across SPA logout, `forceLogout()` omitted `scr_tenant_ctx`, `GetCurrentPrincipalQueryHandler` lacked `ISovereignSelfAccountRequest` and RLS elevation (producing SQL 3VL `NULL = NULL` `404` lockouts), and `auth-failure-classifier.ts` treated context rejections as `terminal_revoked`.
2. **Impersonation Reload & Grant Gaps:** `ImpersonationRepository` wiped `scr_active_principal_key` before full reload, impersonation state relied on tab-local `sessionStorage` instead of signed server claims, impersonation TTL reached 8 hours, and `IsSystemProtectedUser` could impersonate tenant users without an active `OperationalScopeGrant(TenantContext)`.
3. **Mixed Context Planes & Standing Vendor Access Risks:** Quick-switchers blurred Platform Control Plane, Support Break-Glass, Multi-Org Memberships, and In-Tenant Branch/Dept scoping into a single mental model without Customer Lockbox, Knock-to-Enter approval, or a hard operational deny-list.
4. **Branch/Department Drift vs. Accepted ADRs:** `ADR-013` requires Many-to-Many `BranchDepartment`, whereas code implemented 1:N (`Department.BranchId`). Only 24.9% of handlers enforced Branch scope (`Hrms` had 18 cross-branch read IDORs; `OrganizationCore.GetTeamMembers` leaked cross-branch members; `Venue` defaulted fail-open).

---

## 2. Locked Founder Decisions

### 2.1 Four Strict Context Planes (Zero Mixed Switcher)
1. **Plane 1 — Platform Control Plane:** Static Platform badge; no inline org quick-jump. Non-PII lifecycle operations (edition, status, quotas, metadata) remain available without Customer Lockbox.
2. **Plane 2 — Support Access / Break-Glass:** Entered exclusively via `Tenants → Support Access` for one target tenant at a time; lateral Tenant A → Tenant B hops are prohibited.
3. **Plane 3 — Multi-Org Membership Switcher:** Rendered only for operational users holding `>= 2` active `TenantMembership` rows.
4. **Plane 4 — In-Tenant Operational Scope Chips (`[Org] > [Branch] [Dept]`):** Narrowing filter strictly bounded by `orgScope` (static badge for single-branch users; global shell switcher delivered in Track 3, resolving `ODB-08`).

### 2.2 Customer Lockbox, Knock-to-Enter & Smart Four-Eyes Break-Glass (Track 2 — `SCRIPE-1190`)
- Supports **both** Tenant-Initiated Lockbox (6-digit PIN + time-boxed Grant) **and** Platform Knock-to-Enter (email + live SignalR modal: Approve / Deny / Kick).
- **Smart Four-Eyes:** Requires dual Platform Admin approval when `>= 2` active Platform Admins exist. Solo Platform Admin break-glass requires Passkey/MFA step-up, 15–30m read-only cap, instant tenant email with 1-click Kick-Switch, and automatic Post-Incident Review flag.
- **Session Guardrails:** Default `support_ro` (read-only), 30–60m TTL (hard max 2h for `support_rw`), 15m idle timeout, max 1 active support session per operator, Re-Sudo for RO→RW upgrade, instant email notifications on request/start/end/kick (plus target user email when user-targeted).

### 2.3 Impersonation Retirement & Hard Deny-List
- **Track 1 (`SCRIPE-1189` — P0):** Stabilizes impersonation reload/RLS bugs, caps impersonation TTL at `60m`, hydrates `IsImpersonating` / `ImpersonatorUserId` / `ImpersonationExpiresAtUtc` from signed server claims, requires active `OperationalScopeGrant(TenantContext)` even for `IsSystemProtectedUser`, blocks PAT/impersonating callers from `X-Tenant-Context`, blocks `GrantOperationalScope` during impersonation/drill-down, and caps `TenantContext` grants to `<= 24h` from home tenant admins only.
- **Track 2 (`SCRIPE-1190` — P1):** Retires full impersonation in favor of RFC 8693 `act`-attributed Scoped Support Sessions + read-only, auto-masked "View-As Permissions Preview".
- **Hard Deny-List (Track 2):** Blocks API keys / webhook secrets, payment gateways, payroll finalization, `OperationalScopeGrant` creation/extension, MFA/security mutations, and bulk exports during Support Access; removes SuperAdmin FLS bypass inside tenants; enforces dual-attribution `AuditLog`, fail-closed `GET` audit during Support, and Tenant Security Center with 1-click Kill-Switch.

### 2.4 Hybrid Gold Standard Multi-DB RLS & M:N `BranchDepartment` (Tracks 3–4 — `SCRIPE-1191`, `SCRIPE-1192`)
- **Partially Supersedes `ADR-048` §2.3:** Phase-1 pushes **`BranchId`** into native DB-level RLS across **PostgreSQL, SQL Server, and Oracle** using composite `(TenantId, BranchId)` indexes and dual-path SARGable predicates.
- **App-PDP Retains:** Multi-valued M:N `DepartmentId`, `SiteId`, `FacilityResourceProfileId`, and `ADR-048` Consolidated Invoice redaction math (`Sum(VisibleLines) + RedactedLinesAmount == Invoice.TotalAmount`).
- **Platform Home Actor RLS Contract (Track 1 `SCRIPE-1193`):** Introduces `app.is_platform_home_actor` (PG), `scripe_is_platform_home_actor` (SQL Server), and `IS_PLATFORM_HOME_ACTOR` (Oracle) scoped strictly to `HybridStrict` (`AllowSovereignHomeTenant = true`), `CrossTenantIdentity`, and `User`-rooted `ChildParentScoped` tables — never `StrictTenant` or `PlatformInfraTenantScoped`, and never using `IS NOT DISTINCT FROM`.
- **Track 3 (`SCRIPE-1191`):** Full `ADR-013` M:N `BranchDepartment` relation + `ADR-015` (no inheritance) + `ADR-030` (Draft without branch, 1+ branch to activate) + `ADR-032` (cross-BusinessUnit within tenant) + `ADR-019` (`Branch AND Department` intersection) + Strict Corporate Boundary (`BranchId IS NULL`) + `ODB-07` (`Venue` fail-closed default) + `ODB-08` (global Branch/Dept Switcher).
- **Track 4 (`SCRIPE-1192`):** Extends scope coverage to `Contacts`, `CRM`, `Analytics`, `WorkManagement`, `Communication`, `Media`, `Integrations` `TokenCeiling`, and Delegated Branch Admin in `Identity`.

---

## 3. Consequences

- **Positive:** Eliminates logout→login drill-down leakage, reload `Platform` fallback, `Switch Here →` logout loops, impersonation reload eviction, 18 HRMS cross-branch read IDORs, `OrganizationCore.GetTeamMembers` cross-branch leak, wildcard `all_tenants` drift, and standing vendor impersonation bypasses.
- **Trade-Offs:** Adding `BranchId` to DB-level RLS in Track 3 increases migration/index footprint across all 3 providers; mitigated by restricting DB RLS strictly to `(TenantId, BranchId)` composite SARGable predicates and keeping M:N `DepartmentId` + consolidated rollups in App-PDP.
- **Verification:** Enforced via automated contract tests across `Core.Application.Tests`, `Identity.Application.Tests`, `API.UnitTests`, `Hrms.Application.Tests`, `OrganizationCore.Application.Tests`, `SCRIPE-Frontend` Vitest, `scripe arch-check`, and live unmocked Playwright UAT (`SCRIPE-1189`).

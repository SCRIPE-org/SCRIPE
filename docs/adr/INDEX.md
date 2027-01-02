# SCRIPE Canonical Architecture Decision Ledger (`docs/adr/INDEX.md`)

> **Authority:** Single canonical index and persistent ledger of all SCRIPE platform Architecture Decision Records (`ADR-001` through `ADR-052`).  
> **Immutability & Supersession Law:** Architecture Decision Records are **never deleted**. When a decision evolves or is replaced, its historical entry remains intact and its status transitions explicitly to `SUPERSEDED by ADR-NNN`, `PARTIALLY SUPERSEDED by ADR-NNN`, or `ACTIVE (PROPOSED-SUPERSEDED by ADR-NNN)`.

---

## 1. Provenance Recovery & Three-Way ADR Namespace Reconciliation

On `2026-11-14` (commit `e0de1f7`), `.agents/memory/DECISION_LEDGER.md` (`ADR-001`–`ADR-040`) was inadvertently removed during workspace memory cleanup while standalone ADRs continued to be authored in separate directories. This canonical index restores **100% of `ADR-001`–`ADR-040` verbatim** from `e0de1f7~1:.agents/memory/DECISION_LEDGER.md` and permanently resolves the three-way numbering collision across the monorepo:

| Namespace Prefix | Allocated Range | Governing Scope | Collision Resolution Rule |
|---|---|---|---|
| **`ADR-NNN`** *(Platform Canonical)* | `ADR-001` – `ADR-999` | Monorepo-wide architecture, security, multi-tenancy, persistence, CQRS, UX, and cross-module contracts (`d:\01_PROJECTS\SCRIPE\docs\adr\`) | `ADR-001`–`ADR-040` retain their original IDs from `DECISION_LEDGER.md` so commit history references (`ADR-012`, `ADR-017`, `ADR-025`, `ADR-037`, `ADR-039`, `ADR-040`) never break. Standalone post-ledger ADRs are assigned `ADR-041`–`ADR-043`, and the Enterprise Authorization Remediation series reserves `ADR-044`–`ADR-046`. |
| **`ADR-VNNN`** *(Vertical Domain)* | `ADR-V001` – `ADR-V030` | Vertical domain packs (historical Football Academy OS MVP pack in `a7941ba~1:SCRIPE-Vertical/football-academy-os/mvp/01_ARCHITECTURE_DECISIONS_LOG.md` & `02_ADR_COMPENDIUM.md`) | Historical vertical `ADR-001`–`ADR-030` are re-namespaced to **`ADR-V001`–`ADR-V030`** so vertical domain decisions never collide with platform `ADR-001`–`ADR-030`. |

### Explicit Alias & Relocation Map (`ADR-039` Collision Resolution)
- **`ADR-039` (Canonical):** *Unified Transactional Idempotency & Thin Controller Standard* (`2026-11-04`, restored below from `DECISION_LEDGER.md`).
- **`ADR-041` (Re-numbered from `ADR-039-2026-11-13`):** *SCRIPE Data Exchange Studio — 3-Project `DataTransfer` Module, Cross-Module Contract Boundary, Security Controls & Dual-Mode Persistence* — full specification in [`./ADR-039-scripe-data-exchange-studio.md`](./ADR-039-scripe-data-exchange-studio.md) (retaining historical filename alias `ADR-039-scripe-data-exchange-studio.md` for link stability).
- **`ADR-042` (Registered Cross-Repo Platform ADR):** *SCRIPE Central Identity Federation & Multi-Domain Session Architecture* — full specification in `SCRIPE-Backend/docs/security/central-identity-federation/CENTRAL_FEDERATION_ARCHITECTURE_ADR.md`.
- **`ADR-043` (Registered Cross-Repo Domain ADR):** *Canonical Person Full-Name Storage for PartyKernel P1* (`2026-10-09`) — full specification in `SCRIPE-Backend/docs/ADR-PARTY-PERSON-FULL-NAME-STORAGE.md`.

---

## 2. Master Platform ADR Summary Registry (`ADR-001` – `ADR-052`)

| ID | Title | Date | Lifecycle Status | Primary Domain / Source |
|---|---|---|---|---|
| **ADR-001** | 3-Project Module Boundary | 2026-10 | `ACTIVE` | Backend Architecture (`INDEX.md` §3) |
| **ADR-002** | Zero Business Exceptions (`Result<T>` Pattern) | 2026-10 | `ACTIVE` | Backend CQRS (`INDEX.md` §3) |
| **ADR-003** | Sub-Module Structure & Zero Root Modules | 2026-10 | `ACTIVE` | Frontend Architecture (`INDEX.md` §3) |
| **ADR-004** | Centralized UI Primitives (`@core/ui/*`) | 2026-10 | `ACTIVE` | Frontend Design System (`INDEX.md` §3) |
| **ADR-005** | Multi-DB Engine Agnosticism (SQL Server, Oracle, PostgreSQL) | 2026-10 | `ACTIVE` | Multi-DB Persistence (`INDEX.md` §3) |
| **ADR-006** | OrganizationCore-Owned Branch Search Projection | 2026-10-14 | `ACTIVE` | `Core` / `OrganizationCore` (`INDEX.md` §3) |
| **ADR-007** | Conservative Search Normalization Profile Evolution | 2026-10-14 | `ACTIVE` | `Core` / `OrganizationCore` (`INDEX.md` §3) |
| **ADR-008** | Entity-Change Audit Commit Semantics | 2026-10-14 | `ACTIVE` | `Core` / `Identity` Audit (`INDEX.md` §3) |
| **ADR-009** | Default Outbox and Inbox Table Provisioning Ownership | 2026-10-16 | `SUPERSEDED by ADR-011` | `Core` Outbox (`INDEX.md` §3) |
| **ADR-010** | Preserve Identity Queue History During PostgreSQL Schema Partitioning | 2026-10-16 | `ACTIVE` | `Identity` Migrations (`INDEX.md` §3) |
| **ADR-011** | Module-Owned Outbox and Inbox Migrations | 2026-10-17 | `ACTIVE` *(Supersedes ADR-009)* | Multi-DB Outbox (`INDEX.md` §3) |
| **ADR-012** | Department Membership Does Not Imply Record Authorization | 2026-10-21 | `ACTIVE` | Org & AuthZ (`INDEX.md` §3) |
| **ADR-013** | Departments May Serve Multiple Branches | 2026-10-21 | `ACTIVE` | `OrganizationCore` (`INDEX.md` §3) |
| **ADR-014** | Branch Scope Bounds Optional Site and Resource Scope | 2026-10-22 | `ACTIVE` | Operational Scope (`INDEX.md` §3) |
| **ADR-015** | Department Branch Assignments Do Not Inherit Through the Department Tree | 2026-10-22 | `ACTIVE` | `OrganizationCore` & AuthZ (`INDEX.md` §3) |
| **ADR-016** | Child Tenant Creation Is Explicitly Entitled and Authorized | 2026-10-22 | `ACTIVE` | Multi-Tenancy & Entitlements (`INDEX.md` §3) |
| **ADR-017** | Record Owner Is Separate From Audit Creator | 2026-10-22 | `ACTIVE` *(Enforced by ADR-045)* | Domain Ownership & AuthZ (`INDEX.md` §3) |
| **ADR-018** | Tenant `MaxDepth` Is Relative to Each Tenant's Descendant Tree | 2026-10-22 | `ACTIVE` | Tenant Hierarchy (`INDEX.md` §3) |
| **ADR-019** | Combined Branch and Department Scope Requires Both Grants | 2026-10-22 | `ACTIVE` | Multi-Axis Scope (`INDEX.md` §3) |
| **ADR-020** | Optional Group-Wide Total-Descendant Quota | 2026-10-22 | `ACTIVE` | Tenant Quotas (`INDEX.md` §3) |
| **ADR-021** | Shared Tenant Quota Pools Require Explicit Root and Membership | 2026-10-22 | `ACTIVE` | Tenant Quotas (`INDEX.md` §3) |
| **ADR-022** | Shared-Pool Capacity Counts Active and Suspended Tenants | 2026-10-22 | `ACTIVE` | Tenant Lifecycle (`INDEX.md` §3) |
| **ADR-023** | Direct-Child Capacity Counts Active and Suspended Tenants | 2026-10-22 | `ACTIVE` | Tenant Lifecycle (`INDEX.md` §3) |
| **ADR-024** | Platform Defines Tenant Pools; Root Delegates Membership Changes | 2026-10-22 | `ACTIVE` | Tenant Governance (`INDEX.md` §3) |
| **ADR-025** | Administrative Inner Scopes Require Explicit Audited Grants | 2026-10-22 | `ACTIVE` *(Refined by ADR-046)* | Admin Scope & Support (`INDEX.md` §3) |
| **ADR-026** | Branchless Department-Wide Records Need an Explicit Cross-Branch Grant | 2026-10-22 | `ACTIVE` | Branch/Dept Scope (`INDEX.md` §3) |
| **ADR-027** | Membership and Scope Grants Are Independently Effective-Dated | 2026-10-22 | `ACTIVE` | Temporal AuthZ (`INDEX.md` §3) |
| **ADR-028** | Branch Grants Follow Stable Branch Identity Within a Tenant | 2026-10-22 | `ACTIVE` | Operational Scope (`INDEX.md` §3) |
| **ADR-029** | Reject Transfers Into a Full Tenant Pool | 2026-10-22 | `ACTIVE` | Tenant Quotas (`INDEX.md` §3) |
| **ADR-030** | Departments May Be Draft Without Branches but Need One to Activate | 2026-10-22 | `ACTIVE` | `OrganizationCore` (`INDEX.md` §3) |
| **ADR-031** | Branch Grants Name Existing Branches Unless Future Branches Are Explicitly Included | 2026-10-22 | `ACTIVE` | Operational Scope (`INDEX.md` §3) |
| **ADR-032** | Department Branch Assignments May Span BusinessUnits Within One Tenant | 2026-10-22 | `ACTIVE` | `OrganizationCore` (`INDEX.md` §3) |
| **ADR-033** | Team Membership Is Organizational Metadata in the First Release | 2026-10-22 | `SUPERSEDED by ADR-044` | `OrganizationCore` / `CRM` (`INDEX.md` §3, §4) |
| **ADR-034** | Branch and Department Limits Are Plan Entitlements | 2026-10-22 | `PARTIALLY SUPERSEDED by ADR-038` | `Entitlements` (`INDEX.md` §3) |
| **ADR-035** | Tenant Quota Overrides Replace Plan Caps; Group Pools Remain Separate | 2026-10-22 | `PARTIALLY SUPERSEDED by ADR-038` | `Entitlements` (`INDEX.md` §3) |
| **ADR-036** | Quota Overrides Use Explicit States (`Inherit`, `Limited`, `Unlimited`) | 2026-10-22 | `ACTIVE` *(Clarified by ADR-038)* | `Entitlements` (`INDEX.md` §3) |
| **ADR-037** | Tenantless Drill-Down Requires Protected Identity and Target Grant | 2026-10-22 | `ACTIVE` *(Enforced in P0-1 & ADR-046)* | `Host/API` & `Identity` (`INDEX.md` §3) |
| **ADR-038** | Quota Pools Are Typed by Resource | 2026-10-22 | `ACTIVE` *(Clarifies ADR-034..036)* | `Entitlements` (`INDEX.md` §3) |
| **ADR-039** | Unified Transactional Idempotency & Thin Controller Standard | 2026-11-04 | `ACTIVE` | Backend API & Idempotency (`INDEX.md` §3) |
| **ADR-040** | Monorepo-Wide Decentralized Idempotency Policy Governance & Generic Durable Receipts | 2026-11-05 | `ACTIVE` | `Core` & All Modules (`INDEX.md` §3) |
| **ADR-041** | SCRIPE Data Exchange Studio — 3-Project `DataTransfer` Module & Security Controls | 2026-11-13 | `ACTIVE` *(Extended by ADR-049; Alias: `ADR-039-scripe-data-exchange-studio.md`)* | [`./ADR-039-scripe-data-exchange-studio.md`](./ADR-039-scripe-data-exchange-studio.md) |
| **ADR-042** | SCRIPE Central Identity Federation & Multi-Domain Session Architecture | 2026-11 | `ACTIVE` | `SCRIPE-Backend/docs/security/central-identity-federation/CENTRAL_FEDERATION_ARCHITECTURE_ADR.md` |
| **ADR-043** | Canonical Person Full-Name Storage for PartyKernel P1 | 2026-10-09 | `ACTIVE` | `SCRIPE-Backend/docs/ADR-PARTY-PERSON-FULL-NAME-STORAGE.md` |
| **ADR-044** | Bound-Grant 4-Axis Enterprise Authorization, Mandatory Resource Restrictions & `D4/B-v2` | 2026-12-06 | `ACTIVE (IMPLEMENTED)` | Enterprise AuthZ Track 1–3 (`INDEX.md` §4) |
| **ADR-045** | Business Ownership (`OwnerUserId`) vs Audit Provenance (`CreatedBy`) & Dead Construct Retirement | 2026-12-06 | `ACTIVE (IMPLEMENTED)` | Enterprise AuthZ Track 1–3 (`INDEX.md` §4) |
| **ADR-046** | Six-Class Principal Privilege Charter, Customer Lockbox Support Access & Coarse-RLS / Rich-PDP Boundary | 2026-12-06 | `ACTIVE (IMPLEMENTED)` | Enterprise AuthZ Track 0–3 (`INDEX.md` §4) |
| **ADR-047** | Functional Modularity, Capability-Aware Commercial Settlement, Unified Personnel Directory & Sovereign Commercial Workspaces | 2026-12-09 | `ACTIVE` | [`./ADR-047-functional-modularity-commercial-settlement-and-capability-composability.md`](./ADR-047-functional-modularity-commercial-settlement-and-capability-composability.md) |
| **ADR-048** | Line-Level Financial Operational Scope, Redacted Consolidated Invoices, OrganizationCore Fail-Closed Enforcement & Coarse-RLS / App-PDP Placement | 2026-12-09 | `PARTIALLY SUPERSEDED by ADR-052 (§2.3)` | [`./ADR-048-line-level-financial-scope-organization-core-enforcement-and-rls-placement.md`](./ADR-048-line-level-financial-scope-organization-core-enforcement-and-rls-placement.md) |
| **ADR-049** | Unified Data Exchange, Branded Reporting & Synchronous Document Generation Architecture (`BE-046`–`BE-049`, `FE-038`) | 2026-12-11 | `ACTIVE` *(Extends ADR-041)* | [`./ADR-049-unified-data-exchange-reporting-and-document-generation.md`](./ADR-049-unified-data-exchange-reporting-and-document-generation.md) |
| **ADR-050** | Enterprise Modular Monolith Boundary Enforcement & Zero-Cycle Governance (`BE-008`, `BE-050`, `BE-051`, `FE-018`, `FE-039`–`FE-041`) | 2026-12-13 | `ACTIVE (IMPLEMENTED)` | Modular Monolith Hardening (`INDEX.md` §4) |
| **ADR-051** | Database update orchestration | 2027-01-01 | `PROPOSED` | [ADR-051](./ADR-051-database-update.md) |
| **ADR-052** | 4-Plane Context Isolation, Customer Lockbox Support Access, M:N Branch-Department & Hybrid Phase-1 Branch DB RLS | 2027-01-02 | `ACTIVE` *(Partially Supersedes ADR-048 §2.3)* | [`./ADR-052-branch-db-rls-and-enterprise-support-lockbox.md`](./ADR-052-branch-db-rls-and-enterprise-support-lockbox.md) |
| **ADR-V001..V030** | Football Academy OS MVP Domain Architecture Decisions (Vertical Pack) | 2026-10 | `HISTORICAL` *(Vertical Namespace)* | `a7941ba~1:SCRIPE-Vertical/football-academy-os/mvp/` |

---

## 3. Canonical Platform Decisions (`ADR-001` – `ADR-040`, Restored Verbatim)

### ADR-001: 3-Project Module Boundary
- **Status:** ACTIVE (`ACCEPTED`)
- **Context:** Modular monolith architecture requires clear physical separation between Domain, Application, and Persistence logic.
- **Decision:** Every backend module must consist of `Scripe.Module.{Name}.Domain`, `Scripe.Module.{Name}.Application`, and `Scripe.Module.{Name}.Infrastructure`. Cross-module references are mediated strictly through events via Outbox or public application interfaces.

### ADR-002: Zero Business Exceptions (Result Pattern)
- **Status:** ACTIVE (`ACCEPTED`)
- **Context:** Exception-based flow control degrades performance and creates unpredictable stack traces.
- **Decision:** All CQRS command and query handlers return `Result<T>` or `Result`. Never throw business exceptions (`NotFoundException`, `ValidationException`) for expected logic branches.

### ADR-003: Sub-Module Structure & Zero Root Modules
- **Status:** ACTIVE (`ACCEPTED`)
- **Context:** Next.js frontend features were previously scattered, leading to namespace collisions and locale clutter.
- **Decision:** Every feature lives in `src/modules/{module}/{sub-module}/`. The module root contains only `di.ts`, `index.ts`, and sub-modules. No root-level `src/` or `locales/` directory is permitted in a module root.

### ADR-004: Centralized UI Primitives (`@core/ui/*`)
- **Status:** ACTIVE (`ACCEPTED`)
- **Context:** Inconsistent UI controls and form inputs reduce accessibility and visual polish.
- **Decision:** Native HTML form tags (`<input>`, `<button>`, `<select>`, `<textarea>`) are forbidden in application code. All presentation code must import from `@core/ui/*`.

### ADR-005: Multi-DB Engine Agnosticism
- **Status:** ACTIVE (`ACCEPTED`)
- **Context:** SCRIPE deployments must support SQL Server, Oracle, and PostgreSQL dynamically.
- **Decision:** EF Core migrations and queries must remain 100% dialect-agnostic. No raw SQL or vendor-specific column types.

### ADR-006: OrganizationCore-Owned Branch Search Projection
- **Status:** ACTIVE (`ACCEPTED`)
- **Date:** 2026-10-14
- **Context:** The shared Core normalizer is pure logic; it does not own module data or persistence. Branch name lookup needs a persisted normalized representation to support Unicode normalization without loading an unbounded tenant data set into application memory.
- **Decision:** Core provides only the versioned normalizer. OrganizationCore owns the nullable branch search projection, provider-neutral index, write-time maintenance, tenant-filtered reads, and a platform-operator-only bounded backfill. Existing rows retain a legacy query path until the operator backfill updates them. Search normalization applies only to branch names and is not identity equality or contact-data normalization.
- **Consequences:** Schema changes are emitted for all supported providers. PostgreSQL migration/query/backfill behavior is integration-tested; SQL Server and Oracle migration generation and model snapshots are checked, but live provider execution remains a separate verification gate.

### ADR-007: Conservative Search Normalization Profile Evolution
- **Status:** ACTIVE (`ACCEPTED`)
- **Date:** 2026-10-14
- **Context:** Profile 1 folds Arabic Alef Maqsura (ى) into Ya (ي). The shared-search acceptance policy requires preserving this distinction by default, while existing persisted profile-1 keys must remain searchable during a rolling upgrade.
- **Decision:** Make profile 2 current and preserve profile 1's historical output exactly. New writes and the bounded branch backfill write profile 2. OrganizationCore search dual-reads profile-1 normalized keys and profile-2 keys until backfill completes. Profile 2 preserves Alef Maqsura; neither profile changes phone, email, legal identifiers, or identity equality.
- **Consequences:** The existing branch projection schema remains unchanged. PostgreSQL integration tests verify profile-2 backfill and profile-1 dual-read during the transition. Existing profile-1 data remains compatible until manually backfilled.

### ADR-008: Entity-Change Audit Commit Semantics
- **Status:** ACTIVE (`ACCEPTED`)
- **Date:** 2026-10-14
- **Context:** The shared save interceptor previously wrote to the Identity audit store before the owning module save completed. A failed save or an enclosing transaction rollback could therefore leave an audit record for a mutation that never committed; retrying could emit duplicates.
- **Decision:** Capture redacted entity-change snapshots during `SavingChanges`, coalesce snapshots by tracked entity across failed saves, publish them only after the owning database transaction commits, and discard them when that transaction rolls back. Keep business persistence and the audit store owned by their respective contexts; do not claim a cross-database atomic transaction.
- **Consequences:** PostgreSQL acceptance verifies failed-save retry coalescing and explicit commit/rollback behavior. Audit writes remain best-effort after business commit because the current `IAuditService` swallows target-store failures; durable recovery through an outbox consumer and inbox deduplication remains a separate unresolved acceptance gate.

### ADR-009: Default Outbox and Inbox Table Provisioning Ownership
- **Status:** SUPERSEDED by ADR-011
- **Date:** 2026-10-16
- **Context:** Module migration snapshots exclude Core outbox and inbox tables, while `BaseDbContext` reported every context as owning their migrations. `OutboxTableInitializer` therefore skipped table provisioning for ordinary module contexts.
- **Decision:** Exclude the shared Core outbox/inbox tables from module EF migrations by default. `OutboxTableInitializer` provisions them idempotently for each registered context using the existing provider-aware SQL. A context may explicitly opt into EF migration ownership; the initializer skips only opted-in contexts.
- **Consequences:** Table provisioning remains Core infrastructure while persisted messages remain scoped to each module context. PostgreSQL, SQL Server, and Oracle runtime verification remains required; Core/unit coverage alone does not close provider acceptance gates.

### ADR-010: Preserve Identity Queue History During PostgreSQL Schema Partitioning
- **Status:** ACTIVE (`ACCEPTED`)
- **Date:** 2026-10-16
- **Context:** PostgreSQL Identity historically created its outbox and inbox tables in `public`. The current model and Core initializer use the `identity` schema; creating empty destination tables can hide pending events and consumer deduplication history.
- **Decision:** The PostgreSQL Identity migration transfers the legacy tables and their rows into `identity`. When both schemas contain tables, it merges non-conflicting rows, rejects differing outbox payloads with the same ID, and removes the legacy source only after successful verification. A rollback moves the active tables back only when the legacy destination is absent.
- **Consequences:** A conflicting duplicate outbox ID blocks migration for explicit reconciliation. PostgreSQL execution remains an acceptance gate; SQL Server and Oracle have separate migration ownership and are not changed by this PostgreSQL-only migration.

### ADR-011: Module-Owned Outbox and Inbox Migrations
- **Status:** ACTIVE (`ACCEPTED` — Supersedes ADR-009)
- **Date:** 2026-10-17
- **Owner decision:** The owner explicitly selected superseding ADR-009 in favor of the repository's module-owned migration rule.
- **Context:** Each module persists its own outbox and inbox rows in its own schema and transaction. The prior default delegated schema creation to a Core startup initializer, conflicting with the repository rule that every module context owns and migrates these tables. It also left Finance PostgreSQL acceptance unable to find its outbox and inbox tables.
- **Decision:** Each module's own provider migration set is the authoritative schema owner for its outbox and inbox tables. Core continues to supply shared message entities, mapping configuration, event capture, and processing abstractions; it does not own module schema creation. A module context must not exclude its outbox/inbox tables from migrations. Generate schema changes only through `scripe db add-migration`, inspect generated `Up`/`Down`, and apply them through the established migration workflow. Existing queue rows must be preserved when tables move or are introduced.
- **Consequences:** This aligns with the root backend architecture rule and keeps business writes and outbox rows in the same module transaction. Any module whose historical migrations excluded these tables still requires a generated, reviewed migration and provider-specific acceptance before its schema is considered complete. SQL Server and Oracle remain separately verified gates. Core's initializer may not be relied on as production schema provisioning.
- **Evidence:** [EF Core schema management](https://learn.microsoft.com/en-us/ef/core/managing-schemas/) describes migrations as the incremental schema source of truth; [EF Core migrations](https://learn.microsoft.com/en-us/ef/core/managing-schemas/migrations/) documents migration exclusions for tables managed by another context; [Microsoft's CQRS guidance](https://learn.microsoft.com/en-us/azure/architecture/patterns/cqrs) calls for persisting business state and events atomically through the transactional outbox pattern.

### ADR-012: Department Membership Does Not Imply Record Authorization
- **Status:** ACTIVE (`ACCEPTED`)
- **Date:** 2026-10-21
- **Owner decision:** The product owner selected separate Department membership and record-access controls during the tenant/branch/department scoping brainstorm.
- **Context:** Staff can belong to functional Departments and may work across several Branches. Treating membership as automatic authorization would make employee assignment changes silently widen access to records, and would conflate organizational identity with permission scope.
- **Decision:** Department membership alone does not authorize reading or changing Department-owned records. Record authorization is granted separately through role/permission assignments and server-resolved tenant/branch/department scopes. Role templates may intentionally provision membership and access together, but they remain independently revocable and auditable.
- **Consequences:** Backend policy must not infer a record grant from a `DepartmentId` membership claim. Membership changes must not silently widen access. The UI should explain membership separately from permissions, and tests must prove that membership without an applicable record grant is denied. This decision does not yet settle Department-to-Branch cardinality or whether child Departments inherit Branch assignments.

### ADR-013: Departments May Serve Multiple Branches
- **Status:** ACTIVE (`ACCEPTED`)
- **Date:** 2026-10-21
- **Owner decision:** The product owner selected multiple explicit Branch assignments for a canonical tenant Department during the organization-scope brainstorm.
- **Context:** Functional departments such as Finance and HR may serve several operating locations, while some departments are local to one branch. Requiring a single Branch on each Department duplicates shared functions and complicates consolidated reporting.
- **Decision:** A Department is owned by one Tenant and may be explicitly assigned to one or more Branches in that same Tenant. The Department-to-Branch relationship is many-to-many, represented with an explicit tenant-scoped assignment. A record combining Branch and Department scope must reference a valid assignment. Assignment alone does not grant data access; ADR-012 keeps membership separate from record authorization.
- **Consequences:** The owner confirms there is no database or persisted data. Build the final Department-to-Branch assignment relation directly in the normal fresh-schema migration chain; no production backfill or rolling compatibility window is required under this premise. Create/update commands must validate both endpoints belong to the same tenant. Cross-branch access remains controlled by explicit grants. ADR-015 resolves inheritance: each Department receives only its own explicit Branch assignments.

### ADR-014: Branch Scope Bounds Optional Site and Resource Scope
- **Status:** ACTIVE (`ACCEPTED`)
- **Date:** 2026-10-22
- **Owner decision:** The product owner selected Branch grants as the outer operational boundary, with narrower Site/Facility/resource grants available to restrict a role further.
- **Context:** Branch is an operational subdivision; Site/Location and Facility/BookableResource represent physical places and capacity-bearing assets. Requiring every user to carry a Site grant would complicate ordinary branch operations, while allowing a branch selection to authorize another branch would weaken isolation.
- **Decision:** A Branch-scoped grant authorizes eligible operations within that Branch. A role or operation may add narrower Site, Facility, or Resource scope to limit access further. A narrower grant never expands beyond the actor's authorized Branch set. Selecting a Branch, Site, or Resource in a client or request does not itself grant access; the backend resolves and enforces the actor's applicable grants.
- **Consequences:** Each module must declare whether a record is tenant-, branch-, site-, facility-, or resource-scoped and validate related IDs against the same tenant and authorized branch. Tests must cover branch boundary denial, optional narrower-scope restriction, cross-branch resources, stale active context, and bulk/search/export paths. The exact default behavior for a role with a Branch grant and no narrower grant is to permit eligible records throughout that Branch; a configured narrower grant limits it.

### ADR-015: Department Branch Assignments Do Not Inherit Through the Department Tree
- **Status:** ACTIVE (`ACCEPTED`)
- **Date:** 2026-10-22
- **Owner decision:** The product owner selected explicit Branch assignments per Department and rejected automatic inheritance from a parent Department.
- **Context:** Department hierarchy supports organization charts and reporting, but using parent-child structure as an implicit access rule can silently widen or change scope when the organization tree is edited.
- **Decision:** Each Department's Branch coverage is determined only by its explicit tenant-scoped Department-to-Branch assignments. A child Department receives no Branch coverage from its parent. Any copy or bulk assignment workflow must be an explicit authorized operation that validates tenant and Branch ownership and records an audit event.
- **Consequences:** Org-tree moves do not change data access. Assignment changes and bulk copies must be audited and tested for stale grants, mismatched Branch/Department records, and cross-tenant IDs. ADR-013 remains the cardinality decision; this ADR defines inheritance semantics.

### ADR-016: Child Tenant Creation Is Explicitly Entitled and Authorized
- **Status:** ACTIVE (`ACCEPTED`)
- **Date:** 2026-10-22
- **Owner decision:** The product owner selected disabled-by-default child-tenant creation; it is enabled only by explicit tenant entitlement and permission, with direct-child and hierarchy-depth limits.
- **Context:** The master blueprint permits parent/child tenants for controlled groups, franchises, holdings, federations, or managed networks that need independent workspaces and central governance. It prohibits using child tenants as a shortcut for branches, customers, venues, or programs, and parent access to children is not automatic.
- **Decision:** A tenant can create child tenants only when the capability is explicitly enabled for that tenant and the actor has the required permission. Every create must pass the effective maximum direct-child count and maximum hierarchy depth. No child inherits child-creation capability or cross-tenant access merely by being a child; each must receive its own explicit entitlement and grants.
- **Consequences:** Keep direct-child and depth limits as distinct quotas. Resolve the effective entitlement and permission server-side; fail closed when the entitlement decision is unavailable or ambiguous. Enforce quota reservations atomically under concurrent creates and audit parent, child, actor, entitlement, and resulting limits. Branches and Departments never consume child-tenant quota. Existing code has direct-child/depth limits and tenant creation checks, but the separate explicit capability and fail-closed semantics require verification and may need implementation work.

### ADR-017: Record Owner Is Separate From Audit Creator
- **Status:** ACTIVE (`ACCEPTED` — Enforced & Extended by Reserved ADR-045)
- **Date:** 2026-10-22
- **Owner decision:** The product owner selected a separate assigned `OwnerId`/`AssigneeId` for `OwnerOnly` access; `CreatedBy` remains immutable audit attribution.
- **Context:** A record may be created by one person and later assigned or reassigned to another. Using the creator audit field as a row-security owner makes reassignment impossible without corrupting audit history and confuses "who created this" with "who currently owns this work."
- **Decision:** Owner-scoped authorization uses an explicit business owner/assignee field on entities that opt into owner scope. `CreatedBy` records the actor who created the entity and is not changed by reassignment. Ownership grants may combine with tenant, Branch, Department, Site/Resource scopes; the specific combination is declared per entity/policy. An unassigned owner does not match an ordinary user. Reassignment requires an authorized command and records the before/after owner in the audit trail.
- **Consequences:** Replace the generic `IOwnerScopedEntity.CreatedBy` contract with a typed owner/assignee reference or entity-specific policy. Codegen/Studio must require an explicit owner field before offering `OwnerOnly`. Tests cover initial assignment, reassignment, creator-vs-owner separation, null owner denial, revocation, and combinations with other scope dimensions. Existing generic filters that compare `CreatedBy` do not meet this decision.

### ADR-018: Tenant MaxDepth Is Relative to Each Tenant's Descendant Tree
- **Status:** ACTIVE (`ACCEPTED`)
- **Date:** 2026-10-22
- **Owner decision:** The product owner selected a tenant-relative maximum depth, with a separate platform-wide hard cap.
- **Context:** The current create handler compares the new tenant's absolute `HierarchyLevel` to the immediate parent's `Tenancy.MaxDepth`. This makes the same plan permit a different number of levels depending on where the parent sits in the platform tree and conflates a tenant's own hierarchy allowance with global safety limits.
- **Decision:** `Tenancy.MaxDepth` means the maximum number of descendant levels below the tenant whose entitlement is being evaluated. A tenant may create a child only when it has its own explicit child-tenant entitlement and permission; every ancestor's configured descendant-depth ceiling must also remain unexceeded. The platform enforces a separate hard maximum absolute hierarchy level as a safety ceiling. `Tenancy.MaxDirectChildren` remains a separate immediate-child count quota.
- **Consequences:** On tenant creation, resolve the actual ancestor chain and compare the proposed child's relative depth against each applicable tenant ceiling, while separately checking platform absolute depth. Missing/failed entitlement state denies creation. Tests must cover identical tenant plans at different absolute levels, nested per-tenant ceilings, direct-child vs depth boundaries, platform hard cap, and concurrent quota-edge creates. Existing code uses the absolute new `HierarchyLevel` against the parent limit and therefore does not implement this decision.

### ADR-019: Combined Branch and Department Scope Requires Both Grants
- **Status:** ACTIVE (`ACCEPTED`)
- **Date:** 2026-10-22
- **Owner decision:** The product owner selected intersection semantics for records carrying both `BranchId` and `DepartmentId`.
- **Context:** Branch limits the operational/geographic area; Department limits the functional/cost-center area. Department-to-Branch assignment validates that the pair is meaningful, but the assignment itself is not an actor grant.
- **Decision:** A record with both `BranchId` and `DepartmentId` is accessible only when the actor has the required permission and authorized scope grants for both the Branch and the Department, the pair is explicitly assigned in the same tenant, and the mandatory `TenantId` fence passes. Grants on either dimension alone are insufficient. A role template may provision both grants explicitly, subject to grantor authority and independent revocation.
- **Consequences:** Backend scope policy must union the actor's active grants within each dimension, then compose every dimension required by the entity with logical `AND`, not `OR`. Lists, direct-ID reads, writes, search, exports, bulk operations, jobs, caches and generated filters must use the same rule. Tests must prove Branch-only denial, Department-only denial, both-grants success, invalid pair denial, cross-tenant denial, and independent revocation of either grant.

### ADR-020: Optional Group-Wide Total-Descendant Quota
- **Status:** ACTIVE (`ACCEPTED`)
- **Date:** 2026-10-22
- **Owner decision:** The product owner selected an optional total-descendant cap/shared tenant pool in addition to direct-child and depth limits.
- **Context:** A direct-child cap controls immediate provisioning by one tenant; `MaxDepth` controls tree shape. Neither caps the total number of independently governed workspaces across a tenant network.
- **Decision:** SCRIPE may provision a separately named, explicitly entitled group-wide total-descendant quota. It is independent of `Tenancy.MaxDirectChildren` and `Tenancy.MaxDepth`; no shared pool is assumed when it is absent. A pool cap does not grant child-creation permission or cross-tenant data access.
- **Consequences:** ADR-021 through ADR-024 resolve pool ownership, explicit membership, lifecycle counting, and delegated member management: a designated root owns the pool, only explicitly enrolled tenants count, active+suspended tenants consume slots, and the root may delegate member changes. Implementation still requires atomic reservation/commit/release shared across enrolled descendants; a count-then-create check is insufficient under concurrent creates. The existing `Identity.TotalTenantPool` naming is not proof this decision is implemented.

### ADR-021: Shared Tenant Quota Pools Require Explicit Root and Membership
- **Status:** ACTIVE (`ACCEPTED`)
- **Date:** 2026-10-22
- **Owner decision:** The product owner selected an explicitly designated tenant-group root and explicit pool membership. Parent/child links alone do not share quota or grant access.
- **Context:** A tenant hierarchy describes organizational relationships. A shared capacity pool is a separate commercial entitlement boundary and must not be inferred from hierarchy ancestry.
- **Decision:** An optional total-descendant quota belongs to a designated pool root. Only tenants explicitly enrolled in that pool contribute to or consume its capacity. Pool membership grants no data access, child-creation permission, or authority over member tenants. Membership and root changes require authorized, audited operations and must preserve quota invariants.
- **Consequences:** Model the pool root and membership explicitly, validate membership in the same platform/tenant group, and reserve shared capacity atomically at the pool level as part of child creation. ADR-022 through ADR-024 and ADR-029 resolve lifecycle, governance, and full-destination transfer policy. Transfer reservation recovery still requires explicit operational handling. Existing `Identity.TotalTenantPool` counters are not sufficient: current create flow does not reserve from the pool, root assignment does not consistently identify a designated root, and per-tenant counter updates do not serialize shared-pool capacity.

### ADR-022: Shared-Pool Capacity Counts Active and Suspended Tenants
- **Status:** ACTIVE (`ACCEPTED`)
- **Date:** 2026-10-22
- **Owner decision:** The product owner selected active and suspended tenants as capacity-consuming; a successfully soft-deleted tenant releases its shared-pool slot, and restore must reserve a slot again.
- **Context:** Suspension preserves a tenant workspace and its data, while soft deletion is the lifecycle transition that removes it from active capacity. Counting policy must be consistent across reservation, deletion, restore, reconciliation, and quota previews.
- **Decision:** Pool usage includes active and suspended enrolled tenants. A tenant releases its pool capacity only after its soft deletion succeeds. Restoring a tenant must atomically reserve capacity before restoration; if capacity is unavailable, restore is denied or requires an explicit authorized capacity change. Cascaded deletion releases each enrolled descendant's pool usage exactly once, with idempotent retries.
- **Consequences:** Tenant lifecycle commands and pool counters need transactional or outbox-backed idempotent updates, reconciliation against authoritative tenant status and explicit pool membership, and tests for suspend/resume, delete/restore at a full pool, cascade deletion, retries, and concurrent restore/create. ADR-023 separately resolves direct-child lifecycle counting; it also requires tests and implementation rather than relying on this pool policy.

### ADR-023: Direct-Child Capacity Counts Active and Suspended Tenants
- **Status:** ACTIVE (`ACCEPTED`)
- **Date:** 2026-10-22
- **Owner decision:** The product owner selected active and suspended children as capacity-consuming; soft-deleted children release a direct-child slot, and restore must reserve again.
- **Context:** The direct-child limit protects each parent tenant from provisioning beyond its entitlement. Its lifecycle must match the tenant state users see and support deletion, restoration, and cascades consistently.
- **Decision:** Count active and suspended direct children. Release one slot only after a child is successfully soft-deleted. Restoration must atomically reserve the parent's direct-child slot before clearing deletion; deny restore if the cap is full unless capacity is explicitly changed. A cascade releases each affected parent-child edge exactly once.
- **Consequences:** `CountChildrenAsync` must exclude soft-deleted rows. Child creation and restore must use atomic reservations rather than count-then-create alone. Deletion/cascade and rollback must update counters idempotently and reconcile with authoritative non-deleted tenant rows. Tests cover status transitions, full-cap restores, nested cascades, concurrent creates/restores, and retries. Current counting includes soft-deleted children and cascade deletion decrements only the top-level target's parent counter, so existing behavior is misaligned.

### ADR-024: Platform Defines Tenant Pools; Root Delegates Membership Changes
- **Status:** ACTIVE (`ACCEPTED`)
- **Date:** 2026-10-22
- **Owner decision:** Platform authority defines the pool root and capacity; the root may delegate member changes to a group administrator.
- **Context:** Pool configuration changes commercial capacity boundaries. Tenant-group operators need practical member administration without gaining platform billing authority or cross-tenant data access.
- **Decision:** A platform billing/platform administrator designates the pool root and total-descendant cap. The root may delegate explicit pool-member add/remove operations to an authorized group administrator through a dedicated permission. The pool manager may enroll only eligible tenants and cannot change the pool root/cap or enroll their own tenant without explicit authority. Every membership change records actor, pool, member, prior/new state, reason, and timestamp. Pool membership does not grant record access, child-creation permission, or general authority over member tenants.
- **Consequences:** Separate platform-only pool configuration permissions from root-delegated member-management permission; validate the target tenant's eligibility and conflicts; audit and reconcile membership changes; prevent privilege amplification through role scope overrides. Add tests for platform root/cap changes, valid delegated enrollment/removal, unauthorized self-enrollment, out-of-group tenant rejection, delegated grantor ceilings, and no access/creation authority from membership.

### ADR-025: Administrative Inner Scopes Require Explicit Audited Grants
- **Status:** ACTIVE (`ACCEPTED` — Refined by Reserved ADR-046)
- **Date:** 2026-10-22
- **Owner decision:** The product owner selected explicit audited scope grants for tenant administrators rather than automatic Branch/Department/Owner bypass.
- **Context:** The generic row-filter helper currently bypasses Department and Owner comparisons for SuperAdmin roles. That role-based shortcut obscures which data scope was granted and makes administrative status itself an authorization exception.
- **Decision:** Tenant administrator status alone does not bypass Branch, Department, or Owner scope. An administrator must hold an explicit, auditable grant for each required inner-scope dimension, bounded by the actor's `TenantId`; the grant provides scope only and does not replace the action permission. `TenantId` remains mandatory and cannot be bypassed. Platform support access uses a separate expiring elevation bound to a target `TenantId`, with actor, purpose/reason, scope, expiry, and immutable audit evidence; it is not a tenant role or a global filter bypass.
- **Consequences:** Replace generic `IsSuperAdmin` row-filter exceptions with server-resolved scope grants and deny when a required grant is absent or expired. Define delegated grant ceilings, revocation and cache invalidation, and audit all administrative scope changes and support elevations. Tests must prove tenant-admin denial without the relevant grant, explicit-grant success within the tenant, denial across tenants, independent action-permission checks, expiry/revocation, and no access from role labels alone.

### ADR-026: Branchless Department-Wide Records Need an Explicit Cross-Branch Grant
- **Status:** ACTIVE (`ACCEPTED`)
- **Date:** 2026-10-22
- **Owner decision:** The product owner selected `BranchId` as required for operational rows and a separate grant for genuinely department-wide data.
- **Context:** A Department may be explicitly assigned to several Branches. If a `DepartmentId`-only record is treated as accessible through the ordinary Department grant, an actor may see functional data across branches without Branch grants. Department-to-Branch assignment describes organizational validity; it does not resolve this authorization ambiguity.
- **Decision:** Every operationally branch-varying row must carry `BranchId` and is authorized against both Branch and Department grants when both dimensions are declared. A branchless Department-scoped row is valid only when its entity policy explicitly declares it department-wide; reading or changing it requires the ordinary Department grant, the action permission, `TenantId` isolation, and a separate explicit cross-Branch Department grant. The grant is limited to that Department and its current same-tenant Branch assignments; assignment or UI context alone never supplies it.
- **Consequences:** Encode branch-required versus department-wide semantics in entity policy and generation metadata; reject branchless operational writes; validate the cross-Branch grant and Department assignments server-side on every use. Assignment removal, branch moves, grant revocation, and tenant changes must deny newly invalid access and invalidate caches. Tests cover branch-required validation, partial Branch grants, department-wide reads with/without the cross-Branch grant, same-tenant assignment changes, revocation, and cross-tenant denial.

### ADR-027: Membership and Scope Grants Are Independently Effective-Dated
- **Status:** ACTIVE (`ACCEPTED`)
- **Date:** 2026-10-22
- **Owner decision:** The product owner selected independently effective-dated Department membership and access grants, including temporary acting assignments.
- **Context:** Department membership and data authorization are separate controls. Temporary coverage, transfers, leave and end-dated assignments need predictable activation and expiry without turning membership changes into implicit access grants.
- **Decision:** Department memberships and authorization grants (including Branch, Department-wide, Owner and administrative all-scope grants) carry independent UTC validity windows. Evaluate each window using server time and a documented half-open interval `[ValidFromUtc, ValidUntilUtc)`; a missing end means no scheduled expiry, not irrevocability. An acting assignment is an explicit scoped grant with its own action set, reason, grantor and expiry. Department membership alone still grants no data access, and no assignment inherits scope from a parent Department or Branch. Explicit revocation takes effect immediately, regardless of scheduled expiry.
- **Consequences:** Resolve active grants per request or through a cache that is versioned and invalidated on grant changes and expiry. Audit creation, activation, extension, revocation and expiry; constrain a grantor to the scope and time period they may delegate. Tests cover before/start/end boundaries, independent membership/grant windows, temporary acting access, immediate revocation, stale-cache denial, and `TenantId`/Branch/Department intersections.

### ADR-028: Branch Grants Follow Stable Branch Identity Within a Tenant
- **Status:** ACTIVE (`ACCEPTED`)
- **Date:** 2026-10-22
- **Owner decision:** The product owner selected stable Branch-ID grants that follow a Branch when it moves between BusinessUnits within the same tenant.
- **Context:** Branch membership is an explicit authorization scope; BusinessUnit hierarchy changes must not silently create access to sibling or neighboring Branches. The current Branch update path changes `BusinessUnitId` without emitting an organization-move event.
- **Decision:** A Branch grant targets the stable Branch ID and remains attached to that Branch across a BusinessUnit move within the same `TenantId`. The move is separately permission-gated and audited with before/after BusinessUnit and lineage; it does not create grants to any other Branch. A cross-tenant transfer is a distinct privileged operation that requires explicit revalidation and authorization of the Branch, its records, assignments and grants; same-tenant grant continuity does not apply. Any now-invalid Department/Branch assignment is denied immediately.
- **Consequences:** Publish an outbox-backed move event, update lineage, invalidate authorization/cache snapshots, and reconcile dependent references. Test grant continuity for the moved Branch, denial for adjacent Branches, assignment invalidation, idempotent event recovery, and cross-tenant transfer reauthorization.

### ADR-029: Reject Transfers Into a Full Tenant Pool
- **Status:** ACTIVE (`ACCEPTED`)
- **Date:** 2026-10-22
- **Owner decision:** The product owner selected rejection while preserving the tenant's current pool membership.
- **Context:** Moving an explicitly enrolled tenant between descendant pools must not create temporary over-capacity or leave the tenant detached when destination capacity is unavailable.
- **Decision:** Reserve destination capacity before changing membership or releasing source capacity. If the destination has no available slot, reject the transfer and leave source membership unchanged. Never permit temporary over-capacity. A capacity increase must be an explicit authorized action before retrying the transfer.
- **Consequences:** Implement transfer as an idempotent reserve/commit/release workflow with compensation for failed commits and recovery for interrupted operations. Where Identity and Entitlements use separate databases, coordinate through outbox-backed commands/events rather than cross-module transactions or physical foreign keys. Reconcile against authoritative pool membership and tenant lifecycle state. Test full-destination rejection, source-membership preservation, destination reservation release on failure, concurrent final-slot transfers, retry safety, and successful transfer after capacity is raised.

### ADR-030: Departments May Be Draft Without Branches but Need One to Activate
- **Status:** ACTIVE (`ACCEPTED`)
- **Date:** 2026-10-22
- **Owner decision:** The product owner selected Draft/setup without Branch assignments, with at least one valid Branch assignment required before activation.
- **Context:** Departments have explicit per-Department Branch assignments and do not inherit assignments from parent Departments. Requiring a Branch at creation makes initial setup order-dependent, while allowing an Active Department with no Branch creates an unscoped operational unit.
- **Decision:** A Department may remain in Draft/setup with zero Branch assignments, but Draft status grants no operational data access and cannot authorize operational rows. Transition to Active requires at least one valid, same-tenant Branch assignment. Department-wide branchless records still require the entity policy and separate cross-Branch grant in ADR-026.
- **Consequences:** Add or formalize Department lifecycle state and enforce the activation precondition in backend commands and UI/API validation. Removing the last Branch assignment from an Active Department must be rejected unless the same audited operation first moves it to a non-operational state. Recheck status and assignments when granting scope and validating operational writes. Test empty Draft, activation with valid/invalid Branches, last-assignment removal, assignment revocation, and denial for Draft Departments.

### ADR-031: Branch Grants Name Existing Branches Unless Future Branches Are Explicitly Included
- **Status:** ACTIVE (`ACCEPTED`)
- **Date:** 2026-10-22
- **Owner decision:** The product owner asked us to select and record the best option for a greenfield system with no production data or database.
- **Context:** A broad grant that automatically expands when a tenant creates a Branch can silently widen operational access. Existing Branch assignments and authority over future organization changes are separate powers.
- **Decision:** A Branch grant covers the explicit stable Branch IDs recorded when the grant is made. It does not cover Branches created later. A separate, clearly named, permission-gated and audited grant may authorize current-and-future Branches within a defined same-tenant boundary. It must not derive from BusinessUnit ancestry, tenant hierarchy, Department membership, or a UI selector. The future-Branch grant is independently effective-dated and revocable.
- **Consequences:** Represent enumerated Branch grants and future-Branch grants as distinct authorization modes, with grantor ceiling validation and immutable audit history. On Branch creation, do not mutate enumerated grants; resolve future-Branch grants only inside their declared tenant boundary and invalidate/version affected authorization snapshots. Test Branch creation after grant, future grant expiry/revocation, grantor scope ceiling, cross-tenant denial, and BusinessUnit moves.

### ADR-032: Department Branch Assignments May Span BusinessUnits Within One Tenant
- **Status:** ACTIVE (`ACCEPTED`)
- **Date:** 2026-10-22
- **Owner decision:** The owner delegated this boundary to the architecture recommendation, noting the system is greenfield with no production database or data.
- **Context:** A shared Finance, HR, or other functional Department may serve Branches organized under different BusinessUnits. The blueprints do not define Department-to-BusinessUnit cardinality, and BusinessUnit ancestry is not an authorization grant.
- **Decision:** A Department may have explicit assignments to any valid Branch within its own `TenantId`, including Branches under different BusinessUnits. Each assignment is validated against the same tenant and recorded as an auditable relationship. BusinessUnit membership, ancestry, or movement never creates or removes Branch access implicitly; the existing explicit Branch grant rules remain authoritative. Child Departments still have their own explicit assignments.
- **Consequences:** Do not add a same-BusinessUnit constraint to the Department-Branch assignment. Validate tenant equality, Department lifecycle, and Branch lifecycle on assignment and use; audit assignment changes and invalidate affected authorization state. Test cross-BusinessUnit assignment within one tenant, cross-tenant rejection, branch moves, Department reassignment/removal, and branch-plus-department grant intersection.

### ADR-033: Team Membership Is Organizational Metadata in the First Release
- **Status:** ACTIVE (`ACCEPTED` — `PROPOSED-SUPERSEDED by ADR-044` for Track 1–3 `OrganizationCore.TeamMembership` & `D4/B-v2`)
- **Date:** 2026-10-22
- **Owner decision:** The product owner selected metadata-only Team membership for the greenfield first release.
- **Context:** Team exists beneath Department in OrganizationCore, but making it an access dimension immediately would add another independent grant, assignment, lifecycle, API, UI, cache, and test surface. Department membership itself is already explicitly separate from data authorization.
- **Decision:** Team membership and hierarchy describe organizational structure and collaboration only. They do not automatically grant access to Team rows, parent Department records, Branches, or any other data. The first-release scope evaluator does not treat Team membership as an authorization grant. If a future feature needs Team-owned data, add an explicit typed Team scope and grant policy as a separately reviewed capability, still intersected with `TenantId` and any required Branch/Department grants.
- **Consequences:** Do not infer privileges from Team membership or parent Department assignment. Keep current Team CRUD permissions distinct from record-scope grants. Test that Team membership alone grants no operational access; future Team-scoped feature requests must introduce explicit server-side grant evaluation, auditing, effective dates, cache invalidation, and generated/runtime coverage before Studio exposes the option. *(Note: Reserved `ADR-044` satisfies this exact future-capability gate by introducing typed `OrganizationCore.TeamMembership` paired with explicit `RecordScope = team | managed_teams` rather than implicit membership-based elevation.)*

### ADR-034: Branch and Department Limits Are Plan Entitlements
- **Status:** PARTIALLY SUPERSEDED by ADR-038
- **Date:** 2026-10-22
- **Owner decision:** The product owner selected plan-based entitlements without universal hardcoded numeric caps for the greenfield release.
- **Context:** Branch and Department capacity is commercial policy and can vary by edition or negotiated plan. The reviewed blueprints do not prescribe one numeric limit that fits every tenant.
- **Decision:** Resolve Branch and Department limits from the tenant's effective plan entitlements. Do not hardcode one universal numeric cap in domain logic or use an undocumented fallback as a limit. Exact per-plan values remain a product/pricing configuration decision. Keep quota enforcement atomic and fail closed when the effective entitlement is missing or invalid; unlimited behavior must be explicit.
- **Consequences:** Count Branch and Department resources under separately named per-tenant entitlement keys; count a Department once regardless of how many Branches it is assigned to. Do not apply the descendant-tenant pool to Branch or Department capacity. Keep tenant overrides and effective plan values inspectable. Do not add an assignment-edge cap or shared Branch/Department pool in the first release without a separate product decision and capacity evidence. Test zero, finite, explicit-unlimited, missing/invalid values, downgrade overflow, restoration, and concurrent create races.

### ADR-035: Tenant Quota Overrides Replace Plan Caps; Group Pools Remain Separate
- **Status:** PARTIALLY SUPERSEDED by ADR-038
- **Date:** 2026-10-22
- **Owner decision:** An explicit tenant-specific cap replaces that tenant's plan cap. The original group-pool relationship is clarified by ADR-038.
- **Context:** ADR-034 selects plan entitlements as the default quota basis, while ADR-021 establishes a separately designated and explicitly enrolled shared pool. Without precedence, an override could ambiguously cap or enlarge plan usage and could accidentally bypass group capacity.
- **Decision:** For each Branch or Department quota dimension, use the tenant-specific override when one is explicitly configured; otherwise use the effective plan entitlement. The descendant-tenant pool is a separate quota dimension and does not cap Branch or Department counts. A tenant override replaces only its own resource's plan cap; it has no effect on descendant-tenant pool membership or capacity.
- **Consequences:** Document how unset, zero, finite, and explicit-unlimited override values are represented; absence must mean "inherit plan," not "unlimited." Enforce Branch and Department reservations against their per-tenant effective caps. Enforce descendant-tenant capacity separately against direct-child and explicitly enrolled pool limits. Add tests for plan fallback, override replacement, an override above/below plan, missing/invalid configuration, concurrency, restore, and pool membership changes.

### ADR-036: Quota Overrides Use Explicit States
- **Status:** ACTIVE (`ACCEPTED`; pool interaction clarified by ADR-038)
- **Date:** 2026-10-22
- **Owner decision:** The product owner selected explicit `Inherit`, `Limited(value)`, and `Unlimited` states rather than magic sentinel values.
- **Context:** ADR-035 requires absence to inherit the plan while allowing a tenant override to replace it. The current string-valued feature override and `-1` sentinel conflate unset, unlimited, missing, and unresolved values in some consumers.
- **Decision:** Represent each tenant Branch/Department quota override as exactly one of `Inherit`, `Limited(value)` where value is an integer greater than or equal to zero, or `Unlimited`. `Inherit` resolves to that resource's plan cap; `Limited(0)` means no resources may be created; `Unlimited` explicitly removes that Branch or Department per-tenant cap. Consistent with ADR-035, no tenant-override record means no override and therefore resolves as `Inherit`. If an override record exists but its state/value is missing, malformed, or unknown, resolution fails closed and never means unlimited. The separate descendant-tenant pool remains limited to enrolled tenant counts and does not cap Branch or Department resources.
- **Consequences:** Replace magic numeric sentinels at Branch/Department quota boundaries with a typed state and validate persisted/API values. Preserve plan caps as the inherited value and provide an inspectable effective-quota explanation. Distinguish "no override row" (inherit) from "configured override with invalid or missing state" (fail closed). Migrate child-tenant quota resolution away from `-1` fallback ambiguity. Test all states, absent override, zero, invalid/missing override fields, plan inheritance, explicit unlimited and compatibility at adapters/serialization boundaries. Test descendant-tenant pool enforcement separately.

### ADR-037: Tenantless Drill-Down Requires Protected Identity and Target Grant
- **Status:** ACTIVE (`ACCEPTED` — Enforced in Track 0 P0-1 & Extended by Reserved ADR-046)
- **Date:** 2026-10-22
- **Owner decision:** The product owner selected the recommended guard: a caller without a `TenantId` must have both a protected platform identity and an explicit audited grant for the target tenant before entering tenant context.
- **Context:** `TenantContextMiddleware` currently skips descendant validation when `ClaimTenantId` is null. Source comments describe the protected platform admin as the deliberate hierarchy exception, but the condition also covers any other tenantless principal. The existing `tenants.drill_down` permission is not itself a target-specific grant and is not declared `PlatformOnly` by its current permission definition.
- **Decision:** A null-tenant caller may not enter `X-Tenant-Context` solely by holding `tenants.drill_down` or by having protected status. Require `IsSystemProtectedAdmin` plus a separate, explicit, audited, target-tenant-bound, effective-dated elevation/grant. Deny the request when either condition or the target grant is missing, expired, revoked, malformed, or outside its declared scope. Tenant-scoped callers continue to require descendant-or-same validation under their claim tenant and applicable permissions; platform access must never remove the mandatory `TenantId` fence from tenant-owned data.
- **Consequences:** Enforce the policy in middleware/context resolution and any alternate tenant-context entry path; record actor, target tenant, purpose, grantor, effective interval, correlation and revocation. Add tests for protected and non-protected tenantless callers, valid/invalid/expired/revoked target grants, tenant-scoped descendant/non-descendant targets, malformed headers, and attempted cross-tenant access.

### ADR-038: Quota Pools Are Typed by Resource
- **Status:** ACTIVE (`ACCEPTED` — Clarifies ADR-034, ADR-035, ADR-036)
- **Date:** 2026-10-22
- **Owner decision:** The product owner selected a tenant-only shared pool; Branch and Department quotas remain separate per-tenant plan/override limits.
- **Context:** ADR-021 defines an optional shared pool as a total-descendant quota whose unit is enrolled tenants. ADR-035/036 had applied a group-pool ceiling to Branch/Department resource quotas, mixing unlike resource units and implying an additional shared pool that was never separately designed.
- **Decision:** The ADR-021 shared pool counts only explicitly enrolled descendant Tenants. Its unit is one tenant slot; Branches and Departments neither consume nor share this capacity. Branch and Department quotas resolve independently from their respective plan entitlement or explicit tenant override. No shared Branch pool or shared Department pool is part of the first release. An explicit `Unlimited` Branch/Department override removes that resource's per-tenant cap; it does not change child-tenant creation or descendant-pool limits. Proposed interpretation for owner review: the designated root does not consume a slot because it is not its own descendant.
- **Consequences:** Keep tenant, Branch and Department counters, entitlement keys, reservations, previews and reconciliation separate. Reserve a descendant-tenant slot only for eligible tenant creation/restoration; reserve a Branch or Department slot only against that tenant's effective resource cap. Any future shared Branch/Department capacity requires its own resource-specific entitlement, pool root/membership, unit, lifecycle and reservation policy. Add cross-dimension tests proving a Branch/Department create does not consume a tenant slot, a child create does not consume a Branch/Department slot, and resource-specific `Unlimited` does not remove descendant restrictions.

### ADR-039: Unified Transactional Idempotency & Thin Controller Standard
- **Status:** ACTIVE (`ACCEPTED`)
- **Date:** 2026-11-04
- **Owner decision:** Adopted as the platform-wide architectural standard for idempotent mutation endpoints and API controller responsibilities.
- **Context:** Mutation endpoints across `CRM`, `Venue`, `Finance`, `CatalogPricing`, and `PartyKernel` had diverged in how idempotency keys were extracted (`Idempotency-Key` vs `X-Idempotency-Key` vs body-only), how request payloads were fingerprinted, how concurrent race conditions (`DbUpdateException` unique constraint collisions) recovered tracked EF Core entities, and how replayed responses were signaled. Additionally, legacy dead scaffolding (`IdempotentEndpointAttribute`) and inline controller orchestration (`TenantsController`, ad-hoc anonymous error payloads) created drift across module boundaries.
- **Decision:**
  1. **Unified Transport Resolution:** Controllers extract idempotency keys exclusively via `this.GetIdempotencyKey(fallbackKey, fallbackBodyKey)` or `this.GetIdempotencyKeyOrEmpty(fallbackKey, fallbackBodyKey)` in `ErrorResultExtensions`, which resolves in strict precedence: `Idempotency-Key` header → `X-Idempotency-Key` header → bound header/body fallback. Manual `Request.Headers["X-Idempotency-Key"]` boilerplate and `[IdempotentEndpoint]` are retired and prohibited.
  2. **Canonical Payload Fingerprinting:** Handlers compute deterministic SHA-256 hex fingerprints using `Core.Application.Idempotency.IdempotencyFingerprint.ComputeSha256Hex(...)`, which normalizes strings, Guid/Numeric arrays, and nested anonymous/record structures with sorted keys.
  3. **Transactional Module Idempotency & Race Recovery:** Module idempotency records are persisted transactionally in the module's own schema alongside domain mutations (`ICrmIdempotencyStore`, `IBookingIdempotencyRecordRepository`, `IFinanceUnitOfWork`, `ICatalogPricingUnitOfWork`, `IPartyKernelIdempotencyReceiptRepository`). On a concurrent `DbUpdateException` unique-index collision, the unit of work discards tracked transient entities before re-querying the winning idempotency record and verifying its payload hash (`ErrorType.Conflict` on mismatch, `Result.Replay(...)` / `result.IsReplay() == true` on match).
  4. **Explicit Replay Signaling & Error Envelope:** Replayed responses emit `Idempotency-Replayed: true` via `this.ToIdempotentCreatedAtActionResult(...)`, `this.ToIdempotentCreatedResult(...)`, or `this.ToIdempotentOkResult(...)` (returning HTTP `200 OK` on create replay when `isReplay || result.IsReplay()` is true). Controller-level early rejections use structured `ErrorResponse` helpers (`this.BadRequestError(...)`, `this.NotFoundError(...)`, `this.ConflictError(...)`, `this.UnprocessableError(...)`, `this.UnauthorizedError(...)`, `this.ForbiddenError(...)`) instead of ad-hoc anonymous objects.
  5. **Thin Controller Boundary:** Controllers must only decrypt/validate wire parameters, resolve transport headers, dispatch a single AstraFlow Command/Query via `ISender`, and map `Result<T>` to `IActionResult`. Cross-module post-create orchestration (such as initial tenant subscription provisioning) must live inside the command handler via a Core contract (`ITenantSubscriptionManager`), never inline in a controller.
- **Consequences:** All 14 CRM mutation commands, Venue reservation/hold/guest-booking endpoints, Finance payments/invoice issuance, CatalogPricing quote/rental-pricing mutations, PartyKernel endpoints, Entitlements subscription/checkout endpoints, and WorkManagement work-item creation now share uniform header precedence, payload hash mismatch detection (`409 Conflict`), and `Idempotency-Replayed: true` replay signaling. `scripe arch-check` enforces `BE-035` against manual idempotency header parsing and retired `[IdempotentEndpoint]` attributes.

### ADR-040: Monorepo-Wide Decentralized Idempotency Policy Governance & Generic Durable Receipts
- **Status:** ACTIVE (`ACCEPTED / ENFORCED`)
- **Date:** 2026-11-05
- **Owner decision:** Adopted as the definitive architectural design replacing central allowlist workarounds with decentralized in-module command policy governance and generic durable receipt persistence.
- **Context & Problem Statement:**
  1. A centralized dictionary or allowlist of idempotent commands creates cross-module coupling, violates Clean Architecture project boundaries, and requires central files to be modified whenever any module adds a command.
  2. Without a durable receipt mechanism, commands relying on in-memory or Redis caches risk lost receipts across service restarts, leading to accidental duplicate side-effects.
  3. Storing plaintext command responses in receipts risks leaking tenant PII, financial information, or transient secrets across tenant or actor boundaries.
  4. Database identifiers and index names must strictly support all three target providers (SQL Server, PostgreSQL, and Oracle's strict 30-character identifier length limit).
- **Decision:**
  1. **Decentralized In-Module Command Policy Governance:** Every mutating `ICommand` / `ICommand<T>` must declare its idempotency policy within its own module using one of three explicit mechanisms: `IIdempotentCommand` (`IdempotencyContext.ResolveAmbientKey(IdempotencyKey)`), `[NaturallyIdempotent("<reason>")]` ($\ge 10$ chars), or `[IdempotencyExempt("<reason>")]` ($\ge 10$ chars), enforced by `scripe arch-check` (`BE-035`).
  2. **Header-Only Transport & Body DTO Prohibition:** Idempotency keys must be transported solely via HTTP header (`Idempotency-Key` or `X-Idempotency-Key`); DTOs must never declare an `IdempotencyKey` property (`BE-035`).
  3. **Generic Durable Receipts (`IdempotentOperationReceipt`):** Persisted inside each module's own schema (`{module}.idempotent_operation_receipts`) via `services.AddModuleReceiptContext<TContext>(moduleName)`.
  4. **3-Transaction Protocol with Execution Strategy:** (a) Pre-execution lease reservation, (b) handler dispatch within EF Core execution strategy, (c) atomic commit of business state, outbox events, and receipt snapshot.
  5. **Snapshot Encryption & PII Protection:** AES-GCM encrypted snapshots under module keys; non-replayable secrets (`IContainsSecretsInResponse`) fail fast with `idempotency.non_replayable_secret`.
  6. **Multi-DB Provider Agnosticism & Oracle Index Compliance:** Primary composite index `IX_idemp_rcpt_ten_act_op_key` (28 chars $\le 30$).
  7. **`CoreDbContext` as Justified Infrastructure Exception:** Hosts cross-cutting Core commands under isolated `"core"` schema (`core.outbox_messages`, `core.inbox_messages`, `core.idempotency_receipts`) in both Single-DB and Multi-DB modes.
- **Consequences:** True modular autonomy, provable `409 Conflict` / `Idempotency-Replayed: true` correctness, compliant CLI codegen defaults, and durable receipt coverage across Core and all feature modules.

---

## 4. Registered Post-Ledger ADRs (`ADR-041` – `ADR-052`)

### ADR-041: SCRIPE Data Exchange Studio — 3-Project `DataTransfer` Module, Cross-Module Contract Boundary, Security Controls & Dual-Mode Persistence
- **Status:** ACTIVE (`ACCEPTED`)
- **Date:** 2026-11-13
- **Historical File Alias:** [`./ADR-039-scripe-data-exchange-studio.md`](./ADR-039-scripe-data-exchange-studio.md) *(originally numbered `ADR-039` before canonical `DECISION_LEDGER.md` restoration; re-indexed as `ADR-041` to preserve `ADR-039` idempotency continuity)*
- **Summary:** Establishes the sovereign 3-project `DataTransfer` module (`datatransfer` schema) and `Core.Application.DataExchange` ports (`IEntityDataExchangeProvider`, `ISpreadsheetStreamEngine`, `OwaspSpreadsheetSecurityValidator`, `CsvFormulaGuard`), enforcing compound PBAC + feature gating, FLS column redaction and sentinel protection, primary-key locks, and Dual-Mode Multi-DB isolation across `.xlsx`/`.csv`/`.tsv` imports and exports.

### ADR-042: SCRIPE Central Identity Federation & Multi-Domain Session Architecture
- **Status:** ACTIVE (`DECIDED` — Stage 2)
- **Date:** 2026-11
- **Canonical Specification:** `SCRIPE-Backend/docs/security/central-identity-federation/CENTRAL_FEDERATION_ARCHITECTURE_ADR.md`
- **Summary:** Establishes `https://auth.scripe.org` as the canonical Central Auth & Consent UI origin while keeping external OIDC/OAuth2/SAML callbacks on `https://api.scripe.org`, introduces atomic SHA-256 single-use `ExternalAuthHandoffTicket` session handoffs, implements a 3-route first-party custom-domain refresh micro-relay (`/api/auth/session/{establish,refresh,logout}`), and replaces static CORS/CSRF origin lists with `IVerifiedOriginEvaluator` backed by `ITenantDomainRepository` while preserving WebAuthn RP ID compatibility.

### ADR-043: Canonical Person Full-Name Storage for PartyKernel P1
- **Status:** ACTIVE (`ACCEPTED`)
- **Date:** 2026-10-09
- **Canonical Specification:** `SCRIPE-Backend/docs/ADR-PARTY-PERSON-FULL-NAME-STORAGE.md`
- **Summary:** Adopts Option A on `PartyPerson` (`FullName`, optional `GivenName`, `MiddleNames`, `FamilyName`) while preserving `Party.DisplayName` as an independent presentation field and making legacy `FirstName`/`LastName` nullable without fabricating tokens on single-word names or triggering Oracle empty-string-as-`NULL` constraint failures.

---

### ADR-044: Bound-Grant 4-Axis Enterprise Authorization, Mandatory Resource Restrictions & `D4/B-v2` Visibility Policy
- **Status:** `ACTIVE (IMPLEMENTED)` *(Supersedes `ADR-033` metadata-only `TeamMembership`, literalist `C1-RC2` §3.3 `"Zero read_all"`, and naive scalar D4/B record-scope interpretation)*
- **Date:** 2026-12-06 (Implemented 2026-12-10 on `feat/enterprise-bound-grant-authorization`)
- **Summary:** Replaces scalar scope ranking with **Bound Grant Tuple Composition** (`Action`, `TenantContext`, `RecordScope`, `OrgConstraints`, `ResourceConstraints`, `GrantSource`, `DelegationCeiling`, `TokenCeiling`), separates `RolePermission.RecordScope` from inter-tenant `TenantScope`, enforces Mandatory Resource Restrictions (ordinary `TenantAll` never silently bypasses restricted pipelines, branches, departments, or facilities), introduces `OrganizationCore.TeamMembership` (`GET/POST/PUT/DELETE /api/v1/organization/teams`) + `CrmPipelineAccess` + `crm.leads.triage_unassigned`, and restores `D4/B`'s original `RC2` intent (*Private OWD by default; explicit, per-action, auditable sharing policies including `AssignOwner` danger-action audit reasons*).

### ADR-045: Business Ownership (`OwnerUserId` / `AssigneeUserId`) vs Audit Provenance (`CreatedBy`) & Dead Authorization Construct Retirement
- **Status:** `ACTIVE (IMPLEMENTED)` *(Enforces `ADR-017` & `ADR-025` across `CRM`, `Identity`, `OrganizationCore`, `Hrms`)*
- **Date:** 2026-12-06 (Implemented 2026-12-10 on `feat/enterprise-bound-grant-authorization`)
- **Summary:** Enforces strict separation between mutable business custody (`OwnerUserId`, `OwnerTeamId`, `AssigneeUserId`, `StaffMemberId`) and immutable audit provenance (`AuditableEntity.CreatedBy`), fixes `DataScopeService` `Own` tenant-boundary conflation and fail-open `NormalizeScope`, and retires dead/contradictory legacy constructs (`BaseDbContext.ApplyRowSecurityFilters`, `IOwnerScopedEntity`, `IDepartmentScopedEntity`, `Permission.DefaultScope`, `[PermissionRequired(Scope)]`, `AllowDelegatedExecutionAttribute`, and dead `department_id` claim).

### ADR-046: Six-Class Principal Privilege Charter, Customer Lockbox Support Access & Coarse-RLS / Rich-PDP Boundary
- **Status:** `ACTIVE (IMPLEMENTED)` *(Refines `ADR-012`, `ADR-025`, `ADR-037`, complements `ADR-048`)*
- **Date:** 2026-12-06 (Implemented 2026-12-10 on `feat/enterprise-bound-grant-authorization`)
- **Summary:** Codifies exact privilege ceilings across 6 principal classes (`Platform System Admin`, `Tenant Protected Owner`, `Tenant Admin`, `SCRIPE Internal Commercial Staff`, `Tenant Operational Users`, and `Temporary Platform Support Actors`), mandates Customer Lockbox / verified `SupportVerificationPin` + Sudo step-up + 1-hour read-only default + dual-actor audit for support access (zero standing vendor bypasses), keeps Tenant Protected Owners bound by Mandatory Resource Restrictions and `UserGroupRestriction` FLS caps, and formalizes the architectural split between **Coarse 3-DB Native Tenant RLS** (`380/380` tables across `66` DbContexts) and **Rich Application-Layer PDP**.

---

### ADR-047: Functional Modularity, Capability-Aware Commercial Settlement, Unified Personnel Directory & Sovereign Commercial Workspaces
- **Status:** ACTIVE (`ACCEPTED`)
- **Date:** 2026-12-09
- **Canonical Specification:** [`./ADR-047-functional-modularity-commercial-settlement-and-capability-composability.md`](./ADR-047-functional-modularity-commercial-settlement-and-capability-composability.md)
- **Summary:** Separates the 6 orthogonal capability axes, removes unjustified cross-module startup `FATAL` locks in `ModuleRegistration.cs`, introduces `CommercialSettlementMode` / `ExternalSettlementStatus` / `ICommercialCapabilityResolver` (non-instantiating `IServiceProviderIsService` + fail-closed settlement policy, zero fake `Paid` states), defines versioned zero-reflection allowlisted Outbox `CommercialCommitmentEvents`, establishes `IPersonnelDirectoryReader` (`Hrms` primary + `PartyKernel` fallback with zero circularity), retires silent `FeaturePackExpansion`, adds neutral `enterprise-core` / `enterprise-commerce` editions, makes `SportsCore` optional in `Venue`/`CRM`, fixes `ManualAdjustment` snapshots, and promotes `CatalogPricing` (`/catalog-pricing/*`) and `Finance` (`/finance/*`) to sovereign workspaces alongside Tailwind CSS `4.3.5` `FE-037` parity.

### ADR-048: Line-Level Financial Operational Scope, Redacted Consolidated Invoices, OrganizationCore Fail-Closed Enforcement & Coarse-RLS / App-PDP Placement
- **Status:** `PARTIALLY SUPERSEDED by ADR-052 (§2.3)` *(Accepted; §2.1, §2.2 & §2.4 remain `ACTIVE`; §2.3 prohibition on pushing `BranchId` into DB RLS is partially superseded by `ADR-052` Phase-1 `(TenantId, BranchId)` native RLS while App-PDP retains M:N `DepartmentId`, `SiteId`, `FacilityResourceProfileId` & Consolidated Invoice redaction; Complements `ADR-012`, `ADR-014`, `ADR-019`, `ADR-025`–`ADR-027`, Reserved `ADR-046`, `ADR-047`)*
- **Date:** 2026-12-09
- **Canonical Specification:** [`./ADR-048-line-level-financial-scope-organization-core-enforcement-and-rls-placement.md`](./ADR-048-line-level-financial-scope-organization-core-enforcement-and-rls-placement.md)
- **Summary:** Introduces explicit `OperationalScopeLevel` and `IOperationalScopeAccessResolver.HasTenantWideScopeAsync` (eliminating null-scope bypasses, PAT owner shortcuts, future-dated grant activation, and unguarded grant revocation), adds line-level operational scope, `IEntityTypeRegistry` provenance, and `PaymentAllocationLine` / `PaymentRefundLine` settlement tables (`380/380` RLS Tier A tables across `22` modules, `66/66` synced DbContexts), enforces the exact accounting invariant (`Sum(VisibleLines) + RedactedLinesAmount == Invoice.TotalAmount`) on cross-branch consolidated invoices, hardens `OrganizationCore` / `Hrms` / `Venue` fail-closed operational scope, enforces Frontend tenant-keyed query/context parity, and formalizes Coarse 3-DB Tenant RLS vs App-Layer PDP placement while honoring Section 8 frozen blockers (`ODB-01..09`).

### ADR-049: Unified Data Exchange, Branded Reporting & Synchronous Document Generation Architecture
- **Status:** ACTIVE (`ACCEPTED` — Extends `ADR-041`)
- **Date:** 2026-12-11
- **Canonical Specification:** [`./ADR-049-unified-data-exchange-reporting-and-document-generation.md`](./ADR-049-unified-data-exchange-reporting-and-document-generation.md)
- **Summary:** Consolidates bulk data exchange, branded reporting, and synchronous document generation behind `DataTransfer` (3-slice ownership: `DataExchange`, `Reporting`, `Governance`) and stateless `Core.Infrastructure/Documents` (`IDocumentGenerationService` vs normal-RLS `IReportDatasetProvider`, `BE-046`–`BE-049` banning 3rd-party doc libraries inside business modules), enforces white-label WCAG `>= 4.5:1` contrast safety via `DocumentBrandContextResolver`, preserves international `+phone` values via OpenXML `QuotePrefix` while enforcing RFC-4180 CSV CWE-1236 formula neutralization, and converges Frontend export/download flows on `@core/ui/data-exchange` + `@core/common/file-download` (`FE-038`).

### ADR-050: Enterprise Modular Monolith Boundary Enforcement & Zero-Cycle Governance
- **Status:** ACTIVE (`IMPLEMENTED`)
- **Date:** 2026-12-13
- **Summary:** Closes backend/frontend/mobile `scripe arch-check` blind spots (`BE-008` module cycles + cross-module / Application->Infrastructure project refs, `BE-050` handler `IServiceProvider` service locator ban, `BE-051` Application-layer `Microsoft.EntityFrameworkCore` / `Microsoft.AspNetCore.App` reference ceiling with explicitly tracked exceptions `CatalogPricing`, `CustomFields`, `Entitlements`, `Finance` for EF Core and `CRM`, `DataTransfer` for AspNetCore, plus `FE-039` core-to-module isolation, `FE-040` Core UI direct API/container prohibition, `FE-041` effective security-scope TanStack `queryKey` isolation, recursive `FE-018` sibling/cross-module `di.ts` isolation via `shared`/`core`/`types` barrels, and `MO-004` mobile token hygiene), adds `ModularMonolithArchitectureTests` (`API.UnitTests`) and CI workflow gates across `SCRIPE-Backend`, `SCRIPE-Frontend`, and `SCRIPE` meta-repo, eliminates all 98 intra-module barrel cycles via `@core/services/module-bridges.ts` and `@core/common/types/*`, and establishes explicit Cross-Workstream Dependency & Exception tracking without modifying Section 8 frozen UI/UX surfaces.

### ADR-051: Database Update Orchestration
- **Status:** `PROPOSED` (`SCRIPE-1183`)
- **Date:** 2027-01-01
- **Canonical Specification:** [`./ADR-051-database-update.md`](./ADR-051-database-update.md)
- **Summary:** Defines single-build CLI-to-API database update orchestration across Single and Multi-DB topologies, keeping provider DDL, connection resolution, runtime role checks, RLS policy enforcement, isolation canaries, and seeder execution owned by the Host API without passing database credentials on the CLI command line.

### ADR-052: 4-Plane Context Isolation, Enterprise Customer Lockbox Support Access, M:N Branch-Department Model & Hybrid Phase-1 Branch DB RLS
- **Status:** ACTIVE (`ACCEPTED` — Partially Supersedes `ADR-048` §2.3; Complements `ADR-013`, `ADR-015`, `ADR-019`, `ADR-025`, `ADR-030`, `ADR-032`, `ADR-037`, `ADR-046`, `ADR-048`)
- **Date:** 2027-01-02 (`SCRIPE-1188` / `SCRIPE-1189`..`1192`)
- **Canonical Specification:** [`./ADR-052-branch-db-rls-and-enterprise-support-lockbox.md`](./ADR-052-branch-db-rls-and-enterprise-support-lockbox.md)
- **Summary:** Establishes four strict non-overlapping context planes (Platform Control Plane, Support Access / Break-Glass, Multi-Org Membership Switcher, and In-Tenant `[Org] > [Branch] [Dept]` scope chips), remediates Track 1 (`SCRIPE-1189`) drill-down logout/reload/`Switch Here` lockouts via `IsPlatformHomeActor` 3-DB RLS (`app.is_platform_home_actor` / `scripe_is_platform_home_actor` / `IS_PLATFORM_HOME_ACTOR`), hardens impersonation (`60m` TTL cap, mandatory `TenantContext` grant, signed server principal hydration, PAT/impersonation header/grant blocks) and 18 `Hrms` + `OrganizationCore.GetTeamMembers` cross-branch read guards, schedules Track 2 (`SCRIPE-1190`) Customer Lockbox + Knock-to-Enter + Smart Four-Eyes Break-Glass + full impersonation retirement + Hard Deny-List, and locks Track 3–4 (`SCRIPE-1191`..`1192`) `ADR-013` M:N `BranchDepartment` + Phase-1 `(TenantId, BranchId)` native 3-DB RLS while retaining M:N `DepartmentId` and Consolidated Invoice redaction math in App-PDP.

## Module readiness reviews

These are implementation reviews. They do not supersede an ADR or authorize an independent deployment.

- [Frontend ownership and loading](frontend-module-boundaries.md)
- [Backend extraction evidence and blockers](module-extraction-readiness.md)

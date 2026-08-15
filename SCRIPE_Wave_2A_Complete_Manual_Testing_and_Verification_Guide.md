# SCRIPE — Wave 2A Complete Manual Testing and Verification Guide

> **Scope:** Foundation Closure & Operating Model (Wave 2A, work packages 2A-02 → 2A-11).
> **Audience:** Founder / QA / reviewing engineer performing manual verification.
> **Authority:** Derived from repository evidence at the verified Wave 2A exit gate. Every route, permission key, endpoint, migration, table, and credential below is taken from the actual codebase — nothing is invented.
> **Product framing:** SCRIPE Sports Operations OS (Venue · Academy · Football Intelligence). Wave 2A builds the shared operating kernel that later waves consume.

---

## 0. Verified reference commits

| Repo | Branch | HEAD | Meaning |
| --- | --- | --- | --- |
| Root | feature/scale-up | `8cf6909` | 2A-11 submodule pointer bump (+ later ledger/handoff/guide commits) |
| SCRIPE-Backend | Feature/scale-up | `a4b3e19c` | 2A-11 Analytics Event Foundation |
| SCRIPE-Frontend | Feature/scale-up | `d996a0d5` | 2A-11 Analytics Docs Portal page |

Prior anchor commits: WM BE `38470c10` / FE `05813c7e` / root `417286e`; CustomFields BE `f817e7a6` / FE `bd6b858d`.

---

## 1. Environment setup (once)

### 1.1 Toolchain (verified facts)
- .NET 10.0.301, Node v26.2.0, pnpm 11.9.0, scripe CLI installed + built.
- Always use the **scripe CLI** for build/migrate/seed/test — never raw `dotnet` commands.

### 1.2 Bring up a clean dev database + seed
```bash
# From SCRIPE-Backend. DESTRUCTIVE: drops + recreates + migrates + seeds the local dev DB.
scripe db reset            # only on a throwaway local dev database
# — or, non-destructive apply + seed on an existing dev DB:
scripe db seed
```
`scripe db seed` applies every module's pending migrations and runs all module seeders. A healthy boot logs, among others:
```
Module registered: WorkManagement v1.0 at /api/v1/work-items
Module registered: Analytics v1.0 at /api/v1/analytics
Database seeding complete
```
If either "Module registered" line is missing, the module is not wired into the host — stop and investigate before testing.

### 1.3 Run the stack
```bash
scripe dev                 # starts backend + frontend dev servers
```
- Backend (monolith / MODULE_NAME empty): `http://localhost:5035`, API base `http://localhost:5035/api/v1`.
- Frontend: `http://localhost:3000` (Next.js `next dev`).

### 1.4 Login (protected super-admin, from RoleAndAdminSeeder)
| Field | Value |
| --- | --- |
| Username | `superadmin` |
| Password | `P@ssw0rd` |

This is the one protected system super-admin (`IsProtected && IsSuperAdmin && TenantId == null`) — it bypasses permissions/features/tenant isolation, so use it for reachability checks, and use ordinary dev tenant users (`sysadmin001@scripe-dev.local` … / `P@ssw0rd`) for **negative permission** and **cross-tenant** tests.

> Auth: all Wave 2A endpoints are `[Authorize] [AdminOnly] [EnableRateLimiting("per-user")]`. Obtain a bearer token via the normal login flow and send `Authorization: Bearer <token>` on every API call below.

---

## 2. Work-package completion matrix

| WP | Capability | Status | BE commit | FE commit |
| --- | --- | --- | --- | --- |
| 2A-02 | Identity Context Extensions (TenantMembership, ScopeGrant, DeviceRegistration) | DONE (backend) | `f0b7bc45` | — |
| 2A-03 | Organization Core (LegalEntity, BusinessUnit, Branch, Site, Department, Team) | DONE (backend) | `75a9b703` (+`59c9abfa`) | — |
| 2A-04 | Party & Relationship Kernel | DONE (full-stack) | `59c9abfa` | `13a6965c` |
| 2A-05 | HRMS Core | DONE (full-stack) | `0857bbff` | `26b63443` |
| 2A-06 | Entitlements Packs (Venue/Academy/Football Intelligence) | DONE (backend) | `2e4c28be` | — |
| 2A-07 | Compliance Extensions (Sports consent purposes) | DONE (backend) | `d1bd5cf6` | — |
| 2A-08 | Reference & Entity-Type Registry | DONE (backend, Core) | `afc15103` | — |
| 2A-09 | CustomFields Minimum Slice | DONE (full-stack) | `f817e7a6` | `bd6b858d` |
| 2A-10 | WorkManagement Minimum Slice | DONE (full-stack) | `38470c10` | `05813c7e` |
| 2A-11 | Analytics Event Foundation | DONE (backend + docs) | `a4b3e19c` | `d996a0d5` |

---

## 3. Module / capability matrix

| Module | Owns | User-facing? | Owning BE project | FE module |
| --- | --- | --- | --- | --- |
| Identity Context Ext. | Tenant membership, scope grants, device registration | Indirect | `Identity.*` | — |
| Organization Core | Legal entity → team hierarchy | (backend this wave) | `OrganizationCore.*` | — |
| Party & Relationship Kernel | Party/Person/Org, roles, relationships, contact points, merge | Yes | `PartyKernel.*` | `party-kernel` |
| HRMS Core | Staff, employment, assignments, competency, qualifications, certifications, availability | Yes | `Hrms.*` | `hrms` |
| Entitlements Packs | Venue/Academy/Football Intelligence feature packs | Operator | `Entitlements.*` | (existing) |
| Compliance Extensions | Sports Operations consent purposes | Operator | `Compliance.*` | (existing) |
| Reference & Entity-Type Registry | Canonical `{module}.{entity}` keys | Internal (Core) | `Core.Application` | — |
| CustomFields | Tenant-defined typed fields per entity type | Yes | `CustomFields.*` | `custom-fields` |
| WorkManagement | Generic tenant-scoped tasks (WorkItem) | Yes | `WorkManagement.*` | `work-management` |
| Analytics Event Foundation | Append-only metric events + daily projection | Read-only operator | `Analytics.*` | Docs only |

---

## 4. Backend / API / database / provider matrix

| Module | API base | Tables | Providers | Cross-module FK |
| --- | --- | --- | --- | --- |
| Party Kernel | `/api/v1/...` (7 resources) | Parties + related (7) | SqlServer/PostgreSql/Oracle | 0 |
| HRMS Core | `/api/v1/...` (7 resources) | 7 tables | 3 | 0 |
| CustomFields | `/api/v1/custom-fields` | CustomFields | 3 | 0 |
| WorkManagement | `/api/v1/work-items` | WorkItems | 3 | 0 |
| Analytics | `/api/v1/analytics` | AnalyticsEvents, AnalyticsDailyMetrics | 3 | 0 |
| OrganizationCore | (backend) | 6 tables | 3 | 0 |

Migration names (Analytics, all 3 providers): `AddAnalyticsEventFoundation` — SqlServer `20260714131022`, Oracle `20260714131043`, PostgreSql `20260714131102`.
OrgCore tenant indexes: `AddOrganizationCoreTenantIndexes` — SqlServer `20260712180746`, Oracle `20260712180759`, PostgreSql `20260712180811`.

---

## 5. Page / route / navigation matrix (user-facing this wave)

| Feature | FE route | Nav | Docs Portal slug |
| --- | --- | --- | --- |
| Work Items | `/work-items` | Work Management workspace → Work Items | `modules/work-management-overview` |
| Custom Fields | `/custom-fields` | Custom Fields workspace | `modules/custom-fields-overview` |
| Party Kernel | party-kernel routes | Party workspace | (module docs) |
| HRMS | hrms routes | HRMS workspace | (module docs) |
| Analytics Event Stream | `/analytics/events` (menu-declared) | Analytics workspace → Event Stream | `modules/analytics-overview` |

> Navigation is backend-DB-driven: each backend `IModuleMenuProvider` seeds a workspace + menu items; the `MenuItemSeeder` syncs by `Slug`. Confirm menu appears only after `scripe db seed`.

---

## 6. Permission / page / seeder parity matrix

| Backend permission | Provider | Endpoint authz | FE constant | Menu resource |
| --- | --- | --- | --- | --- |
| `work-items.view` | WorkManagementPermissionProvider | GET list/id | `WORK_MANAGEMENT_PERMISSIONS.WORK_ITEM_VIEW` | `work-items` |
| `work-items.create` | ″ | POST | `…WORK_ITEM_CREATE` | — |
| `work-items.update` | ″ | PUT | `…WORK_ITEM_UPDATE` | — |
| `work-items.delete` | ″ | DELETE | `…WORK_ITEM_DELETE` | — |
| `custom-fields.{view,create,update,delete}` | CustomFieldsPermissionProvider | CRUD endpoints | custom-fields constants | `custom-fields` |
| `analytics-events.view` | AnalyticsPermissionProvider | GET events / daily-metrics (read-only) | — (internal kernel, no FE CRUD) | `analytics-events` |

Parity was verified end-to-end at the exit gate (backend ↔ FE constant ↔ menu ↔ route, 1:1, no spelling drift). Analytics intentionally ships a **single view permission** — events are recorded in-process via `IAnalyticsRecorder`, never user-authored.

---

## 7. EN / AR / RTL matrix

| Surface | EN | AR | RTL check |
| --- | --- | --- | --- |
| Work Items UI | ✓ `work-item.en` | ✓ `work-item.ar` | Toggle locale → labels mirror, layout flips RTL |
| Custom Fields UI | ✓ | ✓ | ✓ |
| Docs: Work Management | ✓ `modules.workManagement.*` | ✓ | headings/nav RTL |
| Docs: Analytics | ✓ `modules.analytics.*` | ✓ | headings/nav RTL |
| Docs nav labels | ✓ `nav.workManagement`, `nav.analytics` | ✓ | rail flips |

---

## 8. Security / tenant-isolation matrix

| Control | WorkManagement | Analytics |
| --- | --- | --- |
| Entity `ITenantAwareEntity` + `TenantId` | ✓ | ✓ (event + daily metric) |
| Create/record stamps `_currentUser.TenantId` | ✓ | ✓ (recorder) |
| Global tenant query filter on reads | ✓ | ✓ (no `IgnoreQueryFilters` in source) |
| Ownership guard vs system-level (`TenantId==null`) rows | ✓ (update+delete) | N/A (no mutation API) |
| Endpoint authz | `[Authorize][AdminOnly][PermissionRequired][RateLimiting]` | same, read-only |
| Cross-module FK | 0 | 0 |
| Idempotency scope | — | per-tenant `(TenantId, IdempotencyKey)` |

---

## 9. Docs Portal coverage matrix

| Page | Registered | Nav entry | EN | AR |
| --- | --- | --- | --- | --- |
| `modules/work-management-overview` | registry.ts | `mod-work-management` | ✓ | ✓ |
| `modules/analytics-overview` | registry.ts | `mod-analytics` | ✓ | ✓ |
| `modules/custom-fields-overview` | registry.ts | `mod-custom-fields` | ✓ | ✓ |

---

## 10. Automated test evidence matrix

| Suite | Passed | Focus |
| --- | --- | --- |
| WorkManagement.Application.Tests | 19/19 | tenant-stamp, ownership guards, registry-key validation, terminal-status CompletedAt |
| Analytics.Application.Tests | 9/9 | append+tenant-stamp, registry validation, tenant-scoped idempotency, projection fold, date/name/source validation |
| CustomFields | 19/19 | tenant-scope, ownership guards |
| PartyKernel / HRMS | 77/77 | full vertical |
| Full backend suite | 0 failed | regression check across all projects |

Reproduce: `scripe test backend`. FE: `scripe test frontend` (or `pnpm build` for tsc/lint/build green).

---

## 11. Per-feature test cards

### 11.1 WorkManagement — WorkItem CRUD

```
Feature:              Generic tenant-scoped work item (task)
Purpose:              Any module can attach a task to one of its entities polymorphically
Owning module:        WorkManagement
Repository/workspace: SCRIPE-Backend / SCRIPE-Frontend
Backend project:      WorkManagement.Domain/Application/Infrastructure; API WorkItemsController
Frontend module:      src/modules/work-management (work-item vertical)
Docs Portal page:     modules/work-management-overview
Navigation path:      Work Management workspace → Work Items
Exact route:          /work-items
Exact permission:     work-items.view | create | update | delete
Feature pack:         Workspace FeatureFlag "WorkManagement.Access"
Quota:                none
Required seed:        scripe db seed (permissions + menu + migrations)
Page registration:    WorkManagementMenuProvider (workspace "work-management", item slug "work-items")
Backend endpoint:     GET/POST /api/v1/work-items ; GET/PUT/DELETE /api/v1/work-items/{id}
DB/provider impact:   WorkItems table, 3 providers, TenantId index + (OwnerEntityTypeKey,OwnerEntityId) index
Preconditions:        Logged in; DB seeded
Manual test steps:
  1. Go to /work-items → list renders (empty state if none).
  2. Create: title "Prepare U12 plan", priority High, status To Do → 201, row appears.
  3. Set OwnerEntityTypeKey to a REGISTERED key (e.g. party.person) at create → succeeds.
  4. Set OwnerEntityTypeKey to a bogus key (e.g. foo.bar) → validation error (unknown entity type).
  5. Edit the item; change status to Done → CompletedAt stamped (verify via GET/{id}).
  6. Delete → row removed from list (soft delete).
Expected UI:          list/create/edit/delete via GenericCrudView; sorted priority desc, due asc, created asc
Expected API:         201 create returns {id}; 200 list is PagedResult; 204 update; 404 on unknown id
Expected DB:          WorkItems row with your TenantId; IsDeleted=1 after delete
Negative permission:  As a user WITHOUT work-items.create → POST 403; create button gated in UI
Cross-tenant test:    As tenant B, GET the id created by tenant A → 404 (filtered)
EN/AR/RTL:            toggle locale; labels mirror; layout flips
Relevant tests:       WorkManagement.Application.Tests (19/19)
Verify command:       scripe test backend
Relevant commit:      BE 38470c10 / FE 05813c7e
Known limitations:    Owner binding (OwnerEntityTypeKey/Id) is set-once at create (immutable)
Failure diagnosis:    If /work-items 404s the module at runtime, confirm host log
                      "Module registered: WorkManagement v1.0 at /api/v1/work-items"
```

### 11.2 Analytics Event Foundation — internal kernel

```
Feature:              Append-only tenant-scoped metric-event store + daily projection
Purpose:              Foundation for downstream analytics (2B-12, 2C-13, 2D-11); modules
                      record metric events in-process; operators read the stream/projection
Owning module:        Analytics
Backend project:      Analytics.Domain/Application/Infrastructure; API AnalyticsMetricsController
Frontend module:      NONE (internal kernel) — Docs Portal page only
Docs Portal page:     modules/analytics-overview
Navigation path:      Analytics workspace → Event Stream (read view)
Exact route:          /analytics/events (menu-declared, operator read surface)
Exact permission:     analytics-events.view (single, read-only — deliberately not CRUD)
Feature pack:         Workspace FeatureFlag "Analytics.Access"
Required seed:        scripe db seed
Backend endpoint:     GET /api/v1/analytics/events ; GET /api/v1/analytics/daily-metrics
                      (both read-only, both analytics-events.view)
DB/provider impact:   AnalyticsEvents + AnalyticsDailyMetrics, 3 providers,
                      TenantId + (TenantId,EventName,OccurredAt) + (TenantId,EventName,BucketDateUtc)
                      + tenant-scoped (TenantId,IdempotencyKey) + (SubjectEntityTypeKey,SubjectEntityId)
How to verify (no UI create path — this is internal):
  1. There is NO POST endpoint. Events are written by IAnalyticsRecorder from other modules.
  2. Automated verification: Analytics.Application.Tests (9/9) proves append + tenant-stamp +
     idempotency return-existing + projection fold (new bucket + increment) + validation.
  3. Runtime verification: after seed, host logs
     "Module registered: Analytics v1.0 at /api/v1/analytics".
  4. Read verification: GET /api/v1/analytics/events and /daily-metrics return 200 PagedResult /
     list (empty until a producing module emits events in a later wave).
Expected event/telemetry effect:
     Recorder appends one AnalyticsEvent and folds one AnalyticsDailyMetric bucket in a SINGLE
     UnitOfWork transaction; a repeated emit with the same (tenant, IdempotencyKey) collapses
     to the stored event (no double count).
Negative permission:  Without analytics-events.view → GET 403
Cross-tenant test:    Daily-metric + event reads run under the global tenant filter; a tenant
                      never sees another tenant's events (recorder stamps _currentUser.TenantId,
                      no IgnoreQueryFilters in Analytics source)
EN/AR:               Docs page modules.analytics.* EN + AR; nav.analytics EN + AR
Relevant tests:       Analytics.Application.Tests (9/9)
Verify command:       scripe test backend
Relevant commit:      BE a4b3e19c / FE d996a0d5
Known limitations:    No producing module emits events yet (wired by 2B+); the store, projection,
                      recorder contract, and read API are the deliverable this wave
Failure diagnosis:    If /analytics 404s at runtime, confirm the host "Module registered: Analytics"
                      line and the AddAnalyticsModule block in ModuleRegistration.cs
```

### 11.3 CustomFields, Party Kernel, HRMS
These shipped in earlier 2A packages with the same clean-architecture vertical shape (route, permission constants, EN/AR, Docs page) and passing tests (CustomFields 19/19; PartyKernel/HRMS 77/77). Test each via its workspace route using the same card pattern: list → create → edit → delete → negative permission → cross-tenant 404.

---

## 12. Recommended manual test order

1. `scripe db seed` → confirm both "Module registered" lines + "Database seeding complete".
2. `scripe dev` → log in as `superadmin` / `P@ssw0rd`.
3. WorkManagement `/work-items`: full CRUD + registry-key validation + terminal status.
4. CustomFields `/custom-fields`: full CRUD + typed values.
5. Party Kernel + HRMS workspace routes: spot-check CRUD.
6. Analytics: GET `/api/v1/analytics/events` + `/daily-metrics` → 200; confirm Docs page + nav.
7. Negative permission: log in as an ordinary tenant user missing a permission → 403 + gated UI.
8. Cross-tenant: create as tenant A, GET by id as tenant B → 404.
9. Locale: toggle EN/AR on Work Items + Docs → labels mirror + RTL flips.
10. `scripe test backend` → 0 failed.

---

## 13. Diagrams

### 13.1 Wave 2A system map
```mermaid
graph TD
  Core["Core (Entity-Type Registry 2A-08, Events, Outbox, Tenant Filter)"]
  Identity["Identity Context Ext. 2A-02"]
  Org["Organization Core 2A-03"]
  Party["Party & Relationship Kernel 2A-04"]
  Hrms["HRMS Core 2A-05"]
  Ent["Entitlements Packs 2A-06"]
  Comp["Compliance Ext. 2A-07"]
  CF["CustomFields 2A-09"]
  WM["WorkManagement 2A-10"]
  An["Analytics Event Foundation 2A-11"]
  Core --> Identity & Org & Party & Hrms & Ent & Comp & CF & WM & An
  CF -. "entity-type key" .-> Core
  WM -. "owner entity-type key" .-> Core
  An -. "subject entity-type key" .-> Core
```

### 13.2 Tenant / Identity context flow
```mermaid
graph LR
  Req[Request + JWT] --> CU[ICurrentUser: TenantId/EffectiveTenantId]
  CU --> Filter[Global tenant query filter: TenantId == null OR == current]
  Filter --> Repo[Module repository]
  Repo --> DB[(Provider DB)]
```

### 13.3 Identity vs Party vs StaffMember
```mermaid
graph TD
  Admin[Identity Admin/User actor id] -->|actor reference, no FK| WM[WorkItem.AssignedToId]
  Party[Party/Person] -->|entity-type key| Reg[Entity-Type Registry]
  Staff[HRMS StaffMember] -->|entity-type key| Reg
  Reg --> WM
  Reg --> An[AnalyticsEvent.SubjectEntityTypeKey]
```

### 13.4 WorkManagement state model
```mermaid
stateDiagram-v2
  [*] --> Todo
  Todo --> InProgress
  InProgress --> Blocked
  Blocked --> InProgress
  InProgress --> Done: stamp CompletedAt
  Todo --> Cancelled: stamp CompletedAt
  InProgress --> Cancelled: stamp CompletedAt
  Done --> [*]
  Cancelled --> [*]
```

### 13.5 Analytics event foundation flow
```mermaid
graph TD
  Mod[Producing module] -->|IAnalyticsRecorder.RecordAsync| Rec[AnalyticsRecorder]
  Rec -->|validate subject key| Reg[Entity-Type Registry]
  Rec -->|idempotency lookup TenantId+Key| Ev[(AnalyticsEvents)]
  Rec -->|append event + fold bucket, one txn| Ev
  Rec --> DM[(AnalyticsDailyMetrics)]
  Op[Operator] -->|GET analytics-events.view| API[AnalyticsMetricsController]
  API --> Ev
  API --> DM
```

### 13.6 Permission / page / seeder parity flow
```mermaid
graph LR
  P[Backend PermissionProvider] --> Seed[DatabaseSeeder auto-discovery]
  M[MenuProvider] --> Seed
  Seed --> DBp[(Permissions + Menu tables)]
  DBp --> UI[Nexus rail + gated pages]
  P -. same key .-> FEC[FE permission constant]
  M -. slug/route .-> Route[FE route]
```

### 13.7 Multi-provider migration flow
```mermaid
graph TD
  Cfg[Entity configuration] --> Mig[scripe db add-migration]
  Mig --> S[SqlServer migration]
  Mig --> O[Oracle migration]
  Mig --> Pg[PostgreSql migration]
  S & O & Pg --> Seed[scripe db seed: MigrateAsync per module]
```

---

## 14. Exit-gate verdict (recorded)

| Gate | Result |
| --- | --- |
| Architecture boundaries (9 modules) | PASS — 0 cross-module EF nav / DB FK / DbContext / repo / raw-SQL violations |
| Permission parity (WM, Analytics) | PASS — backend ↔ FE ↔ menu ↔ route 1:1, no drift |
| Tenant isolation | PASS — tenant-stamp on write, global filter on read, no `IgnoreQueryFilters`, Analytics read-only |
| Migrations | PASS — 3 providers each, 0 cross-module FK, tenant indexes present |
| Automated tests | PASS — full backend suite 0 failed (WM 19, Analytics 9, CustomFields 19, Party/HRMS 77) |
| Boot verification | PASS — WorkManagement + Analytics both log runtime registration, 0 diagnostics errors |

**No unresolved P0. No Wave-2A-blocking P1.** CO-01/CO-03/CO-04/CO-05 RESOLVED; CO-02 (generator hardening) OPEN as tracked tooling debt with a hand-audit mitigation.

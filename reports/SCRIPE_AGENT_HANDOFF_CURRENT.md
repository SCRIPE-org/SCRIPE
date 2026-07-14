# SCRIPE — Current Agent Handoff

> Refresh at every work-package transition and before any context/quota risk.
> Truth = git + diff + reports + command evidence. Do not trust narrative alone.

---

## SNAPSHOT

- **Date/time:** 2026-07-14 (morning, local +03:00)
- **Agent/model:** Claude Code (Opus 4.8, 1M)
- **Global goal:** Phase 1 carryover closure → revised Phase 2 (2A→2E) → mandatory Release 1 gates → next-step plan → STOP before implementing it.
- **Current phase:** Phase 2 — **Wave 2A COMPLETE & VERIFIED**. Boundary reached: STOP before Wave 2B.
- **Current WP:** NONE active. Wave 2A closed (all WPs 2A-02…2A-11 done, exit gate PASS, testing guide written). Next conversation begins **Wave 2B (Facility/Booking/Catalog/Finance)** only after founder review + explicit approval.
- **Last completed WP:** 2A-11 Analytics Event Foundation — COMMITTED (root 8cf6909 / BE a4b3e19c / FE d996a0d5). 2A-10 before it (root 417286e / BE 38470c10 / FE 05813c7e).

## WAVE 2A EXIT GATE — PASS (2026-07-14)

- **Architecture boundaries:** CLEAN — 0 cross-module EF navigation, 0 cross-module DB FK, 0 foreign DbContext/repo injection, 0 cross-module raw SQL across all 9 scope modules. Both new modules decouple via string entity-type key + loose Guid id (no FK), IEntityTypeRegistry lives in Core.
- **Permission parity:** PASS — WorkManagement `work-items.{view,create,update,delete}` maps 1:1 backend↔FE↔menu↔route; Analytics single read-only `analytics-events.view` (correct internal kernel, no FE CRUD). No spelling drift.
- **Tenant isolation:** PASS — 0 `IgnoreQueryFilters` in Analytics/WM source; recorder always stamps `_currentUser.TenantId` (tenant principal cannot author null-tenant row); Analytics has no mutation API; all lookups run under global tenant filter; controllers `[Authorize][AdminOnly][PermissionRequired][RateLimiting]`. WM update/delete guard system-level (null-tenant) rows.
- **Providers:** all 2A modules have SqlServer+Oracle+PostgreSql migrations; 0 cross-module FK; TenantId indexes present.
- **P0 count: 0. Wave-2A-blocking P1 count: 0.** CO-01/CO-03/CO-04/CO-05 RESOLVED; CO-02 (generator defect) remains P2 tooling debt — MUST hand-audit every future scaffold (recurred live on 2A-11).
- **Testing guide:** `SCRIPE_Wave_2A_Complete_Manual_Testing_and_Verification_Guide.md` (repo root).

## GIT STATE

| Repo | Branch | HEAD | Dirty |
| --- | --- | --- | --- |
| Root | feature/scale-up | **8cf6909** (2A-11 pointer bump) | clean after commit (ledger/handoff dirty this turn) |
| SCRIPE-Backend | Feature/scale-up | **a4b3e19c** (2A-11 Analytics event foundation) | clean after commit |
| SCRIPE-Frontend | Feature/scale-up | **d996a0d5** (2A-11 Analytics Docs Portal) | clean after commit |

No Flutter workspace exists (L-01, Release-1 gap — whole workstream, deferred to 2D per authority).

## WORK COMPLETED THIS SESSION (2026-07-14)

- **2A-11 Analytics Event Foundation** completed & committed (internal kernel — NOT fake CRUD UI):
  - Design: append-only tenant-scoped **AnalyticsEvent** (metric-event contract: EventName, SourceModule, OccurredAt, optional polymorphic SubjectEntityTypeKey+SubjectEntityId validated against IEntityTypeRegistry, optional AssociatedNumericValue, JSON payload, TenantId, IdempotencyKey) + **AnalyticsDailyMetric** operational projection (per tenant+eventName+UTC-day count/sum) + internal **IAnalyticsRecorder** contract other modules call in-process. No user create/edit/delete; only operator-facing surface is READ (event stream + daily projection).
  - **IAnalyticsRecorder impl** (Infrastructure): validates event name + source module + registry key; idempotency via tenant-scoped `(TenantId,IdempotencyKey)` lookup (returns existing, no dup); appends event + folds daily projection in one UnitOfWork transaction; tenant stamped from ICurrentUser.
  - Read side: CQRS queries (GetAnalyticsEvents paged, GetDailyMetrics ranged) + AnalyticsMetricsController (`/api/v1/analytics`, `analytics-events.view` only), AnalyticsEventMappingRule (SecureId, auto-discovered — no manual AddScoped, respects AFD301).
  - Permission provider = single `analytics-events.view` (deliberately not CRUD set); menu localized EN "Analytics"/AR "التحليلات" → read view.
  - Migrations 3 providers (SqlServer/PostgreSql/Oracle): 2 tables, TenantId + composite scoping indexes, tenant-scoped idempotency index, polymorphic subject index, **0 cross-module FK**.
  - **Generator defects fixed**: CO-04 recurred (host `using` in doc-comment + no `AddAnalyticsModule` block) → fixed; **CO-05 (new)**: `--no-cleaner-bg-service` still emitted `AnalyticsSoftDeleteCleanupJob` import + registration in Infra DI → dangling ref/compile break → removed (append-only store needs no soft-delete cleanup anyway).
  - Verify: BE build 0 errors (only pre-existing Hrms 2A-05 warnings); **Analytics tests 9/9**; full backend suite **0 failed** (all projects); **boot-verified** `Module registered: Analytics v1.0 at /api/v1/analytics`, MappingRules 27→28 (recorder rule auto-discovered), 0 diagnostics errors; FE tsc/eslint/build 0; Docs Portal overview + nav + `nav.analytics`(EN/AR) + `modules.analytics.*`(EN/AR).
  - Commits: root **8cf6909** / BE **a4b3e19c** / FE **d996a0d5**.

- **2A-10 WorkManagement** full-stack completed & committed (recovered from interrupted state):
  - Backend was pre-committed (8851fbb7) but had a **P1 completeness gap**: WorkManagement was NEVER wired into the host (`ModuleRegistration.cs` had only a stray `using` inside the doc-comment, no `AddWorkManagementModule` block). At runtime the DbContext, providers, permissions, menu, and migrations were all dead. **Fixed** (BE 38470c10): added the registration block + moved the misplaced using. Boot-verified: `scripe db seed` logs `Module registered: WorkManagement v1.0 at /api/v1/work-items`, DB seeding complete, 0 diagnostics errors.
  - Localized WM menu/workspace labels (were literal `WorkManagement`/`WorkItems` CO-02 placeholders) → EN "Work Management"/"Work Items" + AR, ListTodo icon.
  - Frontend (05813c7e): clean-arch WorkItems vertical (entity/model/mapper/service/repo/DI, useCrudViewModel + GenericCrudView CRUD, permission constants `work-items.*`, EN/AR), `/work-items` route, module-registry + api-factory wiring, Docs Portal overview page + nav + registry + `nav.workManagement`(EN/AR) + `modules.workManagement.*`(EN/AR).
  - **CO-02 defects fixed in interrupted FE work**: duplicate `WORKMANAGEMENT` in api-factory ENV_MAP + duplicate `.env.example` block; docs feature-grid/nav icons corrected to keys present in icon maps (were falling back to 📋 / null).
  - Verify: BE build 0; **19/19 WM tests** (tenant-stamp, ownership guards vs system-level rows, registry-key validation, terminal-status CompletedAt stamping); FE tsc 0 / eslint 0 / next build 0 (`/work-items` compiled). Entity config has TenantId index + composite (OwnerEntityTypeKey,OwnerEntityId) index + maxlengths + query filter.
  - Commits: root **417286e** / BE **38470c10** / FE **05813c7e**.

- **2A-09 CustomFields** full vertical committed (prior session):
  - Backend f817e7a6: module (domain/app/infra/api), 3-provider migrations, permission+menu providers, seeder, soft-delete job, host wiring.
  - **AFD301 fix (CO-03)**: removed manual `AddScoped<IObjectMappingRule>` from OrganizationCore/PartyKernel/Hrms/CustomFields (auto-discovery covers it). Unblocked API boot (broken since 2A-03).
  - **8/8 adversarial-review findings fixed**: 2×P1 ownership guards (Update+Delete vs system-level TenantId=null rows), P1 soft-delete-recreate 500, P2 pagination clamp, 4×P3 dead usings.
  - Frontend bd6b858d: custom-fields module (clean-arch), route, permission-constants, EN/AR locales, Docs Portal page + nav + registry.
  - Verify: build 0/0; tests 19/19; tsc 0; eslint 0; seed boots full host; arch-check CF 91/100 0-critical.

## OPEN ITEMS / CARRYOVER

- **CO-01 (P2):** OrganizationCore 6 entity configs missing `HasIndex(e => e.TenantId)`. Close before 2A exit gate.
- **CO-02 (P2, tooling):** scripe-cli generator defects (search spec, GlobalUsings, module registration, TenantId index, tenant-awareness, mapping-rule double-registration, FE locale/permission gaps). Fix generator before next scaffold OR hand-audit every scaffold. Candidate tooling checkpoint before 2B (heavy scaffolding wave).
- **CO-03 (P1):** RESOLVED + committed (f817e7a6).
- Pre-existing Hrms `StaffMemberMappingRule` CS8604 nullable warnings (2A-05 debt, non-blocking).
- **L-01 (Critical scope):** No Flutter app — Release 1 mandate; whole workstream at 2D.

## EXACT NEXT ACTIONS

**WAVE 2A IS COMPLETE & VERIFIED. This conversation STOPPED before Wave 2B per instruction. The next conversation begins 2B only after founder review + explicit approval.**

1. **Wave 2B — Resource Commerce & Facility Operations** — read `SCRIPE_Facility_Operations_and_Booking_MVP_Execution_Blueprint.md` (governs 2B detail) + Revised Phase 2 §2B first. Includes Facility/Booking/Catalog/Finance slices (2B-12 Facility Analytics consumes the 2A-11 `IAnalyticsRecorder` foundation).
2. **BEFORE any 2B scaffold — fix the scripe-cli generator (CO-02 umbrella, now 5 confirmed defects).** 2B is a heavy scaffolding wave; every `new-module` currently ships: (a) `using` wedged in doc-comment + no `AddXxxModule` host block (CO-04, reproduced twice), (b) non-tenant-aware entities + no tenant stamp (P0), (c) AFD301 manual mapping registration (CO-03), (d) `e.Name` search spec, (e) `--no-cleaner-bg-service` still wires the cleanup job (CO-05). Either fix the generator OR hand-audit every scaffold. This is the highest-leverage pre-2B task.
3. Then execute 2B work packages: full vertical each (backend 3-provider + tenant scoping + host wiring + boot-verify + permissions/menu parity + FE + EN/AR/RTL + Docs + tests + commit + pointer bump + ledger).
4. Wave 2B exit gate → 2B testing guide → STOP before 2C. (2C Multi-Sport Academy → 2D Football Intelligence incl Flutter → 2E Integration/Pilot/Release Hardening → Phase 2 master testing guide → next-step plan → STOP remain the wider Global Goal.)

## DO NOT REPEAT

- Do NOT re-add manual `AddScoped<IObjectMappingRule>` — auto-discovery covers it (AFD301/CO-03).
- Do NOT run `scripe db seed` foreground w/ short timeout — host stays up; run bg + kill port 5000.
- Do NOT trust scripe-cli scaffold output without CO-02 hand-audit.
- **Do NOT assume a committed backend module is wired** — 2A-10 proved a module can build + pass tests while NEVER being registered in `src/Host/API/Extensions/ModuleRegistration.cs`. ALWAYS grep host for `AddXxxModule(` (not just the `using`) and boot-verify with `scripe db seed` → look for `Module registered: <X>` line. Candidate CO-02 generator gap (new-module may emit `using` into the doc-comment block instead of the import section, and may skip the `if (isMonolith ...)` block).
- Do NOT use PowerShell here-string (`@'...'@`) syntax in the Bash tool — use `$(cat <<'EOF' ... EOF)`.
- Do NOT reset/clean/stash the dirty tree.

## AUTHORITY / READING ORDER FOR NEXT AGENT

1. AGENTS.md → CLAUDE.md
2. 8 master files (Ultimate Master Blueprint → … → Ultimate Implementation Master Plan)
3. This handoff + ledger
4. `git log --oneline -15` in both submodules; `git submodule status` at root

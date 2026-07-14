# SCRIPE — Current Agent Handoff

> Refresh at every work-package transition and before any context/quota risk.
> Truth = git + diff + reports + command evidence. Do not trust narrative alone.

---

## SNAPSHOT

- **Date/time:** 2026-07-14 (morning, local +03:00)
- **Agent/model:** Claude Code (Opus 4.8, 1M)
- **Global goal:** Phase 1 carryover closure → revised Phase 2 (2A→2E) → mandatory Release 1 gates → next-step plan → STOP before implementing it.
- **Current phase:** Phase 2, Wave 2A (Foundation Closure & Operating Model)
- **Current WP:** Wave 2A carryover closure (CO-01) → Wave 2A Exit Gate → Wave 2A testing guide → STOP before 2B
- **Last completed WP:** 2A-11 Analytics Event Foundation — COMMITTED (root 8cf6909 / BE a4b3e19c / FE d996a0d5). 2A-10 before it (root 417286e / BE 38470c10 / FE 05813c7e).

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

1. **2A-11 Analytics Event Foundation** — read Revised Phase 2 §2A-11 authority first. Internal event-foundation kernel (tenant-scoped analytics event envelope: TenantId, actor/context, correlation/causation, event name+version, source module, timestamp, payload-safety, ingestion path, idempotency, retention). No fake UI CRUD for an internal kernel — full-stack = all APPLICABLE layers. Backend + 3-provider migrations + tests + Docs + commit. HAND-AUDIT any scaffold for CO-02.
2. **Close CO-01 (P2)** — OrganizationCore 6 entity configs missing `HasIndex(e => e.TenantId)`. Add + 3-provider migrations (non-destructive) + build/tests + commit. Must close before 2A exit gate.
3. **Wave 2A exit gate** — arch-check (no cross-module FK/nav); tenant-isolation review; migration clean+upgrade for all 3 providers; permission/page/seeder parity matrix; security review; no unresolved P0/blocking-P1.
4. **Create** `SCRIPE_Wave_2A_Complete_Manual_Testing_and_Verification_Guide.md` (repo-evidence-based, all 2A-02..2A-11 + matrices + Mermaid).
5. Founder summary → STOP before Wave 2B. (2B→2C→2D incl Flutter→2E remain the wider Global Goal.)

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

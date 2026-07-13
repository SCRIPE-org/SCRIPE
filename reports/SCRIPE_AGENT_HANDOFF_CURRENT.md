# SCRIPE — Current Agent Handoff

> Refresh at every work-package transition and before any context/quota risk.
> Truth = git + diff + reports + command evidence. Do not trust narrative alone.

---

## SNAPSHOT

- **Date/time:** 2026-07-13 (evening, local +03:00)
- **Agent/model:** Claude Code (Opus 4.x)
- **Global goal:** Phase 1 carryover closure → revised Phase 2 (2A→2E) → mandatory Release 1 gates → next-step plan → STOP before implementing it.
- **Current phase:** Phase 2, Wave 2A (Foundation Closure & Operating Model)
- **Current WP:** 2A-10 WorkManagement Minimum Slice (STARTING)
- **Last completed WP:** 2A-09 CustomFields (backend + frontend + Docs Portal) — COMMITTED

## GIT STATE

| Repo | Branch | HEAD | Dirty |
| --- | --- | --- | --- |
| Root | feature/scale-up | 178dcec (pointer commit pending this turn) | submodule pointers ahead + ledger/handoff |
| SCRIPE-Backend | Feature/scale-up | **f817e7a6** (2A-09) | clean after commit |
| SCRIPE-Frontend | Feature/scale-up | **bd6b858d** (2A-09) | clean after commit |

No Flutter workspace exists (L-01, Release-1 gap — whole workstream, deferred to 2D per authority).

## WORK COMPLETED THIS SESSION

- **2A-09 CustomFields** full vertical committed:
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

1. Commit root submodule pointers (BE f817e7a6 + FE bd6b858d) + ledger + handoff coherently.
2. **2A-10 WorkManagement Minimum Slice** — read Revised Phase 2 plan §2A + AGENTS §5 ownership (generic tasks/notes/comments/assignments/activity, polymorphic OwnerEntityType+OwnerEntityId, no cross-module FK). Prefer `scripe new-module` but HAND-AUDIT for CO-02 defects (tenant-awareness, mapping registration, search spec, indexes). Full vertical: backend + 3-provider migrations + permissions + FE + EN/AR + Docs + tests + commit.
3. **2A-11 Analytics Event Foundation** — event/projection foundation, IAnalyticsDataSource pattern.
4. **Wave 2A exit gate** — close CO-01; arch-check; migration clean+upgrade; permission parity; tenant-isolation tests.
5. Continue 2B → 2C → 2D (incl Flutter) → 2E → Phase 2 verification → final master testing guide → next-step plan → STOP.

## DO NOT REPEAT

- Do NOT re-add manual `AddScoped<IObjectMappingRule>` — auto-discovery covers it (AFD301/CO-03).
- Do NOT run `scripe db seed` foreground w/ short timeout — host stays up; run bg + kill port 5000.
- Do NOT trust scripe-cli scaffold output without CO-02 hand-audit.
- Do NOT use PowerShell here-string (`@'...'@`) syntax in the Bash tool — use `$(cat <<'EOF' ... EOF)`.
- Do NOT reset/clean/stash the dirty tree.

## AUTHORITY / READING ORDER FOR NEXT AGENT

1. AGENTS.md → CLAUDE.md
2. 8 master files (Ultimate Master Blueprint → … → Ultimate Implementation Master Plan)
3. This handoff + ledger
4. `git log --oneline -15` in both submodules; `git submodule status` at root

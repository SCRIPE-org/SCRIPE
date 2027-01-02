---
name: scripe-root-cause
description: Systematic full-stack debugging, root-cause proof, and mandatory sibling-sweep skill for SCRIPE (.NET 10, AstraFlow, Multi-DB EF Core, Auth/Cookies, Vite, TanStack Router, TanStack Query). Enforces reproducing first, sweeping all sibling modules/providers, adding regression tests, and micro-committing fixes immediately.
metadata:
  version: "1.0.0"
  domain: "Quality, Reliability & Observability"
  author: "SCRIPE Engineering"
---

# SCRIPE Root-Cause Debugging & Sibling Sweep (`scripe-root-cause`)

> **REPRODUCE FIRST. TRACE ACROSS LAYERS. SWEEP ALL SIBLINGS. FIX AT SOURCE + REGRESSION TEST.**
> Codifies the exact root-cause + sibling-sweep engineering rigor demonstrated in `BE #217` and `BE #221`.

---

## 1. The 6-Phase Root-Cause Loop

Never guess-patch symptoms, swallow exceptions, or relax test assertions. Execute in strict order:

### Phase 1 — Reproduce First
- Capture the exact failing test, HTTP response/status, console/network trace, or compiler/migration diagnostic (`VERIFIED FACT`).
- Never start editing until you can reliably reproduce the failure.

### Phase 2 — Cross-Layer Trace
Trace the full path across SCRIPE's stack using [references/layer-diagnostic-playbooks.md](references/layer-diagnostic-playbooks.md):
- **Backend:** Controller → AstraFlow Mediator/Behaviors → Handler (`Result<T>`) → Domain Entity → EF Core / Multi-DB SQL / RLS → Outbox/Cache.
- **Auth & Security:** Cookie (`scripe_refresh_token`) → `Origin` policy → Rate limiter (NAT-safe) → `RoleGraph` / `SecurityPolicy` cache → PBAC gate.
- **Frontend:** View → ViewModel (`useCrudViewModel`) → Repository → Service → TanStack Query (`@core/query`) → Locale/Token layer.

### Phase 3 — Prove Root Cause at Exact `file:line`
- State the root cause citing exact observed `file:line` symbols and runtime behavior.
- Explicitly separate `VERIFIED FACT` from `INFERENCE` — verify any hypothesis before fixing.

### Phase 4 — Mandatory Sibling Sweep *(Critical)*
Before writing the fix, search the entire monorepo for every sibling exhibiting the exact same flaw (see [references/sibling-sweep-checklist.md](references/sibling-sweep-checklist.md)):
- e.g., if `SettingsAuditLog` had missing snapshot sanitization in one handler, sweep ALL settings/branding handlers (`BE #217`).
- e.g., if `RoleGraph` cache had an eviction race or stale prefix, sweep `SecurityPolicy`, `AuthOriginPolicy`, and `MemoryCacheService` (`BE #221`).
- e.g., if an EF query broke on PostgreSQL, sweep SQL Server and Oracle configurations too.

### Phase 5 — Fix at Source + Paired Regression Test
- Fix the true root cause cleanly across all affected siblings without introducing bloat or bypassing architecture rules.
- Write a targeted regression test that **fails without the fix** and **passes with the fix** (never relax or skip existing assertions).

### Phase 6 — Immediate Micro-Commit
- Verify `0` compile errors + `arch-check` + regression suite passing.
- Commit the fix + paired test slice immediately via **`scripe-git-pr`** before investigating the next unrelated issue.

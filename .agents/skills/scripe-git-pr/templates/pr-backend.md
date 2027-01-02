## 📋 Backend Summary

> **⚠️ Merge-First Prerequisite *(remove if none)*:**
> Merge `<PR link>` into `development` **first** if required for green CI.
>
> **Executive Takeaway (Read This First):**
> This PR implements/resolves **<ISSUE-KEY>** *(Parent Epic: `<EPIC-KEY>`, WP-ID: `<WP-ID>`)* — `<concise architectural & behavioral summary>` — at HEAD `<HEAD_SHA>` (`<review/freeze posture>`).

> **Zero Scope Creep / Sibling Compatibility Guarantee:**
> - Scoped strictly to **`<N>` files** (`+<ADD> / -<DEL>`).
> - **`0` unintended module edits**, **`<0 or N>` EF Core migrations**, **`<0 or N>` package changes**.
> - **Sibling Overlap Check:** `<0 file overlaps across open SCRIPE-Backend PRs #... OR explicit overlap/rebase note>`.

Jira: `<ISSUE-KEY>` (Parent: `<PARENT-KEY>`)

---

### What Changed at a Glance (Before vs. After)

| Dimension | Before This PR (`origin/development @ <BASE_SHA>`) | After This PR (`<HEAD_SHA>`) |
|---|---|---|
| `<Capability / Module 1>` | `<Old behavior / defect / bottleneck>` | `<New invariant / implementation / fix>` |
| `<Capability / Security 2>` | `<Old behavior>` | `<New behavior>` |

```mermaid
flowchart LR
  Before["Before (<BASE_SHA>)"] --> Change["<Core Change / Fix>"]
  Change --> Invariant["<Verified Enforced Invariant>"]
```

### Commit Walkthrough (`<BRANCH_NAME>`)

1. `<SHA9>` — `<type>(<scope>): <commit message>`
2. `<SHA9>` — `test(<scope>): <regression/unit test commit message>`

### File Inventory & Cross-Repository PR Stack & Merge Order

| File / Layer | Change | Purpose |
|---|---|---|
| `<src/Modules/...>` | Modified / Added | `<Concise purpose>` |

| Order | Repository | PR | Tracking / Role | Status |
|---|---|---|---|---|
| **1** | `SCRIPE-Backend` | **This PR** | `<ISSUE-KEY>` backend implementation | `OPEN` |
| **2** | `SCRIPE-Frontend` | `<#NUM or N/A>` | Paired UI / contract consumer | `<OPEN / N/A>` |

---

## 🏷️ Change Type

- [ ] 🚀 **Feature** (new endpoint, command, query, or event)
- [ ] 🐛 **Bug Fix** (defect resolution in handler or domain model)
- [ ] 💥 **Breaking Change** (contract change or database schema alteration)
- [ ] ⚡ **Performance** (query optimization, caching, index tuning)
- [ ] 🗄️ **Migration** (new EF Core migration across SqlServer / PostgreSql / Oracle)

---

## 🛡️ Backend Architectural Checklist

- [ ] **AstraFlow / CQRS:** Commands and Queries separated, returning `Result<T>`. No business exceptions for flow control. For dependency changes, verify the latest compatible stable release and confirm that the AstraFlow package pins match the root CLI manifest.
- [ ] **Cross-Module Isolation:** Zero EF navigation properties or foreign keys across module boundaries. Only stable Guids.
- [ ] **Audit Trail & Soft Delete:** New entities inherit from `AuditableEntity` and carry `[AuditRedacted]` where sensitive.
- [ ] **Concurrency & Idempotency:** `RowVersion` on mutable entities; `IIdempotentCommand` + `IRequireFeature` enforced.
- [ ] **Database Agnostic:** Configured for SQL Server, PostgreSQL, and Oracle without provider-specific hardcoding.
- [ ] **Tests:** Unit and Application tests added / updated. All reported tests passing at `<HEAD_SHA>`.

---

## 🧪 Verification Evidence

```shell
# Executed post-final-edit at HEAD <HEAD_SHA> in SCRIPE-Backend
dotnet csharpier check <paths>          # exit 0 (<N>/<N> clean)
scripe arch-check --target backend      # exit 0 (score: <X>/100, critical: 0)
dotnet build SCRIPE-Backend.slnx -c Release --no-restore   # 0 Error(s)
dotnet test <TestProject.csproj> -c Release --no-build     # <P> passed, 0 failed, <S> skipped
```

> **Local Parity Coverage Disclosure:** `<Explicitly list any checks not executed locally, e.g., LiveDb PostgreSQL/Oracle migration diff, Docker build, or N/A if all ran>`.

### Remote CI, GitHub Actions & CodeRabbit Status

- **GitHub Actions:** `<COMPLETED / PENDING / External block explanation>`
- **CodeRabbit Status:** `<0 inline comments / N comments (C critical, M major, m minor) — exact triage/reply status>`

### Independent Peer Review Verdicts

| Reviewer | HEAD SHA | Verdict | Scope Verified |
|---|---|---|---|
| `<@reviewer or Pending>` | `<HEAD_SHA>` | `<PASS / PENDING>` | `<Exact files/suites verified>` |

---

## 🔄 Rollback Plan

- `git revert <FIRST_SHA>^..<HEAD_SHA>` on `<BRANCH_NAME>` (`<0 database migrations OR EF rollback steps>`).

## 👀 Human / Founder Review Checklist

- [ ] Review architectural diff and any open CodeRabbit findings before approval & merge.
- [ ] Confirm cross-repo merge order with sibling PRs (`<links or N/A>`).
- [ ] Verify Jira `<ISSUE-KEY>` transitions cleanly from `Code Review` to `Ready for QA` / `Done` upon merge.

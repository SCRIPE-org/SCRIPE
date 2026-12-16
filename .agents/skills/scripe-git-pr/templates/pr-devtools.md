## 📋 Dev-Tools / CLI Summary

> **⚠️ Merge-First Prerequisite *(remove if none)*:**  
> Merge `<PR link>` into `development` **first** if required for green CI.
>
> **Executive Takeaway (Read This First):**  
> This PR implements/updates **<ISSUE-KEY>** — `<concise summary of CLI commands, scanners, templates, or skill/rule registries>` — at HEAD `<HEAD_SHA>`.

> **Zero Scope Creep / Sibling Compatibility Guarantee:**  
> - Scoped strictly to **`<N>` files** (`+<ADD> / -<DEL>`).  
> - **`0` app runtime edits** outside `SCRIPE-Dev-Tools`.  
> - **Sibling Overlap Check:** `<0 file overlaps across open SCRIPE-Dev-Tools PRs>`.

Jira: `<ISSUE-KEY>` (Parent: `<PARENT-KEY>`)

---

### What Changed at a Glance (Before vs. After)

| Dimension | Before This PR (`origin/development @ <BASE_SHA>`) | After This PR (`<HEAD_SHA>`) |
|---|---|---|
| `<Scanner / Command / Registry>` | `<Old coverage / behavior>` | `<New rule / command / parity>` |
| `<Tests / Safety Gates>` | `<Old coverage>` | `<New deterministic tests & assertions>` |

```mermaid
flowchart LR
  Before["Before (<BASE_SHA>)"] --> Change["<CLI / Scanner / Registry Change>"]
  Change --> Gate["<Deterministic Gate / Vitest Parity>"]
  Gate --> Sync["<Root .agents/ & Manifest Sync>"]
```

### Commit Walkthrough (`<BRANCH_NAME>`)

1. `<SHA9>` — `<type>(<scope>): <commit message>`
2. `<SHA9>` — `test(<scope>): <vitest test commit>`

### File Inventory & Cross-Repository PR Stack & Merge Order

| File / Subsystem | Change | Purpose |
|---|---|---|
| `<scripe-cli/src/...>` | Modified / Added | `<Concise purpose>` |
| `<scripe-cli/tests/...>` | Modified / Added | `<Vitest parity coverage>` |

| Order | Repository | PR | Role | Status |
|---|---|---|---|---|
| **1** | `SCRIPE-Dev-Tools` | **This PR** | CLI / scanners / skill catalog | `OPEN` |
| **2** | `SCRIPE` (Root) | `<#NUM or Pending>` | Submodule pointer & `.agents/` sync | `<OPEN / PENDING>` |

---

## 🏷️ Change Type

- [ ] 🚀 **Feature** (new CLI command or `arch-check` scanner rule)
- [ ] 🐛 **Bug Fix** (generator, parser, or safety gate fix)
- [ ] 🔨 **Refactoring** (CLI modularization without breaking flags)
- [ ] ⚙️ **Chore / Tests** (manifest parity or Vitest coverage)

---

## 🛡️ Dev-Tools Architectural Checklist

- [ ] **Manifest & Skill Registry Parity:** `pnpm export:manifest` / `SCRIPE_SKILLS_CATALOG` / `SCRIPE_RULES_CATALOG` match `.agents/`.
- [ ] **Safety Tiers Preserved:** Tier 4 destructive commands retain explicit authorization guards.
- [ ] **Zero False Positives:** Domain-first naming and AST rules tested against fixture repos.
- [ ] **Build, Lint & Tests:** `tsc`, `oxlint`, and `vitest run` pass with 0 errors at `<HEAD_SHA>`.

---

## 🧪 Verification Evidence

```shell
# Executed post-final-edit at HEAD <HEAD_SHA> in SCRIPE-Dev-Tools/scripe-cli
pnpm build     # exit 0
pnpm lint      # exit 0
pnpm test      # <P> passed, 0 failed
```

> **Local Parity Coverage Disclosure:** `<State any skipped suites or N/A if full Vitest suite passed>`.

### Remote CI & CodeRabbit Status

- **GitHub Actions / CodeRabbit:** `<Status & thread counts>`

### Independent Peer Review Verdicts

| Reviewer | HEAD SHA | Verdict | Scope Verified |
|---|---|---|---|
| `<@reviewer or Pending>` | `<HEAD_SHA>` | `<PASS / PENDING>` | `<Exact files/suites verified>` |

---

## 🔄 Rollback Plan

- `git revert <FIRST_SHA>^..<HEAD_SHA>` on `<BRANCH_NAME>`.

## 👀 Human / Founder Review Checklist

- [ ] Confirm CLI manifest and tests align with root `.agents/` governance.
- [ ] Merge before dependent root `SCRIPE` submodule bump PR.

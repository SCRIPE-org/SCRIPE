## 📋 Frontend Summary

> **⚠️ Merge-First Prerequisite *(remove if none)*:**  
> Merge `<PR link>` into `development` **first** if required for green `pnpm install --frozen-lockfile` / CI.
>
> **Executive Takeaway (Read This First):**  
> This PR implements/resolves **<ISSUE-KEY>** *(Parent Epic: `<EPIC-KEY>`, WP-ID: `<WP-ID>`)* — `<concise UI/MVVM/state-contract summary>` — at HEAD `<HEAD_SHA>` (`<review/freeze posture>`).

> **Zero Scope Creep / Sibling Compatibility Guarantee:**  
> - Scoped strictly to **`<N>` files** (`+<ADD> / -<DEL>`).  
> - **`0` unintended edits**, **`<0 or N>` dependency changes**, **`0` legacy visual redesigns outside scope**.  
> - **Sibling Overlap Check:** `<0 file overlaps across open SCRIPE-Frontend PRs #... OR explicit overlap/rebase note>`.

Jira: `<ISSUE-KEY>` (Parent: `<PARENT-KEY>`)

---

### What Changed at a Glance (Before vs. After)

| Dimension | Before This PR (`origin/development @ <BASE_SHA>`) | After This PR (`<HEAD_SHA>`) |
|---|---|---|
| `<UI / State / Hook Contract>` | `<Old behavior / trap / bug>` | `<New invariant / contract / fix>` |
| `<Localization / A11y / Theme>` | `<Old behavior>` | `<New behavior>` |

```mermaid
flowchart TD
  Trigger["<Entry / Hook / Gate>"] --> Check["<Precedence / Guard>"]
  Check --> State["<Verified Output / UI State>"]
```

### Commit Walkthrough (`<BRANCH_NAME>`)

1. `<SHA9>` — `<type>(<scope>): <commit message>`
2. `<SHA9>` — `test(<scope>): <Vitest / Playwright regression test commit>`

### File Inventory & Cross-Repository PR Stack & Merge Order

| File / Sub-Module | Change | Purpose |
|---|---|---|
| `<src/...>` | Added / Modified | `<Concise purpose>` |

| Order | Repository | PR | Tracking / Role | Status |
|---|---|---|---|---|
| **1** | `SCRIPE-Backend` | `<#NUM or N/A>` | Authoritative API / contract | `<MERGED / OPEN / N/A>` |
| **2** | `SCRIPE-Frontend` | **This PR** | `<ISSUE-KEY>` frontend implementation | `OPEN` |

---

## 🏷️ Change Type

- [ ] 🚀 **Feature** (new view, modal, or interactive workflow)
- [ ] 🐛 **Bug Fix** (UI glitch, state bug, or rendering issue)
- [ ] 🎨 **Design System** (updates to `@core/ui/*` or theme tokens)
- [ ] 🌐 **Localization** (EN / AR translation keys or RTL layout fix)
- [ ] ⚡ **Performance** (bundle optimization, memoization, dynamic imports)

---

## 🛡️ Frontend Architectural Checklist

- [ ] **Sub-Module Architecture:** All code lives in a named sub-module or `@core/*` primitive (zero root-level `src/` or `locales/` inside modules).
- [ ] **Data Flow:** `View → ViewModel (hook) → Repository → Service → IApiService → HTTP`. Zero DTOs in presentation layer.
- [ ] **Design System Mandate:** Uses `@core/ui/*` shared components & Nexus tokens (`FE-037`). Zero raw `<input>`/`<button>`/`text-white` on light/accent surfaces.
- [ ] **Bilingual Parity:** All new static keys added to both `.en.ts` and `.ar.ts` (zero inline `isAr ?` ternaries).
- [ ] **RTL & Light/Dark Tested:** Verified across LTR/RTL and Light/Dark themes.
- [ ] **React 19 Compiler Safe:** No optional-chaining dependency traps or redundant manual `useMemo`.

---

## 🧪 Verification Evidence

```shell
# Executed post-final-edit at HEAD <HEAD_SHA> in SCRIPE-Frontend
pnpm oxlint <paths>                     # exit 0
pnpm tsc --noEmit                       # exit 0
scripe validate-locales                 # exit 0
scripe arch-check --target frontend     # exit 0 (score: <X>/100, violations: 0)
pnpm vitest run <suites>                # <P>/<P> passed, 0 failed, 0 skipped
pnpm build                              # exit 0
```

> **Local Parity Coverage Disclosure:** `<Explicitly list any checks not executed locally, e.g., Playwright full browser E2E, or N/A if all ran>`.

### Remote CI, GitHub Actions, Vercel & CodeRabbit Status

- **GitHub Actions / Vercel:** `<COMPLETED / PENDING / External block explanation>`
- **CodeRabbit Status:** `<0 inline comments / N comments (C critical, M major, m minor) — exact triage/reply status>`

### Independent Peer Review Verdicts

| Reviewer | HEAD SHA | Verdict | Scope Verified |
|---|---|---|---|
| `<@reviewer or Pending>` | `<HEAD_SHA>` | `<PASS / PENDING>` | `<Exact files/suites verified>` |

---

## 📸 Visual Evidence / Review Scope

- `<List EN/AR + Light/Dark screenshots or note "Non-visual @core/* logic change — unit-tested only">`

## 🔄 Rollback Plan

- `git revert <FIRST_SHA>^..<HEAD_SHA>` on `<BRANCH_NAME>` (`0` backend/schema side effects).

## 👀 Human / Founder Review Checklist

- [ ] Review diff and any open CodeRabbit comments before approval & merge.
- [ ] Confirm cross-repo merge order with prerequisite/sibling PRs (`<links or N/A>`).
- [ ] Verify Jira `<ISSUE-KEY>` transitions cleanly from `Code Review` to `Ready for QA` / `Done` upon merge.

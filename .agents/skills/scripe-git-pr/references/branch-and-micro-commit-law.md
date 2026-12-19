# Branching & Commit-As-You-Go Micro-Slicing Law

## 1. Branch Initialization Protocol

Before writing the first line of code in ANY repo (`SCRIPE`, `SCRIPE-Backend`, `SCRIPE-Frontend`, `SCRIPE-Dev-Tools`, `SCRIPE-Coach-App`, `SCRIPE-Docs-Portal`):

1. Check current branch and working tree:
   ```powershell
   git status -sb
   git branch --show-current
   ```
2. If on `main` or `development`, create a fresh domain branch from `origin/development` (or `development` if offline):
   ```powershell
   git fetch origin development
   git checkout -b <type>/<ISSUE-KEY>-<domain-slug> origin/development
   ```
3. Never use ephemeral delivery tokens (`wave1`, `phase2`, `sprint3`, `task4`, `milestone2`) in branch names.
4. For multi-repo features, create the **exact same branch name** in every touched submodule and in root `SCRIPE` (when bumping pointers or root `.agents/`).

---

## 2. Why Commit-As-You-Go Beats Retroactive Slicing

Retroactive slicing at the end of a long coding session causes:
- Accidental mixing of formatting, refactoring, bug fixes, and feature logic inside the same hunks.
- Broken intermediate commits that fail compilation when bisected (`git bisect`).
- Lost time untangling edits and higher risk of staging unintended files.

**The SCRIPE Micro-Slicing Rule:**
> **Edit one small cohesive slice → Verify `0` compile errors + slice tests pass → Stage ONLY that slice's files → `git commit` immediately → Proceed to next slice.**

### Ideal Slice Boundaries (Modeled on `FE #200` & `BE #217`)

| Layer / Activity | Ideal Commit Slice | Typical Size |
|---|---|---|
| Domain primitive / pure contract | Entity/enum/pure resolver (`feat(query): implement unified 10-state...`) | 1–5 files |
| Paired unit test for that contract | Matching spec/unit test (`test(query): add 10-state query UI contract...`) | 1–3 files |
| Application command / query / handler | Command + Validator + Handler + Mapping (`feat(crm): ...`) | 2–6 files |
| Infrastructure / caching / EF config | Repository / Interceptor / Cache service (`fix(caching): ...`) | 1–4 files |
| Multi-DB EF migrations | 3-provider migration set for one bounded change (`feat(db): ...`) | 3–9 generated files |
| Bug fix + sibling sweep | Root-cause fix across affected siblings (`fix(audit): ...`) | 1–6 files |
| Regression test for bug fix | Repro test proving old bug fails & fix passes (`test(audit): ...`) | 1–2 files |
| CodeRabbit review round fix | Targeted remediation + regression test per round (`fix(...): ...` + `test(...): ...`) | 1–4 files |

### Splitting Accidental Mixed Edits
If you notice two unrelated concerns edited in the same file:
- Use `git add -p <file>` to stage only the hunks belonging to the first concern, compile/test, commit, and then stage the remaining hunks in the next commit.

---

## 3. Submodule & Root Pointer Synchronization Order

1. Commit and push **all child submodules first** (`git push -u origin <branch>`).
2. Verify each child submodule HEAD exists on `origin` before bumping pointers in root `SCRIPE`.
3. Only then commit the submodule pointer updates in root `SCRIPE` (`chore(submodules): sync <ISSUE-KEY> child PR pointers`) and push root `SCRIPE`.
4. Never commit dirty or unpushed submodule SHAs into root `SCRIPE` (breaks CI checkout for everyone else).

# SCRIPE Anti-Rationalization Matrix

| # | Agent Thought / Temptation | SCRIPE Invariant Violated | Mandatory Action |
|---|---|---|---|
| 1 | "I'll just edit on `development` and branch later." | `git-branching-and-pr-workflow.md` | Create `<type>/<ISSUE-KEY>-<domain-slug>` from `origin/development` BEFORE editing. |
| 2 | "Let me finish all 15 files, then split commits." | Commit-As-You-Go Micro-Slicing Law | Compile + test + commit after EVERY small cohesive slice. |
| 3 | "I'll use `security(rls): ...` as the PR title." | `pr-lint.yml` (`amannn/action-semantic-pull-request`) | Use `security/` for branch names ONLY; use `feat(security):` or `fix(authz):` for PR titles. |
| 4 | "I'll jump straight to `Done` since tests pass." | `issue-tracker-lifecycle-sync.md` | Hard stop at `Code Review` / `In Review`. Run `check_tracker_transition_safety.py`. |
| 5 | "I moved the Sub-task; Parent can stay in Backlog." | Parent + Sub-task Sync Law | Promote Parent to `In Progress` on start; promote Parent to `Code Review` ONLY when 100% of siblings reach review. |
| 6 | "CodeRabbit said X, let me blindly rewrite it." | `scripe-coderabbit-triage` | Inspect cited `file:line` first; never add harmful complexity for false positives. |
| 7 | "GitHub Actions failed, maybe ignore it." | Honest CI Disclosure Law | Root-cause whether it's real code, Order-0 lockfile/CPM, or billing block; disclose truthfully. |
| 8 | "I'll write the entity & handler manually." | CLI-First Law (`AGENTS.md`) | Run `scripe new-module`, `scripe new-feature`, `scripe new-cqrs`, `scripe db add-migration`. |
| 9 | "Bug fixed in this handler; done!" | Sibling Sweep Law (`scripe-root-cause`) | Sweep ALL sibling handlers/modules/DB providers for the exact same flaw before committing. |
| 10 | "I'll run PostgreSQL migration only." | Multi-DB Agnosticism | Keep SQL Server, PostgreSQL, and Oracle migrations + `scripe db diff --all-providers` at 0 drift. |
| 11 | "Quick `isAr ? 'نعم' : 'Yes'` ternary is fine." | Strict Bilingual Locale Law | Put 100% of static UI copy in `locales/*.en.ts` + `*.ar.ts` and verify `scripe validate-locales`. |
| 12 | "Mocked API test proves the feature works." | `uat-readiness-and-seeding.md` | Run live `:5035` + `:3000` unmocked Playwright captures via `scripe-uat-evidence`. |
| 13 | "Let me scan the whole monorepo with `egm-bootstrap`." | EGM 15-Directory Safety Gate | Ask user first if >15 directories, or scope `scripe-egm-contracts` strictly to touched modules. |
| 14 | "No need to run `arch-check`, nothing big changed." | 5-Stage Verification Gate | Run `scripe arch-check` (`0` errors) and `scripe check` after final edits. |
| 15 | "I'll bump root submodule before pushing child repo." | Submodule Pointer Integrity | Push ALL child submodule branches to `origin` FIRST, then update root `SCRIPE`. |

# Controlled 3-repository release alignment

**Observed 2026-10-08:** monorepo `5939b69...` pins backend `43fe62e...` (one behind backend main `0adcae...`) and frontend `d4fd986...` (open PR branch, not frontend main `102d521...`). The issue is not theoretical: a checkout of the monorepo main can include code that is not merged in the submodule's main. Gitlink entries are exact commits even if `.gitmodules` says `branch=main`.

1. Check and record `git status --porcelain`, `git submodule status --recursive`, `git -C SCRIPE-Backend rev-parse HEAD`, `git -C SCRIPE-Frontend rev-parse HEAD`, both child main refs.
2. Validate current frontend PR #57 branch with green TypeScript check, lint, unit tests, production build, required Vercel step and independent review. Merging only when all gates green.
3. Independently validate backend main build/test/security (status pending at snapshot). If backend main changes after snapshot, collect new SHA and regression evidence.
4. Merge child PRs into their appropriate respective main branches. Do not update the parent gitlink to point at an unmerged feature SHA.
5. Integration owner opens one small monorepo PR updating only vetted submodule gitlinks and necessary docs; CI verifies checkout with `--recurse-submodules` and resolves package/project versions.
6. Never force push, reset submodules, or destroy uncommitted work as a 'sync' shortcut. Treat differences between parent pinned SHAs and child main as explicit reviewed changes.
7. The docs pack must record pinned triples for every important E2E: `Monorepo SHA / Backend SHA / Frontend SHA`; if different, mark mixed-snapshot E2E evidence invalid.

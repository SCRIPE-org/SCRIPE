# Honest CI, CodeQL & Secret-Scan Disclosure Guide

## 1. Root-Cause Classification of Failing Checks

| Failure Pattern | True Root Cause | Required Action & Disclosure |
|---|---|---|
| `CS0234`, `ERR_PNPM_BROKEN_LOCKFILE`, or workflow failure on untouched `development` files | Upstream `origin/development` break (Order-0 blocker) | Do **NOT** hack unrelated lockfiles/`.csproj` inside a feature PR. Reference the Order-0 fix PR (e.g., `BE #234` / `FE #214`) in the Merge-First Prerequisite Banner, and verify `[push]` / local build cleanly. |
| All hosted jobs fail in ~2s before checkout (`billing` / `spending limit`) | GitHub org Actions billing block | Disclose explicitly in **Remote CI Status**; never disguise as green; execute and paste full local `csharpier`/`oxlint`/`arch-check`/Release build/test suite evidence instead. |
| `CodeQL` alert in PR-modified file | Real security/dataflow sink or taint path | Treat as `CRITICAL`/`MAJOR`: fix at source, add negative security test, micro-commit, re-verify. |
| `Detect Leaked Secrets` (`gitleaks`) alert | Committed token, password, or private key fixture | **STOP.** Remove secret, replace with synthetic safe dummy / `.gitleaksignore` ONLY if verified false-positive test hash; notify founder if real credential was ever pushed. |
| `Validate PR Title` (`pr-lint.yml`) failure | Title lacks Conventional Commit type or uses forbidden `security(...)` | Fix PR title immediately (`feat(security): ...` or `fix(authz): ...`). |

## 2. Mandatory Local Parity Coverage Disclosure Block

Whenever ANY environment-dependent check (Docker LiveDb, PostgreSQL RLS suite, Oracle migration drift, Playwright full E2E) could not run locally, ALWAYS include:

```markdown
> **Local Parity Coverage Disclosure:** `<List exact skipped checks and concrete reason (e.g., Docker not running / isolated worktree)>`; `<List exact checks that DID pass at <HEAD_SHA>>`.
```

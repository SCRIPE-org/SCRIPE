# Next Repository Verification Commands and Evidence Requirements

> **Snapshot:** 2026-10-08. **Status:** DRAFT / discussion-ready, not executable specification until approved. **Truth tags:** `AS_BUILT_CODE`, `TARGET_APPROVED`, `TARGET_PROPOSED`, `VALIDATION_REQUIRED`. No tests, SQL migrations, live data or production runtime were executed for this Phase 1 documentation update. **Security:** sensitive party data never belongs in examples, public logs or uncontrolled indexes.

This file is for a coding agent with the live .NET 10 / Next.js repository checkout and provider test infrastructure. The GitHub-connected review here is read-only and **did not execute these commands**.

## Backend / test evidence collection

1. Snapshot current `git status --short`, `git branch --show-current`, `git rev-parse HEAD` in root, Backend and Frontend separately. Preserve active Venue refactor; no automatic checkout/reset/rebase.
2. Inspect root `AGENTS.md`, `CODEX.md` / `CLAUDE.md` as applicable, project module guidance and existing CI scripts.
3. `dotnet test` on the **correct discovered test solution/project(s)** (do not assume a guessed `*.sln` path) and capture exact command, exit code and passed/failed/skipped per module.
4. Run Party tests, Entitlements leads tests, Venue Party integration, Finance Party reads, CustomFields EntityReference and HRMS StaffMember tests separately when possible.
5. For PostgreSQL, SQL Server and Oracle provider contexts run schema migrations from current baseline and clean state via **project-supplied authorized test harness**. Do not point destructive tests at production.
6. Create PII-redacted SQL audit queries for null TenantId Party rows, Party without subtype, mismatched type child, duplicate child assignments, invalid relationship dates, duplicate active contact primaries and historical orphaned Party references. Report counts, not individual names or numbers.
7. Validate signup Contact Sales collision/duplicate behavior and legacy provision saga using integration tests including failure injection.
8. Frontend `pnpm`/`npm` scripts must be read from the actual `package.json`; run existing lint/typecheck/tests and E2E when configured. Check all accessible permission gates and no raw GUID typed for Party creation.

## Required deliverable from coding agent

One reproducible `AS_BUILT_RUNTIME_VERIFICATION_REPORT.md` with repository/branch/SHA, test commands, evidence logs, SQL migrations for each provider, findings IDs, explicit UNVERIFIED where environments missing, and exact blockers to CRM gate. No code change unless a separately approved implementation task is issued.

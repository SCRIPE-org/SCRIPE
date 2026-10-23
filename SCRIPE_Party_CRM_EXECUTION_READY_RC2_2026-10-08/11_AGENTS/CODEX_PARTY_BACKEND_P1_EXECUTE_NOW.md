# COPY TO CODEX — EXECUTE NOW — SCRIPE Party Backend P1

You are the Principal .NET Backend Architect and implementation engineer working on SCRIPE. **IMPLEMENT** the first production-grade PartyKernel refactor on a new feature branch. Do not return only an audit or a plan. Do not build CRM in this PR. Your work must be surgical, compatible with existing consumers, and provably safe for multitenancy and PostgreSQL/SQL Server/Oracle.

## Current inputs

- GitHub `SCRIPE-org/SCRIPE-Backend` current reviewed main SHA: `0adcae55ccdbd68f9b6a5c95e715caed2ef6cb4d` (2026-10-08 snapshot); check fresh remote main before coding, record actual SHA.
- Monorepo `SCRIPE-org/SCRIPE` current reviewed main SHA `69a2e336a1d25be147d008e0c97e90952ad5af7a`. Backend is your **write repository**. Do not touch root gitlinks or frontend. Unrelated root/submodule/typecheck mismatches are NOT this mission.
- Attach/locate this execution pack. Start with `START_HERE_EXECUTE_NOW.md`, `01_DECISIONS/ADR-...001`, `...002`, `04_PARTY/PARTY_P0_CLOSURE_MATRIX_RC2.md`, the current Party PRD/ERD draft, and `12_RELEASE_GATES/QUALITY_SECURITY_AND_ACCEPTANCE.md`. If a file is not physically present, **report that** and use explicit owner-approved requirements below; do not hallucinate file content.
- Mandatory repo constitution: parent `AGENTS.md`, `CODEX.md`, relevant `.agents/rules/{backend-architecture,domain-modeling-and-performance,security-and-infrastructure,api-conventions}.md`, `.agents/workflows/{run-migrations,build-and-verify}.md`. Current code and root invariant take precedence over stale snippets; code targets .NET 10. No ordinary business exceptions, use `Result<T>`, AstraFlow CQRS, clean 3-project modular domain design, tenant-scoped repositories, existing encrypted IDs, PBAC/FLS, correct caching and audit.

## Approved product invariants — do not re-debate

1. One Party root + **exactly one matching** Person or Organization subtype created as one logical atomic transaction; no durable orphan from the new API.
2. Stable `PartyId`; immutable Party.Type after create, not merely hidden in frontend; child profile `PartyId` immutable via ordinary update.
3. Preserve entered `FullName` without inventing FirstName/LastName; give `DisplayName` default from full name. Optional structured names and alternative names are supported as product principle, but precise physical schema and migration are subject to compatibility analysis. Organization legal/display name semantics kept distinct.
4. Party is tenant-owned, SCRIPE HQ is an **ordinary explicit internal tenant**, not null TenantId. Party can be created with name only in general; contact requirements are consumer-action policies, never hard-coded as universal mandatory phone.
5. Party owns personal/company facts; CRM/HRMS/Finance/Venue own their lifecycle data. No direct EF cross-module FKs and no creation of a shadow CRM customer table.

## First inspect (brief, then implement)

Inspect `Party`, `PartyPerson`, `PartyOrganization`; seven controllers and DTO mappings; current UoW, `PartyKernelDbContext`, EF configs and 3-provider migrations; root/child create/update/delete handlers; `IPartyReader`; `BaseDbContext` tenant filters; permission+feature seeds, FLS and IDs. Inspect `tests/PartyKernel.Application.Tests`, and find all backend calls to existing `POST /v1/Parties`. Read frontend Venue `CustomerPickerService.ts` *only as consumer contract*. List compatibility hazards in a short note, then code.

## Implementation scope (must deliver, not mere pseudocode)

**1 — Atomic create commands/API.** Add a first-class CreatePerson and CreateOrganization request path conforming to current API conventions, with appropriate DTO validation and `Result` errors. Persist Party+matching child through same PartyKernelDbContext and one effective transaction (explicit transaction if needed); prove rollback if child insert fails. Enforce child uniqueness under concurrent requests and type-coherence. Reuse repository/UoW, no new general-purpose UnitOfWork abstraction. Return canonical Party ID using repo's encrypted ID contract. Fetch-by-ID/profile read behavior must give a usable Person/Org projection to the UI, with safe permissions.

**2 — Immutable identity.** Block `UpdatePartyCommandHandler` from changing Type, even via malicious old DTO. For Person/Organization update reject PartyId reassignment; prevent changing ID/tenant ownership through alternate command paths. Consider robust domain methods/invariants and transition tests, with current code style. Existing unrelated `LinkedAdminId`/`LinkedUserId` validation and PartyReader NotFound semantics must remain intact.

**3 — Unicode names & safe schema evolution.** A Person with one-word Arabic name must be accepted; never store fake family names or destructive split. You may add `FullName` plus optional fields with provider migrations **after inspecting** all readers/writers/tests and snapshot paths. Old `FirstName`/`LastName` columns currently required: if a backwards-compatible no-data-loss plan is not possible without missing decision, do the independently safe atomic/type work and include one focused micro-ADR for field placement/backfill; do NOT manufacture data or introduce an untested breaking migration. Org `LegalName` vs display identity must stay accurate.

**4 — Legacy compatibility without giving up target truth.** Existing Venue Quick Create currently calls `POST /v1/Parties` with only `displayName` and `type`; other callers may too. Keep old contract alive during P1 (possibly deprecate/mark transitional), expose new correct create API, enumerate callers + migration tasks. An old legacy route that still creates root-only means full-system invariant is **NOT** closed yet; say so. Do not update Venue/Frontend or prematurely delete old APIs. Provide cutoff plan P1 frontend/P2 integration.

**5 — Tests + operational safety.** Include failure-injection rollback, type mismatch, subtype reassignment, tenant missing, cross-tenant ID NotFound, duplicate/concurrent creation, name roundtrip Arabic/English/one-token/Unicode, profile view/read authorization, old create contract regression, feature quota edge cases, and expected ID encryption. Audit soft-delete/purge impacts (DO NOT broaden deletion behavior in P1). No risky data rewrite.

## Hard exclusions

No CRM scaffolding, no new general global search/merge, no tax/passport/government unique index, no automatic phone verification, no Entitlements lead conversion, no HRMS/Finance/Venue business refactors, no monorepo pointer maintenance, no unrelated CI/type/lint fixing, no global formatting churn. No force push. No claim of 'entire Party finished' from this PR.

## Required execution gates

Run backend solution build and affected tests, including `dotnet test` scopes per actual repo paths. Generate EF migrations for PostgreSQL, SQL Server, Oracle via the repo's sanctioned `scripe db add-migration ... -m PartyKernel` (inspect CLI first); validate provider migration on isolated databases where possible; report NOT_RUN per unavailable provider. Verify `git diff --check`, migration snapshot consistency, tests for DB rollback, not just mocks, and compile exit codes. Preserve backward compatibility, cache invalidations and security decorators. Do not weaken tests, change auth to make tests pass, or log PII.

## Exit deliverable (MANDATORY)

Create ONE focused PR (or if PR rights unavailable, a feature branch with explicit diff), never auto-merge. In final answer provide: starting and ending SHA; precise files; new API URL + JSON example Person and Organization + response + error contracts; Name data migration/backfill design; how the atomic DB transaction is actually enforced; authorization and negative test list with pass/fail/not-run evidence; three-provider migration status; old caller compatibility and remaining blockers; direct next-step contract for Antigravity. If name schema choice remains unsafe, don't stop the whole task: implement safe P1 components, isolate blocker in one short 2-option ADR. Do not ask broad clarifying questions; perform the work in the current turn.

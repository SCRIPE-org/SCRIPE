# CODEX MISSION P-01 — Atomic Party identity (Backend, first implementation PR)

You are acting as the SCRIPE Backend principal engineer. Your task is **to implement one narrowly scoped, production-grade slice**, NOT to redesign every SCRIPE module or build CRM prematurely.

## Absolute repository context

Repositories: `SCRIPE-org/SCRIPE` parent and `SCRIPE-org/SCRIPE-Backend` child. At briefing 2026-10-08, backend main was `0adcae55ccdbd68f9b6a5c95e715caed2ef6cb4d` and monorepo main `5939b69b48ad522deb64ef7a72809ab91e21e85d` pinned backend to `43fe62eb79f45be2ad2ca2b3218332bab0a46089`. **Re-resolve both refs before writing; they may have advanced**. Work in the backend repository on a fresh feature branch from the chosen and reported approved HEAD, not from an unsynced ambiguous gitlink. Don't modify the parent monorepo pin or the frontend.

## Read binding governance first, NO EXCEPTIONS

1. Parent `AGENTS.md`, `CODEX.md`, `.codex/instructions.md`, `reports/CURRENT_SPRINT.md`, relevant `.agents/rules/{backend-architecture,api-conventions,domain-modeling-and-performance,security-and-infrastructure}.md`, `.agents/workflows/{add-feature,add-entity-field,run-migrations,build-and-verify}.md`, and local architecture/test conventions.
2. Current `API.csproj` is **net10.0** even though some old docs say net9; follow the actual manifest. `AGENTS.md` demands `Result<T>` expected failures (overrides example saying throw domain exceptions). Preserve exact real permission naming (`parties.create`, etc.), not obsolete illustrative patterns.
3. Read existing PartyKernel `Domain`, `Application`, `Infrastructure`, `Host/API/Controllers/PartyKernel`, all EF configs/migrations for 3 providers, `BaseDbContext` tenant filter, `IPartyReader`, `IEntityLookupRegistry`, FLS, provider DI, relevant `tests/PartyKernel.Application.Tests` and any tenant integration tests.
4. Consult owner-approved decisions: `ADR-2026-10-08-001_INTERNAL_PROVIDER_TENANT_AND_SHARED_CRM.md` (SCRIPE HQ true tenant, one reusable CRM); `ADR-2026-10-08-002_ATOMIC_PARTY_CREATION_AND_IMMUTABLE_TYPE.md` (atomic Person/Organization, stable PartyId/Type, no fabricated name splitting); contextual readiness principle (Party can exist without phone; a consumer booking requires reachable phone). If ADR files aren't in your worktree, use these binding bullet contracts and clearly note missing physical ADR copies; **do not claim files were found**.

## In-scope work — implement now

**A. Safety audit before mutations**: inspect all calls to Party root create, separate person/org create/update, related tests, Venue booking QuickCreate (read only), type changes, delete/purge and subtype unique constraints. Record actual call sites and exact tests before editing.

**B. Atomic Person/Organization creation**: introduce intentional application-level create commands/DTOs/handlers and API paths that persist Party root and exactly one matching Person or Organization profile in **one transactional unit of work**. Reuse existing module repositories/DI and standard protected ID response mechanisms. Reject unexpected type, nonexistent tenant context, invalid names and invalid payload with Result errors. Avoid service-level hidden side effects or cross-module EF navigation. If accompanying basic email/phone is accepted via existing ContactPoint, write it in the same transaction; do not invent new verification/unique-phone policy.

**C. Immutable core identity**: once created, `Party.Type` cannot be switched. `PartyPerson.PartyId` and `PartyOrganization.PartyId` cannot be reassigned through ordinary updates. Protect root/profile type-consistency invariants, not just UI input. Maintain stable PartyId across profile enrichment and all downstream references. Cover types, update handler, DTOs, controller authorization and integration tests.

**D. Real-world name preservation**: incoming person's `FullName` is preserved exactly as typed (safe trim per approved normalization policy), never split automatically into fake given/family. Given/family fields may be optional and retained where known. Organization names retain real legal name vs display semantics. Existing `FirstName`/`LastName` required model implies an additive schema + three-provider migration/backfill plan; investigate all consumers and write reversible/backward-compatible implementation. Do not fill dummy last names, don't discard PII, don't mass rename existing accounts to satisfy migration. If a necessary name schema decision exceeds approved ADR, implement independent safety invariants and submit concise micro-ADR before completing name migration, NOT a guess.

**E. Compatibility first**: Existing Venue `CustomerPickerService.create(displayName,type)` currently uses `POST /v1/Parties` and creates root-only records. You MUST NOT break it unexpectedly in this backend-only PR. Introduce safe new endpoints and test old routes. Document exact transition when old incomplete-create routes should be redirected/deprecated, explicitly track outstanding root-only legacy debts. Do not claim invariant fully enforced while legacy creator remains operational. Do not modify Venue or the frontend in this task.

**F. Provider and security contracts**: tenant resolution cannot use nullable `TenantId` as HQ. Explicit deny missing tenant, preserve `PartyReader` tenant NotFound semantics, enforce PBAC + FLS / ID protection. UnitOfWork transaction must actually span all writes (show proof and rollback test). Keep cache invalidation, audit/outbox consistent. No raw GUIDs leaked to untrusted API, no PII logs. Read/write indexes, soft-delete rules and historical references must remain intact; do not change cleanup schedule or dangerous purge here.

## Hard exclusions

No CRM implementation, Entitlements lead conversion modification, Finance/HRMS/Venue changes, universal fuzzy search, government identifier schema, automatic merge, proprietary SaaS operator privileges, destructive production migrations, or global formatting churn. Only touch adjacent Host/Core code when technically indispensable and justified in report. No force push.

## Mandatory verification

- `dotnet build SCRIPE-Backend.sln` on actual .NET 10 SDK (0 errors) and `dotnet test` for affected Party + boundary tests; full solution tests if environment supports. Never suppress broken tests or disable analyzers merely to green build.
- Tests for: atomic commit; injected SaveChanges failure leaves zero root-only orphan; Person vs Org subtype consistency; Type and PartyId update rejection; tenant null denial; cross-tenant lookup indistinguishable; concurrency duplicate/rollback; existing create API compatibility; name roundtrip Unicode/Arabic/one-token; migration/backfill safety and non-loss.
- Generate migrations for PostgreSQL, SQL Server and Oracle **only with repository CLI and actual current EF model**; validate migration application and rollback on isolated DBs when available. If provider isn't available, mark UNVERIFIED/BLOCKER, never claim all three passed.
- `git diff --check`, changed-file audit, exact tests exit codes; explicit security and data-retention review.

## Output and PR conditions

Make surgical, reviewed changes; create one PR (or branch+diff if PR rights unavailable) with: exact source SHA, files changed, API request/response contracts, migration naming per provider, legacy compatibility strategy, tests executed + exit codes + evidence level, negative security tests, backfill/rollback plan, blocked decisions, downstream Frontend handoff. Do **not** merge to main automatically. If any critical invariant cannot be implemented without irreversible data risk, stop only the unsafe portion, return a self-contained reproducible blocker with choices and complete all safe in-scope changes.

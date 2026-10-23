# Platform adoption roadmap

> Read-only architecture audit · 10 October 2026 · Proposed design, not implementation approval.
> Repository: D:/01_PROJECTS/SCRIPE. Evidence is static source inspection (E1); no builds, tests, databases, migrations, Git mutations, cloud execution, or external prompt enhancement. Refreshed reports live outside the repository. Prior audit findings were revalidated against current source on 10 October. Existing tests are identified, not claimed passing.

## Sequencing principle

Approve findings and contracts before coding. The current execution is Wave0 static discovery; it neither completes implementation waves nor establishes runtime readiness. Owner approval is required for any future branch/worktree; this audit created neither. Active PartyKernel files and existing uncommitted changes stay untouched.

| Wave | Concrete deliverables | Dependencies / exit evidence | Schema / compatibility |
|---|---|---|---|
| 0 Architecture audit | These seven reports; operation inventory; ownership decisions; unresolved policy register | Source evidence reviewed with owners; current Party work baseline reconciled; measured baseline plan approved | No repository or schema change. Decisions proposed, not accepted ledger updates. |
| 1 Idempotency contract pilot | Additive operation/fingerprint/replay/failure policy and module adapter contract; conformance suite; one minimal local durable adapter pilot | Approve key horizon, authorization/replay ordering and transaction boundary; prove same-key race/lost response on all three engines | Preserve legacy keys/hash/results; module-local additive schema only when approved. No generic central receipt DB. |
| 2 Search foundation | Pure versioned EN/AR profiles; golden corpus; bounded request/allowlisted sorting; EF exact/prefix helpers; scoped count/projection contract | Reuse lookup; resolve SQL page bounds and conditional scoped-count contract risk; measure query plans; labeled relevance corpus and performance target | Pure helpers no schema; indexing requires approved module fields/backfill on all three providers. Legacy search kept during rollout. |
| 3 Party adoption | Organization opt-in key/receipt; Person compatibility adapter; Party-owned search read model; safe Organization lookup if required; client intent lifecycle | Active Party owner releases integration surface; confirm PartyId vs profileId contracts; contact composite intent policy | No Person hash rewrite; separate operation namespaces; retain existing receipt history; phased optional header for existing Organization consumers. |
| 4 Other adoption | Risk-ranked Venue/Finance/Entitlements adapters; Analytics best-effort policy; later module search pilots based on actual use | Map domain correlations, quota and external effects; retain specialized workflows; choose next pilot from measured traffic/risk | No big-bang migration. Optional modules remain optional. No blanket POST retry. |
| 5 Acceptance | Cross-module host composition; three-provider concurrency/security/query plans; multi-host receipt and outbox recovery; performance/load and operational dashboards | Executed acceptance matrix and final standard verification gate in approved environment | Do not declare enterprise readiness without results, deployment composition and recovery evidence. |

## First implementation package

First implement additive contract types and a conformance harness, including stable fingerprint version, terminal versus transient results and current-authority replay. Select a single module-owned receipt adapter after operation mapping; Person remains reference code, not an extraction target while active. Organization is the first Party adoption candidate after owner reconciliation. Do not make consumers inherit Venue's global store binding.

In parallel prepare pure search normalization profiles/golden tests and SQL scope/count/pagination acceptance cases. Search schema and production load work wait for workload measurements and owner authorization. Adjacent anti-replay/outbox/inbox/mobile defects have their own owners and should not be hidden in the pilot.

## Acceptance matrix (future execution)

| Area | Required scenarios | Evidence needed |
|---|---|---|
| Receipt durability | 2 independent API instances, commit/lost-response, concurrent key, changed payload, last quota slot, tenant separation, operation separation | Counts of committed business rows/receipts/outbox and durable replay results on SQL Server, Oracle, PostgreSQL |
| Retry failures | Timeout before/after commit, cancellation of waiter, transient contention, clean tracker recovery | Failure injection + no cached transient denial or second committed mutation |
| External effect | Provider timeout ambiguity, stale lease overlap, generation takeover, duplicate webhook, provider status reconciliation | Fake/provider sandbox adapter acceptance then explicit permitted runtime evidence; no claim now |
| Search normalization | EN/AR goldens, harmful folds, Arabic digits/marks, email/phone policies, profile version migration | Deterministic pure tests and collision/precision data |
| Search execution | Exact/prefix/token/typo bounded candidates, literal LIKE wildcard, stable ties, deep pages, cancellation | Three-provider translations and representative query plans; p95 and recall targets agreed from workload |
| Security | Forbidden target, foreign/deleted by-id, unsupported Own, scoped count, protected-field inference, stale permission/cache, tenant switch | Negative integration tests including counts/match explanations and client in-flight responses |
| UI lifecycle | Fresh nonce/stable business key, ambiguous failure edits, explicit close/backdrop/Escape/reopen, refresh retry, contacts after Person replay | Repository/service/interceptor/dialog tests; no duplicate side writes |
| Outbox/inbox | Crash after publish/before mark, concurrent workers, duplicate consumer, exhausted retry | At-least-once documented; transactional receiver dedup and recovery tests |
| Mobile | Stable offline operation key, partial-batch outcomes, session revocation, real adapter and lost response | Real transport/backend integration, not NoopSyncService/fake-worker tests |

Tests already present (not run): SCRIPE-Backend/tests/Core.Application.Tests/Idempotency and EntityLookupRegistryTests.cs; PartyKernel.Application.Tests/Commands/CreateOrganizationRelationalAtomicityTests.cs:269,351,393,439,536,693; Venue.Application.Tests/Persistence/OperationalLifecycleTransactionTests.cs:27; Analytics.Application.Tests/Recording/AnalyticsRecorderTests.cs:351,394; Entitlements.Application.Tests/ProcessPaymobWebhookIdempotencyTests.cs:45,66,213; frontend PartyRepository.test.ts:355 (single-call forwarding only, not a retry test) and CustomFields lookup hook/service tests; coach retry/outbox tests.

## Future standard verification gate

The goal's read-only/no-database requirement takes precedence over the general build/migration verification instructions here. No tests or builds run now. The actual solution exists at SCRIPE-Backend/SCRIPE-Backend.slnx; SCRIPE-Dev-Tools/scripe.js does not exist in the current tree. The CLI package declares dist/bin/scripe.js, whose availability must be checked before execution. Do not copy governance wrapper commands as though verified. During implementation in an approved local test environment execute: backend Release build; frontend build; migration status only after verifying it targets permitted local test databases; tests with matching Release configuration; repository check after reviewing command behavior. Resolve actual solution path rather than assuming root SCRIPE-Backend.slnx. Frontend package test is vitest watch, so use bounded vitest run or existing regression script. Record stdout and exit codes. Existing build output or test filenames do not count as a new successful run.

## Safe parallel lanes

Architect: contracts, decision review and compatibility maps. Backend lead: adapter/test design without active Party changes. Frontend lead: intent lifecycle spec and header compatibility tests design. QA guardian: provider/concurrency/security acceptance plans. Future pure unused helpers could proceed in an owner-approved isolated workspace; no new workspace authorization is inferred from this audit. Shared interceptor/DI/lookup edits require coordinated integration because their blast radius reaches active Party work.


## Current-source reconciliation — 10 October 2026

This section supersedes narrower or ambiguous descriptions in the 9 October audit. No implementation was performed.

- **Tenancy:** BaseDbContext.cs:343-345 uses an explicit global-availability flag; :371-372 otherwise strictly matches tenant. PartyKernelDbContext.cs:43-45 applies this base filter, and PartyPerson has no global flag. Comments in PartyPersonLookupProvider.cs describing null-tenant rows as available to all tenants are stale. Preserved prefilter TotalCount is a conditional shared-seam risk, not a demonstrated Party Person leak. Keep scope-before-count as the contract.
- **Normalization already exists:** Identity.Application/Queries/Auth/DiscoverWorkspacesQueryHandler.cs:66 trims/lowercases email; Identity.Infrastructure/Persistence/Repositories/AdminRepository.cs:907,916-917 normalizes login email/username; Identity.Infrastructure/Services/TenantProvisioner.cs:235 normalizes admin email. These are module-specific, not an identified versioned multilingual/contact search foundation. Missing claims concern that foundation, not all English/email normalization.
- **Worker coordination exists:** Core.Infrastructure/BackgroundJobs/NativeRecurringJobService.cs:141-146 acquires a ten-minute job lock. Default lock provider remains InMemory (Core.Infrastructure/DependencyInjection.cs:414-422); Redis release is token-owned but lacks renewal/fencing. Outbox publish-before-mark remains at least once even when the scheduler is serialized.
- **Receipt scope:** PartyPersonCreateReceiptRepository.cs:10-13 has an explicit tenant predicate plus ambient query filters; a supplied tenant cannot override absent/mismatched ambient scope. Venue BookingIdempotencyRecordRepository.cs:20 relies on ambient scope for operation/key search. New contracts must require trusted key tenant equals adapter ambient tenant.
- **Auth refresh differs from fresh retry:** frontend api.service.ts:204-208 preserves an already-present intent key; :263,282,301 reuses originalRequest for 401 replay, refreshing nonce/timestamp. A fresh unkeyed invocation gets a fresh business key. POST/PUT retry wrappers :723-731 create fresh calls and lack explicit key-header input; no outside callers found.
- **Test fidelity:** PartyRepository.test.ts:355-370 invokes createPerson once. It proves key forwarding, not stable keys across actual retry attempts. Contact test :123-155 is also single execution. Required new tests must perform two attempts and response-loss/replay.
- **Dialog lifecycle:** CreatePersonDialog.tsx:63-65,87-94,123,144 retains draft/key on backdrop/Escape; PartyDirectoryView.tsx:580-586 renders it unconditionally and core/ui/dialog.tsx:11 uses Radix Root. This is a confirmed lifecycle distinction; preserving drafts may be intentional. Changed payload following ambiguous failure still requires an explicit intent policy.
- **Tooling:** SCRIPE-Dev-Tools/scripe.js is absent. SCRIPE-Dev-Tools/scripe-cli/package.json:6-7 names dist/bin/scripe.js, :10 build tsc, :13 vitest run. No CLI build/runtime availability established. Future commands must use verified actual entry points.
- **Adjacent audit risk:** Core.Infrastructure/Persistence/AuditableEntityInterceptor.cs:33-43,88-94,149-157 logs before owning mutation commits. AuditService.cs:187-205 writes through a fresh audit context; :197-200 skips when absent; :214-224 swallows logging failures. SerializeValues at interceptor :191-199 is generic JSON, no field redaction in that helper. Thus shared audit capture exists, but transactional completeness, immutability, PII redaction and duplicate-free audit under losing idempotency attempts are not proven. Record as separate hardening work, not an authorized rewrite.

All abbreviated filenames in these reports are resolved by the inventory's source index; dependency injection anchors specify their module/Core path. Claims remain static evidence only.

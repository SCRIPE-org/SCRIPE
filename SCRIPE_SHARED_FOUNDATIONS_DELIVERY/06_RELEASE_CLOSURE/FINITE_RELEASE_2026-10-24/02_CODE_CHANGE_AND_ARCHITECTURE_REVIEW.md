# Code change and architecture review — 2026-10-24

## Change inventory

One orphaned host source file was removed after the owner clarified it contained no feature implementation. The WorkManagement application itself was not changed. Six release artifacts were also updated in this delivery folder.

| Path | Owner | Change | Pre/post behavior |
|---|---|---|---|
| `SCRIPE-Backend/src/Host/API/Controllers/WorkOrder/WorkOrderLinesController.cs` | Host integration | Removed the controller that imported missing `WorkOrder.*` request/command/query contracts. | Before: the route advertised an unimplemented WorkOrderLines API and prevented the full Release build (5 CS0246 errors). After: no WorkOrderLines route is advertised; the existing WorkItem feature remains available and passes its tests. No WorkOrder semantics were guessed from WorkItem. |

## Current architecture observations

| Boundary | Source evidence | Disposition |
|---|---|---|
| Module structure | `SCRIPE-Backend/src/Modules` contains the 17 current modules; each directory includes Domain/Application/Infrastructure projects. | Inventory verified; no source refactor needed. |
| Accepted queue ownership | `.agents/memory/DECISION_LEDGER.md`, ADR-011 requires module-owned Outbox/Inbox migrations and preserves existing queue rows during schema transitions. | Accepted policy remains authoritative. Current module provider contexts and generated migration baselines opt into module ownership. Selected test-owned EF migrations ran against fresh PostgreSQL scratch databases; no migration ownership was moved to Core. |
| Idempotency | `Core.Application.Idempotency.IdempotencyKey` scopes tenant + operation + caller key and produces a storage key. | It is not a receipt store, fingerprint, transaction boundary, retention policy or replay authorization. These remain operation-owned. |
| Lookup | `IEntityLookupProvider` in `Core.Application.Abstractions.IEntityLookupRegistry.cs` defaults scope and resolution-FLS declarations to false. The Core registry fails closed when required declarations are absent and rechecks returned row scope. | Correct safeguard preserved. No blanket opt-in or permissive provider change. |
| Search | Core `MultilingualSearchNormalizer` and matcher expose bounded, versioned pure functions. `OrganizationCore` owns derived normalized branch names, candidate terms and authorized repository query. | No second search framework added. Contact normalizer and duplicate scorer remain pure tools without a production phone/duplicate adopter. |
| Communication reliability | `Communication.Infrastructure/Persistence/Repositories/SentEmailLogRepository.cs` contains eligibility-before-page selection, atomic claim update and claim reload under concurrency fencing. `MessageRetryJob` persists each send result and releases claim. | Current source includes the documented claim design. Its PostgreSQL two-worker test passed 2/2 against a fresh scratch DB. The provider-acceptance crash window remains at-least-once; no exactly-once claim. |
| Party boundary | `PartyPersonLookupProvider` and `PartyOrganizationLookupProvider` do not opt into query scope/FLS. Core fails closed before calling them. | Keep fail-closed behavior. Party-specific query, FLS, indexes, migrations, tests and UI remain Party-owned. |
| Dependency direction | Core lookup contracts are consumed through interfaces; OrganizationCore/Identity/HRMS own their persistence queries. | Reviewed paths respect owning-module persistence; this is not a full whole-tree provenance certification. |
| Frontend integration | Prior source and handoff evidence identifies selected Venue service/repository mutation intent wiring. No frontend source changed here. | Existing evidence remains dated and selected; no new full frontend claim. |

## Documentation conflicts reconciled

- Older release text says Communication lacked multi-worker claim; the later 2026-10-23 current-source override plus active repository show the lease/concurrency-token implementation and a PostgreSQL barrier test. The older gap is superseded for overlapping workers inside the lease; external provider acceptance/crash ambiguity remains.
- Older finance migration findings about missing queue tables are superseded by current Finance Initial provider migration source and current ADR-011 alignment. Runtime claims stay provider- and scenario-specific.
- Older HRMS/OrganizationCore migration gaps are superseded by current Initial migrations and context flags. This does not certify every provider runtime.
- The 2026-10-23 matrix has two sections with different Communication suite counts (27/27 in its current-source override versus 25 plus a skip in older overlays). Active source has the claim code and focused PostgreSQL test, but no test was rerun here; this report does not choose an unobserved fresh count.
- Droprompt execution instructions referenced `C:\Users\seifmoustafa\.codex\scripts\droprompt-brief.ps1`; that file is absent. No Droprompt response was available. Local reasoning followed the actual source/rules.
- The module matrix's WorkManagement row said no `WorkOrderLinesController.cs` existed. Current source had an orphan controller importing missing `WorkOrder.*` request/command/query types; current WorkManagement exposes WorkItem contracts instead. The owner clarified no WorkOrder feature was behind this controller. It was removed, the post-removal Release build passed, and WorkManagement tests passed 37/37. No WorkOrder semantics were invented.

## Provenance and warning limits

Root branch is `Feature/CRM`. Root status recurses into `SCRIPE-Backend` and fails because `.git/modules/SCRIPE-Backend` is inaccessible. The nested `SCRIPE-Backend/.git` exists, but its content could not be inventoried. No destructive Git command, branch/worktree creation, commit, push, merge, or deployment was used. Whole-tree changed-file attribution and Party-isolation provenance are **UNVERIFIED**.

The Release build reported 64 warnings, including dependency security advisories for `System.Security.Cryptography.Pkcs` and `System.Security.Cryptography.Xml` 10.0.12, EF1002 raw-SQL analyzer warnings, obsolete API calls, and EF Core reference conflicts (plus installed .NET preview SDK notice). They were not suppressed here. See selected test results in `03_POSTGRESQL_AND_TEST_RESULTS.md`.

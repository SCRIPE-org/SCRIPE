# SCRIPE Shared Foundations — Progress Dashboard

**Updated:** 2026-10-16
**Current stage:** 124 — the normalizer now rejects Unicode canonical decomposition that expands beyond its 256-character normalized budget. The defect reproduced with Hangul; the Release Core test-project build passes (0 errors, 16 warnings), the focused regression passes 1/1, and Core Application tests pass 339/339. OrganizationCore non-provider tests pass 277/277 with seven guarded PostgreSQL/Oracle facts skipped. Stage 123 PostgreSQL acceptance remains unexecuted due to the 90-second testhost connection timeout. Strict DoD remains 2/37 (5%).
**Overall status:** IN PROGRESS — not enterprise-ready and not complete.
## Direct answer: idempotency keys and Axios

**No — the evidence does not support saying every idempotency path is complete or “perfect.”** Backend identity and selected module-owned durable replay paths exist, but complete durable atomicity and coverage across all business mutations are still unverified. On the frontend, selected callers own and reuse intent keys; the shared Axios service preserves an explicit key across tested retries and refreshes a separate per-attempt `X-Request-Nonce`. Axios is the established project transport; no comparative study establishes a universal “best” client. Overall status remains **PARTIAL**, with strict DoD at **2/37 (5%)**. See the owner acceptance table below and the living ledger for scope and evidence.

## Current DoD

The living acceptance ledger has 37 explicit gates. A gate counts toward DoD only when its status is `PASS`; partial implementation or historical evidence does not count as complete.

| Measure | Current result |
|---|---:|
| Verified DoD gates | **2 / 37 — 5%** |
| Partial | 25 / 37 |
| Blocked | 8 / 37 |
| Not implemented | 1 / 37 |
| Deferred | 1 / 37 |

## Latest stage — 124

The normalizer now rejects Unicode decomposition expansion beyond its 256-character output budget. The Hangul regression failed before the fix and passes after it; the Release Core test-project build passes with 0 errors and 16 existing warnings; the full Core Application suite passes **339/339**. OrganizationCore non-provider tests pass **277/277** with 7 guarded provider facts skipped. This is E2 unit/build evidence. PostgreSQL testhost timeout remains documented in Stage 123; no provider count is claimed. DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_124_NORMALIZED_UNICODE_BUDGET_2026-10-16/STAGE_124_NORMALIZED_UNICODE_BUDGET_2026-10-16.md`.
## Latest stage — 123

The PostgreSQL acceptance fixture now checks that the production OrganizationCore lookup path returns no results/count for `فرع القاهره` against `فرع القاهرة`. Release test-project build passes with 0 errors and 6 existing package warnings. The guarded PostgreSQL test and one direct VSTest attempt both timed out after 90 seconds before testhost connection; no assertions ran and no counts are claimed. DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_123_ORGCORE_POSTGRESQL_ARABIC_REJECTION_ATTEMPT_2026-10-15/STAGE_123_ORGCORE_POSTGRESQL_ARABIC_REJECTION_ATTEMPT_2026-10-15.md`.
## Latest stage — 122

Arabic fuzzy matching no longer treats `ة/ه` or `ى/ي` as typo variants; legacy-normalized text is retrieval-only and cannot enter scoring. The pre-fix regression failed 2/2; after the fix matcher tests pass **15/15** and the full Core Application suite passes **338/338** (0 skipped). This is E2 unit evidence only. Current OrganizationCore PostgreSQL acceptance has not been rerun after this change; strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_122_ARABIC_FUZZY_CONFUSABLES_2026-10-15/STAGE_122_ARABIC_FUZZY_CONFUSABLES_2026-10-15.md`.

## Latest stage — 121

The shared matcher now enforces the normalizer's input length and token-count budgets, including direct `TryScore` calls. The over-budget regression failed before the fix; afterward the focused test passes **1/1** and the current Core suite passes **335/335**. Core.Application Release build passes with **0 warnings and 0 errors**. No DB provider test was run in this pure code stage; strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_121_SEARCH_SCORING_INPUT_BOUNDS_2026-10-15/STAGE_121_SEARCH_SCORING_INPUT_BOUNDS_2026-10-15.md`.

## Latest stage — 118
Full backend Release solution build succeeds: **0 errors, 37 warnings**. Warnings include existing Pkcs vulnerability advisories and one nullable warning in a Finance integration test. This adds whole-solution compile evidence only; no runtime gate closed and strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_118_BACKEND_RELEASE_SOLUTION_BUILD_2026-10-15/STAGE_118_BACKEND_RELEASE_SOLUTION_BUILD_2026-10-15.md`.


## Latest stage — 117

OrganizationCore LocalDB acceptance now clears candidate terms/version on a synthetic legacy row, executes a real one-row backfill, and verifies current version + completion marker. Focused SQL Server fact passes **1/1**; full dual-provider OrganizationCore suite passes **284**, with one Oracle skip. No gate closed; strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_117_ORGCORE_SQLSERVER_BACKFILL_VERSION_ACCEPTANCE_2026-10-15/STAGE_117_ORGCORE_SQLSERVER_BACKFILL_VERSION_ACCEPTANCE_2026-10-15.md`.

## Latest stage — 116

The OrganizationCore PostgreSQL backfill acceptance now models a pre-migration row with `CandidateIndexVersion = NULL` and asserts the bounded operator batch restores version 2. Focused PostgreSQL fact passes **1/1**; full dual-provider OrganizationCore suite passes **284**, with one Oracle skip. Test-only correction; no gate closed; strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_116_ORGCORE_BACKFILL_VERSION_ACCEPTANCE_2026-10-15/STAGE_116_ORGCORE_BACKFILL_VERSION_ACCEPTANCE_2026-10-15.md`.

## Latest stage — 115

OrganizationCore current Release tests pass **284/284 runnable tests** with PostgreSQL and SQL Server LocalDB enabled together; one Oracle fact skips. SQL Server executed the current candidate-index migration and fuzzy-search acceptance (1/1). PostgreSQL candidate/backfill/query-plan acceptance remains 6/6. No gate closed; strict DoD remains **2/37 (5%)**. Oracle runtime and production-scale search performance remain open. See `01_STAGE_REPORTS/STAGE_115_ORGCORE_POSTGRESQL_SQLSERVER_CANDIDATE_INDEX_PARITY_2026-10-15/STAGE_115_ORGCORE_POSTGRESQL_SQLSERVER_CANDIDATE_INDEX_PARITY_2026-10-15.md`.

## Latest stage — 114

Core audit cleanup now retains a failed save attempt's event identity across explicit transaction commit so a later same-context retry coalesces rather than persisting both stale and regenerated outbox rows. The new regression reproduced **3** rows instead of **2** before the fix. Afterward: relational audit transaction tests **4/4**, Venue PostgreSQL fact **1/1**, full Venue PostgreSQL acceptance **5/5**, full Venue Release suite **527/527** with PostgreSQL and SQL Server LocalDB; API-host committed-audit delivery **2/2**; Party audit-redaction compatibility **2/2** on in-memory SQLite; Venue SQL Server LocalDB acceptance **3/3**. No gate closed; strict DoD remains **2/37 (5%)**. Party retry lifecycle and Oracle remain unverified for this exact edge; SQL Server LocalDB acceptance passes 3/3. Existing Party audit-redaction tests pass 2/2 on in-memory SQLite. See `01_STAGE_REPORTS/STAGE_114_AUDIT_RETRY_IDENTITY_AFTER_TRANSACTION_COMMIT_2026-10-15/STAGE_114_AUDIT_RETRY_IDENTITY_AFTER_TRANSACTION_COMMIT_2026-10-15.md`.

## Latest stage — 113

OrganizationCore current PostgreSQL acceptance passes **6/6**, including the synthetic 5,001-row candidate/fallback query-plan assertions and bounded backfill compatibility; the filtered full Release suite passes **283/283** with one Oracle fact skipped. SQL Server-only tests were filtered because the LocalDB opt-in was unavailable. The plan assertion proves the pending-index version predicate participates in an index condition, not production-scale performance or completed backfill. No DoD gate closed; strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_113_ORGCORE_PENDING_INDEX_QUERY_PLAN_POSTGRESQL_2026-10-15/STAGE_113_ORGCORE_PENDING_INDEX_QUERY_PLAN_POSTGRESQL_2026-10-15.md`.

## Latest stage — 112

OrganizationCore now marks empty normalized names as indexed and excludes truly blank branch names from the pending-index fallback; non-empty legacy rows retain compatibility fallback. Release suite compiled and passed **277/277 runnable tests**, with 7 provider facts skipped. PostgreSQL for this change is NOT_RUN; SQL Server LocalDB fact is unavailable, and Oracle is skipped. No DoD gate closed; strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_112_ORGCORE_EMPTY_SEARCH_INDEX_MARKER_2026-10-15/STAGE_112_ORGCORE_EMPTY_SEARCH_INDEX_MARKER_2026-10-15.md`.

## Latest stage — 111

Party Contacts shared-search handoff and API adoption guidance now distinguish shared normalization helpers from absent contact database adoption, cite current Stage 96/106 evidence, and retain explicit Party runtime/E2E limits. Documentation-only; no tests were run. Strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_111_PARTY_HANDOFF_CURRENT_EVIDENCE_REFRESH_2026-10-15/STAGE_111_PARTY_HANDOFF_CURRENT_EVIDENCE_REFRESH_2026-10-15.md`.

## Latest stage — 110

Replay middleware now rejects authenticated mutations with a sanitized `503` when the atomic nonce claim fails, and preserves request-abort cancellation. Focused replay/config tests pass 5/5; the full API unit suite passes **228/228**. Redis runtime remains unrun; production must resolve `Cache:Mode=Redis`. `SEC-01` remains PARTIAL and strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_110_REPLAY_CACHE_OUTAGE_FAIL_CLOSED_2026-10-15/STAGE_110_REPLAY_CACHE_OUTAGE_FAIL_CLOSED_2026-10-15.md`.
## Latest stage — 109

Production API startup now requires explicit `Cache:Mode=Redis` for cross-instance replay protection and refuses the process-local Memory cache. The production guard plus existing nonce timestamp/concurrency regressions pass **3/3**; the complete API unit suite passes **226/226**. The checked production env file declares Memory, but effective deployment configuration was not verified; Redis runtime was not started. `SEC-01` remains PARTIAL and strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_109_PRODUCTION_REPLAY_CACHE_FAIL_CLOSED_2026-10-15/STAGE_109_PRODUCTION_REPLAY_CACHE_FAIL_CLOSED_2026-10-15.md`.
## Latest stage — 108

Venue's audit/outbox explicit transaction behavior now has a SQL Server LocalDB commit/rollback acceptance fact. The fact passes 1/1; the current full Venue suite passes **524/524** with PostgreSQL and SQL Server LocalDB enabled. This verifies the tested transaction boundaries on two providers; Oracle and process-crash recovery remain open. `VEN-01`, `SEC-02`, `DB-PG`, and `DB-SS` remain PARTIAL; strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_108_VENUE_AUDIT_TRANSACTION_SQLSERVER_PARITY_2026-10-15/STAGE_108_VENUE_AUDIT_TRANSACTION_SQLSERVER_PARITY_2026-10-15.md`.
## Latest stage — 107

The Outbox failed-receiver scope-isolation regression now passes on SQL Server LocalDB as well as the existing PostgreSQL fact. The current full Finance suite passes **48/48** with PostgreSQL and SQL Server scratch acceptance enabled. This verifies one shared worker scenario on two engines; Oracle, crash recovery, and multi-host fencing remain open. `REL-01`, `DB-PG`, and `DB-SS` remain PARTIAL; strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_107_OUTBOX_SCOPE_ISOLATION_SQLSERVER_PARITY_2026-10-15/STAGE_107_OUTBOX_SCOPE_ISOLATION_SQLSERVER_PARITY_2026-10-15.md`.
## Latest stage — 106

The complete current frontend Vitest suite passes **2,604/2,604 tests across 269 files**, exit 0, in 557.94 seconds. No test files were skipped or filtered according to the final Vitest summary. This is unit/component suite evidence, not browser E2E or Party runtime proof. Frontend acceptance remains PARTIAL and strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_106_FRONTEND_FULL_VITEST_CURRENT_SUITE_2026-10-15/STAGE_106_FRONTEND_FULL_VITEST_CURRENT_SUITE_2026-10-15.md`.
## Latest stage — 105

Venue's guarded SQL Server LocalDB draft-key race and changed-payload conflict pass 1/1; the full current Venue suite passes **523/523** with PostgreSQL and SQL Server facts enabled. The new test uses existing Venue-owned persistence and runtime handlers; no production code or Party files changed. Check-in/audit provider parity and Oracle remain open. `VEN-01`, `DB-PG`, and `DB-SS` remain PARTIAL; strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_105_VENUE_SQLSERVER_IDEMPOTENCY_PROVIDER_PARITY_2026-10-15/STAGE_105_VENUE_SQLSERVER_IDEMPOTENCY_PROVIDER_PARITY_2026-10-15.md`.

## Stage 104

Entitlements now passes **360/360** with both PostgreSQL and SQL Server LocalDB webhook retry-claim races enabled. Each provider test runs two independent contexts against the same failed event, asserts one conditional-claim winner, and verifies the persisted attempt/status/metadata. Oracle and Stripe runtime race coverage remain open; related gates remain PARTIAL and strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_104_ENTITLEMENTS_WEBHOOK_SQLSERVER_PROVIDER_PARITY_2026-10-15/STAGE_104_ENTITLEMENTS_WEBHOOK_SQLSERVER_PROVIDER_PARITY_2026-10-15.md`.

## Stage 103

The Entitlements suite now passes **359/359** with a real PostgreSQL concurrent Paymob retry-claim assertion. Two independent contexts compete for the same failed event; exactly one database conditional claim wins and the persisted attempt/state/metadata assertions pass. This resolves the prior testhost execution blocker for this one fact. Stripe's matching database race and SQL Server/Oracle runtime claims remain unverified. `IDEM-03`/`DB-PG` remain PARTIAL; strict DoD stays **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_103_ENTITLEMENTS_PAYMOB_POSTGRESQL_CONCURRENT_CLAIM_2026-10-15/STAGE_103_ENTITLEMENTS_PAYMOB_POSTGRESQL_CONCURRENT_CLAIM_2026-10-15.md`.

## Stage 102

The Outbox docs portal now explains per-domain-event DI scope isolation and states that delivery is at least once and durable consumers need atomic Inbox receipts. English, Arabic, German, Spanish, French, Russian, and Chinese all use the existing locale key. Navigation/deep-audit tests pass 5/5 and TypeScript passes. `FRNT-01`/`FRNT-02` remain PARTIAL because full current Vitest and complete consumer lifecycle coverage are still open; strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_102_OUTBOX_DOCS_PORTAL_SCOPE_SEMANTICS_2026-10-15/STAGE_102_OUTBOX_DOCS_PORTAL_SCOPE_SEMANTICS_2026-10-15.md`.

## Stage 101

The current API-host committed-audit class passes **2/2** with PostgreSQL and separate guarded API/Venue scratch databases. It exercises the production dispatcher, Venue-to-Identity central audit delivery, and lost-ack replay under the Stage 95 per-delivery scope change. `SEC-02` and `REL-01` remain PARTIAL because crash recovery, multi-host behavior, other receivers, and provider parity remain open. Strict DoD stays **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_101_API_COMMITTED_AUDIT_OUTBOX_CURRENT_POSTGRESQL_2026-10-15/STAGE_101_API_COMMITTED_AUDIT_OUTBOX_CURRENT_POSTGRESQL_2026-10-15.md`.

## Stage 100

The current CatalogPricing Release suite passes **125/125** with PostgreSQL (`SCRIPE_SHARED_SF_CATALOG_TEST`) and SQL Server LocalDB (`SCRIPE_SHARED_SF_CATALOG_SQLSERVER_TEST`) acceptance enabled. It verifies existing quote replay, races, payload conflicts, and migrations for covered test paths. Oracle and broader cross-module durable-idempotency guarantees remain open; `IDEM-02`, `DB-PG`, and `DB-SS` remain PARTIAL. Strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_100_CATALOGPRICING_POSTGRESQL_SQLSERVER_CURRENT_SUITE_2026-10-15/STAGE_100_CATALOGPRICING_POSTGRESQL_SQLSERVER_CURRENT_SUITE_2026-10-15.md`.

## Stage 99

The current Venue Release suite passes **522/522** with guarded PostgreSQL acceptance enabled on `SCRIPE_SHARED_SF_VENUE_TEST`. It covers only existing tests; no Venue SQL Server acceptance fixture exists in this project. `VEN-01` and `DB-PG` remain PARTIAL because other mutation, crash recovery, and provider gates remain open. Strict DoD stays **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_99_VENUE_POSTGRESQL_CURRENT_SUITE_2026-10-15/STAGE_99_VENUE_POSTGRESQL_CURRENT_SUITE_2026-10-15.md`.

## Stage 98

Finance now has a real SQL Server LocalDB Inbox receipt/replay fact that invokes the production `OutboxTableInitializer` before exercising the Finance consumer. The focused new test passes 1/1, and the full Finance Release suite passes **47/47** with PostgreSQL and SQL Server LocalDB acceptance enabled. It asserts one invoice, line, Inbox receipt, and snapshot read after repeated delivery. Concurrent and failed-receiver isolation facts remain PostgreSQL-only; Oracle remains unverified. `REL-01`, `DB-PG`, and `DB-SS` remain PARTIAL; strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_98_FINANCE_INBOX_SQLSERVER_PROVIDER_PARITY_2026-10-15/STAGE_98_FINANCE_INBOX_SQLSERVER_PROVIDER_PARITY_2026-10-15.md`.

## Stage 97

Current focused frontend tests pass **22/22** across shared Axios business-key retries/refresh and Venue booking intent callers. The local TypeScript compiler passes, and `next build --webpack` completes with TypeScript and **146/146** routes generated. The normal pnpm commands fail before starting with `unable to open database file`; default Turbopack hits a worker launch failure. The current full Vitest invocation stayed silent for about three minutes and was stopped, so full-suite and Party consumer coverage are NOT_VERIFIED. `FRNT-01` and `FRNT-02` remain PARTIAL; strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_97_FRONTEND_INTENT_AND_BUILD_VERIFICATION_2026-10-15/STAGE_97_FRONTEND_INTENT_AND_BUILD_VERIFICATION_2026-10-15.md`.

## Stage 96

The current OrganizationCore Release suite passes **283 passed, 0 failed, 1 skipped, 284 total** with PostgreSQL (`SCRIPE_SHARED_SF_ORGCORE_TEST`) and SQL Server LocalDB (`SCRIPE_SHARED_SF_ORGCORE_SQLSERVER_TEST`) acceptance facts enabled. The skipped test is its guarded Oracle migration/search fact; no Oracle runtime claim is made. The current Finance Release suite also passes **46/46** with PostgreSQL and SQL Server LocalDB enabled, including the three Stage 95 Finance PostgreSQL Inbox/Outbox facts. Backend Release solution build passes with 0 errors and 18 existing warnings. Search, provider, and Outbox gates remain PARTIAL; strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_96_ORGCORE_POSTGRESQL_SQLSERVER_CURRENT_SUITE_2026-10-15/STAGE_96_ORGCORE_POSTGRESQL_SQLSERVER_CURRENT_SUITE_2026-10-15.md` and the Stage 95 report.

## Stage 95

The shared Outbox processor now creates a fresh DI scope per domain event, preventing tracked changes from a failed receiver from being saved by a later delivery in the same batch. Three focused Finance PostgreSQL facts pass (Inbox receipt on duplicate delivery, receiver-commit acknowledgment-loss replay, and failed-receiver scope isolation), exit 0, against guarded loopback scratch database `SCRIPE_SHARED_SF_API_TEST`. After enabling both providers, the full Finance suite passes **46/46**, including PostgreSQL and SQL Server LocalDB facts. The Release solution build passes with 0 errors and 18 existing warnings. `REL-01` remains PARTIAL because cross-process lock fencing, crash recovery, other receiver coverage, and Oracle parity remain open. Strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_95_OUTBOX_DOMAIN_EVENT_SCOPE_ISOLATION_2026-10-15/STAGE_95_OUTBOX_DOMAIN_EVENT_SCOPE_ISOLATION_2026-10-15.md`.

This percentage is a strict acceptance-gate ratio. It is not an estimate of code volume or engineering effort.

## Latest stage — 78

The Identity and Entitlements dev seeders now resolve their registered seeder types, Entitlements seed records use current enum/model fields, and Venue sample reservations reach their intended states through the guarded domain lifecycle. Identity.Infrastructure, Entitlements.Infrastructure, Venue.Infrastructure, and the full backend Release solution build pass. The solution build completed with 21 warnings (including existing `System.Security.Cryptography.Pkcs` advisories and nullability warnings). No tests or database operations were run for this source-compatibility stage. Strict DoD remains **2/37 (5%)**; see `01_STAGE_REPORTS/STAGE_78_DEV_SEEDER_DOMAIN_ALIGNMENT_2026-10-15/STAGE_78_DEV_SEEDER_DOMAIN_ALIGNMENT_2026-10-15.md`.

## Latest stage — 79

The broad backend suite exposed five failures in the anonymous Entitlements contact-sales validator. It accepted malformed/disposable email domains and phone lengths beyond its existing security-test contract. The validator now checks email syntax, rejects the three explicitly covered disposable domains, enforces the tested 40-character phone cap, and aligns message length with the 4,000-character entity field. The complete Entitlements Release suite passes **353/353** after the change. The broad solution test run still exits 1: Docker-dependent API tests cannot run in this environment, two authorization inventory tests flag Party-owned surfaces (Party source/tests remain untouched), and one runtime module-catalog assertion expects a label absent from the loaded controller catalog. Provider-acceptance facts were skipped because no provider opt-in was set for the broad run. Strict DoD remains **2/37 (5%)**; see `01_STAGE_REPORTS/STAGE_79_ENTITLEMENTS_CONTACT_SALES_VALIDATION_2026-10-15/STAGE_79_ENTITLEMENTS_CONTACT_SALES_VALIDATION_2026-10-15.md`.

## Latest stage — 80

The existing PostgreSQL integration suites ran against dedicated scratch database names derived in process from the configured PostgreSQL development settings; each test suite enforced its expected database name and applied its own migrations. Finance passed 41/44 with three SQL Server-only facts skipped; OrganizationCore PostgreSQL facts passed 6/6; Venue passed 522/522; CatalogPricing passed 118/118; the focused API committed-audit suite passed 2/2. SQL Server and Oracle runtime evidence is not expanded by this stage: SQL Server facts were skipped or left unconfigured in these invocations, and the existing Stage 68 Oracle listener gate remains blocked. Strict DoD remains **2/37 (5%)**; see `01_STAGE_REPORTS/STAGE_80_POSTGRESQL_MODULE_ACCEPTANCE_2026-10-15/STAGE_80_POSTGRESQL_MODULE_ACCEPTANCE_2026-10-15.md`.

## Latest stage — 81

The API runtime architecture test expected the obsolete `ResourceSchedulingBooking` controller label, while all current booking controllers belong to the `Venue` module and no API controller carries that separate label. The root module map and current controller attributes confirm the ownership boundary. The stale expected label was removed; the focused `ModuleControllerFeatureProvider_FiltersControllersByServerRole` theory now passes **9/9**. No production controller, module registration, or Party source changed. Strict DoD remains **2/37 (5%)**; see `01_STAGE_REPORTS/STAGE_81_RUNTIME_MODULE_CATALOG_EXPECTATION_2026-10-15/STAGE_81_RUNTIME_MODULE_CATALOG_EXPECTATION_2026-10-15.md`.

## Latest stage — 82

The contact-sales validator now also caps optional fields at their owning `PlatformLead` column limits: `EditionKey` 100, `BusinessType` 100, `TeamSize` 50, and `PrimaryPriority` 100. A regression test covers all four oversize inputs. The complete Entitlements Release suite passes **354/354**, with 0 failed or skipped. Strict DoD remains **2/37 (5%)**; see `01_STAGE_REPORTS/STAGE_82_ENTITLEMENTS_PERSISTED_FIELD_LIMITS_2026-10-15/STAGE_82_ENTITLEMENTS_PERSISTED_FIELD_LIMITS_2026-10-15.md`.

## Latest stage — 83

The current backend Release solution build passes after the seeder, contact-sales validator, and runtime architecture test corrections: **0 errors, 19 warnings**, exit 0. Warnings are the existing `System.Security.Cryptography.Pkcs` advisories and Finance test nullability warning. This confirms full solution compilation, not full-solution test success. Strict DoD remains **2/37 (5%)**; see `01_STAGE_REPORTS/STAGE_83_BACKEND_RELEASE_BUILD_CURRENT_SOURCE_2026-10-15/STAGE_83_BACKEND_RELEASE_BUILD_CURRENT_SOURCE_2026-10-15.md`.

## Progress by area

| Area | Status | Latest evidence | Remaining DoD |
|---|---|---|---|
| Core lookup paging/security gates | ⚠️ Core contract verified; provider security matrix partial | Earlier Stage 52 runs: Identity focused 58/58 and full 347/347; HRMS focused 22/22 and full 253/253; API provider catalog 7/7. The seven-locale reference-lookup docs test passes 7/7. OrganizationCore FLS is backed by PostgreSQL in Stage 51. A later no-build Identity rerun timed out before testhost connected, so it adds no new test evidence. | Identity/HRMS PostgreSQL and full authenticated HTTP behavior, plus Party owner adoption, remain open. |
| Multilingual fuzzy matching and ranking | ⚠️ Bounded behavior verified; broad acceptance partial | Stage 69's Release OrganizationCore suite passes 283 tests, including PostgreSQL and SQL Server LocalDB facts; the Oracle runtime fact is skipped. Stage 60 passes real API searches for Arabic Alef/diacritic and Latin accent normalization and a one-typo English query. Stage 65 captures repository SQL and verifies a tenant-leading index-only scan over 5,001 synthetic branches (0.280 ms PostgreSQL plan execution; 397.421 ms repository call, single run). It exercises real branch search, normalization, exact/prefix/token/fuzzy ordering, and literal punctuation filtering. | Representative multilingual relevance/false-positive corpus, latency distributions and larger tenant sizes, persistent full-database backfill, Oracle parity and Party owner adoption remain open. |
| Contact normalization | ⚠️ Shared pure primitives implemented; adoption partial | `ContactSearchNormalizer` provides versioned conservative email search keys (IDNA domain, unchanged local part) and explicit-region phone digit keys; no E.164 claim or alias rewriting. Focused contact tests pass 20/20; the current final Core.Application.Tests suite passes 330/330 after removing the unadopted duplicate-policy experiment. | No production module currently consumes these phone/email keys in a database search path. Party-owned adoption, indexed persistence, FLS and PostgreSQL query behavior remain open. |
| Duplicate-candidate scoring | ⏸️ Deferred to owning-module policy | A provisional Core helper was removed during review because its hard-coded weights and threshold would establish cross-module duplicate policy without an adopter or labeled evidence. Core contains no duplicate scorer. The owner handoff requires any future scorer/retrieval policy to remain with its module. | Party policy, candidate query, FLS, reason disclosure, labeled calibration and owner adoption remain open. |
| Frontend tests and locale parity | ✅ Selected checks verified | The Stage 14 historical full Vitest run passed 267 files / 2,579 tests; the current four-worker run passes 269 files / 2,603 tests (exit 0). Later relevant suites include Stage 52 locale parity (7/7), Stage 53 docs audit (3/3), current TypeScript check (exit 0), and the current Axios business-intent adapter suite (9/9). Current Next.js 16.2.5 production build passes using `node node_modules\next\dist\bin\next build --webpack`: TypeScript completed and 146/146 static pages generated. The `pnpm` wrapper still fails before build because its package-manager database cannot open. |
| PostgreSQL OrgCore search | ⚠️ Partial; current module suite verified | After the branch and team hierarchy changes, the focused PostgreSQL hierarchy regression passed 1/1 and the full OrganizationCore project passed 282/282 (0 failed, 0 skipped) using the approved loopback scratch database. Stages 57–59 add real API HTTP coverage using production DataScopeService and Identity tenant hierarchy resolution: own-tenant/hierarchy search counts, by-ID authorization/non-disclosure, permission denial, and FLS suppression assertions pass 1/1 against dedicated loopback API scratch PostgreSQL. The run initially failed to start testhost in the restricted runner; the approved local runner completed successfully. PostgreSQL 18.6, provider 10.0.3 and applied OrganizationCore search migrations/indexes were read from the approved scratch DB. | HTTP branch search and by-ID now verify real `IDataScopeService` own and hierarchy scope resolution for OrganizationCore, including equivalent 404 responses for child-under-own-only, sibling, platform, and missing records. Representative query-plan distributions, persistent full-database backfill, Identity/HRMS PostgreSQL FLS, other module providers, broader SQL Server parity, Oracle runtime, and Party owner adoption remain open. See Stages 57–67. |
| Idempotency and persistence | ⚠️ Partial | Stage 28 fixes a reproducible Core in-memory collision between distinct operation/key segments. Focused tests cover delimiter separation, tenant separation, and concurrent convergence (3/3); Core suite passes 303/303. Selected CatalogPricing, Finance, Venue lifecycle, Venue T01, and Stage 23 caller paths also have evidence. | PostgreSQL race/replay, cross-module atomicity, quotas/outbox, other providers, retention, and complete caller key lifecycle remain open. |
| Finance payment/allocation recovery | ⚠️ Partial; PostgreSQL and selected SQL Server runtime verified | Stages 29–31 cover failed tracked writes, same-key winner recovery, changed-payload conflicts, cancellation passthrough, and unrelated persistence errors. Stage 76's full Release Finance suite passes 44/44 with PostgreSQL refund audit/outbox commit/rollback and refund/payment/allocation facts plus SQL Server LocalDB payment/allocation/refund races. | Broader refund/rollback paths, remaining mutation cases, Oracle behavior, and universal receipt atomicity remain open. |
| Audit, outbox and inbox | ⚠️ Partial | Stage 53 puts entity-change audit snapshots in the owning context's transactional outbox and deduplicates central delivery by stable AuditLog ID plus tenant. Stage 61 adds a processor-boundary shared lock lease; the focused overlap test passes 1/1. Stage 62 fixes shutdown cancellation swallowing; PostgreSQL confirms a pending row keeps retry count zero. Stage 63 verifies poison-event quarantine and valid-event continuation. Stage 64 verifies two overlapping processor invocations dispatch a real Finance PostgreSQL row once (1/1). Full Finance passes 39/39 with PostgreSQL facts; API committed-audit/Venue-to-Identity PostgreSQL tests pass 2/2. Physical process-crash recovery, inbox claims, and multi-host lease/fencing remain open. | SEC-02 and REL-01 remain PARTIAL; LOCK-01 remains BLOCKED. Do not claim exactly-once delivery. |
| Anti-replay nonce claim | ⚠️ Partial; in-process concurrency verified | Stage 33 replaces replay middleware's read-then-set race with `ICacheService.TryAddAsync`; Redis uses SET NX with TTL, and the real in-memory cache passes a 32-request same-nonce test (1 reaches handler, 31 receive 409). Stage 37 makes explicit Redis mode fail startup registration if its connection is missing, preventing silent memory downgrade. | Live Redis two-host composition is intentionally deferred; Memory remains process-local and cannot support cross-host replay guarantees. |
| Latest provider execution | ⚠️ Selected providers verified | Stage 76 Finance Release suite passes 44/44 with PostgreSQL refund audit/outbox commit/rollback and PostgreSQL/SQL Server LocalDB refund/payment/allocation acceptance facts. Venue full suite 522/522 passed its recorded PostgreSQL facts on a dedicated local test database. Stage 69 OrganizationCore Release suite passes 283/284: PostgreSQL and SQL Server LocalDB facts ran, and one Oracle fact skipped. OrganizationCore API lookup HTTP acceptance passes 2/2 in Stage 66. The shared `SCRIPE_SHARED` database was not used. | Oracle runtime, broader SQL Server parity, multi-worker outbox, inbox semantics, remaining mutation/provider parity, and representative search performance distributions remain open. |
| Party/Contacts Search | ⏸️ Fail-closed owner handoff | Party providers do not opt into the new Core scope or field-safe-resolution contracts, so generic Party lookup search and label resolution fail before provider invocation; Party source remains untouched. | Party owner must implement scope-before-count/page and FLS restrictions, add PostgreSQL negative tests, then opt in. |
| Backend idempotency | ⚠️ Partial | Core defines tenant + operation + caller-key identity; Stage 28 closes a verified delimiter-collision bug and tests tenant isolation/concurrent same-key convergence (Core tests 303/303). Stages 39–41 provide current Finance, CatalogPricing, and Venue PostgreSQL evidence, including payment/allocation replay races and Venue receipt behavior. Stage 19 adds Venue T01 receipt/replay code; Stages 25 and 29–31 cover Finance recovery behavior. | No universal persistent Core guarantee. Receipt/mutation/quota/outbox atomicity, every operation's stable key lifecycle, complete response-loss replay, provider parity, retention, and all owning-module consumers remain unproven end to end. |
| Backend Release build | ❌ Current full solution build fails | Stage 77 runs the Release solution build in the approved local runner: exit 1, 20 errors and 28 warnings. Core.Domain and PartyKernel Domain/Application compile; remaining errors are in Identity, Entitlements, and Venue development seeders, outside the files changed by this stage. Provenance of those current errors is unverified. Stage 71's earlier successful build is historical and does not describe current state. | Resolve the unrelated module seeder compile errors with the owning module changes, then rerun the full build and authorization suite. Restore-inclusive build, clean current solution build, and Party-owned authorization gaps remain open. |
| Frontend idempotency and Axios | ⚠️ Selected behavior verified | Shared Axios `ApiService` adapter tests verify stable explicit key + rotating transport nonce across 503/network retries and 401 refresh. Stages 18–21 cover Venue hold/draft/confirm/payment/allocation/receipt/refund/customer creation. Stage 23 covers quote calculation/override and price configuration; 40 focused tests pass across four suites, plus typecheck/ESLint and a docs portal quote example. Stage 24 adds a direct ClickToBookModal quote retry test (1/1) and changed-file ESLint (exit 0). | Axios is the established transport and selected behavior is tested; production module code currently does not call `postWithRetry`/`putWithRetry`, so their adapter tests are helper-contract evidence only. Selected Venue flows send stable keys through ordinary `post` calls. No objective “best library” comparison or universal consumer proof exists. Browser reload recovery, live server replay, and untested mutation callers remain incomplete. |
| Provider matrix | ⚠️ Incomplete | PostgreSQL and SQL Server LocalDB have selected runtime coverage in OrganizationCore; Stage 70 also verifies Finance SQL Server migrations and payment replay/concurrency. The Oracle service and XEPDB1 are available, but the loopback listener is stopped and service start returned SCM error 5. | Obtain service-control permission to start the existing listener, then run the guarded Oracle schema/migration/search fact. Broader cross-module SQL Server and Oracle parity remain open. |
| Provenance and isolation | ⚠️ Unverified | Prior captured status evidence exists; no Git mutations were made during current work. | Current isolated-worktree overlap and baseline provenance still need owner-exported Git evidence. |

## Three highest-value next actions

1. Verify OrganizationCore migration/search on Oracle after the existing listener is available; no Oracle schema or provider result is claimed while listener access is blocked.
2. Extend SQL Server Finance acceptance to refund and remaining transactional paths; current runtime coverage now proves payment and allocation intent races.
3. Obtain current owner-exported Git provenance for isolated worktrees and send the two remaining authorization completeness findings to the Party owner; Party source and tests remain outside this goal's write scope.

## Idempotency and Axios: owner follow-up, 2026-10-14

The frontend uses the project's shared Axios `ApiService`, with authenticated and public instances, shared interceptors, cancellation signals, token refresh, and typed error mapping. Axios is already the established transport; current evidence does not establish that any library is objectively “best,” and a transport choice by itself does not provide idempotency. The service keeps an explicit `Idempotency-Key` stable across tested retries and refreshes its separate replay-protection nonce for each transport attempt. Its `postWithRetry` and `putWithRetry` helpers refuse automatic retries when the caller supplies no non-empty business key. Focused Axios-adapter tests cover actual 503 retry, network-failure retry, 401 refresh, stable-key preservation, and nonce rotation; the frontend suite passed 2,579/2,579 on 2026-10-14.

Backend identity is tenant- and operation-scoped in `Core.Application.Idempotency.IdempotencyKey`; however, the shared in-memory store is process-local and explicitly does not survive restarts or coordinate multiple hosts. Durable guarantees remain module-owned. CatalogPricing and Finance have selected PostgreSQL receipt/replay/concurrency evidence, with narrower Venue lifecycle evidence; this does not prove all SCRIPE mutations use stable keys or atomically persist receipts with business mutations, quotas, audit, and outbox effects. Existing tests establish selected paths only. Overall backend/frontend idempotency is **PARTIAL**, not complete or enterprise-ready. End-to-end response-loss replay, UI intent-key creation/reuse/retirement across every relevant mutation, all-module coverage, and the SQL Server/Oracle matrix remain open.

Stage 19 closes the previously documented T01 draft gap for the first-party Venue booking workspace and operations-calendar modal. The request key is optional at the backend boundary for compatibility, while the updated first-party callers send a stable intent key. Venue stores the fingerprint and encrypted reservation ID in the existing idempotency receipt record in the same unit-of-work save as the Reservation and history row. Focused unit tests and API build pass; the live PostgreSQL concurrency test did not yield an inspectable result. See Stage 19 for exact commands and limits.

Historical failed attempts are summarized in their stage Markdown reports; no raw `.log` artifacts are included in the delivery folder. Stage 40 later passed the Venue T01 PostgreSQL concurrency/conflict fact as part of its four-provider acceptance run, followed by Stage 46's Venue audit transaction update. Other Venue mutations and broader module coverage remain open. DoD remains **2/37 (5%)**.

## Stage 32 owner acceptance

The owner asked for a direct confirmation that backend idempotency, frontend business keys, Axios behavior, and the broader foundations are complete. Current evidence says **PARTIAL**, not complete: selected backend module paths and frontend key-preservation behaviors are tested, but universal caller adoption, durable atomic replay across all effects, live PostgreSQL verification for recent changes, provider parity, and several other gates remain open. Axios is the established transport with selected adapter tests; there is no comparative evidence for an objective “best” claim. No gate was promoted; strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_32_IDEMPOTENCY_AND_AXIOS_OWNER_ACCEPTANCE_2026-10-14/STAGE_32_IDEMPOTENCY_AND_AXIOS_OWNER_ACCEPTANCE_2026-10-14.md`.

## Stage 33 security correction

The active replay middleware had a nonatomic Get/Set window; it now claims each authenticated mutation nonce atomically through the existing cache abstraction. The same stage makes out-of-range timestamps a controlled 400. Focused security tests pass 2/2 and the full API unit suite passes 225/225. Redis uses SET NX with expiry by source inspection and successful compilation, but live Redis/multi-host behavior remains unverified. `SEC-01` is PARTIAL, not PASS; strict DoD remains 2/37 (5%). See `01_STAGE_REPORTS/STAGE_33_ATOMIC_REPLAY_NONCE_CLAIM_2026-10-14/STAGE_33_ATOMIC_REPLAY_NONCE_CLAIM_2026-10-14.md`.

## Stage 34 PostgreSQL acceptance attempt

The Finance and Venue acceptance commands targeted approved loopback disposable database names using process-only connection overrides derived from the existing development configuration. Both VSTest runs failed to connect to testhost after 90 seconds; no tests or PostgreSQL assertions ran, and no gate status changed. No Docker or Redis runtime was attempted. See the Stage 34 Finance report and Stage 35 Venue report for the recorded attempts.

## Stage 35 audit consistency correction

The Core audit interceptor now keeps each current save attempt separate from successful saves waiting on an explicit transaction commit. A Venue/SQLite regression covers successful save → failed save → outer commit and confirms only the committed entity is audited. Focused test passes 1/1; the full Venue suite passes 515/515 with 4 PostgreSQL facts skipped. PostgreSQL runtime proof for this exact regression remains open. Strict DoD remains 2/37 (5%). See `01_STAGE_REPORTS/STAGE_35_AUDIT_SAVE_ATTEMPT_ISOLATION_2026-10-14/STAGE_35_AUDIT_SAVE_ATTEMPT_ISOLATION_2026-10-14.md`.

## Stage 36 fuzzy matching correction

The shared matcher now finds the best one-to-one token assignment instead of greedily consuming a token needed for another query word. A focused counterexample and existing Arabic/English typo cases pass; Core passes 304/304 and OrganizationCore passes 266 with 4 PostgreSQL facts skipped. Candidate security and relevance acceptance remain partial. Strict DoD remains 2/37 (5%). See `01_STAGE_REPORTS/STAGE_36_FUZZY_TOKEN_ASSIGNMENT_2026-10-14/STAGE_36_FUZZY_TOKEN_ASSIGNMENT_2026-10-14.md`.

## Stage 37 cache configuration correction

Selecting Redis without a Redis connection now fails service registration instead of silently selecting process-local memory. The synthetic configuration regression passes 1/1 and the Core suite passes 305/305. No Redis runtime was attempted. Multi-host cache composition remains unverified and strict DoD remains 2/37 (5%). See `01_STAGE_REPORTS/STAGE_37_CACHE_PROVIDER_FAIL_CLOSED_2026-10-14/STAGE_37_CACHE_PROVIDER_FAIL_CLOSED_2026-10-14.md`.

## Stage 38 short-token fuzzy candidate recall

Source review found that accepted one-edit four- and five-rune tokens can share no trigram, so indexed OrganizationCore branches were discarded before fuzzy scoring. A shared OrganizationCore candidate-term builder now stores and searches bigrams for those short tokens, and a marker routes existing rows through the bounded fallback/manual backfill path. The full OrganizationCore suite passes 273/273; the isolated PostgreSQL 18.6 acceptance cases pass 4/4, including the short-token typo and tenant-scope assertions. The docs portal was updated in all seven locales and its checks pass 5/5. The one-time manual backfill, broad relevance/performance corpus, and provider/Party acceptance remain open. No global gate closed; strict DoD remains 2/37 (5%). See `01_STAGE_REPORTS/STAGE_38_SHORT_TOKEN_FUZZY_CANDIDATE_RECALL_2026-10-14/STAGE_38_SHORT_TOKEN_FUZZY_CANDIDATE_RECALL_2026-10-14.md`.

## Stage 39 Finance PostgreSQL acceptance

The isolated Finance PostgreSQL acceptance slice passes 3/3 and the full Finance test project passes 34/34 with PostgreSQL facts enabled on PostgreSQL 18.6. Coverage includes durable payment replay/conflict, two-context allocation replay/conflict, and duplicate receivable delivery. `FIN-02` remains PARTIAL and `REL-01` moves from BLOCKED to PARTIAL; outbox crash recovery, inbox semantics, broader refund/rollback coverage, and SQL Server/Oracle remain open. DoD is still 2/37 (5%). See `01_STAGE_REPORTS/STAGE_39_FINANCE_POSTGRES_ACCEPTANCE_2026-10-14/STAGE_39_FINANCE_POSTGRES_ACCEPTANCE_2026-10-14.md`.

## Stage 40 Venue PostgreSQL acceptance

All four Venue PostgreSQL acceptance facts passed, including the T01 two-context draft replay/conflict fact, and the full Venue suite passed 519/519 in Stage 40. Stage 46 later passes the updated Venue suite 520/520 and verifies audit history across committed saves. The separate Venue paths, quota/outbox coupling, and provider parity remain open. `VEN-01` and `SEC-02` remain PARTIAL; strict DoD remains 2/37 (5%). Docker and Redis were not tested. See Stages 40 and 46.

## Stage 41 CatalogPricing PostgreSQL regression

The current CatalogPricing suite passes 118/118, including its PostgreSQL persistence/replay/conflict/two-context race fact, on isolated PostgreSQL 18.6 after the shared Core audit changes. The fixture applied owner-module migrations to `SCRIPE_SHARED_SF_CATALOG_TEST`; the test server shut down cleanly. `CAT-01` stays PASS within its defined bounded scope; overall strict DoD remains 2/37 (5%). See `01_STAGE_REPORTS/STAGE_41_CATALOGPRICING_POSTGRES_REGRESSION_2026-10-14/STAGE_41_CATALOGPRICING_POSTGRES_REGRESSION_2026-10-14.md`.

## Stage 44 PostgreSQL outbox redelivery

The PostgreSQL outbox initializer now maps to the EF snake_case schema and migrates the known legacy quoted PascalCase layout in place. The focused Finance test passes 1/1 on isolated PostgreSQL 18.6 through the actual `OutboxProcessorJob`: receiver commit, simulated lost acknowledgment, retry, and Finance deduplication leave one invoice/line set. The full Finance suite command emitted no output and has no result; Stage 39's earlier 34/34 pass predates this change. `REL-01` stays PARTIAL; no strict DoD gate changes, so DoD remains **2/37 (5%)**. Docker and Redis were skipped. See `01_STAGE_REPORTS/STAGE_44_OUTBOX_POSTGRES_REDELIVERY_2026-10-14/STAGE_44_OUTBOX_POSTGRES_REDELIVERY_2026-10-14.md`.

## Stage 45 legacy PostgreSQL outbox schema preservation

A focused regression creates the known legacy quoted PascalCase outbox/inbox layout in an isolated test schema, runs the real initializer, and verifies pending-message fields remain readable through EF Core. It passes 1/1 on local PostgreSQL 18.6 against `SCRIPE_SHARED_SF_API_20261014_TEST`. The earlier scratch-cluster attempt was inconclusive; the later normal local-server test passed. The temporary scratch data directory was removed after verifying its server was stopped. Docker and Redis were skipped. See `01_STAGE_REPORTS/STAGE_45_LEGACY_OUTBOX_SCHEMA_POSTGRES_2026-10-15/STAGE_45_LEGACY_OUTBOX_SCHEMA_POSTGRES_2026-10-15.md`.

## Stage 46 committed audit event history

The audit interceptor previously keyed all successful saves in an open explicit transaction by entity reference, so a later successful save replaced the earlier committed audit event. A regression first failed (expected two events, received one); the interceptor now appends each successful save snapshot in order while still discarding failed attempts. Focused transaction tests pass 2/2, Party audit redaction consumer tests pass 2/2, Venue's full suite passes 520/520, and Finance's full suite passes 36/36 with PostgreSQL acceptance enabled. The Venue commit/rollback acceptance used local PostgreSQL 18.6 and `SCRIPE_SHARED_SF_VENUE_TEST`; `SCRIPE_SHARED` and Party databases were not used. `SEC-02` remains PARTIAL because centralized audit persistence is still best-effort after the business commit. DoD remains **2/37 (5%)**. Docker and Redis were not run. See `01_STAGE_REPORTS/STAGE_46_COMMITTED_AUDIT_HISTORY_2026-10-15/STAGE_46_COMMITTED_AUDIT_HISTORY_2026-10-15.md`.

## Stage 47 OrganizationCore search on current PostgreSQL source

The current full OrganizationCore suite passes **273/273, 0 skipped** with PostgreSQL acceptance enabled against the existing local `SCRIPE_SHARED_SF_ORGCORE_TEST` database on PostgreSQL 18.6. The acceptance path exercises the real `OrganizationBranchLookupProvider → BranchRepository`, covering bounded pagination, stable ordering, scope filtering before count/page, and fuzzy candidates scoped before ranking/count. Source inspection supports its field-safe projection under `branches.view`, but a dedicated negative read-FLS matrix was not run. Core registry/HTTP dispatch, query plans and relevance corpus, bounded manual backfill, and Party adoption remain open. `SCRIPE_SHARED` and Party databases were not used. `SRCH-03/04/06` remain PARTIAL. DoD remains **2/37 (5%)**. Docker and Redis were skipped. See `01_STAGE_REPORTS/STAGE_47_ORGCORE_SEARCH_POSTGRES_CURRENT_SOURCE_2026-10-15/STAGE_47_ORGCORE_SEARCH_POSTGRES_CURRENT_SOURCE_2026-10-15.md`.

## Stage 49 — search match ranking

`MultilingualSearchMatcher` classifies accepted candidates as exact, bounded prefix, token or fuzzy and gives `BranchRepository` deterministic relevance ordering before its existing creation-time/ID tie-breaks. Focused Core matcher tests pass 10/10. The full OrganizationCore suite passes 273/273, 0 skipped, with PostgreSQL 18.6 enabled against `SCRIPE_SHARED_SF_ORGCORE_TEST`; exact/prefix/token/fuzzy order is asserted through the real Core registry and OrganizationCore provider/repository. One initial fixture assertion failed because fuzzy search correctly matched the new fixture data; after narrowing that query, the full suite passed. No representative relevance corpus or query-plan benchmark was run. DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_49_SEARCH_MATCH_RANKING_2026-10-15/STAGE_49_SEARCH_MATCH_RANKING_2026-10-15.md`.

## Stage 50 — duplicate-candidate ownership review

Review found that the provisional Core scorer encoded hard-coded duplicate weights/thresholds without a production adopter, labeled corpus or module-owner approval. It was removed before delivery because Party/Contacts duplicate policy belongs to Party. The final Core code contains no shared duplicate scorer; `SEARCH-DUP-CANDIDATE` remains PARTIAL/owner-dependent. The exploratory scorer passed 6/6 before removal; after removal, the final full Core suite passes 330/330. The 6/6 result is historical only and is not a test claim for current delivered code. DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_50_DUPLICATE_CANDIDATE_SCORING_2026-10-15/STAGE_50_DUPLICATE_CANDIDATE_SCORING_2026-10-15.md`.

## Stage 51 — OrganizationCore lookup field-level security

Found and fixed a protected-field disclosure in OrganizationCore's branch and team lookups: their controller-level FLS resource is `entitylookup`, while owning field restrictions are keyed to `branches` and `teams`. Both providers now use the existing Core `IRestrictedFieldsResolver` before searching or resolving. Restricted `Name` or the fixed DTO's `IsActive` fails closed; restricted branch `TimeZone` is omitted. The current OrganizationCore suite passes 280/280 including real PostgreSQL acceptance on PostgreSQL 18.6; focused branch/team provider tests pass 56/56 and the targeted API composition suite passes 7/7. Full cross-module FLS and endpoint-level HTTP verification remain open. Strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_51_ORGCORE_LOOKUP_FLS_POSTGRES_2026-10-15/STAGE_51_ORGCORE_LOOKUP_FLS_POSTGRES_2026-10-15.md`.

## Stage 54 — OrganizationCore literal punctuation search

A live PostgreSQL regression showed that a tenant-scoped `%` query returned all four in-scope test branches after normalization removed the punctuation and the repository omitted its predicate. `BranchRepository` now uses exact raw-name equality for non-empty input with no normalized letters or digits, preserving the existing tenant/soft-delete scope and avoiding a new unbounded substring scan. PostgreSQL verified exact `%` and `_` names against longer decoys; the acceptance class and full OrganizationCore project pass 5/5 and 281/281. Punctuation-only input is exact-name only; substring matching is not claimed. Broader relevance, query plans, SQL Server/Oracle and Party adoption remain open. Strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_54_ORGCORE_LITERAL_PUNCTUATION_SEARCH_2026-10-15/STAGE_54_ORGCORE_LITERAL_PUNCTUATION_SEARCH_2026-10-15.md`.

## Stage 55 — OrganizationCore by-ID scope non-disclosure

The real PostgreSQL registry acceptance now resolves an authorized branch and rejects foreign-tenant, platform-owned, and nonexistent branch IDs with identical `NotFound` code/message. The same path verifies restricted `Name` produces no result/count and restricted by-ID lookup does not disclose existence. Full OrganizationCore project passes 281/281 with PostgreSQL facts enabled; test data is rolled back. Full HTTP authorization, hierarchy/Own coverage, other providers, and Party adoption remain open. Strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_55_ORGCORE_BY_ID_SCOPE_NONDISCLOSURE_2026-10-15/STAGE_55_ORGCORE_BY_ID_SCOPE_NONDISCLOSURE_2026-10-15.md`.

## Stage 56 — OrganizationCore hierarchy scope on PostgreSQL

A real PostgreSQL regression showed the ambient home-tenant filter suppressed authorized child-tenant results even when the registry supplied the hierarchy tenant list. Branch and team lookup repositories now bypass that narrower filter only for reads carrying the explicit registry-resolved list, then reapply the exact tenant IDs and soft-delete constraint in SQL for search/count/page and by-ID resolution. After Team parity, the focused branch/team hierarchy regression passed 1/1 and the full OrganizationCore project passed 282/282 (0 failed, 0 skipped) on the approved loopback scratch DB; the successful run used the approved local runner after restricted-runner testhost failures. Sibling and platform rows remain excluded. The registry scope itself is represented by a test double; real `IDataScopeService` hierarchy computation and the full HTTP pipeline remain open. PostgreSQL 18.6 / EF Npgsql 10.0.3 and applied search migrations/indexes are verified. The scratch search-term table had no persisted rows before this run, so query-plan/performance claims remain open. Strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_56_ORGCORE_HIERARCHY_SCOPE_POSTGRESQL_2026-10-15/STAGE_56_ORGCORE_HIERARCHY_SCOPE_POSTGRESQL_2026-10-15.md`.

## Current stage evidence

- Stage 15 report: `01_STAGE_REPORTS/STAGE_15_SHARED_LOOKUP_PAGING_GUARDS_2026-10-14/STAGE_15_SHARED_LOOKUP_PAGING_GUARDS_2026-10-14.md`
- Stage 16 report: `01_STAGE_REPORTS/STAGE_16_LOOKUP_SCOPE_FAIL_CLOSED_2026-10-14/STAGE_16_LOOKUP_SCOPE_FAIL_CLOSED_2026-10-14.md`
- Stage 17 report: `01_STAGE_REPORTS/STAGE_17_IDEMPOTENCY_AXIOS_AND_POSTGRES_RESULT_2026-10-14/STAGE_17_IDEMPOTENCY_AXIOS_AND_POSTGRES_RESULT_2026-10-14.md`
- Stage 18 report: `01_STAGE_REPORTS/STAGE_18_VENUE_HOLD_INTENT_RETRY_2026-10-14/STAGE_18_VENUE_HOLD_INTENT_RETRY_2026-10-14.md`
- Stage 19 report: `01_STAGE_REPORTS/STAGE_19_VENUE_DRAFT_IDEMPOTENCY_2026-10-14/STAGE_19_VENUE_DRAFT_IDEMPOTENCY_2026-10-14.md`
- Stage 20 report: `01_STAGE_REPORTS/STAGE_20_FINANCE_PAYMENT_INTENT_KEYS_2026-10-14/STAGE_20_FINANCE_PAYMENT_INTENT_KEYS_2026-10-14.md`
- Stage 21 report: `01_STAGE_REPORTS/STAGE_21_VENUE_CUSTOMER_CREATE_INTENT_KEY_2026-10-14/STAGE_21_VENUE_CUSTOMER_CREATE_INTENT_KEY_2026-10-14.md`
- Stage 22 report: `01_STAGE_REPORTS/STAGE_22_FRONTEND_PRODUCTION_BUILD_GATE_2026-10-14/STAGE_22_FRONTEND_PRODUCTION_BUILD_GATE_2026-10-14.md`
- Stage 23 report: `01_STAGE_REPORTS/STAGE_23_VENUE_COMMERCIAL_INTENT_REPLAY_2026-10-14/STAGE_23_VENUE_COMMERCIAL_INTENT_REPLAY_2026-10-14.md`
- Stage 24 report: `01_STAGE_REPORTS/STAGE_24_IDEMPOTENCY_AXIOS_ACCEPTANCE_2026-10-14/STAGE_24_IDEMPOTENCY_AXIOS_ACCEPTANCE_2026-10-14.md`
- Stage 25 report: `01_STAGE_REPORTS/STAGE_25_FINANCE_ALLOCATION_CONCURRENCY_REPLAY_2026-10-14/STAGE_25_FINANCE_ALLOCATION_CONCURRENCY_REPLAY_2026-10-14.md`
- Stage 26 report: `01_STAGE_REPORTS/STAGE_26_FINANCE_ALLOCATION_POSTGRES_ACCEPTANCE_2026-10-14/STAGE_26_FINANCE_ALLOCATION_POSTGRES_ACCEPTANCE_2026-10-14.md`
- Stage 27 report: `01_STAGE_REPORTS/STAGE_27_FINANCE_OUTBOX_RECEIVER_REDELIVERY_2026-10-14/STAGE_27_FINANCE_OUTBOX_RECEIVER_REDELIVERY_2026-10-14.md`
- Stage 28 report: `01_STAGE_REPORTS/STAGE_28_CORE_IDEMPOTENCY_KEY_COLLISION_2026-10-14/STAGE_28_CORE_IDEMPOTENCY_KEY_COLLISION_2026-10-14.md`
- Stage 29 report: `01_STAGE_REPORTS/STAGE_29_FINANCE_ALLOCATION_TRACKER_RECOVERY_2026-10-14/STAGE_29_FINANCE_ALLOCATION_TRACKER_RECOVERY_2026-10-14.md`
- Stage 30 report: `01_STAGE_REPORTS/STAGE_30_FINANCE_PAYMENT_ERROR_RECOVERY_2026-10-14/STAGE_30_FINANCE_PAYMENT_ERROR_RECOVERY_2026-10-14.md`
- Stage 31 report: `01_STAGE_REPORTS/STAGE_31_FINANCE_MUTATION_REPLAY_RECOVERY_2026-10-14/STAGE_31_FINANCE_MUTATION_REPLAY_RECOVERY_2026-10-14.md`
- Stage 34 report: `01_STAGE_REPORTS/STAGE_34_FINANCE_POSTGRES_TESTHOST_RETRY_2026-10-14/STAGE_34_FINANCE_POSTGRES_TESTHOST_RETRY_2026-10-14.md`
- Stage 35 report: `01_STAGE_REPORTS/STAGE_35_AUDIT_SAVE_ATTEMPT_ISOLATION_2026-10-14/STAGE_35_AUDIT_SAVE_ATTEMPT_ISOLATION_2026-10-14.md`
- Stage 36 report: `01_STAGE_REPORTS/STAGE_36_FUZZY_TOKEN_ASSIGNMENT_2026-10-14/STAGE_36_FUZZY_TOKEN_ASSIGNMENT_2026-10-14.md`
- Stage 47 report: `01_STAGE_REPORTS/STAGE_47_ORGCORE_SEARCH_POSTGRES_CURRENT_SOURCE_2026-10-15/STAGE_47_ORGCORE_SEARCH_POSTGRES_CURRENT_SOURCE_2026-10-15.md`
- Stage 48 report: `01_STAGE_REPORTS/STAGE_48_CONTACT_SEARCH_NORMALIZATION_2026-10-15/STAGE_48_CONTACT_SEARCH_NORMALIZATION_2026-10-15.md`
- Stage 49 report: `01_STAGE_REPORTS/STAGE_49_SEARCH_MATCH_RANKING_2026-10-15/STAGE_49_SEARCH_MATCH_RANKING_2026-10-15.md`
- Stage 50 report: `01_STAGE_REPORTS/STAGE_50_DUPLICATE_CANDIDATE_SCORING_2026-10-15/STAGE_50_DUPLICATE_CANDIDATE_SCORING_2026-10-15.md`
- Stage 51 report: `01_STAGE_REPORTS/STAGE_51_ORGCORE_LOOKUP_FLS_POSTGRES_2026-10-15/STAGE_51_ORGCORE_LOOKUP_FLS_POSTGRES_2026-10-15.md`
- Stage 37 report: `01_STAGE_REPORTS/STAGE_37_CACHE_PROVIDER_FAIL_CLOSED_2026-10-14/STAGE_37_CACHE_PROVIDER_FAIL_CLOSED_2026-10-14.md`
- Stage 38 report: `01_STAGE_REPORTS/STAGE_38_SHORT_TOKEN_FUZZY_CANDIDATE_RECALL_2026-10-14/STAGE_38_SHORT_TOKEN_FUZZY_CANDIDATE_RECALL_2026-10-14.md`
- Stage 39 report: `01_STAGE_REPORTS/STAGE_39_FINANCE_POSTGRES_ACCEPTANCE_2026-10-14/STAGE_39_FINANCE_POSTGRES_ACCEPTANCE_2026-10-14.md`
- Stage 40 report: `01_STAGE_REPORTS/STAGE_40_VENUE_POSTGRES_ACCEPTANCE_2026-10-14/STAGE_40_VENUE_POSTGRES_ACCEPTANCE_2026-10-14.md`
- Stage 41 report: `01_STAGE_REPORTS/STAGE_41_CATALOGPRICING_POSTGRES_REGRESSION_2026-10-14/STAGE_41_CATALOGPRICING_POSTGRES_REGRESSION_2026-10-14.md`
- Stage 42 report: `01_STAGE_REPORTS/STAGE_42_BACKEND_RELEASE_SOLUTION_BUILD_CHECK_2026-10-14/STAGE_42_BACKEND_RELEASE_SOLUTION_BUILD_CHECK_2026-10-14.md`
- Stage 43 report: `01_STAGE_REPORTS/STAGE_43_PARTY_CONTACTS_SEARCH_HANDOFF_2026-10-14/STAGE_43_PARTY_CONTACTS_SEARCH_HANDOFF_2026-10-14.md`
- Stage 44 report: `01_STAGE_REPORTS/STAGE_44_OUTBOX_POSTGRES_REDELIVERY_2026-10-14/STAGE_44_OUTBOX_POSTGRES_REDELIVERY_2026-10-14.md`
- Stage 45 report: `01_STAGE_REPORTS/STAGE_45_LEGACY_OUTBOX_SCHEMA_POSTGRES_2026-10-15/STAGE_45_LEGACY_OUTBOX_SCHEMA_POSTGRES_2026-10-15.md`
- Stage 46 report: `01_STAGE_REPORTS/STAGE_46_COMMITTED_AUDIT_HISTORY_2026-10-15/STAGE_46_COMMITTED_AUDIT_HISTORY_2026-10-15.md`
- Stage 47 report: `01_STAGE_REPORTS/STAGE_47_ORGCORE_SEARCH_POSTGRES_CURRENT_SOURCE_2026-10-15/STAGE_47_ORGCORE_SEARCH_POSTGRES_CURRENT_SOURCE_2026-10-15.md`
- Acceptance ledger: `02_ACCEPTANCE/SCRIPE_SHARED_FOUNDATIONS_FINAL_ACCEPTANCE_LEDGER.md`
- Party/Contacts handoff: `03_HANDOFFS/PARTY_CONTACTS_SHARED_SEARCH_COVERAGE_AND_HANDOFF.md`


## Owner acceptance request: backend keys, frontend keys, and Axios

| Acceptance question | Current evidence-based answer | DoD |
|---|---|---:|
| Does the backend define a business idempotency key identity? | Yes: tenant + operation + caller key. Selected CatalogPricing and Finance PostgreSQL receipt/replay cases pass. The shared Core store is in-memory only; persistence guarantees remain with each owning module. | PARTIAL |
| Does the frontend preserve keys for selected retries? | Yes: shared Axios adapter tests preserve explicit `Idempotency-Key` across tested network/503 retries and 401 refresh while rotating the transport nonce. Selected Venue callers now reuse intent keys; Stage 24 directly tests ClickToBookModal key/expiry reuse after quote failure. | PARTIAL |
| Is Axios the “best”? | Axios is the established shared transport and passes selected interceptor/retry checks. No comparative performance or capability study was performed, and the choice of transport cannot guarantee server-side replay. | ACCEPTED PROJECT TRANSPORT; no comparative claim |
| Are all idempotency and architecture requirements “super complete”? | No. All consumers, durable atomic receipts, quotas/audit/outbox coupling, reload recovery, PG races for remaining paths, SQL Server/Oracle parity, full changed-caller coverage, and runtime integration are not accepted. | Overall DoD remains **2/37 — 5%** |

Stage 24 report: `01_STAGE_REPORTS/STAGE_24_IDEMPOTENCY_AXIOS_ACCEPTANCE_2026-10-14/STAGE_24_IDEMPOTENCY_AXIOS_ACCEPTANCE_2026-10-14.md`. Command outcome is summarized in the Stage 24 report.

**Key ownership boundary:** `ApiService` does not create a business `Idempotency-Key`; the mutation owner must generate and reuse one key for the same user intent, and pass it in request headers. The service-generated `X-Request-Nonce` is per-attempt replay protection and is deliberately different. Transport tests prove preservation for selected calls, not correct key creation, lifecycle, or use by every caller. Relevant code: `SCRIPE-Frontend/src/core/services/api.service.ts` (`hasExplicitIdempotencyKey`, `postWithRetry`, `putWithRetry`, and the mutation request interceptor); adapter tests: `SCRIPE-Frontend/src/core/services/__tests__/api-service-business-intent.test.ts`.

**Completion answer:** No, the evidence does not show that every requested capability is complete or flawless. Selected backend and frontend paths are implemented and tested; durable cross-host backend receipts, complete caller key lifecycles, response-loss replay, provider parity, and other acceptance gates remain open. Keep the DoD at **2/37 — 5%**.


## 2026-10-15 OrganizationCore PostgreSQL fuzzy-search plan (Stage 65)

The PostgreSQL acceptance test captures the actual `BranchRepository.GetFuzzyLookupPagedAsync` SQL and runs EXPLAIN (ANALYZE, BUFFERS) against 5,001 synthetic branches in a rolled-back transaction. The expected single result is returned through the existing tenant-leading BranchSearchTerms index; observed plan execution is 0.280 ms and the full repository call is 397.421 ms in this single run. The focused test passes 1/1 and the full OrganizationCore project passes 282/282 (0 failed, 0 skipped). A lower-selectivity 500-row fixture initially produced a sequential scan; the fixture was corrected with distinct terms, with no production query or index change. This is one bounded plan observation, not a latency SLO, distribution, or provider-parity result. Strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_65_ORGCORE_POSTGRESQL_SEARCH_PLAN_2026-10-15/STAGE_65_ORGCORE_POSTGRESQL_SEARCH_PLAN_2026-10-15.md`.



## 2026-10-15 OrganizationCore bounded backfill HTTP acceptance (Stage 66)

The authenticated API test traverses the production controller, mediator handler, repository, and PostgreSQL persistence for one synthetic legacy branch. Anonymous calls return 401, authenticated non-platform calls return 403, and the platform operator updates exactly one row in a batch of one. The current normalized value/profile and candidate terms are persisted; a second batch returns zero. The focused test passes 1/1 and the complete lookup HTTP class passes 2/2 (0 failed/skipped) against loopback `SCRIPE_SHARED_SF_API_TEST`. Test-fixture corrections were limited to API integration authentication/replay headers and bypassing query filters for the synthetic legacy-row setup. No production code changed. This does not prove a full production database backfill, operations monitoring, or SQL Server/Oracle behavior. Strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_66_ORGCORE_BACKFILL_HTTP_POSTGRESQL_2026-10-15/STAGE_66_ORGCORE_BACKFILL_HTTP_POSTGRESQL_2026-10-15.md`.


## 2026-10-15 OrganizationCore provider runtime acceptance (Stage 67)

The OrganizationCore suite now passes 283/283 with PostgreSQL and SQL Server LocalDB facts enabled. The SQL Server fact applies the module's migrations, persists a synthetic branch's normalized projection and search terms, and executes the real fuzzy repository query for a one-typo search; its data transaction rolls back. PostgreSQL remains green in the same full suite. This establishes bounded runtime behavior on two providers, not universal provider parity. The local Oracle service is running but its listener is stopped; Oracle migrations and runtime queries remain NOT_RUN. `DB-OR` remains BLOCKED and strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_67_ORGCORE_SQLSERVER_RUNTIME_PARITY_2026-10-15/STAGE_67_ORGCORE_SQLSERVER_RUNTIME_PARITY_2026-10-15.md`.



## 2026-10-15 Oracle acceptance harness and listener gate (Stage 68)

A guarded OrganizationCore Oracle integration fact now covers migrations, normalized-term persistence, fuzzy retrieval, and transaction rollback for the exact loopback schema `SCRIPE_SHARED_SF_ORGCORE_TEST`. It skips when no approved connection is present. The current module suite passes 283 tests with PostgreSQL and SQL Server LocalDB facts enabled; one Oracle fact is skipped. Read-only metadata confirms the local Oracle database service and `XEPDB1` are running and the configured listener bind is loopback-only. Starting the existing listener failed with `Unable to OpenSCManager: err=5`; no service or database state was changed. Oracle runtime remains NOT_RUN, `DB-OR` remains BLOCKED, and strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_68_ORACLE_ACCEPTANCE_HARNESS_AND_LISTENER_GATE_2026-10-15/STAGE_68_ORACLE_ACCEPTANCE_HARNESS_AND_LISTENER_GATE_2026-10-15.md`.

## Stage 74 — PostgreSQL Finance refund race

The PostgreSQL refund acceptance fact now exercises concurrent same-key replay and a same-key changed-payload conflict using independent contexts, then checks durable refund/payment/invoice/allocation totals. The focused fact passes 1/1. The full Finance Release suite passes **42/42** with PostgreSQL and SQL Server LocalDB facts enabled. A restricted-runner attempt hit the known 90-second VSTest testhost connection failure; the approved local run completed successfully. NU1902/NU1903 advisories for `System.Security.Cryptography.Pkcs` 9.0.11 remain. `FIN-02` and `DB-SS` stay PARTIAL; Oracle and broader effect atomicity remain open. **DoD: 2/37 (5%)**, unchanged. See `01_STAGE_REPORTS/STAGE_74_FINANCE_POSTGRES_REFUND_RACE_2026-10-15/STAGE_74_FINANCE_POSTGRES_REFUND_RACE_2026-10-15.md`.

## Stage 75 — SQL Server Finance refund parity

Finance now has matching PostgreSQL and SQL Server LocalDB two-context refund tests for same-key replay and changed-payload conflict. The combined Finance Release suite passes **43/43**, including migration-backed provider facts on both runtimes. The nullable warning in `FinancePostgreSqlAcceptanceTests.cs:1193` and existing package advisories remain. `FIN-02` and `DB-SS` stay PARTIAL; Oracle runtime and broader transaction/effect coverage remain open. **DoD: 2/37 (5%)**, unchanged. See `01_STAGE_REPORTS/STAGE_75_FINANCE_SQLSERVER_REFUND_PARITY_2026-10-15/STAGE_75_FINANCE_SQLSERVER_REFUND_PARITY_2026-10-15.md`.

## Stage 76 — Finance PostgreSQL audit/outbox transaction

A real PostgreSQL Finance refund now verifies that its payment/invoice/refund changes and three entity-change audit outbox events disappear together on rollback and persist together on commit. The focused audit and outbox concurrency facts pass 1/1 each; the full Finance Release suite passes **44/44** with PostgreSQL and SQL Server LocalDB acceptance enabled. The PostgreSQL facts are serialized and clean their generated rows because they share a scratch DB/outbox processor. `FIN-02`, `SEC-02`, `REL-01`, and `DB-PG` remain PARTIAL at overall scope; Oracle and broader crash/inbox/multi-host guarantees remain open. **DoD: 2/37 (5%)**, unchanged. See `01_STAGE_REPORTS/STAGE_76_FINANCE_POSTGRES_AUDIT_ATOMICITY_2026-10-15/STAGE_76_FINANCE_POSTGRES_AUDIT_ATOMICITY_2026-10-15.md`.

## Stage 77 — Outbox event identity

A real PostgreSQL test reproduced that `DomainEvent.EventId` changed during System.Text.Json outbox deserialization. `DomainEvent` metadata now has private setters marked for JSON inclusion, preserving stable IDs/timestamps while keeping public consumers read-only. The focused PostgreSQL outbox processor test passes 1/1, Core Domain tests pass 126/126, and Finance passes 44/44 across PostgreSQL and SQL Server LocalDB. The current full backend Release solution build **fails** with 20 errors/28 warnings in Identity, Entitlements, and Venue development seeders; Core.Domain and PartyKernel Domain/Application compile. Those errors are outside this stage's changed files, with provenance unverified. `FINAL-01` remains blocked; DoD is **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_77_OUTBOX_DOMAIN_EVENT_IDENTITY_2026-10-15/STAGE_77_OUTBOX_DOMAIN_EVENT_IDENTITY_2026-10-15.md`.

## Stage 84 — Coach Flutter verification status (2026-10-15)

The corrected Coach-root commands `flutter test --no-pub --reporter compact` and `flutter analyze --no-pub` both stalled without stdout and were interrupted (tool exit 1); counts and diagnostics are unavailable, so neither is a pass. The earlier monorepo-root invocation was invalid because no root `pubspec.yaml` exists. The only discovered frontend browser E2E spec is Party Contacts and was not run to preserve Party isolation; no non-Party Shared Foundations browser E2E spec was found. No code, dependencies, databases, migrations, Party files, or Git state were changed in this stage. Strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_84_COACH_FLUTTER_VERIFICATION_2026-10-15/STAGE_84_COACH_FLUTTER_VERIFICATION_2026-10-15.md`.

## Stage 85 — Strict phone region-code contract (2026-10-15)

`ContactSearchNormalizer.NormalizePhone` previously accepted culture identifier `en-US` through `RegionInfo` despite requiring a two-letter ISO region. The helper now rejects non-two-letter/non-ASCII shapes; the regression test reproduced the defect, then the focused suite passed 22/22 and the complete Core.Application suite passed 333/333 (Release). No DB or Party changes. `SRCH-02` remains PARTIAL because phone/email contact search has no production adopter. Strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_85_PHONE_REGION_ISO_CONTRACT_2026-10-15/STAGE_85_PHONE_REGION_ISO_CONTRACT_2026-10-15.md`.

## Stage 86 — CatalogPricing quote retry over PostgreSQL (2026-10-15)

The commercial-pricing quote caller now uses the shared Axios retry helper with a stable key, and CatalogPricing replay validates request equality and current authority before returning quote details. Migration-backed PostgreSQL and SQL Server LocalDB tests exercise create/replay, same-payload concurrency, changed-payload conflict, and durable quote/line counts; PostgreSQL also checks revoked-scope non-disclosure. The focused PostgreSQL and SQL Server facts pass 1/1 each, and the complete CatalogPricing Release project passes **123/123** with both providers enabled. Frontend retry tests pass 13/13; typecheck, changed-file lint, and Next production build pass. Oracle quote replay remains unverified because its listener is blocked as documented in Stage 68. Existing package advisories remain. `CAT-01` remains PASS in bounded scope; `IDEM-02` remains PARTIAL. Strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_86_CATALOGPRICING_QUOTE_RETRY_PG_2026-10-15/STAGE_86_CATALOGPRICING_QUOTE_RETRY_PG_2026-10-15.md`.

## Stage 87 — Venue quote confirmation fails closed (2026-10-15)

`ClickToBookModal` previously fabricated an `ESTIMATE` quote after a CatalogPricing failure and left confirmation enabled, allowing the client to submit a random quote ID after creating a draft and hold. It now displays a localized unavailable message, clears stale quote state, and requires a real persisted quote before confirmation. Same-intent response-loss retry retains its key and expiry. Focused modal/locale tests pass **3/3**; the complete Operations Calendar slice passes **19/19** across 7 files; TypeScript and lint pass. A Next production build limited to two workers completes: webpack and TypeScript pass, **146/146** static pages generate, and the built docs route returns HTTP 200 from `next start`. The earlier default 11-worker build exited 1 without a diagnostic and produced no prerender manifest; the precise cause is not independently established. Strict DoD remains **2/37 (5%)**; `FRNT-01`/`VEN-02` remain PARTIAL pending broader application/runtime verification. See `01_STAGE_REPORTS/STAGE_87_VENUE_QUOTE_CONFIRMATION_FAIL_CLOSED_2026-10-15/STAGE_87_VENUE_QUOTE_CONFIRMATION_FAIL_CLOSED_2026-10-15.md`.


## Latest stage — 88

Added migration-backed PostgreSQL and SQL Server LocalDB regressions proving the same calculation idempotency key is independent per tenant, including replay and durable quote-row checks. Each focused test passes 1/1. The complete CatalogPricing Release suite passes **125/125** with both providers enabled. Existing NU1902/NU1903 dependency advisories remain. This adds bounded CatalogPricing evidence only: Oracle runtime, broader cross-module atomicity, and the strict acceptance gates remain open. Strict DoD remains **2/37 (5%)**. See 01_STAGE_REPORTS/STAGE_88_CATALOGPRICING_TENANT_IDEMPOTENCY_2026-10-15/STAGE_88_CATALOGPRICING_TENANT_IDEMPOTENCY_2026-10-15.md.




## Latest stage — 89

A real PostgreSQL HTTP acceptance test now verifies Identity and HRMS email FLS: visible email searches return the seeded synthetic row; restricted email searches return zero rows/count; email is absent from by-ID DTOs; restricted name fields return the same 404 as missing IDs. The API startup failure exposed by the test was corrected by replacing eight malformed deterministic GUID literals in shared development seed constants. Focused test passes 1/1, exit 0, on guarded loopback `SCRIPE_SHARED_SF_API_TEST`. Broader FLS/provider coverage remains incomplete and strict DoD stays **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_89_POSTGRESQL_LOOKUP_FLS_AND_DEV_SEED_GUIDS_2026-10-15/STAGE_89_POSTGRESQL_LOOKUP_FLS_AND_DEV_SEED_GUIDS_2026-10-15.md`.

## Latest stage — 90

The PostgreSQL API FLS acceptance now covers all three non-Party person lookup providers: Identity admins, Identity users, and HRMS staff. For each, visible email search returns the synthetic row; restricted email search returns zero rows/count; email remains absent from by-ID output; and restricted projected names resolve like missing records. The combined focused test passes **1/1**, exit 0, against guarded loopback `SCRIPE_SHARED_SF_API_TEST`. `SRCH-04` remains PARTIAL for the broader field/scope/provider matrix; strict DoD remains **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_90_IDENTITY_ADMIN_LOOKUP_FLS_POSTGRESQL_2026-10-15/STAGE_90_IDENTITY_ADMIN_LOOKUP_FLS_POSTGRESQL_2026-10-15.md`.

## Latest stage — 91

Expanded the real PostgreSQL HTTP lookup test with tenant-admin own/foreign scope checks. Identity admin, Identity user, and HRMS staff each expose only own-tenant results/counts; foreign by-ID resolution is indistinguishable from missing, and platform-admin rows do not affect tenant-admin counts. Existing FLS checks continue to pass. Focused test passes **1/1**, exit 0, on guarded `SCRIPE_SHARED_SF_API_TEST`. `SRCH-04` remains PARTIAL for broader scope, field, host, and provider matrices. Strict DoD stays **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_91_POSTGRESQL_LOOKUP_TENANT_ISOLATION_2026-10-15/STAGE_91_POSTGRESQL_LOOKUP_TENANT_ISOLATION_2026-10-15.md`.

## Latest stage — 92

Removed Venue's unused generic persistent idempotency adapter and its Core-store DI binding: the callback ran before a separate receipt save and could not guarantee mutation/receipt atomicity. Current booking handlers retain their module-owned receipt paths. Venue Infrastructure and full backend Release solution builds pass with 0 errors (25 solution warnings). Two Venue test attempts (90s and 180s testhost timeouts) produced no test counts; PostgreSQL acceptance was not configured. `VEN-02` remains PARTIAL, `IDEM-05` remains BLOCKED, and strict DoD stays **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_92_VENUE_IDEMPOTENCY_BINDING_CORRECTION_2026-10-15/STAGE_92_VENUE_IDEMPOTENCY_BINDING_CORRECTION_2026-10-15.md`.


## Latest stage — 93

Paymob and Stripe webhook retries now use module-owned conditional EF Core updates to claim failed, recovery-pending, or stale-processing event rows before retry side effects. The focused handler tests pass 10/10, the relational SQLite repository tests pass 2/2, and the current full Entitlements Release suite passes 358 tests with 0 failures and 1 PostgreSQL fact skipped in the unconfigured run. The backend Release solution build (before the PostgreSQL test was added) succeeds with 0 errors and 19 warnings; a later focused Entitlements test-project build compiles the PostgreSQL fixture with 0 errors and 2 warnings. The guarded PostgreSQL concurrency test reached VSTest but the testhost failed to connect after 90 seconds before discovery, so no PostgreSQL assertion ran. SQL Server and Oracle runtime behavior remains unverified. Existing package vulnerability advisories and a Finance test nullability warning remain. Strict DoD is unchanged at **2/37 (5%)**. See `01_STAGE_REPORTS/STAGE_93_ENTITLEMENTS_WEBHOOK_ATOMIC_RETRY_CLAIMS_2026-10-15/STAGE_93_ENTITLEMENTS_WEBHOOK_ATOMIC_RETRY_CLAIMS_2026-10-15.md`.





## Latest stage — 94

Finance's real reservation-receivable consumer now checks and records the existing Inbox key in its own FinanceUnitOfWork. The event receipt shares the same SaveChangesAsync as invoice and line materialization; existing tenant/reservation replay checks remain. Finance tests pass 32/32 with 13 PostgreSQL/SQL Server acceptance facts skipped because provider opt-ins were absent. The Release solution build passes with 0 errors and 24 warnings. The guarded PostgreSQL facts now assert one receipt for concurrent delivery and receiver-commit acknowledgment loss. A focused opt-in run against the approved loopback scratch name failed after 90 seconds because VSTest could not connect to testhost before discovery; no test body or database operation ran. No migrations or database writes were performed. Strict DoD remains **2/37 (5%)**; see 1_STAGE_REPORTS/STAGE_94_FINANCE_TRANSACTIONAL_INBOX_RECEIVER_2026-10-15/STAGE_94_FINANCE_TRANSACTIONAL_INBOX_RECEIVER_2026-10-15.md.




















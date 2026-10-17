# Source Change Manifest

**Manifest status:** Partial by design because Git provenance is unavailable. This is not a complete inventory of all 127 backend changes mentioned in prior user evidence. No missing diff is fabricated. Current branch, baseline commit and complete change ownership require the owner-terminal export described below.

| Repository | Known path(s) | Change evidenced by stage reports | Module / owner | Baseline / compatibility | Verification evidence |
|---|---|---|---|---|---|
| SCRIPE-Backend | `tests/Finance.Application.Tests/Integration/FinancePostgreSqlAcceptanceTests.cs` | Stage 218 adds current-permission replay denial; Stage 219 adds post-save acknowledgment-loss replay acceptance. | Finance test owner | Baseline SHA unavailable. Tests exercise existing Finance handler/contract; no production handler change reported in those stages. | PG 18.6 focused 1/1; PG class 13/13; Finance project 48 passed/6 SQL Server facts skipped. |
| SCRIPE-Backend | `tests/Finance.Application.Tests/Integration/FinanceSqlServerAcceptanceTests.cs` | Release-closure follow-up added a SQL Server current-permission replay test/helper path. This test exposed the existing schema mismatch. | Finance test owner | Baseline SHA/diff unavailable; test remains in current source per read-only file inspection summarized in closure notes. | Failed before temporary test-only migration with `Invalid object name 'finance.RecordedPayments'`; temporary migration pass was diagnostic only. Current source has no generated fix migration. |
| SCRIPE-Backend | Finance migration directory and model snapshot | No lasting source migration was generated. Temporary handwritten migration/snapshot edit used for diagnosis was removed/reverted. | Finance Infrastructure | No final migration change. CLI attempt failed before generation. | `scripe db add-migration` exited 1; no new migration source. |
| SCRIPE-Frontend | `src/modules/venue/booking/src/data/services/BookingService.ts` and `BookingService.test.ts` | Stage 214 adds stable business-intent key retry use across nine Venue booking mutations; Stage 220 includes formatting-only edits to these service files. | Venue frontend | Baseline SHA unavailable. Keeps stable idempotency key separate from per-attempt nonce in tested path. | Targeted tests included in 87/87; changed-file lint/format pass; full suite/build open. |
| SCRIPE-Frontend | `src/modules/shared/docs/src/locales/pages/modules/{en,ar,fr,de,es,zh,ru}.ts` | Stage 214 updates Venue retry documentation text in seven locale files. | Shared docs portal / Venue docs owner | Baseline SHA unavailable. Locale parity whole-repo gate not rerun here. | Stage 220 changed-file ESLint/Prettier pass; targeted test scope does not assert docs portal build. |
| SCRIPE-Backend | OrganizationCore-owned search infrastructure and tests (exact exhaustive paths not available in this manifest) | Historical stages report versioned branch-name keys/candidate terms, bounded candidate retrieval, fuzzy matching and query-scoped FLS/tenant tests. | OrganizationCore | Exact baseline and complete path mapping unavailable without Git diff. | Stage 166 PostgreSQL focused facts 2/2; Stage 167 SQL Server fact 1/1; broader suite evidence in dashboard. |
| SCRIPE-Backend | Core search and lookup contracts; exact exhaustive paths in the Party handoff | Pure multilingual matcher/normalizer, bounded contact candidate scorer, and entity lookup capabilities are described by the handoff docs. | Core contracts; adopters own retrieval and persistence | Current contracts fail closed when Party providers have not asserted query-scope/FLS capabilities. Complete source diff unavailable. | Core focused tests and historical stage records; Party has no production contact-search adoption. |
| SCRIPE-Backend | HRMS `HrmsStaffLookupProvider` and related tests (exact exhaustive diff not available here) | Narrow email/IDN normalized lookup adopter, with HRMS-owned tenant query and email FLS. | HRMS | Does not alter canonical email or establish general contact search. | Stage 175 PostgreSQL HTTP-path fact. |

## Transient diagnostic change and database state

During this closure, a handwritten Finance SQL Server migration and snapshot edit were temporarily created, applied to test the diagnosis, and then removed/reverted after recognizing the repository requirement to generate migrations with `scripe db add-migration`. This is disclosed because the action affected an isolated test target. The scratch database `SCRIPE_SHARED_SF_FINANCE_SQLSERVER_STAGE220_TEST` has the temporary migration in its database history/schema and is preserved; it is not a pristine baseline. No reset or cleanup was done. No handwritten migration source remains.

## Git/provenance limitation

Nested metadata access failed at `D:/01_PROJECTS/SCRIPE/.git/modules/NEXORA-Backend` with permission denied in earlier read-only collection. The user instructed not to repeat failed access attempts. No new Git operation was made here. Thus this manifest cannot prove:

- current branch, HEAD SHA, original baseline SHA or complete backend 127-file diff;
- exact complete frontend/Coach diff or untracked inventory;
- authorship separation between goal work and concurrent work;
- whole-worktree Party isolation.

## Owner-terminal evidence required

Run read-only Git status and baseline diff export from the authorized terminal for each isolated worktree, including backend, frontend and Coach if applicable. Include current branch/HEAD, original baseline SHA, tracked name-status and diff statistics, full source diff, untracked source/test files, and worktree roots. Do not include `.env`, credentials, PII, binaries, generated output or dependency directories. Compare changed paths against Party-owned modules before the safety gate is considered satisfied.

## Referenced execution records

- `../01_STAGE_REPORTS/STAGE_213_VENUE_SQLSERVER_SCHEMA_ROLLBACK_VERIFICATION_2026-10-17/STAGE_213_VENUE_SQLSERVER_SCHEMA_ROLLBACK_VERIFICATION_2026-10-17.md`
- `../01_STAGE_REPORTS/STAGE_214_VENUE_FRONTEND_RETRY_WIRING_2026-10-17/STAGE_214_VENUE_FRONTEND_RETRY_WIRING_2026-10-17.md`
- `../01_STAGE_REPORTS/STAGE_216_ORGCORE_AUDIT_RETRY_PROVIDER_PARITY_2026-10-17/STAGE_216_ORGCORE_AUDIT_RETRY_PROVIDER_PARITY_2026-10-17.md`
- `../01_STAGE_REPORTS/STAGE_217_HRMS_POSTGRESQL_AUDIT_RETRY_2026-10-17/STAGE_217_HRMS_POSTGRESQL_AUDIT_RETRY_2026-10-17.md`
- `../01_STAGE_REPORTS/STAGE_218_FINANCE_POSTGRESQL_REPLAY_AUTHORIZATION_2026-10-17/STAGE_218_FINANCE_POSTGRESQL_REPLAY_AUTHORIZATION_2026-10-17.md`
- `../01_STAGE_REPORTS/STAGE_219_FINANCE_POSTGRESQL_COMMIT_ACKNOWLEDGMENT_LOSS_2026-10-17/STAGE_219_FINANCE_POSTGRESQL_COMMIT_ACKNOWLEDGMENT_LOSS_2026-10-17.md`
- `../01_STAGE_REPORTS/STAGE_220_VENUE_FRONTEND_RETRY_VERIFICATION_2026-10-17/STAGE_220_VENUE_FRONTEND_RETRY_VERIFICATION_2026-10-17.md`


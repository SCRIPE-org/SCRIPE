# PartyKernel shared search — takeover handoff

**Prepared:** 2026-10-25 (local workspace time, Africa/Cairo)
**Disposition:** **NOT READY for release.** This latest closure update supersedes the older checkpoint statements below; the remaining historical detail records what was known at each earlier point. See the [current acceptance matrix](PARTY_SHARED_SEARCH_ACCEPTANCE_MATRIX.md) and [concise release report](PARTY_SHARED_SEARCH_RELEASE_ACCEPTANCE_REPORT.md).

### Latest acceptance state (2026-10-25)

- Alias ranking regressions: **PASS 2/2** in the SQLite relational fixture.
- Person/Organization lookup and profile-row concurrent/stale 409: **PASS** on isolated PostgreSQL.
- Backfill: **PASS** for a synthetic 1,001-root cohort in bounded batches `[500, 500, 1, 0]`; complete deployed backlog remains unverified.
- Current Release API startup: **PASS** against the isolated database and `/health/ready` returned 200. The historical DI recursion did not reproduce; the original dump is absent, so its exact trigger remains unknown. No actual dependency cycle or shared Core/Host fix was established. A separate Stripe health check hit a missing Entitlements table in this incompletely migrated acceptance database.
- Authenticated Quick Contact browser test: **PASS 1/1** against the isolated closure database using a refreshed user-scoped DPAPI fixture and seeded tenant-admin accounts. The full login → typed lookup → encrypted canonical ID → profile route succeeded, then the test cleanup ran.
- Party phone/email normalization and duplicate candidate suggestions remain separate Party policy deferrals.

## 1. Local workspace and change ownership

- Monorepo: `D:\01_PROJECTS\SCRIPE`, branch `Feature/CRM`, current HEAD `906fe1eac9f536f2b04ec29a980e9981bb1eeef2`.
- Backend submodule: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`, branch `Feature/CRM`, current HEAD `a350b9a4af98c8f71745d83f742456eaac5a523e`.
- Frontend submodule: `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend`.
- No commits, pushes, PRs, branch switches, resets, cleans, or stashes were made in this handoff. The Party implementation and documentation are local dirty changes.
- Party shared-search changes currently in the backend worktree:

  - Modified: `src/Host/API/Controllers/PartyKernel/PartiesController.cs`.
  - Modified: `src/Modules/PartyKernel/PartyKernel.Application/Services/PartyPersonLookupProvider.cs`, `PartyOrganizationLookupProvider.cs`.
  - Modified: `src/Modules/PartyKernel/PartyKernel.Infrastructure/DependencyInjection.cs`, `Persistence/PartyKernelDbContext.cs`, `Persistence/PartyContactLookupReader.cs`.
  - Modified: `src/Modules/PartyKernel/PartyKernel.Application/Abstractions/IPartyContactLookupReader.cs`, `Queries/GetPartyContactLookupQueryHandler.cs`.
  - New: `src/Modules/PartyKernel/PartyKernel.Application/Abstractions/IPartyEntityLookupReader.cs`, `Commands/BackfillPartyLookupSearchTermsCommand.cs`.
  - New: `src/Modules/PartyKernel/PartyKernel.Infrastructure/Persistence/PartyEntityLookupReader.cs`, `PartyLookupSearchCandidateTerms.cs`, `Persistence/Entities/PartyLookupSearchTerm.cs`, `Persistence/Configurations/PartyLookupSearchTermConfiguration.cs`.
  - New provider migrations and designers: `src/Modules/PartyKernel/PartyKernel.Infrastructure/Migrations/{PostgreSql,SqlServer,Oracle}/*PartyLookupSearchTerms*`; all three provider model snapshots are modified.
  - Tests modified: `tests/API.IntegrationTests/Runtime/EntityExistenceRegistryCompletenessTests.cs`, `tests/PartyKernel.Application.Tests/Services/PartyPersonLookupProviderTests.cs`, `PartyOrganizationLookupProviderTests.cs`.
  - Tests new: `tests/PartyKernel.Application.Tests/Queries/PartyEntityLookupReaderRelationalTests.cs`, `Commands/BackfillPartyLookupSearchTermsCommandHandlerTests.cs`.
  - Documentation modified: backend `docs/PARTY_BACKEND_REMAINING_GAPS.md`.
- Frontend submodule has modified shared EntityReference tests (`EntityReferenceCustomFieldControl.test.tsx`, `EntityLookupService.test.ts`) plus `QuickContactLookupDialog.test.tsx`. Production UI changes are limited to accurate name-only fallback/localized placeholder copy in `QuickContactLookupDialog.tsx`, `AddRelationshipDialog.tsx`, and party EN/AR locales. No frontend data-fetching flow was changed. An untracked frontend `AGENTS.md` was present and not changed.
- Monorepo has unrelated dirty work preserved, including `.agents/rules/shared-foundations-generation.md`, `.gitignore`, root `scripe.config.json`, `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/REPORT_INDEX.md`, existing dirty submodule worktree indicators for Backend/Dev-Tools/Frontend, and untracked delivery/audit folders. There are also root-level untracked copies/notes under `docs/`. This handoff does not reset, clean, or attribute those unrelated changes. The root’s `m` submodule status is working-tree dirt, not a gitlink update made here.

**Acceptance target configuration finding:** an earlier local configuration inspection read `SCRIPE-Backend/src/Host/API/.env.development` without exposing its secret value. Its effective `Database__ConnectionString` database name was `SCRIPE_SHARED`, and `SCRIPE_PARTYKERNEL_TEST_CONNECTION` was unset at that inspection. No connection was opened for that inspection. A later local acceptance matrix reports explicitly opted-in PostgreSQL test activity against loopback `SCRIPE_SHARED`; this handoff did not independently reproduce it or inspect the runner environment. The fixture defaults to `SCRIPE_PARTY_E2E_`, while the shared-Development opt-in calls `MigrateAsync`, so it is not isolated or side-effect-free. This continuation made no DB, API, or test calls.

The backend HEAD observed before these edits was `a350b9a4af98c8f71745d83f742456eaac5a523e`; current Party changes remain uncommitted on that branch. The 15-test in-memory SQLite relational run occurred before the DB-test stop instruction; its run SHA was not recorded. A separate later matrix reports explicitly opted-in PostgreSQL test activity, but this continuation made no DB/API/test calls and did not independently verify that report.

## 2. Core contract and consumer

**Core namespaces and types**

- `Core.Application.Abstractions`: `IEntityLookupRegistry`, `IEntityLookupProvider`, `EntityLookupRequest`, `EntityLookupItem`, `EntityLookupRow`, and `EntityLookupScope`.
- `Core.Application.Search`: `MultilingualSearchNormalizer`, `NormalizedSearchText`, and `MultilingualSearchMatcher`.
- Core catalog keys are `party.person` → permission resource `party-people`, and `party.organization` → permission resource `party-organizations`. The authorization gate is the relevant target resource’s `.view` permission.

**HTTP contract**

- `GET /api/v1/entity-lookup/types` returns types available to the caller.
- `GET /api/v1/entity-lookup/{entityTypeKey}?search=&page=1&pageSize=20` returns the shared paged item projection.
- `GET /api/v1/entity-lookup/{entityTypeKey}/{encryptedId}` resolves a stored reference to its current safe display projection.
- Wire item shape: `{ id, displayName, secondary, isActive }`; the ID is encrypted by the controller. Internal `TenantId` is carried separately in `EntityLookupRow` so the registry can police scope; it is not part of the response item.
- The shared request boundary caps raw search at 256 characters and page size at 100. The registry normalizes page input before provider execution.
- Unknown key or missing live provider is a failed `Result`, not a misleading empty page. Lack of target `.view` permission/effective scope is 403. Resolve merges deleted, soft-deleted, foreign-tenant, and tenant-caller/platform-owned cases into not-found behavior; malformed encrypted IDs are a 400. The user must hold the target resource’s view permission regardless of permission to administer Custom Fields.
- `EntityLookupController` has `[Authorize]`, `[AdminOnly]`, and per-user rate limiting in addition to registry target-resource authorization. Confirm whether the `AdminOnly` policy is intentional for every intended picker consumer; it may be stricter than non-admin app users need.

**Provider integration and safety**

- Core application DI registers `IEntityLookupRegistry`; Party application DI registers scoped `IEntityLookupProvider` implementations for Person and Organization. Party infrastructure registers scoped `IPartyEntityLookupReader` → `PartyEntityLookupReader` alongside its existing `PartyKernelDbContext` provider setup.
- Each provider returns `EnforcesScopeInSearchQuery == true` and `EnforcesFieldVisibilityForResolution == true`. These claims are safe only while the reader’s SQL predicates and FLS projection remain in place; the registry fails closed for providers without those capabilities and rechecks every returned row against scope. Current Core registry guard tests exercise this central policy in memory; Party provider tests use mocked reader/FLS. The architecture completeness test and source DI registrations do not prove runtime host composition or HTTP behavior.
- Registry resolves the target type, `.view` permission, and effective `IDataScopeService` scope (including overrides/grants); a tenant scope is an explicit non-empty list. `TenantIds == null` is platform-wide, not “all tenant records.” The Party reader uses `IgnoreQueryFilters()` only while reapplying scope and other visibility constraints itself.
- Party root/profile reads require active, non-deleted, matching root type, matching root/profile tenant, and the exact resolved tenant list before candidate matching, counts, page selection, or ID resolve. Tenant users never see platform-owned records. Platform-wide mode searches platform-owned records only.
- Person FLS is derived from `parties` fields (`DisplayName`) and `party-people` fields (`FullName`, `FirstName`, `LastName`, `GivenName`, `MiddleNames`, `FamilyName`, `IsActive`). Organization FLS is derived from `parties.DisplayName` and `party-organizations.LegalName`/`IsActive`. Hidden fields must not contribute candidate terms, labels, counts, or resolution. DOB, minor state, and `TaxId` are never included in the shared projection/query. A visible `IsActive` is required to produce a usable item; absent safe labels fail closed.
- Person label priority is visible `FullName`, structured names, legacy first/last, then visible Party `DisplayName`. Organization label priority is visible `DisplayName`, then visible `LegalName`.

**Party Quick Contact adapter**

- Quick Contact calls the existing `/api/v1/Parties/people/lookup` and `/api/v1/Parties/organizations/lookup` routes through `usePartyPickerViewModel` and PartyRepository. Its endpoint permissions (`parties.view` plus matching subtype `.view`), required authenticated tenant context, and handler's fail-closed name-field FLS gate remain in place.
- `PartyContactLookupReader` delegates to `IPartyEntityLookupReader`/`PartyEntityLookupReader` with `EntityLookupScope.ForTenants([tenantId])` and the exact Person/Organization type. It then queries those matched profile IDs under explicit tenant, active, non-deleted, type-coherent root/profile predicates, maps to root Party IDs, and lets the existing handler encrypt the canonical Party ID in its existing response DTO. It does not return a subtype ID to the Quick Contact consumer.
- The API response now propagates Core `PagedResult.MayHaveMoreResults` when the shared search candidate cap may omit matches. `TotalCount` is the scored candidate-set count, not an unbounded global count when that cap is hit. The Quick Contact UI currently requests page 1 and does not expose total-count completeness.
- Quick Contact remains name-only. EN/AR localized and fallback copy for Quick Contact and the Party relationship picker now says name search. Phone/email matching is not enabled.

## 3. Name normalization, index, and ranking

**Core profile behavior**

- Normalizer versions: legacy 1, previous 2, current 3. Profile 3 removes Arabic harakat and Latin combining accents while preserving combining marks for other writing systems; all versions fold common Alef variants and Arabic-Indic digits; profile 1 also folds ya-maqsura to ya. Ta-marbuta is preserved. This is name-search normalization only; do not apply to phone, email, or legal-ID data.
- Normalizer budgets are 256 characters and 16 tokens. The matcher accepts current-profile candidates only; it uses a minimum accepted score of 7000/10000, requires exact short tokens, permits at most one edit for tokens with at least four runes, and protects selected Arabic letter distinctions. It is a bounded retrieval ranker, **not** identity proof, duplicate detection, or merge authorization.
- The Party index-format marker is version 1 (`FieldKey="__indexed"`, `Term="complete"`). It is separate from Core profile versions. Current writes store searchable terms for profile 3 and previous profile 2; lookup generates query terms for profiles 3, 2, and legacy 1 so previously stored legacy terms remain retrievable. Core matcher scoring still normalizes/proves returned candidates using current profile 3.

**Index schema**

`partykernel.PartyLookupSearchTerms` holds `PartyId`, nullable `TenantId`, `PartyType`, `FieldKey`, `ProfileVersion`, and normalized `Term` fragments (not canonical names or contact values). Composite PK is `(PartyId, FieldKey, ProfileVersion, Term)`; an index begins `(TenantId, PartyType, ProfileVersion, FieldKey, Term, PartyId)`. Same-module FK to Party cascades on root deletion. Field key max is 30; term max is 12. The migration is additive and drops this table in its `Down` operation. It has no name backfill/rewrite.

**Maintenance and backfill**

- `PartyKernelDbContext` synchronizes old index terms/marker and inserts new terms during `SaveChanges` and both async overload paths when relevant Party root or Person/Organization name/type/tenant/activity/deletion fields change. Those index writes share the EF save transaction with the source changes. The backfill queries only eligible active typed roots with a coherent active same-tenant subtype, selects a bounded batch, adds term rows and marker, and calls base `SaveChangesAsync`; it does not write Party rows or change their audit timestamps.
- Backfill command: `BackfillPartyLookupSearchTermsCommand(int BatchSize)`. Handler requires `ICurrentUser.IsSuperAdmin` and allows 1–500; it returns a `Result<int>` count or Forbidden/Validation Result.
- Route: `POST /api/v1/Parties/search-index/backfill?batchSize=200`, authenticated, per-user-rate-limited at controller. Response is `{ "updated": <count>, "complete": <updated-is-zero> }`. Call repeatedly until `complete` is true. Controller auth is not a substitute for handler super-admin authorization.
- Operational verification has not established that the backfill reached zero on an isolated database or that all alternate write paths (bulk/direct SQL/external writers) invoke `SaveChanges` hooks. Audit such writers before relying on a complete marker.

**Candidate behavior and performance boundary**

- For nonblank name search, the reader normalizes input, builds per-token n-gram alternatives, retrieves candidate `(PartyId, field)` groups in SQL by tenant/type/field/profile, ranks retrieval overlap, then projects coherent rows and scores names with the Core matcher. It ranks by match kind, score descending, creation timestamp descending, and identifier as deterministic tie-breakers.
- Candidate groups are materialized up to 500 plus a 501st sentinel across versions, then deduplicated/capped for scoring. The response’s candidate count is not the total number of all matching records; the sentinel can signal omitted candidates/more results.
- **A 500-candidate materialization limit is not a database-work limit.** The grouped overlap query may read/process more index rows for common grams before `Take`. Until backfill is complete, compatibility fallback checks visible name fields of unindexed rows with `Contains`/case-insensitive comparison and a result `Take`; that does not bound the database scan. No representative-data PostgreSQL EXPLAIN/load proof exists in this handoff. A later read-only plan against an empty database is documented below and must not be used to advertise realistic cost or “bounded query cost”.
- Unfiltered browse path is SQL-projected and paged, ordered by root creation time then Party ID. Fuzzy name search is limited to the candidate set; completeness and total-count semantics under candidate truncation need product/contract review before callers depend on global totals.

## 4. Provider migrations and database history

Generated local artifacts:

- PostgreSQL: `20261024233516_PartyLookupSearchTerms` plus designer and updated PostgreSQL snapshot.
- SQL Server: `20261024233336_PartyLookupSearchTerms` plus designer and updated SQL Server snapshot.
- Oracle: `20261024233432_PartyLookupSearchTerms` plus designer and updated Oracle snapshot.

Recorded checks: sanctioned CLI generated all three provider migration files. PostgreSQL `scripe db diff -m PartyKernel -p PostgreSql` was recorded as zero schema drift/consistent pending model check. SQL Server and Oracle runtime migration checks were not run; this handoff does not claim their generated migration files were executed or validated against engines.

**Shared Development side effects — material safety disclosure**

- A local CLI `db update` applied PartyKernel’s PostgreSQL migration to Development `SCRIPE_SHARED` after the target had not been confirmed. Subsequent read-only status evidence recorded PartyKernel at 2/2 applied, and a later all-module status at 21 applied/0 pending. Treat those as historical status observations, not current acceptance evidence.
- A sanitized review of `SCRIPE-Backend/src/Host/API/Logs/log-20261025_001.txt` reports 40,371 lines, including 1,089 `[ERR]`/`[FTL]` lines and 6 warning lines. It reports two seed-completion markers and no `Application started` or `Now listening` marker. The startup run records Development database permission synchronization, role assignments, module seeders, and pending module migrations; it also reports sensitive-data logging enabled. These counts establish the log/startup outcome only; they do not establish which records were affected or why the API failed to become ready. The log was not printed, changed, or cleaned during this handoff.
- The log does not establish precise data impact. This handoff intentionally omits all logged identifiers, tenant details, and PII and does not infer affected rows or people. **Do not reset, rollback, clean, or attempt repairs automatically.** The user previously said to stop DB testing. The 15 in-memory SQLite relational tests listed below ran before the latest stop instruction; no relational or PostgreSQL tests were run afterward, and no API call was made.
- This is not a disposable/isolated acceptance run and does not prove authenticated Party search HTTP behavior.

## 5. Frontend consumer and evidence boundary

There are two consumers. Custom Fields EntityReference uses `EntityLookupService` and its view hook; it loads available types, searches a selected key with page/pageSize and optional search, resolves stored encrypted IDs, and stores `{ entityTypeKey, entityId }`. Party Quick Contact uses `usePartyPickerViewModel` → PartyRepository → `/Parties/people/lookup` or `/Parties/organizations/lookup`, and retains encrypted canonical root Party IDs. Neither the frontend unit tests nor copy assertions prove live auth, database persistence, or a browser flow.

`EntityLookupService.test.ts` pins `/v1/entity-lookup/party.person`, Arabic query serialization, and response shape. `EntityReferenceCustomFieldControl.test.tsx` pins the entity key/search hook and selected reference. Quick Contact dialog tests assert name-only placeholder text. The latest focused Quick Contact UI run passed 9/9; shared picker consumer tests previously passed 74/74. These are mocked unit/component tests. Production UI edits only correct name-only placeholder fallbacks and EN/AR relationship picker copy; data flow was not changed.

**Historical checkpoint (superseded by the focused release-closure update below):** `PartyKernelPostgreSqlApiAcceptanceTests.PartyPickerLookup_ReturnsSafeCanonicalIdsAndHidesOtherTenants` covers both Party lookup routes, encrypted canonical root IDs, cross-tenant hiding, Arabic diacritic/typo matching, FLS denial, encrypted by-ID resolution, and generic provider lookups. At that checkpoint the post-fix concurrency test had not returned a result. The current PostgreSQL outcomes are recorded below.

The frontend source now includes a Quick Contact lookup-to-profile Playwright test using `PARTY_E2E_API_BASE_URL`, then `NEXT_PUBLIC_API_URL`, then `http://localhost:5035/api`. The latest matrix reports headed Chromium and API reached the login form, but the stored DPAPI tenant-admin fixture was rejected as invalid credentials, so authenticated lookup/profile behavior was not reached. Later API startup attempts stalled before port 5035; a managed stack snapshot showed recursive/stalled derived DbContext alias resolution while `IPublicEditionProvider` was resolved in post-build initialization. The precise DI cycle is unknown. There is no browser pass, and the browser spec has no Custom Fields shared-search E2E assertion.

**New Party ranking correction:** `PartyEntityLookupReader.TryScorePerson` and `TryScoreOrganization` now select the best match across FLS-visible name values (match class first, then score), rather than accepting the first matching name field. On 2026-10-25, the elevated SDK 10.0.400 MSBuild VSTest run passed `Search_ranks_best_visible_alias_match_instead_of_first_matching_name_field` and `Shared_search_normalizes_arabic_harakat_and_ranks_bounded_english_typo_candidates` (**2 passed, 0 failed, 0 skipped**, in-memory SQLite). This does not replace PostgreSQL/API acceptance. The compile/test run emitted an existing EF Relational 10.0.12/10.0.13 MSB3277 conflict; it was not suppressed.

## 6. Test and build evidence (and limits)

| Check | Recorded command/result | Scope and limitation |
|---|---|---|
| Party focused tests (earlier run) | `dotnet test tests/PartyKernel.Application.Tests/PartyKernel.Application.Tests.csproj --filter "FullyQualifiedName~PartyEntityLookupReaderRelationalTests|FullyQualifiedName~BackfillPartyLookupSearchTermsCommandHandlerTests|FullyQualifiedName~PartyPersonLookupProviderTests|FullyQualifiedName~PartyOrganizationLookupProviderTests" --no-restore -v:q` — **19 passed, 0 failed** | Includes **7 SQLite relational** tests for tenant/platform scope, mismatched/inactive/deleted rows, FLS-safe organization label, multilingual match, index sync, and batch backfill. Earlier checkout; run SHA not recorded. No PostgreSQL database runtime. |
| Current Party reader/Quick Contact relational run (before stop instruction) | `dotnet test tests/PartyKernel.Application.Tests/PartyKernel.Application.Tests.csproj --filter "FullyQualifiedName~PartyContactLookupRelationalTests|FullyQualifiedName~PartyEntityLookupReaderRelationalTests|FullyQualifiedName~GetPartyContactLookupQueryHandler" --no-restore -v:q` — **15 passed, 0 failed** | **7 SQLite shared-reader + 8 Quick Contact** tests. Includes name matching through the index and canonical root ID mapping. This was the last relational test run; DB test execution stopped afterward per owner direction. No PostgreSQL. |
| API registry completeness (current-source recheck) | `dotnet test tests/API.IntegrationTests/API.IntegrationTests.csproj --filter FullyQualifiedName~EntityExistenceRegistryCompletenessTests --no-restore -v:q` — **7 passed, 0 failed** | Independently rerun in-memory registry/type-provider test; no live PostgreSQL endpoint. |
| Core registry guards (current-revision run) | `dotnet test tests/Core.Application.Tests/Core.Application.Tests.csproj --filter FullyQualifiedName~EntityLookupRegistryTests --no-restore -v:q` — **41 passed, 0 failed** | In-memory registry authorization/scope/resolve guards; no database or HTTP. |
| Party providers (current-revision run) | `dotnet test tests/PartyKernel.Application.Tests/PartyKernel.Application.Tests.csproj --filter "FullyQualifiedName~PartyPersonLookupProviderTests|FullyQualifiedName~PartyOrganizationLookupProviderTests" --no-restore -v:q` — **8 passed, 0 failed** | Mocked reader/FLS provider tests; no database. Does not prove production DI/HTTP. |
| Frontend contract tests (current-source recheck) | `pnpm --dir SCRIPE-Frontend exec vitest run src/modules/custom-fields/custom-fields/custom-field/src/presentation/controls/EntityReference/EntityReferenceCustomFieldControl.test.tsx src/modules/custom-fields/custom-fields/entity-lookup/src/data/services/EntityLookupService.test.ts --reporter=dot` — **74 passed, 0 failed** | Independently rerun current mocked unit/component tests only. |
| Quick Contact dialog copy regression | `pnpm exec vitest run src/modules/party-kernel/party-kernel/party/src/presentation/components/dialogs/QuickContactLookupDialog.test.tsx --reporter=dot` — **9 passed, 0 failed** | Mocked component; asserts name-only placeholder. |
| PostgreSQL Party lookup acceptance | `PartyKernelPostgreSqlApiAcceptanceTests.PartyPickerLookup_ReturnsSafeCanonicalIdsAndHidesOtherTenants` | `PARTY_SHARED_SEARCH_ACCEPTANCE_MATRIX.md` reports 1/1 PostgreSQL pass covering both routes, encrypted IDs, tenant isolation, Arabic/typo matching, FLS denial, ID resolution, and generic providers. Not independently reproduced here; no runner stdout reviewed. Candidate-work cost remains unproven. |
| Full PostgreSQL Party fixture (historical checkpoint) | Earlier run was 9/10; Person profile stale/concurrent update expected 409 but got 500. | Superseded by the passing isolated-PostgreSQL result in the focused release-closure update below. |
| Browser E2E source and attempt | `SCRIPE-Frontend/e2e/contacts.spec.ts` contains Quick Contact search/profile coverage. | Latest focused Chromium run reached the real login form but the fixture was rejected against the new closure DB before Quick Contact. No browser pass. No Custom Fields shared-search browser assertion. |
| DPAPI fixture freshness (historical checkpoint) | Read metadata only; credential values remained unobserved. | Superseded by the refreshed user-scoped fixture used in the passing browser run below. |
| PostgreSQL target safety | Earlier secure `.env.development` inspection found `SCRIPE_SHARED` and the test connection variable unset at that time. Fixture source now permits exact loopback `SCRIPE_SHARED` only under `SCRIPE_PARTYKERNEL_ALLOW_SHARED_DEVELOPMENT_DATABASE=1` and then calls `MigrateAsync`; otherwise it requires `SCRIPE_PARTY_E2E_`. | Matrix reports a PostgreSQL run; environment was not independently inspected here. Shared target is not isolated; no DB/API run in this continuation. |
| Current compile / mocked handler check | SDK 10.0.400 MSBuild command recorded in `PARTY_SHARED_SEARCH_ACCEPTANCE_MATRIX.md` — **exit 0**, Party test project compiled; warnings include existing Core Skia/EF1002 warnings and EF Relational 10.0.12/10.0.13 conflict. Earlier mocked `Handler_requires_tenant_and_encrypts_canonical_party_id` test — **1 passed**. Standard `dotnet build` attempts selected SDK 11 preview or failed before compilation in this sandbox. | Compile only; no tests/API/database in this continuation. |
| API Release build (current Quick Contact source) | `dotnet build src/Host/API/API.csproj -c Release --no-restore -v:q` — **succeeded, 0 warnings, 0 errors**. | Compile evidence only; host not launched and no database contacted. |
| API startup attempts (historical checkpoint) | Earlier CLI attempts did not bind ports `5179`/`5000`; sanitized startup log reported 40,371 lines and 1,089 error/fatal lines. A managed stack snapshot showed repeated derived DbContext alias resolution while resolving `IPublicEditionProvider` in `PostBuildInitialization`; exact cycle was unknown. | Superseded for startup/listener evidence by the isolated Release API run below. Historical trigger remains unverified. |
| Diff hygiene (current-source recheck) | Independently rerun `git diff --check` — pass. | Existing line-ending conversion warnings only; does not replace runtime gates. |
| Full suite / DB / browser (historical checkpoint) | Earlier PG fixture showed 9/10 and browser login was blocked by a stale DPAPI fixture. | Superseded by the focused current PostgreSQL, API startup and browser results below. |

Test output included existing warnings about EF Relational package version conflict and NU1902/NU1903 advisories. They were not suppressed or fixed here. Because HEAD has since advanced and the run SHA was not captured, repeat all required focused tests at the current revision and record the revision before any acceptance statement.

## 7. Risks and compatibility

1. **Startup side effects:** API startup already caused shared Development seeding/migration activity. Sensitive-data logging was enabled per log. Source review confirms `DatabaseSeeder` is unconditionally registered as an `IHostedService`; its `StartAsync` calls `EnsureSchemaCreatedAsync` and `Database.MigrateAsync` before it checks `SeedDatabase:Enabled`. Setting `SeedDatabase__Enabled=false` suppresses only subsequent seed data, not schema creation or migrations; any `--seed*` CLI argument forces seeding on. Therefore, do not launch the API against `SCRIPE_SHARED`, even with seeding disabled, until startup migration is gated/fixed or an isolated disposable database is explicitly authorized. Impact is not established; preserve state and do not repeat startup/migration/seed flows.
2. **Runtime unverified:** no current listener, authenticated request, FLS integration, real ID encryption roundtrip, or PostgreSQL search over populated Party data was verified. A later read-only count and empty-target EXPLAIN plan are documented below; SQLite translation is not PostgreSQL provider proof.
3. **Performance unproven:** candidate cap bounds ranking memory but not SQL work; indexed common-term group and legacy fallback scan plans need PostgreSQL execution plans and representative volume tests.
4. **Marker correctness:** direct SQL/bulk update paths can bypass EF save synchronization. Index freshness and backfill completion need source-writer inventory plus count-only verification in an explicitly approved safe environment.
5. **FLS drift:** configured restricted field names are string-based. Verify they match real field definition keys, cache invalidation behavior, and HTTP policies; a source/unit assertion alone is not an end-to-end security proof.
6. **Authorization breadth:** `EntityLookupController` adds `[AdminOnly]` and registry requires target `.view`; confirm intended end-user roles. Backfill separately requires super-admin.
7. **Cross-provider:** SqlServer/Oracle migration artifacts exist but no engine runtime evidence. LINQ translation/performance portability is unproven for these engines.
8. **API paging:** search counts are over retrieved/scored candidates and can be truncated at the candidate cap. Consumers must not treat them as a complete global count until semantics are accepted.
9. **Scope:** no phone/email search, duplicate suggestions or resolution, global search, relationship search, merge behavior, or CRM work is included.

**Separate Party policy deferrals (not implemented):**

- **Phone search:** no Party adopter. Party must choose explicit caller ISO region or a governed tenant-default region and define extension, invalid-input, and international-format behavior. No region guessing; a normalized phone is not proof of unique ownership.
- **Email search:** no Party adopter. Party must define local-part case behavior, IDNA/domain canonicalization, and plus-tag treatment before adding searchable keys.
- **Duplicate suggestions:** no Party adopter; the Core scorer is a pure helper only. Party must define authorized fields, candidate scope/cap, ambiguity threshold, reviewer workflow, and redaction. Suggestions cannot imply identity equivalence, global uniqueness, or automatic merge.

## 8. Historical safe-next checklist (superseded)

This checklist records the actions that were pending at an earlier checkpoint. It is superseded by the authenticated browser and PostgreSQL results in “Focused release-closure update” below; only deployed-backlog and representative-scale query evidence remain open there.

1. Preserve this worktree and the Development DB. Do not reset, rollback, reseed, or delete data to make tests pass.
2. Capture exact current branch/HEAD and resolve authorization for the exact target. Prefer an isolated database; never infer that the shared-Development opt-in is side-effect-free or equivalent to isolation.
3. Before any future API launch, fix/gate the hosted seeder path so schema creation/migrations cannot run against `SCRIPE_SHARED`, or use an explicitly authorized isolated disposable DB. `SeedDatabase__Enabled=false` is insufficient because `EnsureSchemaCreatedAsync` and `MigrateAsync` run before that check, and `--seed*` forces seed mode. Confirm effective module and Identity/job/startup connections without displaying secrets.
4. If the owner specifically authorizes the existing Development database for a test, record the migration/seeding side effects and verify the exact connection path before any write; do not label that target isolated.
5. Start the same compiled backend build, require an explicit readiness/health response and listener check, then run authenticated Tenant A/B lookup and FLS/permission denial tests against PostgreSQL. Do not print credentials, tenant IDs, tokens, or PII.
6. Run browser acceptance against that same API binary and database. Record browser, API build identity, DB identity, and sanitized pass/fail evidence. Do not call the goal complete until those checks pass and the owner/Frontend acceptance is recorded.
7. Separately validate SQL Server and Oracle migration/runtime gates when those engines are available; they do not block a PostgreSQL-only acceptance claim, but remain provider release gates.

**Current answer to the acceptance question:** source and focused test work is available for review, but “all done/perfect” is not supportable. Keep Party shared-search adoption open until current-revision tests and the required live PostgreSQL/API/UI acceptance are independently evidenced.










## Authorized owner continuation — 2026-10-25

### Focused Search release-closure delta

- Alias-ranking regressions now pass: elevated SDK 10.0.400 Release VSTest, 2/2 assertions, in-memory SQLite; MSB3277 EF Relational version warnings remain visible. This supersedes the earlier failed testhost attempt for these two focused tests only.
- PostgreSQL/API gates are currently NOT_RUN: local `pg_isready -h 127.0.0.1 -p 5432` returned exit 2/no response; `SCRIPE_PARTYKERNEL_TEST_CONNECTION` and an isolated `SCRIPE_PARTY_E2E_*` target are absent. No test or API startup retry was made. Profile concurrency HTTP 409, populated backfill, and common-term PG query-cost proof remain open.
- Update after owner authorized the Development DB (2026-10-25): a bounded read-only connection check verified `SCRIPE_SHARED` on PostgreSQL 18.0.0. The lead created an isolated `SCRIPE_PARTY_E2E_CLOSURE_20261025` database and routed module startup connections to it. The concurrency regression passed 1/1; outcomes were 204/409 plus stale-token 409. No reset/drop of `SCRIPE_SHARED` occurred.
- The captured recursive `ResolveDerivedDbContext` stack is described in the prior handoff, but the raw managed stack/full DI service path is not available in this checkout or the checked-in API logs. Current source review still cannot name the actual re-entry edge; do not change Core/Host registrations on speculation. Request the full dependency path from the trace owner.
- At this interim checkpoint, the DPAPI fixture had a 2026-10-13 timestamp and API port 5035 was not listening; the focused runtime update below supersedes that status.
- Current Core `IEntityLookupProvider` default enforcement flags remain false and the Party provider behavior was reconciled against current source. Phone normalization, email normalization, and duplicate suggestions remain separate Party policy deferrals as recorded in the matrix above.

The user explicitly authorized this agent to take ownership of Party source and use the configured development database for the bounded acceptance. That authorization supersedes the earlier instruction in this historical handoff to wait for a separate Party owner. It does not make `SCRIPE_SHARED` disposable: no database was dropped or reset in this continuation.

- Current checked-out branch reported by the outer repository: `Feature/CRM`. Nested Backend/Frontend Git metadata is inaccessible to this workspace, so nested HEAD and complete nested diffs could not be verified. Existing modified files were preserved; changes stayed on the Party unit-of-work concurrency translation and Party acceptance documents.
- Focused PostgreSQL lookup acceptance previously passed 1/1 against the configured loopback `SCRIPE_SHARED`; PartyKernel migration status was 2/2 applied with 0 pending/unknown. These results were not rerun in this continuation.
- Source review traced the prior 500 profile-update race to `PartyKernelUnitOfWork` translating only exceptions whose EF entry was `Party`. The catch now also recognizes `PartyPerson` and `PartyOrganization`. `PartyKernel.Infrastructure` Release build passed with 0 warnings and 0 errors.
- **Superseded checkpoint:** the targeted post-fix PG test had not reached xUnit discovery/result and the browser fixture had been rejected against the empty closure database. The subsequent isolated PostgreSQL and authenticated browser regressions passed as recorded below.
- Current short matrix: `PARTY_SHARED_SEARCH_ACCEPTANCE_MATRIX.md`. Current Agent B source contract: `CONTRACT_FOR_AGENT_B.md`.
- Focused alias-ranking VSTest attempt (SDK 10.0.400, 2026-10-25 continuation) timed out after 90 seconds before test discovery because the testhost handshake failed. It did not contact PostgreSQL or exercise the assertion. The unchanged testhost path was not retried.
- Core owner rechecked the current host/provider source chain. `IPublicEditionProvider` resolves the Entitlements repositories and provider-specific context, but constructors in that chain and `ICurrentUser`/`AdminPermissionCache` do not establish an eager service-construction cycle. The raw managed stack/inner exception is not present in this checkout, so the exact runtime cycle remains unproven; no Core or Host registrations were changed. Obtain the complete circular-dependency service path before changing shared registrations.
- Read-only PostgreSQL snapshot (2026-10-25): against configured `SCRIPE_SHARED`, in a repeatable-read transaction set read-only and rolled back, the Party root table had 0 rows, the search-term table had 0 rows, and current-profile completion markers numbered 0. Eligible active typed roots were 0 and unmarked eligible roots 0, so completion is only vacuous for this empty target; populated-data backfill remains unverified. One platform-scope, two-token candidate `EXPLAIN (ANALYZE, BUFFERS)` returned 0 rows with 9 shared-hit blocks, 0 shared-read blocks, and 0.031 ms. This does not measure realistic common-term cost. No backfill, migration, reset, or database test was run; no data or schema changed. The configured shared target is not a verified disposable Party test database. Do not infer bounded database work from the 500 candidate cap; the unindexed fallback can still scan eligible legacy rows.
- DPAPI fixture status at this interim checkpoint: the old fixture dated 2026-10-13 had not been refreshed. The current fixture and passing authenticated browser run are recorded below.

## Focused release-closure update (2026-10-25)

This section supersedes earlier interim status in this handoff and matrix for current lookup/concurrency/backfill results, API startup, and browser acceptance.

- The focused lookup API test passed 1/1 on isolated PostgreSQL `SCRIPE_PARTY_E2E_CLOSURE_20261025`; it exercised the generic Party person/organization providers along with tenant, FLS, encrypted-ID and multilingual assertions. A first run exposed an under-migrated isolated test database (`identity.permissions` missing). The test fixture now applies the Identity and PartyKernel PostgreSQL migrations to the same guarded database. The final run passed.
- The profile-row concurrency API regression passed 1/1 on that isolated database: concurrent winner 204, loser 409, stale retry 409. The concurrency correction is source- and PostgreSQL-verified.
- The API test project compiled and the updated fixture passed, with existing SDK 11 preview, NU1902/NU1903 dependency advisories and EF Relational 10.0.12/10.0.13 conflict warnings. These warnings were not suppressed.
- Latest PostgreSQL backfill/API regression passed 1/1 after expanding to a full tenant cohort: 1,001 active typed roots with all terms/markers removed were rebuilt in `[500, 500, 1, 0]` bounded batches; all 1,001 markers were asserted and the HTTP search result was confirmed. Read-only `EXPLAIN (ANALYZE, BUFFERS)` visited 8,008 term rows, grouped 2,002 candidates before the top-501 limit, used 16,175 shared-hit buffers (16,172 at the index scan), fetched 16,024 heap tuples, made 6 index searches, and measured 0.358 ms planning / 14.514 ms execution. Synthetic only; the cap does not bound database work.
- Latest standalone Release API run against the isolated database resolved `IPublicEditionProvider`, initialized all 17 module schemas/outbox tables, and returned `/health/ready` HTTP 200. A separate Stripe health check logged missing `entitlements.stripe_event_logs` because this Party acceptance DB did not apply Entitlements migrations; the 200 response is listener/startup evidence, not full all-module health certification. The historical DI stack did not reproduce. A sandboxed launch captured PostgreSQL loopback denial (`SocketException 10013`); with authorized loopback access and the isolated DB, startup completed. Source review did not establish a dependency cycle, so no Core/Host registration was changed. The old dump is absent, so its exact historical trigger remains unknown.
- The first browser retry exposed two isolated-test-database setup needs: tenant-admin identities were absent, and the tenant had no active edition enabling `PartyKernel.Enabled` (HTTP 403). The existing Identity and Entitlements development seeders provisioned tenant admins and the standard AHLY enterprise subscription on the isolated target. No feature-check bypass was used.
- Authenticated Quick Contact Chromium E2E then passed 1/1 in 34.2 seconds. It used the refreshed user-scoped DPAPI fixture, logged in through the real UI, created a Party through the authenticated API, typed the test name into Quick Contact, verified the HTTP result contained the created encrypted canonical Party ID, selected it, opened the matching profile, and completed test cleanup. Host-context frontend/API processes were required because sandboxed local processes cannot access loopback. No credential values were logged or documented.
- Complete synthetic-cohort backfill passes; deployed-database backlog completion and production-cardinality/full-pipeline cost remain unverified. Query result caps do not bound database work.
- Phone search, email search and duplicate-candidate suggestions remain separate Party policy deferrals. They must not be described as adopted capabilities.

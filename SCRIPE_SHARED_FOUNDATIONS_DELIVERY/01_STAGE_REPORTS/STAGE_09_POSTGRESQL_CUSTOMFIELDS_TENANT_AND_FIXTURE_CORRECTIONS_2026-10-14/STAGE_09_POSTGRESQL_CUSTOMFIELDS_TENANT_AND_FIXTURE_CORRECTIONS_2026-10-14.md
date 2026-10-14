# Stage 09 — PostgreSQL Tenant Scope and CustomFields Integration Corrections

**State: focused verification passed; full CustomFields suite needs a final rerun.**

This stage used the already approved local PostgreSQL scratch database `SCRIPE_SHARED_SF_API_20261014_TEST` (server 18.6), derived from the API development configuration in-process. Credentials and connection values were not emitted. No production or Party database was used.

## Changes

- `CustomFieldValueRepository.GetByOwnersAsync` and `EntityFieldValueRepository.GetByOwnersAsync` now retain the normal tenant query filter. Their explicitly named `GetByOwnersIgnoringTenantAsync` methods retain the cross-tenant behavior for intentional administrative paths. Before the change, the normal methods called `AsQueryableIgnoreFilters()`, so owner IDs could match a row from another tenant.
- PostgreSQL repository acceptance coverage verifies requested owners, entity type, and tenant. It passes with the normal tenant-scoped query.
- Integration assertions now match the Date custom-field contract: the handler intentionally projects `DateOnly`; tests had cast that value to `DateTime`.
- The invalid-update and delete tests now grant their handlers the explicit `custom-fields.update` and `custom-fields.delete` permissions. The production authorization checks remain unchanged.
- Dual-write backfill/reconcile tests now use the existing `PlatformMaintenanceUser` fixture, matching the handler's SuperAdmin gate. Production authorization remains unchanged.
- Definition dual-write tests now supply update permission for update scenarios and use the existing SuperAdmin fixture for repair/sweep scenarios. Production code and policy are unchanged.
- The concurrent first-save test now uses an EF `SaveChangesInterceptor` barrier so both requests finish reads and stage inserts before either save proceeds. Previously `Task.WhenAll` did not force that race; two successes could represent a legitimate first save followed by an ordinary update. The barrier makes the test exercise the intended unique-index conflict deterministically.

## Verification

| Command/filter | Result |
|---|---|
| `dotnet test SCRIPE-Backend/tests/API.IntegrationTests/API.IntegrationTests.csproj -c Release --no-restore --filter FullyQualifiedName~EntityFieldValueRepositoryTests.GetByOwnersAsync_ShouldReturnOnlyMatchingRows_ForRequestedOwnersAndEntityType --logger console;verbosity=minimal` | Exit 0; 1 passed, 0 failed; PostgreSQL integration test |
| Same project, `--filter` for `Save_ThenGet_ShouldRoundTripDateValue`, `SaveThenGetBulk_ShouldRoundTripAllFiveValueTypes_ForOneOwner_AndReturnNullsForAnUnsavedOwner`, `CreateAndUpdate_ShouldRejectTheSameInvalidSelectOptionsPayload_Identically`, and `Delete_ShouldSoftDeleteBothTheCustomFieldAndItsFieldDefinitionTwin` | Exit 0; 4 passed, 0 failed; PostgreSQL integration tests |
| Same project, `--filter FullyQualifiedName~Backfill_ShouldBeIdempotent_CreatingZeroNewRowsOnTheSecondRun` | Exit 0; 1 passed, 0 failed; PostgreSQL integration test |
| Same project, a six-test filter covering the concurrent first-save race, three definition updates, orphan sweep, and twin repair | Exit 0; 6 passed, 0 failed; PostgreSQL integration tests |

The focused suite runs performed API migrations against this dedicated scratch DB. The backfill assertion confirms first-run copy and second-run idempotence. A preceding run failed because its test caller was not SuperAdmin; the existing handler correctly rejected it. The fixture correction was then compiled and the same test passed.

The full CustomFields filter was also executed before the latest fixture/race-test corrections: 109 passed, 6 failed, 0 skipped in 10m 7s. The six failures were the concurrent test's unsynchronized race assumption, three update tests lacking the handler's update permission, and two maintenance tests using a non-SuperAdmin caller. No other failures were reported. The six failing cases were then rerun as a focused set after correction and all six passed. The complete 115-test filter was not repeated because the focused rerun covered the identified failures and the broad run consumed over ten minutes.

## Limits and next step

These results verify the previously failing CustomFields cases and the tenant-scope path, but not a complete post-correction 115/115 suite. They do not establish provider parity or enterprise readiness. SQL Server and Oracle were not executed. Continue with the separately scoped Finance, Venue, CatalogPricing, audit/outbox, and API acceptance paths; run the full CustomFields suite again only if the focused corrections are followed by related source changes or CI has a practical bounded lane. PartyKernel source, tests, migrations, and database were not changed; Party projects were compiled as dependencies of the API test build only.

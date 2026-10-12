# Contacts real API E2E results

Date: 2026-10-11. Backend branch state remains local and uncommitted. Test target: dedicated local PostgreSQL database `SCRIPE_PARTY_E2E_20261011_RUN2` on loopback (`::1:5432`). No shared or production database was used.

## Results

| Check | Result | Evidence |
|---|---|---|
| `dotnet test tests/PartyKernel.Application.Tests/PartyKernel.Application.Tests.csproj -c Release --no-build --no-restore` | PASS | 335 passed, 0 failed, 0 skipped. Includes relational SQLite rollback after injected Person profile insert failure; assertions verify no Party, Person, receipt, or quota usage survives. Also covers missing tenant, encrypted IDs, validation, tenant scoping and quota behavior. |
| `dotnet test tests/API.IntegrationTests/API.IntegrationTests.csproj -c Release --no-restore --filter "FullyQualifiedName~PartyKernel"` | PASS | 17 passed, 0 failed, 0 skipped. This is the in-process MVC/authorization suite. |
| Real authenticated PostgreSQL HTTP E2E | PASS | 19 consolidated assertions with four real synthetic tenant logins; separate type mutation and subtype reassignment requests also passed their rejection assertions. Details below. |
| `dotnet ef migrations has-pending-model-changes --configuration Release --context PostgreSqlPartyKernelDbContext --project src/Modules/PartyKernel/PartyKernel.Infrastructure/PartyKernel.Infrastructure.csproj --startup-project src/Host/API/API.csproj --no-build` | PASS | `No changes have been made to the model since the last migration.` |
| PostgreSQL migration runtime | PASS | Final read-only query: 114 migration history rows; latest PartyKernel row is `20261010170555_AddPartyOrganizationCreateReceipt`. |
| SQL Server / Oracle migration runtime | NOT_RUN | No isolated provider instances were available. PostgreSQL evidence does not imply provider parity. |
| `dotnet build SCRIPE-Backend.sln -c Release --no-restore` | FAIL / environment | Solution build reports missing `project.assets.json` for 22 other test projects (`NETSDK1004`). A full solution restore also exited 1 during MSBuild restore-graph traversal without a package diagnostic. Targeted PartyKernel and API integration projects compiled successfully. |
| Browser-driven Frontend journey | NOT_RUN | This was a backend HTTP handoff; no browser/E2E frontend runner was started. |

## Authenticated HTTP assertions

The local API ran at `http://127.0.0.1:5179` with all module connection settings explicitly pointed to RUN2. Test identities authenticated through the real admin login route; no forged token or authentication bypass was used. Mutations included fresh `X-Request-Timestamp` epoch-millisecond and `X-Request-Nonce` UUID headers, plus idempotency keys where applicable.

- Person creation returned 201 and an encrypted canonical Party ID. Arabic one-token `FullName` round-tripped exactly through the persisted profile with `DisplayName` defaulted to the same entered value.
- Same key and same payload replayed the same ID; same key with changed payload returned 409; a distinct key created a distinct Person with the same name.
- Three concurrent requests with one idempotency key converged on one Party ID and one profile.
- English structured name creation passed. Organization `LegalName` and `DisplayName` remained separate in both create response and profile.
- Cross-tenant profile read returned 404. A role lacking create permissions received 403. A role with `FullName` restricted saw both `FullName` and its duplicate default `DisplayName` masked; name lookup failed closed with 403. Authorized lookup returned encrypted IDs.
- Five concurrent distinct requests against a tenant quota of one produced exactly one successful create and four rejections.
- Authenticated attempts to change `Party.Type` and reassign a Person subtype `PartyId` both returned 409.
- Anonymous lookup returned 401.
- Legacy `POST /api/v1/Parties` with only `{ "type": "Person", "displayName": "…" }` remained callable (201); its Party profile read returned 404 because it has no typed Person child. This deliberately confirms the remaining compatibility blocker.

## PostgreSQL persisted-state check

After the HTTP run, direct read-only PostgreSQL counts for the two synthetic tenants were:

| Rows | Count |
|---|---:|
| Party roots | 7 |
| Person profiles | 5 |
| Organization profiles | 1 |
| Person create receipts | 5 |
| Organization create receipts | 1 |
| Tenant usage rows | 2 |
| Roots with no matching typed profile | 1 |

The one root without a typed child is the explicit legacy API regression case. New typed create requests produced matching root/subtype pairs and receipts. No purge, deletion or data repair was performed.

The dedicated database began empty before migration. It now includes the monolith’s provider migration history and local default seed data because the first API startup used an unprefixed seed-disable variable; this affected only RUN2. Subsequent startup used the correct `SCRIPE_SeedDatabase__Enabled=false` setting. The API listener was stopped after the checks. Do not point this test flow at `SCRIPE_SHARED`.

## Remaining verification limits

- PostgreSQL success and SQLite injected-failure rollback are verified; a PostgreSQL-specific injected failure was not run.
- SQL Server and Oracle runtime migrations remain NOT_RUN.
- Real HTTP relationship/contact-point partial-save journeys and browser integration remain NOT_RUN.
- Legacy `POST /api/v1/Parties` still permits root-only new writes. The system-wide invariant is therefore not closed; see caller cutover and retirement gate in `docs/CONTACTS_TO_FRONTEND_LOCAL_TEST_HANDOFF.md`.

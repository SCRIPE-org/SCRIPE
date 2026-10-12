# PartyKernel local backend verification evidence

Date: 2026-10-11. Commands and database work were local to `D:\\01_PROJECTS\\SCRIPE\\SCRIPE-Backend`. This note supersedes earlier counts in this file. The dedicated local PostgreSQL target was `SCRIPE_PARTY_E2E_20261011_RUN2`; no shared or production database was used.

## Final verification

| Scope | Command / evidence | Result |
|---|---|---|
| PartyKernel application suite | `dotnet test tests\\PartyKernel.Application.Tests\\PartyKernel.Application.Tests.csproj -c Release --no-build --no-restore` | PASS — 335 passed, 0 failed, 0 skipped. Includes injected SQLite relational failure during Person profile insertion and assertions that Party, profile, receipt and quota usage all roll back; missing tenant; encrypted IDs; typed identity, idempotency and quota behavior. |
| PartyKernel API integration | `dotnet test tests\\API.IntegrationTests\\API.IntegrationTests.csproj -c Release --no-restore --filter "FullyQualifiedName~PartyKernel"` | PASS — 17 passed, 0 failed, 0 skipped. |
| Authenticated API + PostgreSQL persistence | Real local HTTP run against RUN2 with real admin login | PASS — 19 consolidated assertions; type mutation and subtype PartyId reassignment rejection also passed. See `CONTACTS_REAL_API_E2E_RESULTS.md` for exact cases and final row counts. |
| PostgreSQL model snapshot | `dotnet ef migrations has-pending-model-changes --configuration Release --context PostgreSqlPartyKernelDbContext --project src\\Modules\\PartyKernel\\PartyKernel.Infrastructure\\PartyKernel.Infrastructure.csproj --startup-project src\\Host\\API\\API.csproj --no-build` | PASS — no pending model changes. |
| PostgreSQL migration runtime | Sanctioned `scripe db update` against RUN2, then read-only migration history query | PASS — 114 EF migration history rows; latest PartyKernel migration is `20261010170555_AddPartyOrganizationCreateReceipt`. |
| SQL Server / Oracle migration runtime | No isolated local provider instances available | NOT_RUN. Provider migration source and snapshots exist; PostgreSQL execution does not establish runtime parity. |
| Full solution build | `dotnet build SCRIPE-Backend.sln -c Release --no-restore` | FAIL / local restore state — 22 other test projects lack `project.assets.json` (`NETSDK1004`). Full solution restore exited 1 during MSBuild restore-graph traversal without a package diagnostic. API and affected test projects compiled during the passing targeted test runs. |
| Browser frontend journey | Not run | NOT_RUN. No frontend source was changed. |
| ContactPoint and relationship real HTTP journeys | Not run | NOT_RUN. ContactPoint is a separate persistence request; do not treat it as part of the atomic identity boundary. |

`git diff --check` passed (exit 0). The API test listener on port 5179 is stopped. No source changes were staged, committed, pushed or sent to a PR.

## What the live API run verified

- Person and Organization typed create routes persist one Party root plus one matching profile and return the encrypted canonical Party ID.
- Arabic one-token and English structured Person names round-trip; Organization legal and display names remain separate.
- Same idempotency key and payload replay the same ID; changed payload returns 409; distinct keys permit same-name people; concurrent same-key requests converge on one ID.
- Cross-tenant profile lookup returns 404; missing permission and anonymous lookup return 403 and 401 respectively; restricted name fields are masked and name lookup fails closed.
- Five concurrent distinct creates against a quota of one produce one success and four rejected creates.
- Attempts to change immutable Party type and to reassign a subtype PartyId return 409.
- Legacy `POST /api/v1/Parties` remains compatible and still creates a root-only record. Its profile returns 404. This is a known system-wide invariant gap, not a passing invariant.

The live database ended with two synthetic tenants, 7 Party roots, 5 Person profiles, 1 Organization profile, 5 Person receipts, 1 Organization receipt, and 2 usage rows. One root is the deliberate legacy route regression case. No purge, deletion or repair was performed. The first API startup seeded only this disposable database before a later run used `SCRIPE_SeedDatabase__Enabled=false`; this is documented in the E2E and DB preflight notes.

## Migration / name safety

The additive Person name schema preserves entered `FullName`, allows optional Given/Middle/Family values, and keeps editable `Party.DisplayName` separate. No name splitting, fabricated surname, backfill, destructive rewrite, truncation or data repair was run. RUN2 started without application tables and received the PartyKernel chain including Person name fields and both create receipt tables. SQL Server and Oracle runtime execution remains NOT_RUN.

## SCRIPE CLI and remaining cutover

The sanctioned `scripe db update` flow was used on the disposable database. `scripe db add-migration` was attempted but its nested EF build failed on the host with an MSBuild worker-launch failure and no compiler diagnostic; generated provider migrations were validated through the repository’s equivalent local EF tooling and the PostgreSQL model check/runtime run above.

Party Directory still has a generic create caller and the legacy route can create an untyped root. Venue Quick Create already uses typed create endpoints but needs stable retry keys for both Person and Organization; its ContactPoint save is separate. Keep the legacy route until the Party Directory callers move, then audit orphan/mismatch records and review reversible remediation before retirement. See `PARTY_LEGACY_CREATE_CALLER_MATRIX.md` and `CONTACTS_TO_FRONTEND_LOCAL_TEST_HANDOFF.md` for Antigravity instructions.

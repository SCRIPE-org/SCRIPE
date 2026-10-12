# PartyKernel schema approval requests

## Organization create idempotency receipt

**Decision:** Option B (Organization-only receipt) implemented under the user's explicit development-phase authorization to make the schema decision and use SCRIPE commands. This change is additive. Its PostgreSQL migration was applied only to the dedicated local database `SCRIPE_PARTY_E2E_20261011`; shared development and production databases were not accessed. SQL Server and Oracle migrations were generated but not applied.

### Option A — shared typed-create receipt (not selected)

Add an additive receipt table shared by Person and Organization, keyed by `(TenantId, CreateKind, KeyHash)` with a unique constraint and columns for canonical request hash, PartyId, and audit fields. For Organization, save root + profile + quota reservation + receipt in the same transaction. Same key/hash replays encrypted Party ID; same key/different hash returns 409. Keep current Person receipt/table during rollout, then define an explicit compatibility retirement migration only after production usage/retention is known.

Pros: one future idempotency model across typed identity; same response semantics. Cons: migration and carefully staged dual-read/write compatibility; existing Person receipt schema and migrations must be reviewed before choosing final table shape.

### Option B — Organization-only receipt (selected and implemented)

Add an additive Organization receipt table with unique `(TenantId, KeyHash)`, request hash, PartyId, and audit columns. Keep current Person receipt unchanged. Same replay/conflict semantics as Person.

Pros: smallest compatibility surface for P1 and keeps the existing Person receipt contract untouched. Cons: duplicated receipt logic/schema, which may justify later consolidation after an explicit deprecation plan.

Implemented schema: table `PartyOrganizationCreateReceipts` / provider-convention equivalent, required TenantId, SHA-256 KeyHash, SHA-256 RequestHash, PartyId FK, unique `(TenantId, KeyHash)`, unique PartyId. Same key + same effective request returns existing encrypted Party ID; same key + different request returns 409. The header remains optional for API compatibility; new callers should always supply it.

Generated files:

- `Migrations/SqlServer/20261010170537_AddPartyOrganizationCreateReceipt.cs`
- `Migrations/Oracle/20261010170545_AddPartyOrganizationCreateReceipt.cs`
- `Migrations/PostgreSql/20261010170555_AddPartyOrganizationCreateReceipt.cs`

### Migration and rollout guardrails

- The selected additive schema is represented in all three provider migration histories and snapshots. PostgreSQL was applied and directly verified on the dedicated isolated local test database; SQL Server and Oracle runtime application remain NOT RUN. No shared or production database was opened or changed.
- Add nullable/new table only; no alteration or rewrite of Party, PartyPerson, PartyOrganization, FullName, FirstName, LastName, or existing receipt rows.
- The sanctioned local `scripe db add-migration ... -m PartyKernel` command was attempted, but its nested EF build failed on this Windows host. After separately compiling the API/PartyKernel in Debug, equivalent local `dotnet ef migrations add --no-build` commands generated all provider files. Review of migration operations, offline SQL generation, and model snapshot consistency passed. The PostgreSQL chain was subsequently applied only to the dedicated local test DB; do not apply to shared or production databases from this handoff.
- Before enabling replay in production, deploy schema everywhere, then deploy app read/write. Define receipt retention only with an explicit product retry horizon; do not expire keys while a client may still retry.
- Under same-key concurrent insert, resolve the unique-key winner and compare request hash; do not translate unrelated DB failures into conflicts or log request PII.

The sanctioned `scripe db add-migration` command was attempted locally, but its nested EF build failed on this Windows host with MSBuild worker-launch failure / `Build FAILED` without compiler diagnostics. After separately compiling the API/PartyKernel in Debug, equivalent local `dotnet ef migrations add --no-build` commands generated all three files. Snapshot checks and offline SQL generation passed. The PostgreSQL migration was later applied on the isolated local test DB; SQL Server and Oracle runtime validation remain release/deployment gates.

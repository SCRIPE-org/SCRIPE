# Runtime, Provider Limits and Owner Decisions

## Runtime/provider evidence

- `Core.Application` is `net10.0`; semantic API version: **NOT_DECLARED**.
- PostgreSQL: **NOT_VERIFIED in this generator completion run**. No new disposable generated-project migration/apply was run and no shared database was touched.
- SQL Server: **NOT_VERIFIED in this run** as a live engine. Generated provider code is not runtime parity evidence.
- Oracle: **NOT_VERIFIED in this run** as a live engine. Generated provider code is not runtime parity evidence.
- Docker: not needed for CLI build/tests. A generated configuration must not assume Docker availability.
- A fresh default module was rendered into the writable visualization scratch root. With SDK 10.0.400, restore exited 1 before creating assets (no package-specific diagnostic); the no-restore build exited 1 with `NETSDK1004`. No generated .NET compile is claimed. A past generated lookup fixture compile and isolated behavior runner are recorded in the 2026-10-21 delivery evidence; they are historical and were not rerun after this template change. Standard offline xUnit fixture restore/testhost was previously unavailable.

## Safe unsupported decisions

1. **Idempotency:** retain explicit fail-closed CLI/blueprint selection until an owning module supplies the complete receipt and transaction contract. Do not generate a key-only endpoint adapter, universal middleware, or frontend retries.
2. **Derived multilingual/fuzzy/contact search:** do not offer a generic search-adapter switch for arbitrary entities. The Core normalizers/scorer do not supply indexed persistence, authorized bounded retrieval, FLS, migrations or domain relevance. Keep the supported lookup limited to small reference catalogs and document its row-scan limitation.
3. **Event workflow:** generic DDD Created/Updated capture and `new-event` logging are not a consequential consumer. Do not claim Inbox dedup or committed-effect audit behavior without real transaction/retry tests.
4. **Migration policy:** ADR-011 currently requires module-owned Outbox/Inbox migrations across module contexts. If the owner wants tables only where event workflows exist, record an ADR superseding the applicable accepted decision before adding that behavior.

## Next compatible acceptance gates

- Receive Agent A’s source-verified contract note if public APIs change; regenerate and compile the fixture against exact signatures before adding templates.
- Provide declarative owner policy for a concrete operation/entity before expanding the generator, then verify positive, negative, concurrency and privacy behavior through the emitted runtime code.
- For a disposable generated module, run only official `scripe db add-migration` / inspect / update commands against an explicitly approved isolated PostgreSQL target. Do not use production/shared `.env` overrides or apply an unreviewed migration.
- Run SQL Server and Oracle runtime gates separately; do not infer from generated migration snapshots.

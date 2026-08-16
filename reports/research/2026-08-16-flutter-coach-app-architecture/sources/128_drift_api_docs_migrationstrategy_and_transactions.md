# Drift API reference — MigrationStrategy, and the transactions guide

- URL: https://pub.dev/documentation/drift/latest/drift/MigrationStrategy-class.html
- Additional URL retrieved: https://raw.githubusercontent.com/simolus3/drift/develop/docs/content/dart_api/transactions.md
- Retrieved: 2026-08-16
- Type: official-docs
- Credibility (1-5): 5 — generated API reference from source doc comments, plus the project's own guide.
- Recency: "latest" as published against drift 2.34.3 (see file 115).
- Bias: Maintainer-authored doc comments.

## Verbatim quotes

### MigrationStrategy (API reference)

> "Handles database migrations by delegating work to OnCreate and OnUpgrade methods."

Constructor:

> `MigrationStrategy({OnCreate onCreate = _defaultOnCreate, OnUpgrade onUpgrade = _defaultOnUpdate, OnBeforeOpen? beforeOpen})`

Parameter doc comments:

> onCreate: "Executes when the database is opened for the first time."

> onUpgrade: "Executes when the database has been opened previously, but the last access happened at a different GeneratedDatabase.schemaVersion. Schema version upgrades and downgrades will both be run here."

> beforeOpen: "Executes after the database is ready to be used (ie. it has been opened and all migrations ran), but before any other queries will be sent. This makes it a suitable place to populate data after the database has been created or set sqlite PRAGMAS that you need."

### Transactions guide

Content below was returned by the fetch largely as summary; treat as **paraphrase unless marked**. The literal API name `transaction` and the drift version boundary "2.0" were returned literally.

Paraphrase: the `transaction` method on the database or DAO accepts a function that runs transactionally; changes remain invisible to the main database until the transaction completes.

Paraphrase of the stated requirements:
1. Every query within a transaction must be awaited. The transaction closes when the inner method finishes; unawaited queries may operate on a closed transaction, "potentially causing data loss or crashes". Drift includes runtime checks that throw when transactions are misused this way.
2. Stream queries created *outside* a transaction only reflect changes after it completes; streams created *inside* the transaction block reflect changes immediately and close when it ends.

Paraphrase on nesting: from drift 2.0 most implementations support nested transactions. Nested transactions initially see the outer transaction's state; their writes are invisible to the outer scope until completion; successful completion makes changes visible atomically; an exception reverts the nested transaction while preserving the outer one.

Paraphrase of supported implementations for nesting: `NativeDatabase`, `WasmDatabase`, `WebDatabase` (sql.js-based), `SqfliteDatabase`, and remote connections using supporting servers.

Corroborating literal quote from the drift changelog (file 115):

> 2.34.0 — "Use `BEGIN IMMEDIATE` to start transactions."

## What this supports / refutes

- **Supports the "transactional" half of question 1.** drift exposes real nested transactions with documented visibility and rollback semantics across `NativeDatabase`, and since 2.34.0 opens transactions with `BEGIN IMMEDIATE` — which takes the write lock up front and avoids the classic SQLite deferred-transaction upgrade deadlock (`SQLITE_BUSY` on promotion from read to write). That is the correct default for a store with a concurrent background sync writer and a foreground UI reader.
- **Supports the outbox design directly.** The atomicity requirement for the SCRIPE outbox is: *write the domain row and append the outbox operation in one transaction.* If those can diverge, the queue desynchronises from local state. drift's nested-transaction semantics ("writes from nested transactions remain invisible to the outer scope until completion") give exactly this. Note PowerSync makes the same guarantee via triggers (file 130) — the property is the requirement, the mechanism is a choice.
- **Supports**: `beforeOpen` is the officially documented place to "set sqlite PRAGMAS that you need" — the hook for `foreign_keys`, `journal_mode=WAL`, and `secure_delete` (see file 133).
- **Operational warning to carry into the coach app's lint rules**: unawaited queries inside a `transaction` block are a documented data-loss/crash mode. An `unawaited_futures` lint should be enabled and enforced.
- **Note on `onUpgrade`**: "Schema version upgrades and **downgrades** will both be run here." A downgrade is a real scenario when a coach's device is rolled back to an older app build via TestFlight/Play track changes. Unhandled, `onUpgrade` will be invoked with `from > to`. This should fail loudly rather than silently corrupt.

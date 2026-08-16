# drift | Dart package (pub.dev) + changelog

- URL: https://pub.dev/packages/drift
- Additional URL retrieved: https://pub.dev/packages/drift/changelog
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5 — pub.dev is the canonical Dart package registry; version/date/score fields are machine-generated, not author-supplied.
- Recency: latest version 2.34.3, "Published: 19 days ago" (relative to 2026-08-16, so approx. 2026-07-28)
- Bias: The package page README is written by the maintainer (Simon Binder) and is promotional about drift's own strengths. The numeric registry fields (version, likes, downloads, pub points, publish date, publisher verification) are not author-controlled.

## Verbatim quotes

Registry fields as displayed:

> Latest Version: 2.34.3
> Published: 19 days ago
> Likes: 2.45k
> Pub Points: 160
> Downloads: 1.13M
> Publisher: simonbinder.eu (verified publisher)
> License: MIT
> Supported Platforms: Android, iOS, Linux, macOS, Web, Windows

Description and feature claims:

> "Drift is a reactive library to store relational data in Dart and Flutter applications."

> "Drift generates type-safe code based on your tables and queries"

> "Turn any SQL query into an auto-updating stream"

> "Battle tested and production ready"

Feature list includes support for "transactions, schema migrations, complex filters and expressions".

Declared dependencies (as listed on the page): `async, collection, convert, meta, path, sqlite3, stack_trace, stream_channel, web`.

Repository: github.com/simolus3/drift

### From the changelog (https://pub.dev/packages/drift/changelog)

> 2.34.0 — "Use `BEGIN IMMEDIATE` to start transactions."

> 2.33.0 — "Add `SqlDialect.duckdb` for use with the `drift_duckdb` package."

> 2.34.3 — "Web: Use navigator locks around OPFS access to avoid file locking issues."

> 2.34.2 — "Web: Flush IndexedDB writes after statements, making writes more reliable."

Paraphrase of the 2.32.0 entry as returned by the fetch (NOT verbatim): 2.32.0 is flagged potentially breaking; it upgrades to version 3.x of the `sqlite3` package, tells web users to "update `sqlite3.wasm` from a 3.x release", and directs users who previously relied on `sqlcipher_flutter_libs` to the encryption documentation, noting SQLite3MultipleCiphers requires additional pragmas for SQLCipher database compatibility. It also promotes `serializableConnection()`, `json1`, and `TableMigration` from experimental to stable.

## What this supports / refutes

- **Supports**: drift is the mainstream *typed, migrated, transactional* SQLite layer for Flutter. It explicitly advertises transactions + schema migrations + type-safe generated code, has a verified publisher, 160/160 pub points, and 2.45k likes.
- **Supports**: drift is an active project — latest release ~19 days before retrieval, with a dense recent changelog (2.32 → 2.34.3).
- **Supports**: drift sits *on top of* `package:sqlite3` (it is a declared dependency), which confirms the "drift = typed layer, sqlite3 = low-level primitive" split.
- **Note for the encryption question**: the drift 2.32.0 changelog is the pivot point where drift moved off `sqlcipher_flutter_libs` and onto `package:sqlite3` 3.x. See files 119, 121, 123.
- **Caveat on downloads**: the "1.13M" figure was returned by the fetch labelled as total downloads; pub.dev's headline download metric is normally a 30-day count. Treat the absolute number as approximate; the *relative* comparison against sqflite (2.72M) and sqlite3 (2.15M) is the usable signal, and both were read from the same field on the same day.

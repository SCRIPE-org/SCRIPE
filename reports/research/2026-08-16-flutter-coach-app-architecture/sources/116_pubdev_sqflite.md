# sqflite | Flutter package (pub.dev)

- URL: https://pub.dev/packages/sqflite
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5 — canonical registry; numeric fields machine-generated.
- Recency: latest version 2.4.3, "Published: 2 months ago" (approx. 2026-06)
- Bias: README authored by maintainer (Tekartik). Registry numbers are not author-controlled.

## Verbatim quotes

Registry fields as displayed:

> Latest Version: 2.4.3
> Published: 2 months ago
> Publisher: tekartik.com (verified publisher)
> Likes: 5.56k
> Downloads: 2.72M
> Pub Points: 160
> Platform Support: Android, iOS, macOS
> License: BSD-2-Clause

Description:

> "Flutter plugin for SQLite, a self-contained, high-reliability, embedded, SQL database engine."

On platform reach beyond mobile (as returned by the fetch): the package itself supports iOS, Android and macOS; "Linux/Windows/DartVM support" is available through `sqflite_common_ffi`, and there is "Experimental Web support using sqflite_common_ffi_web."

On transactions:

> "Don't use the database but only use the Transaction object in a transaction to access the database."

Transactions are "committed if the callback does not throw an error. If an error is thrown, the transaction is cancelled."

On batching:

> "To avoid ping-pong between dart and native code, you can use `Batch`."

## What this supports / refutes

- **Supports**: sqflite is the most *liked* and most *downloaded* SQLite package in the Flutter ecosystem (5.56k likes, 2.72M downloads vs drift's 2.45k / 1.13M) — it is the older, broader-installed base, largely because many packages depend on it transitively.
- **Refutes** (as a candidate for this project): sqflite is an **untyped, string-SQL, map-returning** API. It offers transactions and batches but no schema-version tooling beyond a raw `onUpgrade(db, oldVersion, newVersion)` callback, no generated typed rows, and no migration test tooling. Nothing here addresses the "typed, migrated" half of the requirement.
- **Refutes** (platform reach): core sqflite is **Android/iOS/macOS only**. Desktop and web require separate packages (`sqflite_common_ffi`, `sqflite_common_ffi_web`, the latter explicitly "Experimental"). drift and `package:sqlite3` list all six platforms on the single package.
- **Relevant to encryption**: sqflite has no encryption story of its own; the encrypted variant is the third-party fork `sqflite_sqlcipher` (see file 120).

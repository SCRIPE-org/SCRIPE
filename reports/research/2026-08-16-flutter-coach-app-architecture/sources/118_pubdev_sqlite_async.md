# sqlite_async | Dart package (pub.dev)

- URL: https://pub.dev/packages/sqlite_async
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5 — canonical registry.
- Recency: latest version 0.14.4, "Published: 25 days ago" (approx. 2026-07-22)
- Bias: **Published by powersync.com**, a commercial sync vendor. This package is the client-side substrate for their paid product, so its existence and roadmap serve PowerSync's commercial interest. Registry numbers are not author-controlled.

## Verbatim quotes

Registry fields as displayed:

> Latest Version: 0.14.4
> Published: 25 days ago
> Publisher: powersync.com (verified publisher)
> Likes: 79
> Downloads: 371,000
> Pub Points: 160
> Platform Support: Android, iOS, Linux, macOS, Web, Windows
> License: MIT

Description:

> "High-performance asynchronous interface for SQLite on Dart and Flutter."

On concurrency:

> "Concurrent transactions supported by default - one write transaction and many multiple read transactions."

> "Uses WAL mode for fast writes and running read transactions concurrently with a write transaction."

On isolates:

> "All operations are asynchronous by default - does not block the main isolate. Direct synchronous access in an isolate is supported for performance-sensitive use cases."

Publisher context:

> "This package is developed by PowerSync."

## What this supports / refutes

- **Supports**: `sqlite_async` is a genuine, well-scored (160 pub points) concurrency layer over SQLite with an explicit one-writer/many-reader model and WAL by default.
- **Refutes** (as the primary store for this project): it is **still pre-1.0 (0.14.4)**, has only **79 likes** — the lowest of the four candidates by an order of magnitude — and, critically, **provides no typed schema, no code generation, and no migration versioning/test tooling**. It solves concurrency, not typing or migration.
- **Strategic caution**: it is a vendor-owned package (PowerSync). Adopting it as the base of a bespoke store means depending on a commercial sync vendor's client library while deliberately *not* buying their sync product. Its roadmap is aligned to PowerSync's product, not to standalone users.
- **Note**: drift already runs SQLite in a background isolate and can enable WAL via `beforeOpen` / `setup` pragmas, so the main benefit `sqlite_async` offers is largely obtainable inside the drift stack without adding a vendor dependency.

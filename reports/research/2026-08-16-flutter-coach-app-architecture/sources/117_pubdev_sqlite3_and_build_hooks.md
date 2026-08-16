# sqlite3 | Dart package (pub.dev) + build-hooks topic documentation

- URL: https://pub.dev/packages/sqlite3
- Additional URL retrieved: https://pub.dev/documentation/sqlite3/latest/topics/hook-topic.html
- Retrieved: 2026-08-16
- Type: package-registry + official-docs
- Credibility (1-5): 5 — canonical registry and the package's own generated API docs.
- Recency: latest version 3.5.1, "Published: 12 days ago" (approx. 2026-08-04)
- Bias: Maintainer-authored README (Simon Binder, same author as drift). Registry numbers not author-controlled.

## Verbatim quotes

Registry fields as displayed:

> Latest Version: 3.5.1
> Published: 12 days ago
> Likes: 460
> Pub Points: 150
> Downloads: 2.15M
> Publisher: simonbinder.eu (verified)
> Platform Support: Android, iOS, Linux, macOS, web, Windows
> License: MIT

Description:

> "Provides lightweight yet convenient bindings to SQLite by using dart:ffi"

On its position in the stack:

> "projects like drift and typed_sql provide type-safety for SQL queries"

> "for most apps, running SQLite in a background isolate or web worker is a much better option"

(the page names drift among the packages offering such asynchronous implementations).

### From the build-hooks topic docs

The `source: sqlite3mc` option selects the SQLite3MultipleCiphers build instead of the default upstream SQLite, "provid[ing] encryption support". Configuration:

```yaml
hooks:
  user_defines:
    sqlite3:
      source: sqlite3mc
```

Caveats quoted on that page:

> "SQLite3 Multiple Ciphers and SQLCipher have their own licenses"

> "The SQLCipher build included in `package:sqlite3` releases may include an older SQLite version than the default and SQLite3 Multiple Ciphers builds."

Paraphrase (NOT verbatim): pre-compiled binaries for SQLite3MultipleCiphers are stated to be available for all platforms supported by Dart, alongside the default SQLite and SQLCipher options.

## What this supports / refutes

- **Supports**: `package:sqlite3` is the **low-level primitive** — raw FFI bindings, synchronous, no typing, no migration framework. Its own docs point users to drift for type safety and to drift/isolates for async.
- **Supports**: `package:sqlite3` 3.x is now the single point where the *native SQLite build* is chosen, via Dart build hooks (`hooks: user_defines: sqlite3: source: sqlite3mc`). This is what obsoleted `sqlite3_flutter_libs` and `sqlcipher_flutter_libs` (see files 119, 121).
- **Supports (encryption path)**: encryption at rest is now a **build-configuration flag on `package:sqlite3`**, not a separate plugin. This is a materially simpler and less collision-prone setup than the 2.x-era approach.
- **Risk flagged by the vendor's own docs**: choosing the SQLCipher build can pin you to "an older SQLite version than the default". Relevant if the project wants newer SQLite features.
- **Licensing action item**: "SQLite3 Multiple Ciphers and SQLCipher have their own licenses" — upstream SQLite is public domain, these are not. Legal review is required before shipping an encrypted build.

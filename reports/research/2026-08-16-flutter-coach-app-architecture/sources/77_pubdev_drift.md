# drift — pub.dev package page + API
- URL: https://pub.dev/packages/drift  (and https://pub.dev/api/packages/drift)
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5 for numbers; README is author prose (Simon Binder).
- Recency: **published 2026-07-27** (page: "19 days ago")
- Bias: README is the maintainer's pitch; superlatives ("only major persistence library with builtin threading support") are marketing claims I did not independently verify.

## Verbatim quotes

> **Current Version:** 2.34.3
> **Published:** 19 days ago
> Likes: 2.45k
> Pub Points: 160
> Downloads: 1.13M
> **Publisher:** simonbinder.eu (verified publisher)
> **Platform Support:** Android, iOS, Linux, macOS, web, Windows

From `https://pub.dev/api/packages/drift` (`latest`):
> latest.version: 2.34.3
> latest.published: 2026-07-27T20:26:02.641619Z

README opening:
> "Drift is a reactive persistence library for Flutter and Dart, built on top of SQLite."

Feature framing from README:
> "Flexible" with support for both SQL and Dart queries, "Feature rich" with transactions and migrations, "Modular" through DAOs, "Safe" via type-safe code generation, "⚡ Fast" with threading support, "Reactive" for auto-updating streams, and "⚙️ Cross-Platform support" including web functionality

Maintainer claim (UNVERIFIED marketing):
> "Drift is the only major persistence library with builtin threading support, allowing you to run database code across isolates with zero additional effort."

## What this supports / refutes

- **STRONGLY SUPPORTS "drift is actively maintained":** 2.34.3 published 19 days before retrieval, **160/160 pub points**, verified publisher, 1.13M downloads.
- **SUPPORTS full platform coverage including web** — the platform badge on pub.dev lists `web` alongside the five native platforms. This is a registry-verified fact (pub.dev derives platform badges from the package, not from prose). Contrast sqflite, whose badge lists only Android/iOS/macOS (source 83).
- SUPPORTS: drift covers the three capabilities the topic asked about — **migrations** ("Feature rich, with transactions and migrations"), **web** (platform badge + source 78), and **type-safe codegen**. Encryption is covered in source 78/79 notes, not on this page.
- Relationship to sqflite: **drift is built on SQLite, not on sqflite.** The README says "built on top of SQLite". drift's modern setup path uses `sqlite3`/`sqlite3_flutter_libs` rather than depending on sqflite. They are alternatives at the same layer, not a stack.
- Bus-factor caveat worth flagging honestly: publisher is `simonbinder.eu` — a **single-maintainer** project, unlike json_serializable (google.dev) or objectbox (a company). High activity, but concentrated ownership.

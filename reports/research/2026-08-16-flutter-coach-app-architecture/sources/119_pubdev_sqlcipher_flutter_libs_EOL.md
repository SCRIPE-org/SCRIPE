# sqlcipher_flutter_libs | Flutter package (pub.dev) — DEPRECATED / EOL

- URL: https://pub.dev/packages/sqlcipher_flutter_libs
- Additional URL retrieved: https://pub.dev/packages/sqlcipher_flutter_libs/changelog
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5 — canonical registry; the deprecation notice is the maintainer's own statement on his own package.
- Recency: latest version **0.7.0+eol**, "Published: 6 months ago" (approx. 2026-02)
- Bias: Maintainer-authored (Simon Binder, also author of drift and sqlite3). He has an incentive to steer users onto his newer `package:sqlite3` 3.x architecture — but the "+eol" version suffix and the code removal are objectively verifiable facts, not opinion.

## Verbatim quotes

Registry fields as displayed:

> Latest Version: 0.7.0+eol
> Published: 6 months ago
> Publisher: simonbinder.eu (verified)
> Likes: 39
> Pub Points: 145
> Downloads: 63.6k
> Platform Support: Android, iOS, Linux, macOS, Web, Windows
> License: Pixar, MIT, BSD-3-Clause-HP

Status of the package:

> "This package relates to version 2.x of `package:sqlite3`, and is obsolete after upgrading."

> "Starting from version `0.7.0`, this package no longer does anything. Other libraries can depend on version `0.7.0` after migrating to version 3.x of `package:sqlite3` to ensure that an app does not use the old Flutter-specific SQLite build scripts."

From the changelog, version 0.7.0+eol:

> "Deprecate this package. Starting from versions 3.x of the `sqlite3` package,
> `sqlcipher_flutter_libs` is no longer necessary."

Earlier changelog entries (paraphrase, NOT verbatim): 0.6.0 migrated Android from `android-database-sqlcipher` to `sqlcipher-android`; 0.5.2 added Windows and Linux; 0.5.0 was the initial pub release.

Explicitly checked and NOT found: no earlier changelog entry mentions conflicts with `sqlite3_flutter_libs`, symbol collisions, or competing SQLite linking. The collision evidence comes from issue trackers instead (see file 122).

## What this supports / refutes

- **REFUTES the common 2024/2025-era recommendation.** Any guide, blog post, or prior plan that says "use `sqlcipher_flutter_libs` to encrypt your drift database" is **stale as of 2026-02**. The package is a deliberate no-op shim whose only remaining purpose is to stop old build scripts running.
- **Supports**: the encryption decision for a 2026 build is **not** "which SQLCipher plugin" — it is a build-hook flag on `package:sqlite3` 3.x (`source: sqlite3mc`, see file 117) or the legacy `sqflite_sqlcipher`-based `encrypted_drift` path (file 120, 123).
- **Adoption signal**: 39 likes / 63.6k downloads is small. Encrypted-at-rest SQLite in Flutter is a comparatively low-traffic path — expect thinner community answers and fewer worked examples than for plaintext drift. Budget engineering time for this accordingly.
- **Dependency hygiene action**: `drift_flutter` 0.3.1 still declares a dependency on `sqlcipher_flutter_libs ^0.7.0+eol` (see file 121). That is the intended no-op pin, not a live dependency, but it will appear in dependency audits and SBOMs and should be explained in the project's own docs so it is not mistaken for a live SQLCipher link.

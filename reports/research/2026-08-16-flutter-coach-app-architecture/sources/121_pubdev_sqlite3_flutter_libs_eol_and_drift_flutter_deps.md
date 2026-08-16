# sqlite3_flutter_libs (EOL) and drift_flutter dependency set

- URL: https://pub.dev/packages/sqlite3_flutter_libs
- Additional URL retrieved: https://pub.dev/packages/drift_flutter
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5 — canonical registry; dependency lists are machine-generated from pubspec.
- Recency: sqlite3_flutter_libs **0.6.0+eol**, "Published: 6 months ago" (approx. 2026-02); drift_flutter **0.3.1**, "Published: 36 days ago" (approx. 2026-07-11)
- Bias: Both maintained by simonbinder.eu. Deprecation notices are self-reported but the version suffixes and dependency lists are objective.

## Verbatim quotes

### sqlite3_flutter_libs

> Latest Version: 0.6.0+eol
> Published: 6 months ago
> Likes: 176
> Pub Points: 150
> Downloads: 572k
> Publisher: simonbinder.eu (verified)
> License: MIT

Deprecation notice:

> "This package relates to version 2.x of `package:sqlite3`, and is obsolete after upgrading."

> remove this package from your dependencies after adopting version 3.x of `package:sqlite3`

Paraphrase (NOT verbatim): as of 0.6.0 the package no longer performs any function; its only remaining purpose is to let dependent libraries migrate to `sqlite3` 3.x while preventing accidental use of the outdated Flutter-specific build scripts from 0.5.x and earlier.

### drift_flutter

> Latest Version: "0.3.1"
> Published: "36 days ago"
> Likes: 65
> Pub Points: 160
> Downloads: 350k
> Publisher: "simonbinder.eu" (verified publisher)

Description:

> "Easily set up drift databases across platforms in Flutter apps."

Declared dependencies as listed on the page: `drift (^2.30.0)`, `flutter`, `meta (^1.3.0)`, `path (^1.9.0)`, `path_provider (^2.1.5)`, **`sqlcipher_flutter_libs (^0.7.0+eol)`**, `sqlite3 (^3.0.0)`, and **`sqlite3_flutter_libs (^0.6.0+eol)`**.

## What this supports / refutes

- **Supports**: **both** `sqlite3_flutter_libs` and `sqlcipher_flutter_libs` are now EOL no-op shims. The entire "which native SQLite plugin do I add?" decision from 2023–2025 has been collapsed into a build-hook option on `package:sqlite3` 3.x.
- **Supports (and this is the key structural fact)**: `drift_flutter` 0.3.1 depends on **both** EOL shims *simultaneously* and pins them at their `+eol` versions. In the 2.x world this exact combination was a hard build failure on iOS (see file 122). The `+eol` releases exist precisely so this coexistence is now harmless — because neither ships build scripts any more.
- **Refutes**: the historical "sqlcipher_flutter_libs vs sqlite3_flutter_libs symbol collision" problem class is **structurally resolved** for projects on drift ≥2.32 / sqlite3 3.x. It is not a live risk for a greenfield 2026 build. It IS a live risk for anyone copying a 2024-era guide.
- **Action item**: verify at runtime that the encrypted build is actually linked. drift's own docs mandate this (see file 123) precisely because the failure mode is silent plaintext, not a crash.

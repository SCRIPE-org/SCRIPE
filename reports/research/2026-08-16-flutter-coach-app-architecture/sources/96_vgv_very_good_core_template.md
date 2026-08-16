# Very Good Core (Flutter starter template) — what `very_good create flutter_app` actually scaffolds
- URL: https://cli.vgv.dev/docs/templates/core
- Retrieved: 2026-08-16
- Type: vendor-blog / vendor-docs
- Credibility (1-5): 4 — first-party docs for the tool in question, so authoritative about the tool; but it is a consultancy's opinionated house style, not a neutral standard
- Recency: unknown (page carries no visible date); the CLI itself was published 6 days before retrieval (source 95)
- Bias: Very Good Ventures sells Flutter consulting. The template encodes their billable house standards (bloc, 100% coverage, VGV lint rules). Strong incentive to present this as "best practice".

NOTE: the originally-tried URL `https://cli.vgv.dev/docs/templates/flutter` returned **HTTP 404**. The correct path is `/docs/templates/core`.

## Verbatim quotes

Feature list:
> "Support for iOS, Android, Web, Windows, macOS, and Linux"
> "Multiple flavor support for development, staging, and production"
> "Internationalization support using synthetic code generation"
> "Layered architecture with `bloc` for scalable, testable code"
> "Unit and widget tests with 100% line coverage"
> "Extensible logging to capture uncaught Dart and Flutter exceptions"
> "Lint rules for Dart and Flutter used internally at Very Good Ventures"
> "Lint, format, test, and enforce code coverage using GitHub Actions"

Project structure:
> "a folder-by-feature project structure...to maintain a modular project structure which helps the project scale as the number of features and/or developers increase"

Each feature contains a view and a cubit/bloc: the view manages UI widgets, the cubit/bloc handles business logic and state management.

Flavor entry points:
```
main_development.dart
main_staging.dart
main_production.dart
```

Launch commands:
```
flutter run --flavor development --target lib/main_development.dart
flutter run --flavor staging --target lib/main_staging.dart
flutter run --flavor production --target lib/main_production.dart
```

Localization structure:
```
├── l10n
│   ├── arb
│   │   ├── app_en.arb
│   │   └── app_es.arb
```
Strings accessed via `context.l10n`.

## What this supports / refutes

- ANSWERS the question directly: VGV scaffolds **folder-by-feature**, uses **bloc/cubit**, and does **NOT** ship a `domain/usecases/` layer. Their "layered architecture" is view + bloc + (repository/data packages), not Clean Architecture with per-operation use cases.
- CONVERGES with official Flutter docs (source 86) on the flavor pattern: **separate main entry points per flavor**, same three names (development / staging / production). Two independent sources agreeing raises confidence on flavors materially.
- CONVERGES on l10n: ARB files + `flutter_localizations` + code generation, matching the official workflow (source 102). VGV adds only a `context.l10n` extension for ergonomics.
- DIVERGES from official docs on UI organization granularity: VGV is pure folder-by-feature; official Flutter is hybrid (feature-first UI, type-first data). Both put the seam at the same place though — data/repositories are not feature-scoped in either.
- CONTESTED CLAIM: "100% line coverage" is a VGV policy with a commercial incentive behind it (it is a selling point for a consultancy). It is NOT echoed by official Flutter docs, which say only "many unit and widget tests... plus enough integration tests" (source 97). Treat 100% as vendor doctrine, not consensus.

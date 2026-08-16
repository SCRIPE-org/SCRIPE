# pub.dev — bloc (core) and hydrated_bloc
- URL: https://pub.dev/packages/bloc , https://pub.dev/api/packages/bloc , https://pub.dev/packages/hydrated_bloc , https://pub.dev/api/packages/hydrated_bloc , https://github.com/felangel/bloc/releases
- Retrieved: 2026-08-16
- Type: package-registry + github
- Credibility (1-5): 5 — canonical registry + first-party repo releases
- Recency: bloc 9.2.1 published 2026-05-12; hydrated_bloc 11.0.0 published 2026-03-22
- Bias: none material for registry data.

## Verbatim / recorded registry facts

### bloc (core, pure Dart)
**Current version: 9.2.1**
**Published: `"2026-05-12T02:33:03.162909Z"`**

| Version | Published |
|---|---|
| 9.2.1 | 2026-05-12T02:33:03.162909Z |
| 9.2.0 | 2026-01-01T21:19:55.765058Z |
| 9.1.0 | 2025-10-14T19:30:35.422646Z |
| 9.0.1 | 2025-09-26T02:52:25.438986Z |
| 9.0.0 | 2025-01-12T20:51:32.939274Z |

Metrics as displayed 2026-08-16:
- **Likes: 3.2k**
- **Pub Points: 160**
- **Weekly Downloads: 1.98M**

### hydrated_bloc
**Current version: 11.0.0**
**Published: `"2026-03-22T20:10:52.627950Z"`**
- **Likes: 972**
- **Pub Points: 160**
- **Weekly Downloads: 150k**
- Description: "An extension to the bloc state management library which automatically persists and restores bloc states."
- **No deprecation or migration notice present on the page.**
- Registry note: this version "updates the package to use `hive_ce` instead of `hive` as its persistence backend and adds `bloc_lint` to its development dependencies."

### GitHub releases (github.com/felangel/bloc/releases)
> "fix: `isClosed` should incorporate event controller state ([#4809](https://github.com/felangel/bloc/pull/4809))" — bloc-v9.2.1

> "**BREAKING** fix: `HydratedCubit` storage override should be a named paramter ([#4537](https://github.com/felangel/bloc/pull/4537))" — hydrated_bloc-v11.0.0

Also observed: a `bloc_lint` package exists and released v0.4.2 ("Adjusted bounds for `_fe_analyzer_shared`").

## What this supports / refutes
- SUPPORTS H1: the bloc **core** is actively maintained — four releases between 2025-09 and 2026-05. bloc is not abandoned; the ecosystem also grew a first-party linter (`bloc_lint`).
- ANSWERS the hydrated_bloc question: hydrated_bloc is **alive and current** (11.0.0, 2026-03-22), carries no deprecation notice, and was migrated off the unmaintained `hive` to `hive_ce`. 150k weekly downloads.
- NUANCE on H1: bloc core (1.98M weekly) has *higher* weekly downloads than flutter_bloc (1.81M), consistent with pure-Dart/server and transitive usage.
- The current bloc major line is **v9** (core 9.2.1, Flutter binding 9.1.1). I found **no evidence of a bloc v10** as of 2026-08-16.

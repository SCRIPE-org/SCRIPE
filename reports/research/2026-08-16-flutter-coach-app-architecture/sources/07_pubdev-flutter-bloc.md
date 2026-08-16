# pub.dev — flutter_bloc
- URL: https://pub.dev/packages/flutter_bloc (also https://pub.dev/packages/flutter_bloc/versions and https://pub.dev/api/packages/flutter_bloc)
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5 — canonical registry; download/like counts and publish timestamps are machine-generated, not self-reported
- Recency: latest version published 2025-05-02 (exact ISO timestamp below)
- Bias: none material. pub.dev is neutral infrastructure. Caveat: "likes" is a cumulative, never-decaying metric that favours older packages; "weekly downloads" reflects current CI + developer activity and includes transitive pulls.

## Verbatim / recorded registry facts

**Current version: 9.1.1**
**Published (from pub.dev API): `"2025-05-02T04:01:45.969428Z"`**

Version history with exact API timestamps:
| Version | Published |
|---|---|
| 9.1.1 | 2025-05-02T04:01:45.969428Z |
| 9.1.0 | 2025-03-01T20:41:12.472278Z |
| 9.0.0 | 2025-01-12T21:20:32.428580Z |
| 8.1.6 | 2024-06-11T04:40:34.623683Z |
| 8.1.5 | 2024-03-24T20:21:43.490022Z |

Metrics as displayed 2026-08-16:
- **Likes: 8,007**
- **Pub Points: 160**
- **Weekly Downloads: 1.81M**
- Flutter Favorite
- Verified publisher: bloclibrary.dev
- License: MIT
- Dependencies: `bloc (^9.0.0)`, `flutter`, `provider (^6.0.0)`

Package description:
> "Flutter widgets that make it easy to implement the BLoC (Business Logic Component) design pattern. Built to be used with the bloc state management package."

## What this supports / refutes
- SUPPORTS H1 (mainstream/hiring-friendly): 8,007 likes is the highest of any dedicated state-management package measured here except `provider` (10.9k); Flutter Favorite status; 1.81M weekly downloads.
- **PARTIALLY REFUTES H1's "remains current"**: flutter_bloc's latest release 9.1.1 is dated **2025-05-02 — roughly 15.5 months before retrieval**. Meanwhile its own core dependency `bloc` shipped 9.2.0 (2026-01-01) and 9.2.1 (2026-05-12). The Flutter-binding layer has not had a release in over a year. This is a real maintenance-cadence signal, though NOT evidence of abandonment (the core library and hydrated_bloc are both active — see 08).
- CONTEXT for H2: flutter_bloc 1.81M weekly downloads vs flutter_riverpod ~2.78M (see 10). Riverpod's Flutter binding leads on current download volume; flutter_bloc leads on cumulative likes.
- NOTE: `flutter_bloc` depends on `provider (^6.0.0)` — the same package the Flutter team recommends for DI (see 03).

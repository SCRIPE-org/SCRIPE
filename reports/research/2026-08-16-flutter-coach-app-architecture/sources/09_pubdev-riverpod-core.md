# pub.dev — riverpod (core)
- URL: https://pub.dev/packages/riverpod , https://pub.dev/api/packages/riverpod
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5 — canonical registry, machine-generated metrics and timestamps
- Recency: latest 3.4.2 published 2026-07-28 (19 days before retrieval)
- Bias: none material. Caveat: `riverpod` core is a transitive dependency of both `flutter_riverpod` and `hooks_riverpod`, so its download count aggregates the whole family and must NOT be compared directly against `flutter_bloc`.

## Verbatim / recorded registry facts

**Current version: 3.4.2**
**Published: `2026-07-28T19:54:12.454968Z`**

**Riverpod 3.0.0 stable published: `2025-09-10T15:55:51.313931Z`**

3.x release timeline (from pub.dev):
| Version | Published |
|---|---|
| 3.4.2 | 2026-07-28 |
| 3.4.1 | 2026-07-26 |
| 3.4.0 | 2026-07-26 |
| 3.3.2 | 2026-06-10 |
| 3.2.1 | 2026-02-03 |
| 3.2.0 | 2026-01-17 |
| 3.1.0 | 2025-12-26 |
| 3.0.3 | 2025-10-09 |
| 3.0.0 | 2025-09-10 |

Metrics as displayed 2026-08-16:
- **Likes: 4,020 (4.02k)**
- **Pub Points: 160**
- **Weekly Downloads: 2.85M**

Package description:
> "A reactive caching and data-binding framework. Riverpod makes working with asynchronous code a breeze by handling errors/loading states by default, natively supporting advanced scenarios like pull-to-refresh, separating logic from UI, and ensuring code is testable, scalable and reusable."

## What this supports / refutes
- SUPPORTS H2's premise that **Riverpod v3 is real and stable**: 3.0.0 shipped 2025-09-10, and the line has received 9+ releases since, most recently 3.4.2 on 2026-07-28. Release cadence is markedly faster than flutter_bloc's.
- REFUTES a naive "Riverpod has overtaken bloc in community endorsement" read on the *likes* metric: riverpod core has 4,020 likes vs flutter_bloc's 8,007. Even summing the Riverpod family (riverpod 4,020 + flutter_riverpod 2.9k + hooks_riverpod 931) the comparison is muddied by double-counting; likes favour bloc.
- Self-description is notable: Riverpod brands itself "A reactive caching and data-binding framework" — **not** a state-management library. This matters for H3: Riverpod overlaps the *repository/caching* layer that the Flutter guide assigns to Repository classes.

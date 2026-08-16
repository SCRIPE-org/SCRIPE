# An update on Dart macros & data serialization (Dart team)
- URL: https://dart.dev/blog/an-update-on-dart-macros-data-serialization
- Retrieved: 2026-08-16
- Type: official-docs / vendor-blog (first-party Dart team)
- Credibility (1-5): 5 — official Dart blog, authored by a Dart team lead
- Recency: published **2025-01-29**, author **Vijay Menon**
- Bias: Google/Dart team announcing the cancellation of its own multi-year project — incentivized to soften the framing, but the cancellation itself is unambiguous.

## Verbatim quotes

> "we've made the difficult decision to stop our work on macros."

> "not be shipping macros in the foreseeable future"

Recorded reasoning from the post: powerful metaprogramming built on rich introspection has been a persistent challenge; runtime introspection (reflection) obstructs tree-shaking and small binaries; the team aimed for deep semantic compile-time introspection but the macro feedback loop "would have degraded the overall developer experience by slowing down analysis and compilation times significantly." The team remains interested in general metaprogramming long-term.

## What this supports / refutes
- ESTABLISHES the causal fact behind 15: Dart macros were cancelled on 2025-01-29, which is *why* Riverpod walked back its code-generation-first recommendation.
- REFUTES any 2024-vintage advice that "Riverpod + codegen is the future-proof choice because macros are coming." Macros are not coming.
- SECOND-ORDER relevance to H1/H2: both ecosystems remain dependent on `build_runner` for anything generated (freezed, json_serializable, riverpod_generator, and the Flutter team's own **Recommend**-tier advice to "Use freezed or built_value to generate immutable data models" — see 03). Codegen friction is a shared cost of the Flutter platform in 2026, not a differentiator between bloc and Riverpod.

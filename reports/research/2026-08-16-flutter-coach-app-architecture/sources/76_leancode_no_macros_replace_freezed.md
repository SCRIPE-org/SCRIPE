# "No macros in Dart — how to replace Freezed" — LeanCode
- URL: https://leancode.medium.com/no-macros-in-dart-how-to-replace-freezed-40547e6381fc
- Retrieved: 2026-08-16
- Type: community-blog (consultancy engineering blog)
- Credibility (1-5): 3 — LeanCode is an established Flutter consultancy publishing under its own name, reporting on a migration they performed; but no measurements are given.
- Recency: **February 21, 2025** — 3 weeks after the macros cancellation, 4 days before freezed 3.0.0
- Bias: consultancy content marketing; motivated to show technical leadership. Also note it predates freezed 3.0.0's release, so it reacts to freezed 2.x.

## Verbatim quotes

Metadata:
> **Publication Date:** February 21, 2025
> **Author:** LeanCode

The three-part replacement strategy:
1. Union classes → native sealed classes:
> "sealed class SomethingState" replaces freezed's union simulation, leveraging native Dart 3.0 pattern matching instead of generated code

2. Value equality → `equatable`:
> developers must "override the `bool operator ==(Object other)` and `int get hashCode`" manually, though the equatable package streamlines this process

3. `copyWith` → a single small generator:
> the `@CopyWith()` annotation from copy_with_extension_gen as the sole remaining code generator needed

On codegen cost (qualitative only):
> freezed "contributes to the time it takes for the build_runner to generate all the code"
> their migration "significantly reduced the amount of our generated code"

## What this supports / refutes

- **INDEPENDENTLY CORROBORATES source 75** (written 14 months earlier, by a different party, a consultancy rather than a solo blogger) with the *same three-part decomposition*: sealed classes replace unions, `equatable` replaces generated equality, a narrow generator handles `copyWith`. Two independent sources converging on the same decomposition raises confidence that this is the real post-freezed pattern.
- SUPPORTS: the motivation for dropping freezed is explicitly framed as a **reaction to the macros cancellation** — teams re-evaluated their codegen dependency once it became clear macros were never going to remove it.
- **REFUTES any claim of a measured build-time win.** This article gives **no concrete metrics** — no seconds, no before/after. Its build-time statements are qualitative ("contributes to the time", "significantly reduced the amount of generated code"). Anyone citing this for a performance number would be fabricating.
- Alternatives NOT considered by this article: it does not evaluate `dart_mappable` or `built_value`. Its conclusion is "hand-rolled + equatable + one small generator", not "switch to a different mega-generator".
- DATE CAVEAT: published 2025-02-21, i.e. **before** freezed 3.0.0 (2025-02-25). Its criticism targets freezed 2.x, which still generated `map`/`when`. freezed 3 has since removed those, narrowing the gap the article describes.

# theme_tailor on pub.dev — codegen for ThemeExtension
- URL: https://pub.dev/packages/theme_tailor
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5 for metadata
- Recency: Latest version **3.1.3**, published **5 months ago** (≈ March 2026)
- Bias: iteo is a software house; low commercial stake, but README is author-promotional.

## Verbatim quotes

> "Code generator for Flutter's 3.0 ThemeExtension classes. The generator can create themes and extensions on BuildContext or ThemeData based on the lists of the theme properties"

## Retrieved facts

| Field | Value |
|---|---|
| Latest version | **3.1.3** |
| Published | **5 months ago** |
| Publisher | **iteo.com** (verified) |
| Likes | 228 |
| Pub points | **150** |
| Downloads | **44.8k** |
| Status | Active, not discontinued |
| License | MIT |

Supports `@TailorMixin` and `@TailorComponent` annotations, custom type encoding, JSON serialization, diagnostics.

## What this supports / refutes

- CONFIRMS the package exists and is maintained (published 5 months before retrieval).
- REFUTES treating it as a safe default: at **44.8k downloads** it is roughly **1/66th** of mocktail's 2.94M and **1/8th** of alchemist's 353k. This is a low-adoption package. Adopting it means a build_runner dependency plus a small-ecosystem bet, to save writing `copyWith` and `lerp` by hand.
- HONEST ASSESSMENT: the boilerplate ThemeExtension actually eliminates is ~30 lines per token class. For a 1-3 dev MVP with one brand, hand-writing one or two `ThemeExtension` subclasses is cheaper than a codegen dependency. theme_tailor earns its place at multi-brand / many-token-class scale.
- FETCH GAP: I did **not** find any credible retrieved source describing a working Figma-tokens → Style Dictionary → Dart pipeline. That part of the question is UNVERIFIED.

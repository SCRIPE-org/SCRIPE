# mocktail on pub.dev
- URL: https://pub.dev/packages/mocktail
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5 — authoritative registry metadata
- Recency: Latest version 1.0.5, published **4 months ago** (≈ April 2026)
- Bias: none for metadata; README is author-promotional.

## Verbatim quotes

> "A Dart mock library which simplifies mocking with null safety support and no manual mocks or code generation."

> "a familiar, simple API for creating mocks in Dart (with null-safety) without the need for manual mocks or code generation"

## Retrieved facts

| Field | Value |
|---|---|
| Latest version | **1.0.5** |
| Published | **4 months ago** |
| Publisher | **felangel.dev** (verified) |
| Likes | 1.2k |
| Pub points | 160 |
| Downloads | **2.94M** |
| License | MIT |
| Platforms | Android, iOS, Linux, macOS, Web, Windows |

## What this supports / refutes

- SUPPORTS: mocktail is the highest-adoption mocking library in this set (2.94M downloads vs bloc_test's 1.13M), actively published, full pub points.
- SUPPORTS the practical MVP argument: **no code generation**. This matters directly against `mockito`, which requires `build_runner` codegen for null-safe mocks — a real build-time cost the official Flutter docs also flag for freezed ("can add significant build time to your applications if you have a lot of models", source 87).
- TENSION worth naming: official Flutter architecture recommendations "Strongly recommend" **fakes**, not mocks (source 87). mocktail is the right tool when a mock is genuinely needed, but it is not the officially-preferred default test double.

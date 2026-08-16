# dart_mappable — pub.dev package page + API
- URL: https://pub.dev/packages/dart_mappable  (and https://pub.dev/api/packages/dart_mappable)
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5 for the numbers; README claims are author marketing (Kilian Schulte / schultek.dev).
- Recency: **published 2026-04-20** (page: "3 months ago")
- Bias: the README positions itself against freezed/json_serializable; it is a competitor's self-description.

## Verbatim quotes

> **Version:** 4.8.0
> **Published:** 3 months ago
> **Likes:** 465
> **Downloads:** 443k
> **Pub Points:** 160
> **Publisher:** schultek.dev
> **License:** MIT

From `https://pub.dev/api/packages/dart_mappable` (`latest`):
> Version: 4.8.0
> Published: 2026-04-20T10:04:07.552742Z

Description:
> "Improved json serialization and data classes with full support for generics, inheritance, customization and more."

README claims:
> covers "all basic features (from/to json, == override, hashCode, toString(), copyWith)"
> handles "generics, polymorphism and multi-inheritance with ease"

On alternatives:
> The documentation mentions migration paths and compatibility with "other packages like freezed or json_serializable"

## What this supports / refutes

- SUPPORTS: `dart_mappable` is a **real, maintained, credible alternative** — 160 pub points (a perfect score, higher than freezed's 140), published 3 months before retrieval, verified publisher.
- **REFUTES the idea that it is a mainstream replacement, on adoption grounds.** 443k downloads and 465 likes vs freezed's 2.5M weekly downloads and 4.52k likes, and vs json_annotation's 12.2M downloads. It is roughly an order of magnitude smaller. Choosing it is a minority-ecosystem bet.
- Its distinguishing pitch is **generics + inheritance + polymorphism** in serialization — a genuine gap in `json_serializable`. If a project has deeply polymorphic DTOs, this is the honest reason to consider it.
- It is still `build_runner`-based codegen. It does **not** escape the codegen cost; it changes which generator you run. Anyone hoping to reduce build times by swapping freezed→dart_mappable should verify that empirically, not assume it.

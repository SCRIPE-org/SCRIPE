# golden_toolkit on pub.dev — CONFIRMED DISCONTINUED
- URL: https://pub.dev/packages/golden_toolkit
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5 — the discontinued flag is registry state set by the publisher, not opinion
- Recency: Latest version 0.15.0, published **3 years ago** (≈ 2023)
- Bias: none.

## Verbatim quotes / retrieved state

**DISCONTINUATION STATUS: the package is marked as discontinued on pub.dev.** The page displays a "discontinued" badge.

Honest limitation: the fetch returned the discontinued badge but **did not surface a specific replacement-package suggestion or a detailed discontinuation message**. I am not going to invent one.

## Retrieved facts

| Field | Value |
|---|---|
| Latest version | **0.15.0** |
| Published | **3 years ago** |
| Publisher | **eBay Inc.** (verified, ebay.com) |
| Likes | 488 |
| Pub points | 150 |
| Downloads | 397k |
| Status | **DISCONTINUED** |

Package provided `GoldenBuilder`, `DeviceBuilder`, and `multiScreenGolden` assertions for screenshot-based widget/UI regression testing.

## What this supports / refutes

- CONFIRMS the research question: **golden_toolkit IS discontinued.** Do not adopt it for a new 2026 project. It is still downloaded 397k times because of legacy codebases, which is exactly the trap.
- SUPPORTS: the golden-testing slot for a new project falls to either (a) Flutter's built-in `matchesGoldenFile`, or (b) `alchemist` (source 93), which is maintained and explicitly solves the cross-platform rendering problem.

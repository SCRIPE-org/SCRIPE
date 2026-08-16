# freezed — pub.dev package page + pub.dev API
- URL: https://pub.dev/packages/freezed  (and https://pub.dev/api/packages/freezed)
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5 — pub.dev is the canonical Dart package registry; version + publish timestamp are machine facts. Cross-checked page relative date against the JSON API `latest.published`.
- Recency: latest stable published 2026-02-03 (page renders this as "6 months ago" on 2026-08-16 — consistent)
- Bias: none for the numbers. README prose is author-authored marketing (Remi Rousselet / dash-overflow.net).

## Verbatim quotes

Page facts:
> **Current Version:** 3.2.5
> **Last Published:** 6 months ago
> Likes: 4.52k
> Pub Points: 140
> Weekly Downloads: 2.5M
> **Publisher:** dash-overflow.net (verified publisher)
> **Platform Support:** Flutter SDK; Android, iOS, Linux, macOS, Windows platforms

README first line:
> "Code generation for immutable classes that has a simple syntax/API without compromising on the features."

Also present on the page:
> The page includes a "Migration to 3.0.0" section referencing the changelog and migration guide. A prerelease version 4.0.0-dev.3 is also available. The package is designated as a Flutter Favorite.

From `https://pub.dev/api/packages/freezed` (`latest` object):
> Version: 3.2.5
> Published: 2026-02-03T15:07:37.026525Z

## What this supports / refutes

- SUPPORTS: freezed 3.x is the current **stable** line. 3.2.5 is stable (not a prerelease); a 4.0.0-dev.3 prerelease exists but is not the default resolve.
- SUPPORTS: freezed is still very heavily used — 2.5M weekly downloads, 4.52k likes, Flutter Favorite badge. It is not a dying package by usage.
- CAUTION / at-risk signal: last stable publish 2026-02-03, i.e. ~6.5 months without a stable release as of retrieval, while `json_serializable` and `build_runner` shipped within the last ~3 weeks. Pub points 140 (vs 160 for drift/build_runner/json_serializable) — a measurable, if minor, scoring gap.
- REFUTES the idea that freezed was abandoned after the macros cancellation — 3.0.0 shipped *after* macros were cancelled (see source 66).

## Verification caveat

An earlier fetch of the same API endpoint returned a *version history list* claiming `3.2.4` was published 2024-12-19 and `3.2.0` on 2024-07-11. Those dates are internally inconsistent with freezed 3.0.0 being released 2025-02-25 (source 66) and are treated as **fetch-pipeline hallucination — DISCARDED, NOT USED**. Only the `latest` object (3.2.5 / 2026-02-03), which is corroborated by the page's "6 months ago", is relied upon.

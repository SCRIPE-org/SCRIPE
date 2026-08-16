# json_serializable — pub.dev package page + API
- URL: https://pub.dev/packages/json_serializable  (and https://pub.dev/api/packages/json_serializable)
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5 — canonical registry; publisher is `google.dev`, i.e. the Dart team itself.
- Recency: **published 2026-07-30** (page: "17 days ago") — actively released
- Bias: none for numbers; the package is first-party Google/Dart tooling.

## Verbatim quotes

> **Version:** 6.14.1
> **Published:** 17 days ago
> **Likes:** 3.9k
> **Downloads:** 3.28M
> **Pub Points:** 160
> **Publisher:** google.dev

README first paragraph:
> "Provides Dart Build System builders for handling JSON. The builders generate code when they find members annotated with classes defined in package:json_annotation."

From `https://pub.dev/api/packages/json_serializable` (`latest`):
> latest.version: 6.14.1
> latest.published: 2026-07-30T18:09:35.070157Z

## What this supports / refutes

- STRONGLY SUPPORTS: `json_serializable` is **actively maintained by the Dart team** and shipped **17 days before retrieval**. Perfect 160 pub points. 3.28M downloads.
- SUPPORTS: this is the safest single codegen dependency in the Dart data-modelling stack — first-party, currently released, maximum pub score.
- KEY IMPLICATION for the freezed question: `json_serializable` is **independent of freezed**. It annotates plain classes. Source 75 confirms: "`json_serializable` runs fine on hand-written classes." So a team can drop freezed and keep JSON codegen without any loss.
- Note the major version is still 6.x — no disruptive rewrite in flight, unlike freezed's 3.0 break.

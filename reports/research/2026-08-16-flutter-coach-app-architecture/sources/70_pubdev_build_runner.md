# build_runner — pub.dev package page + API
- URL: https://pub.dev/packages/build_runner  (and https://pub.dev/api/packages/build_runner)
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5 — canonical registry; publisher `tools.dart.dev` = Dart team tooling.
- Recency: **published 2026-07-31** (page: "16 days ago")
- Bias: none for numbers.

## Verbatim quotes

> **Version:** 2.16.0
> **Published:** 16 days ago
> **Likes:** 2.3k
> **Downloads:** 5.92M
> **Pub Points:** 160
> **Publisher:** tools.dart.dev

README first paragraph:
> "Code generation for Dart and Flutter packages."

From `https://pub.dev/api/packages/build_runner` (`latest`):
> latest.version: "2.16.0"
> latest.published: "2026-07-31T09:33:05.534102Z"

## What this supports / refutes

- SUPPORTS: `build_runner` is alive and shipping — 2.16.0 released 16 days before retrieval, 160 pub points, first-party publisher, 5.92M downloads.
- SUPPORTS the Dart blog's stated post-macros plan (source 71): the team said they would invest in "build times and the overall code generation experience", and `build_runner` is on a 2.16.x cadence, still on the 2.x line.
- REFUTES the narrative that the macros cancellation left codegen unowned. The owner (`tools.dart.dev`) is actively releasing.
- DOES NOT by itself prove build_runner got *faster*. Version cadence is not a performance measurement. See source 72 for the concrete user-reported timing, and source 76 for mitigation techniques. I could not find a first-party published benchmark showing a measured build_runner speedup in 2025/2026 — see "could not verify" in the final report.

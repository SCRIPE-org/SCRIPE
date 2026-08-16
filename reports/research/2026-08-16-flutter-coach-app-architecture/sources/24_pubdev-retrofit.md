# pub.dev — retrofit (retrofit.dart, dio-based client generator)
- URL: https://pub.dev/packages/retrofit
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5 — registry page; metrics machine-generated
- Recency: version 4.10.0, published 2026-08-13T10:31:31Z — three days before retrieval
- Bias: community package under a personal verified publisher; README markets its own codegen.

## Verbatim quotes

> **Current Version:** 4.10.0
> **Published:** 3 days ago
> **Likes:** 2.1k (2,108 via API)
> **Pub Points:** 145
> **Weekly Downloads:** 493k (493,134 per 30 days via pub.dev API)
> **Publisher:** mings.in (verified publisher)
> **License:** MIT

Package description (pubspec, via pub.dev API):

> "retrofit.dart is an dio client generator using source_gen and inspired by Chopper and Retrofit."

Page description:

> "an dio client generator using source_gen and inspired by Chopper and Retrofit."

Codegen requirement, from the README build instructions:

> "then run the generator"

with `dart pub run build_runner build`.

## What this supports / refutes

- SUPPORTS: **retrofit is the most actively released of the codegen HTTP clients** — 4.10.0 shipped 2026-08-13, three days before retrieval.
- SUPPORTS: **retrofit is a thin typed layer over dio, not an alternative to it.** "an dio client generator" — you still own a `Dio` instance, still add `Interceptor`s to it, and retrofit only generates the typed method surface. This means retrofit is *additive* to a dio decision, not a competing one, and it does **not** change anything about the concurrent-401 refresh problem: that is still solved at the dio interceptor layer.
- SUPPORTS: **retrofit carries a real codegen tax** — `build_runner` in the loop for every API surface change, which is the main cost to weigh against hand-written dio service classes.
- NOTE: retrofit scores 145/160 pub points, the lowest of the networking candidates alongside `dio_smart_retry`. I did not retrieve the specific point deductions, so no claim about *why*.
- IMPLICATION: if the decision is "dio or not", retrofit is downstream of it. If dio is chosen, retrofit is an optional ergonomics layer whose only real question is whether the team wants build_runner in the loop.

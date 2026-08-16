# pub.dev — riverpod_generator
- URL: https://pub.dev/packages/riverpod_generator
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5
- Recency: 4.0.8, published ~2026-07-28 (page displayed "19 days ago")
- Bias: none material.

## Verbatim / recorded registry facts

**Current version: 4.0.8** (published "19 days ago" → ~2026-07-28)
- **Likes: 436**
- **Pub Points: 120** — the lowest pub score of any package measured in this investigation
- **Weekly Downloads: 877k**
- License: MIT
- Verified publisher: dash-overflow.net

Described as "a code generator for Riverpod" offering an annotation-based syntax. Stated advantages: simplified syntax, stateful hot-reload, and support for multiple parameters with defaults.

Setup requirement recorded:
> requires adding `riverpod_generator` as a dev dependency and `riverpod_annotation` as a regular dependency, then running `dart run build_runner watch`

## What this supports / refutes
- **REFUTES the "code generation is now the recommended Riverpod path" clause of H2** on the adoption axis: riverpod_generator pulls 877k weekly downloads against riverpod core's 2.85M — roughly **31%**. Most Riverpod usage is *not* code-generated. (See 15 for the docs statement that codegen is "completely optional".)
- Note the version skew: `riverpod_generator` is on **4.x** while `riverpod` is on **3.x** — a versioning mismatch that is itself a small onboarding tax.
- Pub points 120 (vs 160 for riverpod core) — the generator is the weakest-scoring link in the Riverpod chain.
- Operational cost for a small team: a mandatory `build_runner watch` loop in development (corroborated as a real pain point in 19).

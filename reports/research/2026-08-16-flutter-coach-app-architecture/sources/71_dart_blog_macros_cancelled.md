# An update on Dart macros & data serialization — THE PRIMARY MACROS CANCELLATION SOURCE
- URL: https://dart.dev/blog/an-update-on-dart-macros-data-serialization
- (mirror: https://medium.com/dartlang/an-update-on-dart-macros-data-serialization-06d3037d4f12)
- Retrieved: 2026-08-16
- Type: official-docs / vendor-blog (first-party Dart team, on dart.dev)
- Credibility (1-5): 5 — this is the Dart team announcing its own decision on its own domain. Highest possible authority for this claim.
- Recency: **Jan 29, 2025**
- Bias: the team is explaining a cancellation of its own multi-year project — expect the framing to emphasise engineering rigour and to foreground the mitigation plan. The *fact* of cancellation is not subject to that bias.

## Verbatim quotes

Metadata:
> **Title:** An update on Dart macros & data serialization
> **Publication Date:** Jan 29, 2025
> **Author:** Vijay Menon

The decision:
> "We've made the difficult decision to stop our work on macros."

> "We are not seeing macros converging anytime soon toward a feature we are comfortable shipping."

Why — the technical reasons:
> "Semantic introspection, unfortunately, turned out to introduce large compile-time costs which made it difficult to keep stateful hot reload _hot_."

> "Our current implementation regresses both editing (e.g., static analysis and code completion) and incremental compilation."

What they will do instead:
> "Our primary motivation for macros was to provide better data handling, serialization, and deserialization. We will still pursue better data, but we intend to do so with more bespoke language features."

> "We also plan to ship augmentations, a feature we prototyped as part of macros. We believe this language feature stands on its own and will improve existing code generation."

## What this supports / refutes

- **CONFIRMS THE FALSIFIABLE CLAIM.** Dart macros were cancelled. Real date: **29 January 2025**. Author: **Vijay Menon** (Dart team). Published on the official Dart blog at dart.dev. This is not rumour.
- The stated replacement plan has three named parts:
  1. **"more bespoke language features"** for data — i.e. targeted language work (data classes / serialization support), NOT a general metaprogramming system.
  2. **"augmentations"** — salvaged from the macros prototype, to be shipped as a standalone language feature that "will improve existing code generation".
  3. Improving code generation / build times (see corroboration in sources 72 and the search summary: the team "also improving build times and the overall code generation experience").
- **DECISION-RELEVANT CONSEQUENCE:** because macros are dead and the replacement is "bespoke language features" that were not shipped as of this article, `build_runner` + annotations remains the mechanism for data classes and JSON in Dart for the foreseeable future. Any plan that assumed "macros will remove our codegen burden soon" is invalid.
- Note the cancellation reason is itself a *performance* argument: the team could not make compile-time introspection cheap enough. That is the same class of cost that makes `build_runner` slow, and it explains why no cheap fix appeared.

## Not verified from this source
- The article's *full* text beyond the quoted sentences was not retrieved verbatim; the quotes above are the ones the fetch returned. No claim in this file depends on unretrieved text.
- I did **not** find, on this page, a specific committed ship date for augmentations or for the "bespoke language features". Treat "when" as unknown.

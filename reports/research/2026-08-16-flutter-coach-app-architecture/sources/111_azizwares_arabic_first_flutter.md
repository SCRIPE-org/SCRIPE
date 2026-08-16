# "Building Arabic-First Mobile Apps with Flutter — A Developer's Guide"
- URL: https://azizwares.sa/en/blog/building-arabic-first-mobile-apps-flutter/
- Retrieved: 2026-08-16
- Type: community-blog (Saudi-based developer; Arabic-first practitioner)
- Credibility (1-5): 3 — single practitioner, no institutional backing, claims are plausible and internally consistent but the typographic ratios are unsourced rules of thumb
- Recency: Published **Feb 15, 2026** — recent, and the closest thing retrieved to a real Arabic-first production write-up
- Bias: Author is a Saudi developer/agency writing marketing-adjacent content; incentive to demonstrate Arabic expertise. No product being sold in the quoted material.

## Verbatim quotes

Arabic-first locale setup:
> "supportedLocales: [Locale('ar'), // Arabic first! Locale('en'),], locale: Locale('ar'), // Default to Arabic"

Directional widgets — the bad/good contrast:
> "Replace `Padding` with `EdgeInsetsDirectional` and `Align` with `AlignmentDirectional`"

> "Padding(padding: EdgeInsets.only(left: 16))" [presented as the wrong approach]
> "Padding(padding: EdgeInsetsDirectional.only(start: 16))" [presented as the correct approach]

Arabic typography — the concrete numbers:
> "Arabic fonts generally need to be 10-15% larger than their English equivalents"
> "Use at least 1.6x for Arabic body text (compared to 1.4x for English)"
> "Noto Sans Arabic or IBM Plex Arabic for UI text, and Amiri for decorative headings"
> "Arabic text should have zero or negative letter spacing — never positive"

Testing pitfalls named: long Arabic text, mixed Arabic-English content, edge cases, device-specific rendering variations.

## What this supports / refutes

- CORROBORATES the official API guidance (source 103) on `EdgeInsetsDirectional`/`AlignmentDirectional` from a practitioner angle — same conclusion, independent source type.
- ADDS design-layer detail the official docs do not cover at all: Arabic needs **larger font size, taller line height, and non-positive letter spacing**. The letter-spacing point is technically the most defensible of the four — Arabic is a cursive joined script, and positive tracking visually breaks the joins. The 10-15% and 1.6x figures are **unsourced heuristics**; treat as design starting points, not verified constants.
- CORROBORATES source 110's font finding from a different direction: recommends explicitly choosing an Arabic-capable family rather than inheriting defaults.
- SUPPORTS "mixed Arabic-English content" as a named testing pitfall — which lines up with Flutter's own statement that "Arabic is mostly written right-to-left, with numerals written left-to-right" (source 103). Two independent sources landing on bidi mixing as the risk raises confidence.
- CAUTION: `locale: Locale('ar')` hard-codes the locale and defeats device-locale following. Quoted because the author recommends it for an Arabic-first product; it is a product decision, not a correctness one, and it also collides with the `ar` vs `ar_EG` digit issue (source 109).

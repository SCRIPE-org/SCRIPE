# ColorScheme.fromSeed — official API docs (seeding vs strict brand palette)
- URL: https://api.flutter.dev/flutter/material/ColorScheme/ColorScheme.fromSeed.html
- Retrieved: 2026-08-16
- Type: official-docs
- Credibility (1-5): 5 — first-party API reference
- Recency: unknown
- Bias: none.

## Verbatim quotes

> "Generate a ColorScheme derived from the given seedColor."

**The decisive sentence for a strict brand palette:**
> "Given the nature of the algorithm, the seedColor may not wind up as one of the ColorScheme colors."

On overriding:
> "If any of the optional color parameters are non-null they will be used in place of the generated colors for that field in the resulting color scheme. This allows apps to override specific colors for their needs."

## What this supports / refutes

- **ANSWERS the research question directly and decisively.** Flutter's own API docs state that the seed colour **may not appear in the resulting scheme**. Therefore `ColorScheme.fromSeed(seedColor: brandColor)` is **NOT** an appropriate way to enforce an exact brand colour. If the brand requires a specific hex to render exactly, seeding alone will not deliver it.
- SUPPORTS the correct pattern, which is officially sanctioned on this same page: seed for the tonal ramp (so all M3 roles are harmonised and accessible), then **explicitly override** the brand-critical roles (`primary`, `onPrimary`, `secondary`, etc.) via the named parameters. This is stated verbatim: "This allows apps to override specific colors for their needs."
- SUPPORTS routing genuinely off-scheme brand tokens (e.g. sport-specific accent colours, chart series colours) into `ThemeExtension` (source 98) rather than trying to bend `ColorScheme` to hold them.

# Unicode CLDR — Language Plural Rules chart, Arabic (ar) row
- URL: https://www.unicode.org/cldr/charts/47/supplemental/language_plural_rules.html
- Retrieved: 2026-08-16
- Type: official-docs (standards body, generated data chart)
- Credibility (1-5): 5 — generated directly from CLDR supplemental data
- Recency: CLDR chart **version 47**
- Bias: none.

## Verbatim quotes — the Arabic (`ar`) cardinal plural rules

| Category | Rule |
|---|---|
| **zero** | `n = 0` |
| **one** | `n = 1` |
| **two** | `n = 2` |
| **few** | `n % 100 = 3..10` |
| **many** | `n % 100 = 11..99` |
| **other** | (all remaining cases) |

## What this supports / refutes

- **CONFIRMS with primary-source precision that Arabic uses all six plural categories**, and gives the exact numeric rules. This is the single most actionable Arabic fact in this research.
- Concrete consequences the rules force, worked from the quoted rules:
  - `0` → **zero** (English collapses this into plural; Arabic does not)
  - `1` → one, `2` → **two** (a dual form English has no equivalent for)
  - `3`–`10` → few; and so does `103`–`110` (because `n % 100`)
  - `11`–`99` → many; and so does `111`–`199`
  - `100`, `101`, `102` → **other** (they fall through: `100 % 100 = 0`, not in 3..10 or 11..99)
- REFUTES the common shortcut of writing Arabic ARB entries with only `=0`, `=1`, `other` — which is exactly the shape of the official Flutter ARB plural example (source 102). Copying the official English example into `app_ar.arb` produces **grammatically wrong Arabic for 2, for 3–10, and for 11–99** — i.e. wrong for the overwhelming majority of realistic counts.
- ACTIONABLE: Arabic ARB plural messages must supply `zero`, `one`, `two`, `few`, `many`, `other`. ICU `plural` in ARB (confirmed supported, source 102) is the mechanism; the categories are the developer/translator's responsibility.

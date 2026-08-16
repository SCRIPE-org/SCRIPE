# Unicode CLDR — Plural Rules specification
- URL: https://cldr.unicode.org/index/cldr-spec/plural-rules
- Retrieved: 2026-08-16
- Type: official-docs (standards body)
- Credibility (1-5): 5 — Unicode Consortium is the normative authority for CLDR plural categories, which ICU and therefore ARB/`intl` implement
- Recency: unknown (CLDR spec pages are versioned by CLDR release, not dated on-page)
- Bias: none — standards body.

## Verbatim quotes

The six keywords, verbatim:
> "zero, one (singular), two (dual), few (paucal), many (also used for fractions if they have a separate class), other (required—general plural form)"

How the categories are determined:
> "the categories are determined by changes required in a phrase or sentence if a numeric placeholder changes value"

**The Arabic-specific note:**
> "There are some exceptions (Russian and Arabic, for example), where the categories of 'many' and 'other' should have been swapped when they were defined, but are too late now to change."

Additional retrieved content: an "other" tag is always implicitly defined to cover forms not explicitly designated; it is also used for languages with a single form.

## What this supports / refutes

- CONFIRMS the research premise: there are exactly **six** CLDR/ICU plural keywords — `zero`, `one`, `two`, `few`, `many`, `other`.
- CONFIRMS Arabic is explicitly called out by CLDR as an exceptional case — and the specific exception is a **naming inversion between `many` and `other`**. This is a genuine footgun: a translator or developer reasoning from the English meaning of the words "many" and "other" will map Arabic forms to the wrong keys. The keys must be assigned from the numeric rules (source 108), not from intuition about the words.
- SUPPORTS: the categories are **grammatical-agreement categories, not counts**. "The categories are determined by changes required in a phrase or sentence if a numeric placeholder changes value" means you cannot skip a category because "we won't have exactly 2 players" — if the grammar changes, the category is required.

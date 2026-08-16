# dart-lang/i18n issue #197 — inconsistent Arabic digit handling in `intl`
- URL: https://github.com/dart-lang/i18n/issues/197
- Retrieved: 2026-08-16
- Type: github (issue tracker of the package in question)
- Credibility (1-5): 5 — this is the `intl` package's own tracker; the labels are maintainer-applied
- Recency: Opened **November 29, 2018**; **still OPEN** at retrieval (2026-08-16) — i.e. unresolved for ~7.7 years
- Bias: reporter is a user, not a vendor; no commercial incentive.

## Verbatim quotes

Title:
> "Document the odd handling of Arabic locales and their digits (ar_DZ vs. ar_EG vs. ar)"

State: **Open**.

Core content retrieved: "Eastern Arabic zero numeral" formatting is implemented **for dates but not in `NumberFormat`**, creating a discrepancy where different Arabic locale variants (`ar`, `ar_EG`, `ar_DZ`) do not uniformly apply Eastern Arabic-Indic numerals. The issue points to line 64 of `number_symbols_data.dart` as requiring adjustment.

Maintainer labels applied:
> P4 (unlikely to address), package:intl, type-documentation, type-enhancement

## What this supports / refutes

- **CONFIRMS the numeral-system pitfall is real, is in `intl` itself, and is not going to be fixed**: the maintainers labelled it **P4 "unlikely to address"** and it has been open since 2018. Any project shipping Arabic must handle this itself.
- CONFIRMS the specific inconsistency: **date formatting and number formatting disagree** about which digit set to use for Arabic locales. That means a screen can show an Eastern Arabic-Indic date next to a Western-digit number, in the same locale, with no code error.
- CONFIRMS the locale-variant sensitivity: `ar` vs `ar_EG` vs `ar_DZ` behave differently. Choosing the bare `Locale('ar')` is a decision with rendering consequences, not a neutral default. (Corroborating search evidence indicated adding a region subtag such as `ar-SA`/`ar-EG` is what triggers Eastern Arabic-Indic digits in `NumberFormat`; I did **not** verify that behavior against a primary source and flag it as UNVERIFIED.)
- ACTIONABLE: pick the digit convention as an explicit product decision (Western `0-9` is common in Gulf/Egyptian app UIs for numeric-heavy sports data), then **enforce it** rather than inheriting `intl` defaults — because the defaults are internally inconsistent by the package's own admission.

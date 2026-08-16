# 2025 Stack Overflow Developer Survey — Technology
- URL: https://survey.stackoverflow.co/2025/technology
- Retrieved: 2026-08-16
- Type: survey (third-party, large-sample)
- Credibility (1-5): 4 — very large sample and methodologically published, but well-documented self-selection bias toward web developers; mobile/Flutter is under-represented relative to its real market share
- Recency: 2025 edition (the most recent Stack Overflow survey retrievable at time of research)
- Bias: Stack Overflow's respondent base skews web/enterprise and English-speaking; it also has no commercial stake in Flutter tooling.

## Verbatim / recorded findings

- **Dart: 5.9% of all respondents**; **6.1% among professional developers**
- Flutter is **not** listed in the web frameworks section; it appears only in write-ins with "0%" usage listed (i.e. the survey does not categorise Flutter as a web framework and does not give it a mobile-framework line item in the extracted content)

## CRITICAL NEGATIVE FINDING
> "There is no mention of bloc, riverpod, or any other state management libraries in the provided content. The survey focuses on broader technology categories rather than specific ecosystem packages within frameworks."

## Unverified adjacent claims (recorded, NOT relied upon)
A WebSearch result set attributed "9.4% of developers utilize Flutter in production" and "Flutter holds 46% market share in the cross-platform development market" to 2024/2025 Stack Overflow data, and "React Native's 8.4% production usage". **I could not confirm any of these three figures against the survey page itself** — the direct fetch of survey.stackoverflow.co/2025/technology yielded only the Dart language percentages above. These figures are recorded here as UNVERIFIED and must not be cited.

## What this supports / refutes
- Second independent confirmation (different source type, different organisation) that **no large-scale developer survey publishes Flutter state-management package shares.** Combined with 17, this closes Item 5 of the brief: the data does not exist.
- Provides the only verified ecosystem-size datapoint retrieved: **Dart 5.9% overall / 6.1% professional**.
- Consequence for H1's "hiring-friendly" clause: hiring-market claims about bloc vs Riverpod **cannot be settled with survey data**. Only weaker proxies exist (job-posting summaries, download counts, likes).

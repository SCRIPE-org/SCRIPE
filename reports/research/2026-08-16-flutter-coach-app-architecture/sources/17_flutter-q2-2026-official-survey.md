# Flutter Q2 2026 survey — trust, transparency, and an evolving community
- URL: https://flutter.dev/blog/flutter-q2-2026-survey
- Retrieved: 2026-08-16
- Type: survey (official, first-party)
- Credibility (1-5): 5 for the metrics it reports — this is the official Flutter developer survey, the highest-authority adoption instrument that exists for this ecosystem
- Recency: fielded **June 8-22, 2026**; published ~August 2026 (search described it as published about a week before retrieval)
- Bias: Google/Flutter team publishing its own satisfaction scores — strongly incentivized to lead with favourable satisfaction numbers and to avoid ranking third-party community packages against each other.

## Verbatim / recorded findings

- Sample: **"Over 3,500 complete responses"**, collected **June 8-22, 2026**
- Overall positive satisfaction: **93%** (top-2 box)
- **"Very satisfied": 58%**, up 6 points from **52% in Q4 2025**
- "Somewhat satisfied": **35%**, down from 40%
- Trust in Flutter: **83%** (top-2 box), up from **77%**
- Trust in Google: **62%** (top-2 box)
- Agreement that Flutter is "proactive about technical issues and responsive to developer feedback": **71%**
- Lowest-rated areas: **Cupertino widgets, web, Windows, and Linux**
- Package news in the survey post concerns newly decoupled **`material_ui`** and **`cupertino_ui`** packages published to pub.dev

## CRITICAL NEGATIVE FINDING
The official Flutter Q2 2026 survey **does not report state management package usage, adoption shares, or architecture patterns.** Targeted extraction found **no mention of bloc, riverpod, provider, GetX, or state management anywhere in the document.** The only package discussion concerns Material/Cupertino UI packages.

## What this supports / refutes
- **This is the decisive evidence for Item 5 of the brief.** The official Flutter developer survey — the one instrument that could settle bloc-vs-Riverpod adoption authoritatively — **does not measure state management at all**, as of its most recent (Q2 2026) edition.
- Therefore **any claimed percentage split of Flutter state-management adoption in 2025/2026 is not sourced from the official Flutter survey.** Numbers of that shape circulating in blog posts are either self-reported portfolio anecdotes (see 19) or unsourced.
- REFUTES the "officially-preferred" clause of H2 from a second direction: Google collects and publishes detailed sentiment data on Flutter and declines to survey or rank state-management packages.
- Useful context regardless: Flutter itself is healthy and trending up (93% satisfaction, trust 77%→83%), so a platform-risk argument against Flutter is not supported.

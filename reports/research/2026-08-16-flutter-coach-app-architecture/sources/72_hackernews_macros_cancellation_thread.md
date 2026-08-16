# Hacker News — "An update on Dart macros and data serialization" discussion
- URL: https://news.ycombinator.com/item?id=42871867
- Retrieved: 2026-08-16
- Type: community-blog (forum thread)
- Credibility (1-5): 3 for individual commenter claims (self-reported, unaudited); **4** for the munificent comment, since munificent is Bob Nystrom, a Dart language team member posting under a long-established identity.
- Recency: **January 29, 2025** (same day as the announcement)
- Bias: HN skews toward critique of tooling; self-reported build times are unverified and hardware-specific. Useful as *signal* on developer sentiment, not as a benchmark.

## Verbatim quotes

Thread metadata:
> **Submission:** "An update on Dart macros and data serialization"
> **Source:** medium.com/dartlang
> **Date:** January 29, 2025
> **Points/Comments:** 143 points | 120 comments

Concrete build_runner performance complaint (— ollysb):
> "It is incredibly slow though. I have a project with 40k lines of code which takes a minute to generate on an m1."

(the same commenter noted this discourages adding new generation-dependent features entirely)

On why macros were hard (— zigzag312):
> "Sounds like performance is the biggest issue. I'm guessing the macros need to run after every keystroke...Adding features directly into the language removes the need for some code generation."

On the replacement path (— zigzag312):
> "Augmentations will already make code generation much nicer to use. build_runner needs to become more integrated so that IDEs would read build_runner's config and run it automatically."

Dart team member (— munificent, i.e. Bob Nystrom):
> "It's probably not impossible, but increasingly felt like the amount of work to get there was unbounded."

On the decision itself (— mindwok):
> "I always feel better about the stewardship of a project when you see a thoughtfully written reason for saying no to a feature, especially when there's already sunk cost."

## What this supports / refutes

- **CORROBORATES source 71** independently: the cancellation was real, was discussed publicly on 2025-01-29, and a Dart team member participated confirming the reasoning ("the amount of work to get there was unbounded").
- **PROVIDES THE ONLY CONCRETE build_runner TIMING FIGURE I could retrieve from a 2025-era source:** ~**1 minute of codegen for a 40k-line project on an M1**. This is a real, quantified cost datapoint for the "codegen time on a large project is a real cost" question — but it is *self-reported*, single-observer, and hardware/config-specific. Do not present it as a benchmark.
- SUPPORTS the framing that codegen slowness is a *known, acknowledged, unfixed* ecosystem pain, not a fringe complaint — it was the top technical complaint in the thread reacting to the cancellation.
- Note the loop: macros were meant to fix codegen pain; macros were cancelled *because of* compile-time performance; therefore the codegen pain persists with no announced silver bullet.

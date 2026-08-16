# "Do you still need Freezed? Sealed classes and pattern matching in modern Dart" — John Thiriet
- URL: https://johnthiriet.com/do-you-still-need-freezed-sealed-classes-and-pattern-matching-in-modern-dart/
- Retrieved: 2026-08-16
- Type: community-blog (independent practitioner)
- Credibility (1-5): 3 — named, long-standing Flutter/.NET blogger with a track record; but this is a single practitioner's experience report with no published benchmark methodology.
- Recency: **April 22, 2026** — genuinely current, post-freezed-3, post-macros-cancellation
- Bias: the post's thesis is "you can drop freezed", so it is motivated to emphasise freezed's costs and downplay migration effort. Its build-time claim is unaudited.

## Verbatim quotes

Author / date:
> **Author:** John Thiriet
> **Publication Date:** April 22, 2026

On whether Dart 3 replaces freezed's unions:
> "Since Dart 3 that's no longer true. Most of what we used `freezed` for is a language feature now."

> "Add a new subclass, the analyzer flags every non-exhaustive switch."

On what you lose and how to replace it:
> (on `copyWith`) "you write it once per class and never touch again."

> (on equality, recommending `equatable`) "Adding `extends Equatable` and listing the fields in `props` is a line or two per class."

> "`json_serializable` runs fine on hand-written classes."

Concrete recommendation:
> "Pick one cubit, rewrite its state as a `sealed class`, swap `when` for `switch`, and see what it does to your rebuild times. If it's a win, do the next one."

Claimed result:
> "full rebuilds are back under a minute on a mid-sized project" (after removing Freezed from state and repository layers)

## What this supports / refutes

- **DIRECTLY ANSWERS the "are freezed's union types less necessary now" question: yes.** Dart 3 `sealed` classes + `switch` give exhaustiveness checking natively, which was freezed's headline union feature. This is corroborated structurally by source 66 (freezed 3.0.0 *removed* `map`/`when` and now *requires* `abstract`/`sealed` modifiers) — i.e. freezed itself moved in this direction.
- SUPPORTS a **surgical** rather than total position: the author does not say freezed is worthless. He identifies exactly two things you must replace — `copyWith` (hand-write) and `==`/`hashCode` (use `equatable`) — and confirms JSON codegen is orthogonal.
- SUPPORTS the incremental-migration framing ("pick one cubit... if it's a win, do the next one"), which matters if the recommendation is "don't rip out freezed wholesale".
- **TREAT THE BUILD-TIME NUMBER WITH CAUTION.** "full rebuilds are back under a minute on a mid-sized project" is a single unaudited anecdote with no baseline stated, no project size, no hardware. It is directionally consistent with source 72's "40k lines takes a minute on an M1" but is not independent confirmation of a specific speedup.
- Independently corroborated by source 76 (LeanCode, Feb 2025), which reaches the same three-part conclusion — sealed classes for unions, `equatable` for equality, a small generator for `copyWith`.

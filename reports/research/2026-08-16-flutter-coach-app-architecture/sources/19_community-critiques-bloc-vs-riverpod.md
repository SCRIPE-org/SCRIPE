# Community critiques and migration reports — bloc vs Riverpod (steel-manned both sides)
- URLs:
  - https://flutterstudio.dev/blog/bloc-vs-riverpod.html (published 2026-03-20)
  - https://medium.com/@MynaviTechTusVietnam/flutter-riverpod-or-bloc-7-reasons-why-i-did-not-choose-riverpod-e954bed59e2f (published 2023-10-08)
  - https://ottomancoder.medium.com/i-migrated-a-production-app-from-bloc-to-riverpod-here-is-the-honest-verdict-b5f6b6bb6ca2 (published 2026-06-06, Muhammad Usman)
  - https://asoasis.tech/articles/2026-04-17-2054-flutter-bloc-vs-riverpod-comparison-2026/ — **FETCH FAILED** (no output)
- Retrieved: 2026-08-16
- Type: community-blog (all of them)
- Credibility (1-5): **2** — these are individual practitioner blogs. Their quantitative claims are self-reported and unverifiable. Used ONLY as community-sentiment corroboration and to steel-man each side's strongest technical argument, per the brief.
- Recency: 2023-10 to 2026-06
- Bias: engagement-driven publishing. Comparison posts are rewarded for confident verdicts; migration posts are written by people who already chose, and are subject to effort-justification bias in both directions.

## Verbatim quotes — STRONGEST CASE FOR BLOC

From flutterstudio.dev (2026-03-20):
> "When 15 developers are contributing to the same codebase, the enforced event/state pattern prevents 'creative' solutions that are hard to maintain."

> "BLoC's observer pattern lets you intercept every event and state change in the entire app from one place — extremely useful for debugging production issues."

> "Financial apps, healthcare apps, and anything that needs to answer 'what actions led to this state' benefit from BLoC's typed events."

> "BLoC uses an event-driven pattern: you dispatch typed events into a Bloc, it processes them through handlers, and emits new states that widgets listen to"

From the Mynavi TechTus critique (2023-10-08) — the 7 stated reasons for not choosing Riverpod:
> 1. "Riverpod doesn't go very well with Clean Architecture"
> 2. "Does not natively support the Event Transformer"
> 3. "Everything is Singleton by default"
> 4. "Riverpod is too complicated" — "Riverpod is indeed a really complicated library"
> 5. "Global scope variables can easily break your Architecture"
> 6. "Doesn't support 'mounted'"
> 7. "Bloc is not perfect, either" — "Its biggest flaw is its lengthiness"

**STALENESS FLAG:** reason #6 ("Doesn't support 'mounted'") is **obsolete** — Riverpod 3.0 added `Ref.mounted` (see 14). Reason #2 (event transformers / throttle / debounce) remains a genuine bloc advantage.

From the pro-Riverpod migration report (2026-06-06), recording its OWN downsides — the most credible pro-bloc evidence because it is against the author's interest:
> "You will need to run `dart run build_runner watch` continuously in development, or your IDE will show red squiggles on providers that actually exist."

> "BLoC forces you to route all changes through events. Riverpod lets you call methods directly on the notifier."

Also recorded from that post: new team members find generated `_$Counter` mixins confusing; BLoC's ubiquitous documentation provides easier onboarding; and multi-step workflows (onboarding, checkout) "resulted in longer notifier methods than BLoC's event-driven model would have produced."

## Verbatim quotes — STRONGEST CASE FOR RIVERPOD

From flutterstudio.dev (2026-03-20):
> "Riverpod _is_ a dependency injection framework. BLoC is not — you need a separate DI solution alongside it."

> "Average: BLoC required 42% more lines than Riverpod across all features. The gap comes almost entirely from event class definitions."

> "Riverpod tests average 30-40% fewer lines and are more intuitive for developers new to testing."

> "If the team [is] small (1-5 developers)... Less boilerplate means faster feature velocity."

From the migration report (2026-06-06):
> "The test setup is a `ProviderContainer` with overrides. You swap any provider with a fake implementation in two lines."

Also recorded: loading/error/data states arrive automatically through `AsyncValue` via `AsyncNotifier` with no manual state class.

## Self-reported adoption anecdote — recorded, NOT relied upon
> "I've shipped 150+ Flutter apps at Flutter Studio. About 60 used BLoC. About 70 used Riverpod."

This is one agency's unverifiable portfolio claim. It is **not** market data. Recorded because it is the only quasi-quantitative split found anywhere, and because even this pro-Riverpod-leaning source reports a near-even 60/70 split rather than a rout.

## What this supports / refutes
- STEEL-MAN FOR BLOC (strongest single argument): **auditability at team scale.** The event/state pattern plus a global observer gives you a replayable, interceptable log of "what actions led to this state" and constrains what a contributor can invent. This is a *governance* property, not an ergonomics one — and it is the property that survives team growth. Corroborated from the other side by the pro-Riverpod author conceding Riverpod "lets you call methods directly on the notifier," which "requires team discipline to prevent method sprawl."
- STEEL-MAN FOR RIVERPOD (strongest single argument): **it is a DI container and a caching layer as well as a state manager**, so it collapses three dependencies into one, while bloc requires a separate DI solution (get_it, or `provider` — which flutter_bloc already depends on). Combined with materially less boilerplate and a simpler test harness (`ProviderContainer` + overrides).
- PARTIALLY SUPPORTS H2's "better at 1-3 dev scale" clause — but the supporting evidence is community-blog tier only, with no primary corroboration.
- PARTIALLY SUPPORTS H1's team-scale clause — same credibility caveat.
- The "42% more lines" and "30-40% fewer test lines" figures are **single-author, single-methodology, unverifiable**. Directionally corroborated across sources (everyone agrees bloc is more verbose); the specific percentages should not be cited as fact.

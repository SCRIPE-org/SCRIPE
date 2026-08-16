# What's new in Riverpod 3.0 (official docs source)
- URL fetched: https://raw.githubusercontent.com/rrousselGit/riverpod/master/website/docs/whats_new.mdx
- Canonical rendered URL: https://riverpod.dev/docs/whats_new — **FETCH FAILED** (returned no output on repeated attempts); retrieved the docs source from the project's own repo instead
- Retrieved: 2026-08-16
- Type: official-docs (first-party, vendor)
- Credibility (1-5): 5 for factual API claims — this is the maintainer's own documentation source file
- Recency: describes the 3.0 line; 3.0.0 shipped 2025-09-10
- Bias: vendor documentation — incentivized to sell the upgrade. Notably it does NOT hide the experimental status of the headline features, which raises its credibility.

## Verbatim quotes

Offline persistence:
> "Offline persistence is a new feature that enables caching a provider locally on the device. Then, when the application is closed and reopened, the provider can be restored from the cache."

Automatic retry:
> "Providers that fail during initialization will automatically retry. The retry is done with an exponential backoff, and the provider will be retried until it succeeds or is disposed."

Ref.mounted:
> "Similar to `BuildContext.mounted`, but for `Ref`."

Testing utilities:
> "New utilities include `ProviderContainer.test`, `NotifierProvider.overrideWithBuild`, `FutureProvider.overrideWithValue`, and `WidgetTester.container`."

**The upgrade warning:**
> "This version contains a few life-cycle changes. Those could break your app in subtle ways. Upgrade carefully."

Recorded from the same document (API unification and lifecycle):
- Removes separate `AutoDisposeNotifier` and `FamilyNotifier` classes in favor of a unified `Notifier`
- Eliminates duplicate `Ref` subclasses, standardizing on a single `Ref`
- Moves legacy providers (`StateProvider`, `ChangeNotifierProvider`) to a separate import "marked as discouraged"
- Disposed Refs and Notifiers now throw if accessed afterward
- Provider errors wrap in `ProviderException`
- Listeners pause when widgets become invisible using `TickerMode`
- Mutations: a new `Mutation` object "to help UIs respond to side-effects like form submissions", addressing cases where callbacks combined with `Ref.read` could dispose providers mid-operation

## Corroborating quote on experimental status
From the WebSearch result set summarising the same official material (recorded as corroboration, lower weight):
> "This feature is experimental and not yet stable. It is usable, but the API may change in breaking ways without a major version bump." (re: offline persistence)

## What this supports / refutes
- SUPPORTS H2's technical premise: v3 delivers genuinely differentiated capability — automatic retry with exponential backoff, `Ref.mounted`, offline persistence, mutations, and a materially better testing story (`ProviderContainer.test`, `overrideWithBuild`).
- **MATERIALLY QUALIFIES H2**: the two headline v3 features most often cited as reasons to choose Riverpod — **offline persistence and mutations — are EXPERIMENTAL**, with the API explicitly permitted to break "without a major version bump." A team that picks Riverpod *because of* offline persistence is building on a surface the maintainer has reserved the right to break in a patch release.
- The maintainer's own warning — "Those could break your app in subtle ways. Upgrade carefully." — corroborates the runtime-not-compile-time nature of the 3.0 migration risk identified in 13.
- Note the `Ref.mounted` addition directly answers reason #6 of the 2023 pro-bloc critique in 19 ("Doesn't support 'mounted'") — that specific criticism is now **obsolete**.

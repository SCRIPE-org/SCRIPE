# Riverpod CHANGELOG — 3.0.0 breaking changes
- URL: https://pub.dev/packages/riverpod/changelog
- Retrieved: 2026-08-16
- Type: package-registry (first-party changelog)
- Credibility (1-5): 5 — authored by the package maintainer, published to the canonical registry
- Recency: 3.0.0 released 2025-09-10; changelog current through 3.4.2 (2026-07-28)
- Bias: maintainer-authored; incentivized to frame breaking changes as improvements, but changelogs are the least-spun first-party artifact available and this one is unusually candid.

## Verbatim quotes — the 3.0.0 breaking-change list

> "**Breaking**: `ChangeNotifierProvider`, `StateProvider` and `StateNotifierProvider` are moved out of `package:hooks_riverpod/hooks_riverpod.dart` to `package:hooks_riverpod/legacy.dart`."

> "**Breaking**: `StateProvider` and `StateNotifierProvider` are moved out of `package:flutter_riverpod/flutter_riverpod.dart` to `package:flutter_riverpod/legacy.dart`."

> "**Breaking**: All providers now use `==` to compare previous/new values and filter updates."

> "**Breaking**: ProviderListenable.addListener is deleted and now internal-only."

> "**Breaking**: ProviderObserver methods have been updated to take a `ProviderObserverContext` parameter."

> "**Breaking**: Removed all `Ref` subclasses (such `FutureProviderRef`). Use `Ref` directly instead."

> "**Breaking**: All ref and notifier methods besides 'mounted' now throw if used after getting disposed."

> "**Breaking**: `AsyncValue.value` now returns `null` during errors."

> "**Breaking**: `Notifier` and variants are now recreated whenever the provider rebuilds."

> "**Breaking**: `StreamProvider` now pauses its `StreamSubscription` when the provider is not actively listened."

> "**Breaking**: A provider is now considered 'paused' if all of its listeners are also paused."

> "**Breaking**: When an asynchronous provider rebuilds, it doesn't immediately stop listening to its previous providers."

## What this supports / refutes
- CONFIRMS Riverpod v3 is stable-released, dated **2025-09-10**.
- QUANTIFIES the migration burden for H2: **12 documented breaking changes** in 3.0.0. Critically, several are *semantic/lifecycle* rather than mechanical — "All providers now use `==` to compare previous/new values", "`AsyncValue.value` now returns `null` during errors", "`Notifier` and variants are now recreated whenever the provider rebuilds", and the pause semantics. These are the class of change that compiles cleanly and fails at runtime. A migration is therefore **not** a find-and-replace.
- CONFIRMS the StateNotifier→Notifier/AsyncNotifier transition: `StateProvider`, `StateNotifierProvider` and `ChangeNotifierProvider` are demoted to a `legacy.dart` import in both flutter_riverpod and hooks_riverpod. `Notifier` is the supported path; `FamilyNotifier`/`AutoDisposeNotifier` are folded into it.
- RELEVANT to a greenfield decision: a team starting fresh on 3.x pays **none** of this migration cost. The breaking-change list is a tax on existing Riverpod 2.x codebases, not on new adopters.

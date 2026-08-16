# Flutter official architecture recommendations (strength-labelled: DI, navigation, state)
- URL: https://docs.flutter.dev/app-architecture/recommendations
- Retrieved: 2026-08-16
- Type: official-docs
- Credibility (1-5): 5 — first-party Flutter guidance, and the only page in this research set that assigns explicit recommendation strengths
- Recency: unknown (no visible date stamp); live as of 2026-08-16
- Bias: Flutter team. Recommendations are deliberately conservative and skew toward SDK-native primitives (`ChangeNotifier`) and packages the team can support.

## Verbatim quotes

**Dependency injection — labelled "Strongly recommend":**

> "Use dependency injection.
>
> Dependency injection prevents your app from having globally accessible objects, which makes your code less error prone. We recommend you use the [provider](https://pub.dev/packages/provider) package to handle dependency injection."

**Navigation — labelled "Recommend":**

> "Use [go_router](https://pub.dev/packages/go_router) for navigation.
>
> Go_router is the preferred way to write 90% of Flutter applications. There are some specific use-cases that go_router doesn't solve, in which case you can use the [Flutter Navigator API](https://docs.flutter.dev/ui/navigation) directly or try other packages found on [pub.dev](https://pub.dev)."

**State management — labelled "Conditional":**

> "Use `ChangeNotifiers` and `Listenables` to handle widget updates.
>
> The `ChangeNotifier` API is part of the Flutter SDK, and is a convenient way to have your widgets observe changes in your ViewModels."

**On state-management package choice generally:**

> "There are many options to handle state-management, and ultimately the decision comes down to personal preference. Read about [our ChangeNotifier recommendation](/get-started/fwe/state-management) or [other popular options](https://docs.flutter.dev/data-and-backend/state-mgmt/options)."

**Networking / HTTP client:** no recommendation with a strength label was found on this page. **FETCH RESULT: ABSENT** — not a failed fetch; the page renders but contains no HTTP-client recommendation.

## What this supports / refutes

This is the single most citable source for Topics 2 and 3.

- SUPPORTS: **"Strongly recommend" DI, with `provider` named** — the strongest label on the page, and note the framing: the *principle* (dependency injection, avoid globally accessible objects) is what is strongly recommended; `provider` is the named implementation. The stated rationale — *"prevents your app from having globally accessible objects"* — is a direct, if implicit, argument against the service-locator model that `get_it` embodies, since a get_it singleton is by construction a globally accessible object.
- SUPPORTS: **go_router is officially "the preferred way to write 90% of Flutter applications."** That is an unusually concrete claim and the cleanest quote available for defending a go_router choice. Note the label is "Recommend", one notch below the "Strongly recommend" on DI — and the sentence explicitly concedes "There are some specific use-cases that go_router doesn't solve."
- SUPPORTS: **there is no official networking recommendation.** Combined with file 31 (package:http has no interceptors, issue closed), this means the dio-vs-http decision is genuinely the team's to make, with no official cover either way. Anyone claiming Flutter "recommends" dio or `package:http` is wrong.
- SUPPORTS: state management is explicitly left to preference — *"ultimately the decision comes down to personal preference"* — with only a "Conditional" nudge toward `ChangeNotifier`. So bloc/Riverpod/ChangeNotifier is not a decision official guidance will settle.
- REFUTES: get_it + injectable as officially endorsed. Not named anywhere on this page.
- REFUTES: Riverpod as officially endorsed for DI. Not named on this page.
- TENSION worth naming honestly: the officially recommended DI package (`provider`, last published 2025-08-19) and the officially conditional state solution (`ChangeNotifier`) are both conservative choices, while the ecosystem's momentum by downloads sits with `riverpod` (3.4.2, 2026-07-28, 2.85M/30d) and `get_it` (1.92M/30d). Official guidance is a strong tiebreaker, not a proof of superiority — and a team already standardized on bloc has a coherent alternative in `RepositoryProvider` (file 39).

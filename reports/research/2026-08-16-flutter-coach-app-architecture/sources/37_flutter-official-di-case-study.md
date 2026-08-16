# Flutter official architecture case study — Dependency Injection
- URL: https://docs.flutter.dev/app-architecture/case-study/dependency-injection
- Retrieved: 2026-08-16
- Type: official-docs
- Credibility (1-5): 5 — first-party Flutter architecture guidance, built around the Compass reference app
- Recency: unknown (no visible date stamp on the fetched render); live as of 2026-08-16
- Bias: Google/Flutter team. Strong incentive to recommend an approach they can support and demonstrate in a reference app. `provider` is maintained by Remi Rousselet (dash-overflow.net), not by Google — so this is not pure self-dealing, but it is a conservative recommendation that favours the Flutter-idiomatic `InheritedWidget` model over service locators.

## Verbatim quotes

**The recommendation, verbatim:**

> "In the Compass app, _dependency injection_ is handled using [`package:provider`](https://pub.dev/packages/provider). Based on their experience building Flutter apps, teams at Google recommend using `package:provider` to implement dependency injection."

**The demonstrated wiring — `MultiProvider` at the app root:**

```dart
runApp(
  MultiProvider(
    providers: [
      Provider(create: (context) => AuthApiClient()),
      Provider(create: (context) => ApiClient()),
      Provider(create: (context) => SharedPreferencesService()),
      ChangeNotifierProvider(
        create: (context) => AuthRepositoryRemote(
          authApiClient: context.read(),
          apiClient: context.read(),
          sharedPreferencesService: context.read(),
        ) as AuthRepository,
      ),
      Provider(create: (context) =>
        DestinationRepositoryRemote(
          apiClient: context.read(),
        ) as DestinationRepository,
      ),
      Provider(create: (context) =>
        ContinentRepositoryRemote(
          apiClient: context.read(),
        ) as ContinentRepository,
      ),
      // In the Compass app, additional service and repository providers live here.
    ],
    child: const MainApp(),
  ),
);
```

**On the visibility boundary between services and repositories:**

> "Services are exposed only so they can immediately be injected into repositories via the `BuildContext.read` method from `provider`, as shown in the preceding snippet."

**On where view models are constructed — note this happens inside the router:**

```dart
GoRoute(
  path: Routes.login,
  builder: (context, state) {
    return LoginScreen(
      viewModel: LoginViewModel(
        authRepository: context.read(),
      ),
    );
  },
),
```

**On keeping injected dependencies private:**

```dart
class HomeViewModel extends ChangeNotifier {
  HomeViewModel({
    required BookingRepository bookingRepository,
    required UserRepository userRepository,
  })  : _bookingRepository = bookingRepository,
        _userRepository = userRepository;

  final BookingRepository _bookingRepository;
  final UserRepository _userRepository;
  // ...
}
```

## What this supports / refutes

- SUPPORTS, unambiguously: **Flutter's official DI answer is `package:provider`, and the quote is attributable to Google teams, not a doc author's preference** — *"Based on their experience building Flutter apps, teams at Google recommend using `package:provider` to implement dependency injection."*
- SUPPORTS: **the officially demonstrated architecture is a three-layer graph wired at the root**: services (API clients, SharedPreferences) → repositories (constructor-injected from `context.read()`) → view models (constructed per route, taking repositories). Services are deliberately *not* exposed to the UI: "Services are exposed only so they can immediately be injected into repositories."
- SUPPORTS: **constructor injection is the actual injection mechanism; `provider` is only the lookup mechanism.** Every example passes dependencies through constructors (`required BookingRepository bookingRepository`) and stores them in private fields. `context.read()` appears only at composition points. This matters more than the package choice: a codebase that does constructor injection can swap provider→get_it→Riverpod with a localized change at the composition root.
- SUPPORTS: **the official pattern composes DI with go_router** — view models are constructed inside `GoRoute.builder` using `context.read()`. So the official DI story and the official navigation story are designed to fit together.
- REFUTES: **`get_it` + `injectable` is not the officially recommended DI approach.** get_it appears nowhere in this guidance. Adopting it is a defensible deviation from official guidance, not an implementation of it — and should be justified explicitly rather than assumed to be "the standard way."
- REFUTES: Riverpod-as-DI as the official answer. Also absent from this page.
- IMPORTANT COUNTERWEIGHT (from file 20): **`provider` 6.1.5+1 was published 2025-08-19 — roughly 12 months before retrieval.** The officially recommended DI package is itself on a slow release cadence. It is mature and stable rather than stalled (10,996 likes, 1.09M downloads/30d, Flutter Favorite), but "official" here does not mean "most actively developed."
- SCALING CAVEAT the page does not address: this snippet shows six providers. At 20+ features the `MultiProvider` list becomes a long flat root list, and `context.read<T>()` still throws a **runtime** `ProviderNotFoundException` if `T` was never registered — the same class of failure as get_it's runtime lookup error. The page offers no guidance on scoping, lazy construction of expensive services, or feature-module composition.

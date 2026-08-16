# go_router official docs — redirection, type-safe routes, deep linking (doc sources from flutter/packages)
- URL: https://raw.githubusercontent.com/flutter/packages/main/packages/go_router/doc/redirection.md
  https://raw.githubusercontent.com/flutter/packages/main/packages/go_router/doc/type-safe-routes.md
  https://raw.githubusercontent.com/flutter/packages/main/packages/go_router/doc/deep-linking.md
  (rendered as https://pub.dev/documentation/go_router/latest/topics/Redirection-topic.html etc.)
  plus https://raw.githubusercontent.com/flutter/packages/main/packages/go_router/lib/src/router.dart
- Retrieved: 2026-08-16
- Type: official-docs (first-party doc sources) + github (library source)
- Credibility (1-5): 5 — the doc markdown that pub.dev renders, straight from the Flutter monorepo
- Recency: `main` branch as of 2026-08-16, i.e. the go_router 17.5.0 line
- Bias: first-party; documents the happy path and omits known bug surface (see file 34 for the counterweight).

## Verbatim quotes

**`doc/redirection.md`, in full:**

> "Redirection changes the location to a new one based on application state. For
> example, redirection can be used to display a sign-in screen if the user is not
> logged in.
>
> A redirect is a callback of the type
> [GoRouterRedirect](https://pub.dev/documentation/go_router/latest/go_router/GoRouterRedirect.html).
> To change incoming location based on some application state, add a callback to
> either the GoRouter or GoRoute constructor:"

```dart
redirect: (BuildContext context, GoRouterState state) {
  if (!AuthState.of(context).isSignedIn) {
    return '/signin';
  } else {
    return null;
  }   
},
```

> "To display the intended route without redirecting, return `null` or the original
> route path.
>
> ## Top-level vs route-level redirection
> There are two types of redirection:
>
> - Top-level redirection: Defined on the `GoRouter` constructor. Called before
>   any navigation event.
> - Route-level redirection: Defined on the `GoRoute`
>   constructor. Called when a navigation event is about to display the route.
>
> ## Considerations
> - You can specify a `redirectLimit` to configure the maximum number of redirects
>   that are expected to occur in your app. By default, this value is set to 5.
>   GoRouter will display the error screen if this redirect limit is exceeded"

**`refreshListenable` — verified present in the API surface, `lib/src/router.dart`:**

```dart
  factory GoRouter({
    required List<RouteBase> routes,
    OnEnter? onEnter,
    Codec<Object?, Object?>? extraCodec,
    GoExceptionHandler? onException,
    GoRouterPageBuilder? errorPageBuilder,
    GoRouterWidgetBuilder? errorBuilder,
    GoRouterRedirect? redirect,
    int redirectLimit = 5,
    Listenable? refreshListenable,
    bool routerNeglect = false,
    String? initialLocation,
    ...
```

It is a `Listenable?` parameter present on both the `GoRouter(...)` factory and the `GoRouter.routingConfig(...)` constructor.

**IMPORTANT — FETCH LIMITATION:** `doc/redirection.md` contains **no** `refreshListenable` prose and **no** code example combining `redirect` with `refreshListenable`. The commonly cited "canonical `redirect` + `refreshListenable` auth pattern" does **not** appear verbatim in go_router's own redirection doc. What is verifiable is: (a) the `redirect` example above, and (b) that `refreshListenable` is a `Listenable?` constructor parameter. Any composed pattern beyond that is inference, not quotation.

**`doc/deep-linking.md`, in full:**

> "When a deep link is received from the platform, GoRouter will display the
> configured screen based on the URL path. To configure your Android or iOS app
> for deep linking, see the [Deep
> linking](https://docs.flutter.dev/development/ui/navigation/deep-linking)
> documentation at flutter.dev."

**`doc/type-safe-routes.md`:**

> "Instead of using URL strings to navigate, go_router supports
> type-safe routes using the go_router_builder package."

```yaml
dev_dependencies:
  go_router_builder: any
  build_runner: any
  build_verify: any
```

```dart
@TypedGoRoute<HomeScreenRoute>(
    path: '/',
    routes: [
      TypedGoRoute<SongRoute>(
        path: 'song/:id',
      )
    ]
)
@immutable
class HomeScreenRoute extends GoRouteData with _$HomeScreenRoute {
  @override
  Widget build(BuildContext context, GoRouterState state) {
    return const HomeScreen();
  }
}
```

```
TextButton(
  onPressed: () {
    const SongRoute(id: 2).go(context);
  },
  child: const Text('Go to song 2'),
),
```

## What this supports / refutes

- SUPPORTS: **the auth-guard idiom in go_router is `redirect`, not a guard class.** A single callback returning a path or `null`. Two tiers: top-level (`GoRouter`) runs before any navigation event; route-level (`GoRoute`) runs when that route is about to display. For a coach app, the top-level redirect is where "not signed in → /signin" belongs.
- SUPPORTS: **`refreshListenable` exists and is typed `Listenable?`** — so any `ChangeNotifier` (or a `Listenable` adapter over an auth `Stream`, e.g. fresh_dio's `authenticationStatus`) can be wired to re-run redirects when auth state flips. This is the join point between the networking layer's auth status and the router.
- SUPPORTS: **`redirectLimit` defaults to 5** and exceeding it shows the error screen. This is the failure mode when a redirect rule is written non-idempotently (a classic: redirecting to `/signin` while `/signin` itself is also guarded). Worth an explicit test.
- SUPPORTS: **go_router deliberately does not own platform deep-link configuration** — it defers to docs.flutter.dev. Consistent with file 21.
- SUPPORTS: **type-safe routes are documented as a first-party feature**, via `go_router_builder` + `build_runner` + `build_verify`. Note the doc pins `any` versions in its example, which is not production advice.
- REFUTES / CORRECTS the brief's premise: **there is no verbatim canonical `redirect` + `refreshListenable` combined example in go_router's official redirection documentation.** Do not cite one. The two pieces are documented separately; the composition is community convention.
- NOT VERIFIED: the `GoRouterRedirect` typedef's full signature page, the `refreshListenable` dartdoc comment (the constructor parameter has no adjacent doc comment in the retrieved region), and whether async redirects (`FutureOr<String?>`) are officially supported.

# auto_route — pub.dev page + GitHub repo/contributor metadata (bus-factor and cadence)
- URL: https://pub.dev/packages/auto_route
  https://api.github.com/repos/Milad-Akarie/auto_route_library
  https://api.github.com/repos/Milad-Akarie/auto_route_library/commits
  https://api.github.com/repos/Milad-Akarie/auto_route_library/contributors
- Retrieved: 2026-08-16
- Type: package-registry + github (API)
- Credibility (1-5): 5 — registry and repo metadata are machine-generated; contributor counts come straight from the API
- Recency: 11.1.0 published 2025-12-16T17:41:04Z (~8 months before retrieval); last push to default branch 2026-06-13T12:05:36Z (~2 months)
- Bias: none on the metadata. README quotes are maintainer marketing.

## Verbatim quotes

pub.dev metadata:

> - **Current Version:** 11.1.0
> - **Published:** 8 months ago (2025-12-16T17:41:04.571709Z via API)
> - **Likes:** 3.4k (3,406 via API)
> - **Pub Points:** 150 (of 160)
> - **Downloads:** 332k (332,357 / 30 days via API)
> - **Publisher:** codeness.ly (verified publisher)
> - **Repository:** https://github.com/Milad-Akarie/auto_route_library
> - **License:** MIT

Package description (pubspec, via pub.dev API):

> "AutoRoute is a declarative routing solution, where everything needed for navigation is automatically generated for you."

README on typed routes:

> "A `PageRouteInfo` object will be generated for every declared **AutoRoute**. These objects hold strongly-typed page arguments which are extracted from the page's default constructor."

README on guards: developers extend `AutoRouteGuard` and implement `onNavigation()` to control navigation flow. Routes are declared with `@RoutePage()` annotations on widgets and configured in an `@AutoRouterConfig` class extending `RootStackRouter`.

**GitHub repo metadata:**

```
stars: 1751  open_issues: 262  pushed_at: 2026-06-13T12:05:36Z  archived: False
```

**Six most recent commits on the default branch — every one by the same person:**

```
2026-06-13T12:03:41Z | milad | update analyzer constraints to support versions >=10.0.0 <14.0.0
2026-06-13T11:52:25Z | milad | chore(example): update ephemeral build configuration files
2026-02-13T10:50:14Z | milad | refactor: improve code formatting and readability across multiple files
2025-12-16T17:40:42Z | milad | chore: update to version 11.1.0 with .named constructor, add .pubignore, and upd
2025-12-16T17:16:54Z | milad | refactor(tabs): remove animatePageTransition in favor of duration
2025-12-16T16:54:08Z | milad | test: add unit tests for auto_route annotations and RouteMatcher.buildPathTo
```

**Top contributors by commit count:**

```
Milad-Akarie contributions: 596
jtdLab       contributions: 12
Garzas       contributions: 12
nateshmbhat  contributions: 8
lrsvmb       contributions: 8
SametSahin10 contributions: 7
```

## What this supports / refutes

- SUPPORTS, decisively: **auto_route has a bus factor of one.** 596 commits from `Milad-Akarie`; the next-highest contributor has 12 — a ~50:1 ratio. All six most recent commits are by the same person. This is the single-maintainer risk the brief asked about, and it is confirmed by primary data, not rumour.
- SUPPORTS: **release cadence has slowed materially.** Last release 11.1.0 on 2025-12-16 — 8 months before retrieval. Compare go_router 17.5.0 six days before retrieval. The most recent commit (2026-06-13) is an *analyzer constraint bump*, i.e. keep-the-lights-on maintenance rather than feature work.
- SUPPORTS: **262 open issues against 332k downloads/30d.** go_router carries 292 open issues against 3.72M downloads/30d — roughly 11x the usage for a comparable backlog. Interpret with care (different triage cultures, and flutter/flutter has dedicated triage), but the direction is unfavourable to auto_route.
- SUPPORTS: **auto_route's differentiators are real**: (a) generated `PageRouteInfo` objects give strongly-typed arguments extracted from the page constructor *by default*, with no separate builder package; (b) `AutoRouteGuard` with `onNavigation()` is a first-class, per-route guard object rather than go_router's single string-returning `redirect` callback. Teams that want composable guard classes rather than one big redirect switch genuinely prefer this model.
- SUPPORTS: **auto_route's codegen is mandatory, not optional.** `@RoutePage()` + `@AutoRouterConfig` + build_runner is the only way to use it. go_router's codegen (go_router_builder) is opt-in. So auto_route imposes build_runner on every route change unconditionally.
- REFUTES: any claim auto_route is abandoned — `archived: False`, commits as recent as 2026-06-13, 1,751 stars, still 332k downloads/30d.
- NET RISK CALL for a multi-year production coach app: auto_route's guard/typed-route ergonomics are better out of the box, but you are betting the app's navigation layer on one unpaid individual, with an 8-month release gap already on the record, against a Flutter-team-owned alternative with 11x the usage. For an app expected to live years, that is the harder bet to defend.

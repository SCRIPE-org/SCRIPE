# go_router — pub.dev page + README (ownership, feature-complete status, breaking-change history)
- URL: https://pub.dev/packages/go_router and https://raw.githubusercontent.com/flutter/packages/main/packages/go_router/README.md
- Retrieved: 2026-08-16
- Type: package-registry + github (raw README from flutter/packages, `main`)
- Credibility (1-5): 5 — first-party Flutter team package, README from the monorepo itself
- Recency: 17.5.0 published 2026-08-10T15:53:24Z — six days before retrieval; README from `main` on 2026-08-16
- Bias: Flutter-team-authored. Incentive to present the package as stable and sufficient. The "feature-complete" framing can read as either maturity or as a soft freeze — the README does not disambiguate.

## Verbatim quotes

pub.dev metadata:

> **Current Version:** 17.5.0
> **Published:** 6 days ago (2026-08-10T15:53:24.181590Z via API)
> **Publisher:** flutter.dev (verified publisher)
> **Likes:** 5.7k (5,765 via API)
> **Pub Points:** 150 (of 160)
> **Downloads:** 3.72M (3,724,260 / 30 days via API)
> **Repository:** https://github.com/flutter/packages/tree/main/packages/go_router
> pub.dev tags include `is:flutter-favorite`.

README opening:

> "A declarative routing package for Flutter that uses the Router API to provide a
> convenient, url-based API for navigating between different screens. You can
> define URL patterns, navigate using a URL, handle deep links, and a number of
> other navigation-related scenarios."

README features list, verbatim:

> - "Parsing path and query parameters using a template syntax (for example, "user/:id')"
> - "Displaying multiple screens for a destination (sub-routes)"
> - "Redirection support - you can re-route the user to a different URL based on
>   application state, for example to a sign-in when the user is not
>   authenticated"
> - "Support for multiple Navigators via ShellRoute -
>   you can display an inner Navigator that displays its own pages based on the
>   matched route. For example, to display a BottomNavigationBar that stays
>   visible at the bottom of the screen"
> - "Support for both Material and Cupertino apps"
> - "Backwards-compatibility with Navigator API"

**README "Roadmap" section — the single most important governance quote:**

> "## Roadmap
>
> This package is considered feature-complete.  The Flutter team's primary focus will be on
> addressing bug fixes and ensuring stability.  While active feature development is not currently
> planned, we still welcome and encourage community contributions to expand the package's
> functionality."

**README "Triage" section — confirms issues live in flutter/flutter, not flutter/packages:**

> "See the [GitHub issues](https://github.com/flutter/flutter/issues?q=is%3Aissue+is%3Aopen+sort%3Aupdated-asc+label%3A"p%3A%20go_router")
> for all Go Router issues.
>
> The project follows the same priority system as flutter framework."

**README "Migration Guides" section — verbatim list of major-version breaking changes:**

> - "Migrating to 17.0.0", "Migrating to 16.0.0", "Migrating to 15.0.0", "Migrating to 14.0.0",
>   "Migrating to 13.0.0", "Migrating to 12.0.0", "Migrating to 11.0.0", "Migrating to 10.0.0",
>   "Migrating to 9.0.0", "Migrating to 8.0.0", "Migrating to 7.0.0", "Migrating to 6.0.0",
>   "Migrating to 5.1.2", "Migrating to 5.0", "Migrating to 4.0", "Migrating to 3.0",
>   "Migrating to 2.5", "Migrating to 2.0"

pub.dev API also reports `num_versions: 251` for go_router.

## What this supports / refutes

- SUPPORTS: **go_router is unambiguously maintained by the Flutter team.** Verified publisher `flutter.dev`, source lives in `flutter/packages`, issues triaged in `flutter/flutter` under the framework's own P0–P3 priority system. This is the strongest institutional-backing argument available for any Flutter routing package.
- SUPPORTS: **it is actively released** — 17.5.0 six days before retrieval.
- SUPPORTS (and this is the honest counterweight): **go_router has an enormous breaking-change history.** 18 published migration guides across major versions 2.0 → 17.0, and 251 total versions. A team on a multi-year app should budget for periodic router migrations. This is a real, quantified cost, not a vibe.
- SUPPORTS: **"This package is considered feature-complete... active feature development is not currently planned."** Read this carefully. It means: if go_router does not do what your nested-navigation design needs today, the Flutter team is not planning to build it — you will be contributing it yourself or working around it. It also means the API should stop churning, which cuts the other way in your favour.
- SUPPORTS: `ShellRoute` is the sanctioned mechanism for a persistent `BottomNavigationBar` — directly relevant to a coach app with a tab shell.
- REFUTES: any claim that go_router is abandoned or unmaintained. Bug-fix cadence is high; only the *feature* roadmap is frozen.
- CAVEAT: 150/160 pub points, not 160. I did not retrieve the specific deductions, so make no claim about why.

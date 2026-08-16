# go_router_builder — type-safe routes for go_router (status and adoption)
- URL: https://pub.dev/packages/go_router_builder
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5 — registry page; first-party `flutter.dev` publisher
- Recency: 4.4.0 published 2026-07-21T22:57:20Z (~26 days before retrieval)
- Bias: first-party; README advocates its own codegen.

## Verbatim quotes

> "go_router_builder 4.4.0" published "25 days ago"
> - "298 likes"
> - "150 points"
> - "282k downloads" (281,585 / 30 days via pub.dev API)
> **Publisher:** "flutter.dev" (verified publisher)
> **License:** "BSD-3-Clause"

Package description (pubspec, via pub.dev API):

> "A builder that supports generated strongly-typed route helpers for package:go_router"

README rationale:

> "Dart's type system allows mistakes to be caught at compile-time instead of run-time."

**Stability status, as rendered:** "No explicit experimental or beta designations appear in the documentation. The package is presented as production-ready with a migration guide available for version 4.0.0."

Recommendation status from go_router's own `doc/type-safe-routes.md` (see file 33):

> "Instead of using URL strings to navigate, go_router supports
> type-safe routes using the go_router_builder package."

## What this supports / refutes

- SUPPORTS: **go_router_builder is first-party, current, and not marked experimental.** Published by `flutter.dev`, 4.4.0 shipped ~26 days before retrieval, and go_router's own documentation names it as *the* way to get type-safe routes.
- SUPPORTS: **it is genuinely recommended, not merely tolerated.** The type-safe-routes topic is one of go_router's twelve documented topics and it points only at this package.
- SUPPORTS (adoption reality check): **281,585 downloads/30d against go_router's 3,724,260 = ~7.6% attach rate**, and only 298 likes vs go_router's 5,765. So while it is officially blessed, the large majority of go_router users do **not** adopt it. Read that as: the benefit is real but the build_runner tax is enough that most teams skip it.
- KEY TRADE-OFF for a coach app: adopting go_router_builder means you inherit go_router's institutional backing *and* auto_route's main ergonomic advantage (compile-time-checked route arguments) — at the cost of build_runner, which auto_route would have imposed anyway. This combination substantially weakens the strongest argument for auto_route.
- CAVEAT: 150/160 pub points; no `is:wasm-ready` tag (unlike go_router itself). I did not retrieve the point deductions, so no claim about cause. Irrelevant for a mobile coach app, relevant if web is ever a target.
- NOT VERIFIED: whether `go_router_builder` supports every go_router feature (notably `StatefulShellRoute` branches) with full type safety. Do not assume parity.

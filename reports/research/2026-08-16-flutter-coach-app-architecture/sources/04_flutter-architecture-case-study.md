# Architecture case study (Flutter / Compass app)
- URL: https://docs.flutter.dev/app-architecture/case-study
- Retrieved: 2026-08-16
- Type: official-docs
- Credibility (1-5): 5 — first-party; the reference implementation of the recommended architecture
- Recency: unknown (no visible publish date; live as of 2026-08-16)
- Bias: Flutter team; the sample is built to demonstrate the guide, so it will naturally use SDK-native primitives.

## Verbatim quotes

On the sample app:
> "an app that helps users build and book itineraries for trips. It's a robust sample application with many features, routes, and screens. The app communicates with an HTTP server, has development and production environments, includes brand-specific styling, and contains high test coverage."

Source: https://github.com/flutter/samples/tree/main/compass_app

On dependency injection:
> "How to implement [Dependency Injection](/app-architecture/case-study/dependency-injection) using `package:provider`"

**THE KEY PACKAGE-AGNOSTICISM QUOTE:**

> "The UI of this app leans heavily on view models and `ChangeNotifier`, but it could've easily been written with streams, or with other libraries such as [`riverpod`](https://pub.dev/packages/riverpod), [`flutter_bloc`](https://pub.dev/packages/flutter_bloc), and [`signals`](https://pub.dev/packages/signals)."

> "Regardless of how you answer these questions, the principles in this guide will help you write scalable Flutter apps."

## What this supports / refutes
- DECISIVELY SUPPORTS H3: the Flutter team states in its own reference implementation that the architecture "could've easily been written with ... `riverpod`, `flutter_bloc`, and `signals`" — an explicit, by-name statement that the recommended architecture is state-management-package-agnostic, and that both candidate packages in this investigation are acceptable substrates.
- SUPPORTS H3: "Regardless of how you answer these questions, the principles in this guide will help you write scalable Flutter apps" — the principles, not the package, are what the team claims delivers scalability.
- NEUTRAL on H1/H2: the Flutter team names riverpod and flutter_bloc side by side, in that order, without ranking them.

# Architecture recommendations and resources (Flutter)
- URL: https://docs.flutter.dev/app-architecture/recommendations
- Retrieved: 2026-08-16
- Type: official-docs
- Credibility (1-5): 5 — first-party; this is the single most explicit, prioritized statement of Flutter team recommendations
- Recency: unknown (no visible publish date; live as of 2026-08-16)
- Bias: Flutter team; note it recommends `provider` (a package maintained by Remi Rousselet, who also maintains Riverpod) for DI, and go_router (a Flutter-team-maintained package).

## Verbatim quotes

Separation of concerns:

> "Use clearly defined data and UI layers." — **Strongly recommend** — "Separation of concerns is the most important architectural principle. The data layer exposes application data to the rest of the app, and contains most of the business logic in your application. The UI layer displays application data and listens for user events from users. The UI layer contains separate classes for UI logic and widgets."

> "Use the repository pattern in the data layer." — **Strongly recommend** — "The repository pattern is a software design pattern that isolates the data access logic from the rest of the application. It creates an abstraction layer between the application's business logic and the underlying data storage mechanisms (databases, APIs, file systems, etc.). In practice, this means creating Repository classes and Service classes."

> "Use ViewModels and Views in the UI layer. (MVVM)" — **Strongly recommend** — "Separation of concerns is the most important architectural principle. This particular separation makes your code much less error prone because your widgets remain 'dumb'."

**THE KEY PACKAGE-AGNOSTICISM QUOTE:**

> "Use `ChangeNotifiers` and `Listenables` to handle widget updates." — **Conditional** — "The `ChangeNotifier` API is part of the Flutter SDK, and is a convenient way to have your widgets observe changes in your ViewModels. There are many options to handle state-management, and ultimately the decision comes down to personal preference."

> "Do not put logic in widgets." — **Strongly recommend** — "Logic should be encapsulated in methods on the ViewModel."

> "Use a domain layer." — **Conditional** — "A domain layer is only needed if your application has exceeding complex logic that crowds your ViewModels, or if you find yourself repeating logic in ViewModels."

Handling data:

> "Use unidirectional data flow." — **Strongly recommend** — "Data updates should only flow from the data layer to the UI layer."

> "Use `Commands` to handle events from user interaction." — **Recommend** — "Commands prevent rendering errors in your app, and standardize how the UI layer sends events to the data layer."

> "Use immutable data models." — **Strongly recommend** — "Immutable data is crucial in ensuring that any necessary changes occur only in the proper place, usually the data or domain layer."

> "Use freezed or built_value to generate immutable data models." — **Recommend**

> "Create separate API models and domain models." — **Conditional** — "Using separate models adds verbosity, but prevents complexity in ViewModels and use-cases. Use in large apps."

App structure:

> "Use dependency injection." — **Strongly recommend** — "Dependency injection prevents your app from having globally accessible objects, which makes your code less error prone. We recommend you use the [provider](https://pub.dev/packages/provider) package to handle dependency injection."

> "Use [go_router](https://pub.dev/packages/go_router) for navigation." — **Recommend** — "Go_router is the preferred way to write 90% of Flutter applications."

> "Use standardized naming conventions for classes, files and directories." — **Recommend** — "For clarity, we recommend naming classes for the architectural component they represent (e.g., HomeViewModel, HomeScreen, UserRepository, ClientApiService)."

> "Use abstract repository classes" — **Strongly recommend** — "Repository classes are the sources of truth for all data in your app, and facilitate communication with external APIs. Creating abstract repository classes allows you to create different implementations, which can be used for different app environments."

Testing:

> "Test architectural components separately, and together." — **Strongly recommend** — "Write unit tests for every service, repository and ViewModel class. Write widget tests for views."

> "Make fakes for testing (and write code that takes advantage of fakes.)" — **Strongly recommend**

## What this supports / refutes
- DECISIVELY SUPPORTS H3: MVVM ("Use ViewModels and Views in the UI layer. (MVVM)") and the repository pattern are both **Strongly recommend** — the highest priority tier. Layer separation, unidirectional data flow, immutable models, DI, and abstract repositories are also Strongly recommend.
- DECISIVELY SUPPORTS H3 (agnosticism): state management is the ONLY item in this table downgraded to **Conditional** with the explicit words "There are many options to handle state-management, and ultimately the decision comes down to personal preference." The Flutter team ranks the architecture as mandatory and the state-management package as taste. This is the strongest single piece of evidence in the entire investigation.
- REFUTES the framing of both H1 and H2 as primary decisions: the officially-highest-priority items (layers, repository, MVVM, unidirectional flow, DI, immutability, testing) are orthogonal to the bloc-vs-riverpod choice.
- NOTE for H2: the Flutter team recommends `provider` for DI — not Riverpod, not bloc — even though `provider` is by the same author as Riverpod.

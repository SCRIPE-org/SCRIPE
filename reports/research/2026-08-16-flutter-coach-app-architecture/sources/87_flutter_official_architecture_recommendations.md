# Architecture recommendations (official Flutter docs) — the graded recommendation table
- URL: https://docs.flutter.dev/app-architecture/recommendations
- Retrieved: 2026-08-16
- Type: official-docs
- Credibility (1-5): 5 — first-party, and it is the one page that assigns explicit strength labels ("Strongly recommend" / "Recommend" / "Conditional") to each practice
- Recency: Page last updated 2026-05-05 (Flutter 3.44.7)
- Bias: Flutter team; recommends first-party-adjacent packages (provider, go_router) over competitors (riverpod, bloc, auto_route) without comparative evidence.

## Verbatim quotes

**THE KEY ONE — "Use a domain layer." — labelled Conditional:**
> "A domain layer is only needed if your application has exceeding complex logic that crowds your ViewModels, or if you find yourself repeating logic in ViewModels. In very large apps, use-cases are useful, but in most apps they add unnecessary overhead. Use in apps with complex logic requirements."

**"Use clearly defined data and UI layers." — Strongly recommend**
> "Separation of concerns is the most important architectural principle. The data layer exposes application data to the rest of the app, and contains most of the business logic in your application. The UI layer displays application data and listens for user events from users. The UI layer contains separate classes for UI logic and widgets."

**"Use the repository pattern in the data layer." — Strongly recommend**
> "The repository pattern is a software design pattern that isolates the data access logic from the rest of the application. It creates an abstraction layer between the application's business logic and the underlying data storage mechanisms (databases, APIs, file systems, etc.). In practice, this means creating Repository classes and Service classes."

**"Use ViewModels and Views in the UI layer. (MVVM)" — Strongly recommend**
> "Separation of concerns is the most important architectural principle. This particular separation makes your code much less error prone because your widgets remain "dumb"."

**"Use `ChangeNotifiers` and `Listenables` to handle widget updates." — Conditional**
> "The `ChangeNotifier` API is part of the Flutter SDK, and is a convenient way to have your widgets observe changes in your ViewModels. There are many options to handle state-management, and ultimately the decision comes down to personal preference."

**"Do not put logic in widgets." — Strongly recommend**
> "Logic should be encapsulated in methods on the ViewModel. The only logic a view should contain is: Simple if-statements to show and hide widgets based on a flag or nullable field in the ViewModel; Animation logic that relies on the widget to calculate; Layout logic based on device information, like screen size or orientation; Simple routing logic"

**"Use unidirectional data flow." — Strongly recommend**
> "Data updates should only flow from the data layer to the UI layer. Interactions in the UI layer are sent to the data layer where they're processed."

**"Use `Commands` to handle events from user interaction." — Recommend**
> "Commands prevent rendering errors in your app, and standardize how the UI layer sends events to the data layer."

**"Use immutable data models." — Strongly recommend**
> "Immutable data is crucial in ensuring that any necessary changes occur only in the proper place, usually the data or domain layer. Because immutable objects can't be modified after creation, you must create a new instance to reflect changes. This process prevents accidental updates in the UI layer and supports a clear, unidirectional data flow."

**"Use freezed or built_value to generate immutable data models." — Recommend**
> "You can use packages to help generate useful functionality in your data models, freezed or built_value. These can generate common model methods like JSON ser/des, deep equality checking and copy methods. These code generation packages can add significant build time to your applications if you have a lot of models."

**"Create separate API models and domain models." — Conditional**
> "Using separate models adds verbosity, but prevents complexity in ViewModels and use-cases. Use in large apps."

**"Use dependency injection." — Strongly recommend**
> "Dependency injection prevents your app from having globally accessible objects, which makes your code less error prone. We recommend you use the provider package to handle dependency injection."

**"Use go_router for navigation." — Recommend**
> "Go_router is the preferred way to write 90% of Flutter applications. There are some specific use-cases that go_router doesn't solve, in which case you can use the Flutter Navigator API directly or try other packages found on pub.dev."

**"Use abstract repository classes" — Strongly recommend**
> "Repository classes are the sources of truth for all data in your app, and facilitate communication with external APIs. Creating abstract repository classes allows you to create different implementations, which can be used for different app environments, such as "development" and "staging"."

**"Test architectural components separately, and together." — Strongly recommend**
> "Write unit tests for every service, repository and ViewModel class. These tests should test the logic of every method individually. Write widget tests for views. Testing routing and dependency injection are particularly important."

**"Make fakes for testing (and write code that takes advantage of fakes.)" — Strongly recommend**
> "Fakes aren't concerned with the inner workings of any given method as much as they're concerned with inputs and outputs. If you have this in mind while writing application code, you're forced to write modular, lightweight functions and classes with well defined inputs and outputs."

## What this supports / refutes

- **REFUTES full Clean Architecture at MVP scale, in the Flutter team's own words**: "in most apps they add unnecessary overhead." This is the single strongest official citation against usecase-per-operation.
- SUPPORTS: separate API models vs domain models is also "Conditional — Use in large apps", so DTO/entity duplication is likewise not baseline advice.
- SUPPORTS: fakes over mocks is the officially "Strongly recommend"ed test double strategy — relevant to the mocktail-vs-fakes decision.
- SUPPORTS: abstract repository classes ARE "Strongly recommend" — so the interface/abstraction part of Clean Architecture survives even when use-cases do not.
- SUPPORTS: state management is explicitly declared a preference call ("ultimately the decision comes down to personal preference"), so bloc/riverpod/provider is not an architecture-correctness question per official docs.

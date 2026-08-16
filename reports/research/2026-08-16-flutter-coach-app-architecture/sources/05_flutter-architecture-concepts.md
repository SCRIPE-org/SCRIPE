# Architecture concepts (Flutter)
- URL: https://docs.flutter.dev/app-architecture/concepts
- Retrieved: 2026-08-16
- Type: official-docs
- Credibility (1-5): 5 — first-party
- Recency: unknown (no visible publish date; live as of 2026-08-16)
- Bias: Flutter team.

## Verbatim quotes

> "Layered architecture is a software design pattern that organizes an application into distinct layers, each with specific roles and responsibilities. Typically, applications are separated into 2 to 3 layers, depending on complexity."

> "These are called 'layers' because each layer can only communicate with the layers directly below or above it. The UI layer shouldn't know that the data layer exists, and vice versa."

> "Separation-of-concerns is a core principle in app development that promotes modularity and maintainability by dividing an application's functionality into distinct, self-contained units. From a high-level, this means separating your UI logic from your business logic. This is often described as _layered_ architecture."

The three layers described:
> UI layer — "Displays data to the user that is exposed by the business logic layer, and handles user interaction."
> Logic layer — "Implements core business logic, and facilitates interaction between the data layer and UI layer."
> Data layer — "Manages interactions with data sources, such as databases or platform plugins."

## Negative finding (recorded honestly)
A targeted extraction for statements about state management packages, package-agnosticism, the phrase "this guide does not", and MVVM on THIS page returned **nothing** — the concepts page does not mention MVVM or any state-management package. Those appear on /guide, /recommendations and /case-study instead (see 02, 03, 04).

## What this supports / refutes
- SUPPORTS H3: the foundational concept the Flutter team teaches is layering with strict adjacency ("each layer can only communicate with the layers directly below or above it"), which is a package-independent constraint.
- Supplies the "2 to 3 layers" framing that makes the domain layer optional (consistent with the Conditional rating for a domain layer in 03).

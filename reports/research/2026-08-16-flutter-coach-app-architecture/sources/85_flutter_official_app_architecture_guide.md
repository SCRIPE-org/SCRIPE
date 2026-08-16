# Guide to app architecture (official Flutter docs)
- URL: https://docs.flutter.dev/app-architecture/guide
- Retrieved: 2026-08-16
- Type: official-docs
- Credibility (1-5): 5 — first-party Flutter team documentation, the canonical architecture guidance
- Recency: Page last updated 2026-05-05 (Flutter version referenced: 3.44.7)
- Bias: Flutter team incentive to promote its own recommended patterns (MVVM + repository) and its own packages (provider, go_router). Not a neutral survey of all architectures.

## Verbatim quotes

On the domain layer being optional:
> "As your app grows and adds features, you might need to abstract away logic that adds too much complexity to your view models... This layer is **optional** because not all applications or features within an application have these requirements."

On when use-cases are justified:
> "Use-cases are primarily used to encapsulate business logic that would otherwise live in the view model and meets one or more of the following conditions:
> 1. Requires merging data from multiple repositories
> 2. Is exceedingly complex
> 3. The logic will be reused by different view models"

On when to introduce them:
> "A good approach is to add use-cases only when needed."

Structural components named on the page:
- UI Layer: Views (widget compositions), View models (logic and state management)
- Data Layer: Repositories (source of truth, transform raw data into domain models), Services (wrap API endpoints, hold no state)
- Optional Domain Layer: Use-cases/Interactors (encapsulate complex business logic)

## What this supports / refutes

- SUPPORTS: The official Flutter position is MVVM + repository pattern, NOT textbook Clean Architecture. The domain/use-case layer is explicitly labelled **optional**.
- REFUTES: The common "every operation gets a UseCase class" Clean Architecture convention. Official guidance is "add use-cases only when needed" with three specific triggering conditions (multi-repository merge, exceeding complexity, reuse across view models).
- NOTE / LIMITATION: This specific page does NOT contain a directory tree. The concrete folder layout lives on the case-study page (see source 86). Recorded here to avoid over-claiming.

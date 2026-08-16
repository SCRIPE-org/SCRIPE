# Is full Clean Architecture overkill for an MVP with 1-3 devs? — steel-manned both sides
- URL: https://ottomancoder.medium.com/flutter-clean-architecture-what-actually-works-in-production-not-just-tutorials-627bfaadddae
- URL: https://dev.to/techwithsam/clean-architecture-in-flutter-2026-practical-implementation-guide-1dfb
- URL: https://www.telusdigital.com/insights/digital-experience/article/starting-a-flutter-app-our-comprehensive-guide-for-large-team-collaboration
- URL: https://touchlane.com/architecting-large-scale-flutter-apps-best-practices-from-the-field/
- Retrieved: 2026-08-16
- Type: community-blog ×2, vendor-blog ×2
- Credibility (1-5): 3 (Medium, named author, concrete claims), 3 (DEV, named author), 4 (TELUS Digital — named Senior Staff Software Engineer at a large company, real large-team context), 3 (Touchlane consultancy)
- Recency: ottomancoder **Jun 4, 2026**; dev.to **May 8, 2026**; TELUS **April 24, 2025**; Touchlane **July 22, 2025**
- Bias: all four have visibility/marketing incentives. The two consultancies (TELUS, Touchlane) benefit from complexity appearing manageable-with-expertise. The two individual authors benefit from engagement, which on this topic cuts *both* ways.

## Verbatim quotes — AGAINST full Clean Architecture at MVP scale

**Muhammad Usman (Medium, Jun 4 2026):**
> "full clean architecture is overkill for a lot of work"

> "if the app will have fewer than ten screens and one developer is maintaining it, skip use cases"

and just "call the repository from the BLoC".

> "If you are exploring whether an idea works, put everything in one file if you want."

**The asymmetric-cost argument — the strongest single point on this side:**
> "The cost of adding them retroactively is low. The cost of writing them upfront for an app that might not survive its first month of user feedback is high."

**Samuel Adekunle (DEV, May 8 2026) — conceding the same point:**
> "Add use-cases only when needed - not for every feature. Unnecessary use-cases add boilerplate and cognitive load without benefit."

> "A small solo project might not need a domain layer at all."

## Verbatim quotes — FOR Clean Architecture

**Samuel Adekunle (DEV, May 8 2026):**
> "UI changes don't break business logic. You can swap Firebase for Supabase with minimal pain. Testing becomes actually enjoyable."

> "New developers can be onboarded in days instead of weeks"

Proposed structure:
```
notes/
├── presentation/            # UI layer
│   ├── screens/             # Views
│   ├── widgets/
│   └── view_models/         # ViewModels
├── domain/                  # Optional layer
│   ├── entities/
│   ├── repositories/        # Abstract contracts
│   └── use_cases/           # Interactors
└── data/                    # Data layer
    ├── models/              # DTOs
    ├── services/            # One per data source
    └── repositories/        # Implementations
```
Note the author labels `domain/` itself **"# Optional layer"**.

**Muhammad Usman — where he says it DOES pay off (steel-manning his own opposition):**
Architecture pays off in testing. With abstract repositories, the data layer can be mocked completely, and "these tests run in milliseconds" versus tests needing HTTP stubs. For long-lived codebases the value appears when requirements shift — swapping REST for GraphQL, onboarding juniors — because "good architecture makes those changes local."

**Brandon Carter, Senior Staff Software Engineer, TELUS Digital (April 24, 2025):**
> "I lean towards model-view-viewmodel (MVVM) based in clean architecture. It balances the separation of concerns while reducing the amount of complexity."

On modules — a direct caution against premature splitting:
> "Making a super-small feature a module just to parallelize work is not a reliable solution."

> "Modules can help reduce that pain by allowing squads to be strategic in working on specific feature sets."

On state management, the actual load-bearing variable:
> "The most important thing is to define in the code guidelines how and where it will be used."

**Touchlane (July 22, 2025):**
> "Flutter doesn't enforce DI, but any serious app benefits from it."
> "Isolate API calls from business logic"

## What this supports / refutes

**The verdict these four converge on, despite different incentives:** the *layering* (UI / data separation, abstract repositories, DI, immutable models) is worth it at any scale; the *use-case-per-operation ceremony* is not, below roughly ten screens with 1-3 devs.

- The strongest FOR argument is **not** "swap Firebase for Supabase" (a scenario that almost never happens and is the weakest steel-man). It is **testability**: abstract repositories make ViewModel tests run "in milliseconds" without HTTP stubs. Note that this benefit comes from the **repository abstraction**, which official Flutter docs "Strongly recommend" (source 87) — **not** from use-cases, which official docs mark Conditional. The pro-Clean-Architecture case, taken at its strongest, argues for a layer the pragmatists also keep.
- The strongest AGAINST argument is the **asymmetry of cost**: adding a use-case later is a cheap, local refactor; writing use-cases for every operation upfront is a large fixed cost paid before product-market fit. This is an option-value argument and it is correct — the refactor direction (inline logic → extracted use-case) is mechanical, while the reverse (deleting 40 use-case classes) is demoralizing and rarely done.
- CONVERGENCE WITH OFFICIAL DOCS: every one of these community/vendor sources lands where source 87 already put the Flutter team — "in most apps they add unnecessary overhead." Even the pro-Clean-Architecture article labels `domain/` "# Optional layer" in its own tree and cites the Flutter team as its authority.
- TELUS is the most valuable source here because it is the only one from a named senior engineer at a large organization, and it independently arrives at **"MVVM based in clean architecture"** — i.e. the hybrid, not the textbook. It also warns against the *monorepo* version of the same over-engineering error ("making a super-small feature a module just to parallelize work is not a reliable solution").
- HONEST LIMITATION: **I could not retrieve a first-party engineering write-up from a named large-scale Flutter product team** (e.g. a company publishing its own app's architecture with metrics). Touchlane and the search-summary claims of "2x productivity gains" and "40-50% faster onboarding" are **unsourced vendor marketing numbers and I am not treating them as evidence.** The large-scale evidence in this research is weaker than the official-docs and package-registry evidence.

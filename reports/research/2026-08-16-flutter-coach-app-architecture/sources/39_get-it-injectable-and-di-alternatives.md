# get_it + injectable + DI alternatives (bloc RepositoryProvider, Riverpod) — registry, README, source
- URL: https://pub.dev/packages/get_it
  https://raw.githubusercontent.com/flutter-it/get_it/master/README.md
  https://raw.githubusercontent.com/flutter-it/get_it/master/lib/get_it_impl.dart
  https://flutter-it.dev/documentation/get_it/scopes
  https://pub.dev/packages/injectable
  https://raw.githubusercontent.com/felangel/bloc/master/packages/flutter_bloc/README.md
  https://pub.dev/documentation/flutter_bloc/latest/flutter_bloc/RepositoryProvider-class.html
  https://pub.dev/packages/riverpod
- Retrieved: 2026-08-16
- Type: package-registry + github (README + library source) + vendor-docs
- Credibility (1-5): 5 for pub.dev metadata and library source; 3 for README/vendor-doc prose (each package marketing itself)
- Recency: get_it 9.2.1 published 2026-02-20T00:30:44Z; injectable 3.0.0 published 2026-04-20T12:08:05Z; riverpod 3.4.2 published 2026-07-28T19:54:12Z; flutter_bloc 9.1.1 published 2025-05-02T04:01:45Z; provider 6.1.5+1 published 2025-08-19T12:50:56Z
- Bias: every README here is written by the package's own author and overstates its strengths. The `get_it_impl.dart` source quote is the exception — that is behavior, not claim.

## Verbatim quotes

**get_it — pub.dev metadata:**

> **Current Version:** 9.2.1 (published 2026-02-20T00:30:44.678929Z)
> **Likes:** 4.7k (4,715) | **Pub Points:** 150 | **Downloads:** 1.92M (1,922,633/30d)
> **Publisher:** flutter-it.dev (verified publisher)

Description (pubspec):

> "Simple direct Service Locator that allows to decouple the interface from a concrete implementation and  to access the concrete implementation from everywhere in your App"

**get_it README, verbatim:**

> "**A blazing-fast service locator for Dart and Flutter that makes dependency management simple.**"

> "As your app grows, you need a way to access services, models, and business logic from anywhere without tightly coupling your code to widget trees. `get_it` is a simple, type-safe service locator that gives you O(1) access to your objects from anywhere in your app—no `BuildContext` required, no code generation, no magic."

> - "**⚡ Blazing Fast** — O(1) lookups using Dart's native Maps. No reflection, no slow searches."
> - "**🎯 Type Safe** — Full compile-time type checking with generics. Errors caught before runtime."
> - "**🧪 Test Friendly** — Easily swap real implementations for mocks. Reset and reconfigure between tests."
> - "**🌳 No BuildContext** — Access your objects from anywhere—business logic, utilities, even pure Dart packages."
> - "**🔧 Zero Boilerplate** — No code generation, no build_runner, no annotations. Just register and use."

> - "**Scopes** — Create hierarchical registration scopes for different app states (login/logout, sessions, feature flags)."
> - "**Async Objects** — Register objects that need async initialization with dependency ordering."
> - "**Startup Orchestration** — Easily orchestrate initialization of asynchronous objects during startup."

Note: the README's own install snippet reads `get_it: ^8.0.2` while the published version is 9.2.1 — the README is behind its own release.

**get_it SOURCE — `lib/get_it_impl.dart` lines 685-690. This is the counter-evidence to the "Type Safe / Errors caught before runtime" marketing claim:**

```dart
      StateError(
        'GetIt: Object/factory with ${instanceName != null ? 'with name $instanceName and ' : ''}'
        'type $T is not registered inside GetIt. '
        '\n(Did you accidentally do GetIt sl=GetIt.instance(); instead of GetIt sl=GetIt.instance;'
        '\nDid you forget to register it?)',
      ),
```

**get_it scopes documentation (flutter-it.dev):**

> "When you register a type in a new scope, it shadows (hides) any registration of the same type in lower scopes."

> "The search order is **top to bottom** - get_it always returns the first match starting from the current scope."

> `pushNewScope`: "Push a new scope with optional immediate registration" — parameters `scopeName`, `init`, `dispose`, `isFinal`.
> `popScope`: "Pop current scope and dispose objects" — must be awaited.

> "Always await popScope() to ensure proper cleanup" and "use scopes for business logic lifecycle, not UI state."

Documented use cases: authentication states (guest vs logged-in), session management, feature flags / A-B testing, and test isolation ("Shadowing real services with mocks").

**injectable — pub.dev metadata:**

> **Current Version:** 3.0.0 (published 2026-04-20T12:08:05.213971Z)
> **Likes:** 1.45k (1,451) | **Pub Points:** 160 | **Downloads:** 312k (311,919/30d)
> **Publisher:** codeness.ly (verified publisher) — the same publisher as auto_route
> "Injectable is a convenient code generator for get_it. Inspired by Angular DI, Guice DI and inject.dart."

**flutter_bloc `RepositoryProvider` — README and dartdoc, verbatim:**

> "**RepositoryProvider** is a Flutter widget which provides a repository to its children via `RepositoryProvider.of<T>(context)`. It is used as a dependency injection (DI) widget so that a single instance of a repository can be provided to multiple widgets within a subtree. `BlocProvider` should be used to provide blocs whereas `RepositoryProvider` should only be used for repositories."

```dart
RepositoryProvider(
  create: (context) => RepositoryA(),
  child: ChildA(),
);
```

```dart
RepositoryProvider(
  create: (context) => RepositoryA(),
  dispose: (repository) => repository.dispose(),
  child: ChildA(),
);
```

> "**MultiRepositoryProvider** is a Flutter widget that merges multiple `RepositoryProvider` widgets into one. `MultiRepositoryProvider` improves the readability and eliminates the need to nest multiple `RepositoryProvider`."

**riverpod — pub.dev:**

> **Current Version:** riverpod 3.4.2 (published 2026-07-28T19:54:12.454968Z)
> **Likes:** 4.02k (4,020) | **Pub Points:** 160 | **Downloads:** 2.85M (2,852,999/30d)
> **Publisher:** dash-overflow.net (verified publisher); tags include `is:flutter-favorite`

Self-description:

> "A reactive caching and data-binding framework. Riverpod makes working with asynchronous code a breeze."

> pub.dev topics include #state-management, #caching, and #dependency-injection

**FETCH FAILED:** https://riverpod.dev/docs/introduction/why_riverpod, https://riverpod.dev/docs/introduction/getting_started, https://riverpod.dev/docs/essentials/testing, and the raw `why_riverpod.mdx` from GitHub all returned empty/error. **No verbatim Riverpod claim about compile-safety, `ProviderScope` overrides, or DI positioning was retrieved from Riverpod's own documentation.** Any statement that "Riverpod catches DI errors at compile time" is UNVERIFIED by this research and must not be asserted.

**FETCH FAILED:** https://bloclibrary.dev/flutter-bloc-concepts/ returned HTTP 403. The RepositoryProvider quotes above come from the flutter_bloc README on GitHub and the pub.dev dartdoc instead, which carry the same text.

## What this supports / refutes

- SUPPORTS: **get_it is the most-used standalone DI container** (1.92M downloads/30d, 4,715 likes) despite not being officially recommended (file 38). Injectable's 312k/30d means ~16% of get_it users add codegen on top.
- **REFUTES get_it's own headline claim, with its own source code.** The README says *"Type Safe — Full compile-time type checking with generics. Errors caught before runtime."* That is true of the *return type* only. Registration is not checked: `getIt<CoachRepository>()` compiles cleanly even if `CoachRepository` was never registered, and fails at runtime with the `StateError` quoted above — *"type $T is not registered inside GetIt. ... Did you forget to register it?"*. **This is the precise weakness the scaling question asks about, and it is verified from the implementation, not from a blog.** At 20+ features with conditionally-registered modules, a missing registration surfaces as a runtime crash on the screen that needs it, potentially in production, rather than as a build failure.
- SUPPORTS: **`injectable` is the mitigation for exactly that weakness** — it moves registration into generated code derived from annotations, so a missing `@injectable` on a constructor-required dependency becomes a build_runner failure instead of a runtime StateError. That is the honest reason to pay the codegen tax at scale. (Note: injectable is published by `codeness.ly` — the same single maintainer as auto_route, so adopting both concentrates bus-factor risk in one person.)
- SUPPORTS: **get_it scopes are a real answer to feature/session lifecycles.** `pushNewScope` + `popScope` with shadowing ("get_it always returns the first match starting from the current scope") maps directly onto a coach app's login/logout boundary: push an authenticated scope at sign-in holding session-scoped repositories, pop it at sign-out and let disposal run. The docs explicitly list "Authentication states — Managing guest vs. logged-in user registrations" and "Test isolation — Shadowing real services with mocks" as the intended use cases, and warn "Always await popScope()".
- SUPPORTS: **flutter_bloc's `RepositoryProvider` self-identifies as DI** — *"It is used as a dependency injection (DI) widget"* — with an explicit division of labour: *"`BlocProvider` should be used to provide blocs whereas `RepositoryProvider` should only be used for repositories."* For a team already on bloc, `MultiRepositoryProvider` is a zero-new-dependency DI answer that is architecturally the same shape as the official `MultiProvider` recommendation (file 37): both are `InheritedWidget` lookup with constructor injection underneath.
- SUPPORTS: **Riverpod does not primarily position itself as a DI framework** — its own pub.dev description is *"A reactive caching and data-binding framework."* DI is listed as one of three topics (#state-management, #caching, #dependency-injection). Using it purely as a DI container is a legitimate but secondary use of the tool.
- SUPPORTS (staleness ranking, for the "what do we bet on" question): riverpod 2026-07-28 > injectable 2026-04-20 > get_it 2026-02-20 > provider 2025-08-19 > flutter_bloc 2025-05-02. The two officially-blessed/most-conservative options (`provider`, `flutter_bloc`) are the least recently released, by 12 and 15 months respectively.
- NOT VERIFIED — state explicitly in any writeup:
  - Riverpod's own claims about compile-safety, `ProviderScope` `overrideWith` testing ergonomics, or DI positioning (all fetches failed).
  - Whether `provider`'s `context.read<T>()` throws at runtime for unregistered types (highly likely, but not verified from source in this research — do not cite).
  - get_it's async-singleton semantics (`registerSingletonAsync`, `allReady()`) beyond the README's one-line mentions; the dedicated async_objects doc page was not fetched.
  - Any measured claim about what specifically "breaks at 20+ features" — no credible primary source quantifying this was found. The runtime-vs-compile-error mechanism above is verified; the *scale threshold* is not.

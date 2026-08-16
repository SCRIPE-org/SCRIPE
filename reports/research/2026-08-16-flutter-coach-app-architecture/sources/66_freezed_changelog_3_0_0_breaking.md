# freezed CHANGELOG — the 3.0.0 breaking changes
- URL: https://pub.dev/packages/freezed/changelog
- Retrieved: 2026-08-16
- Type: package-registry (author-maintained changelog)
- Credibility (1-5): 5 — this is the maintainer's own release note, the primary record of what broke.
- Recency: 3.0.0 dated **2025-02-25** in the changelog heading
- Bias: maintainer's framing of his own breaking changes; may understate migration pain, but the list of breaks is authoritative.

## Verbatim quotes

Version heading:
> **3.0.0 - 2025-02-25**

The two breaking changes, quoted:
> "**Breaking**: Removed `map/when` and variants" in favor of Dart pattern matching

> "**Breaking**: Freezed classes should now either be `abstract`, `sealed`, or manually implements `_$MyClass`"

New features in 3.0.0:
> **New: Mixed mode** — "Freezed supports both the usual syntax" and "a new simplified approach where classes can stay simple without Freezed's special syntax"; enables using constructor features like "initializers or `super()`"

> **New: Inheritance and non-constant default values** — "Factory constructors can specify non-constant defaults and a `super()`" via the `MyClass._()` constructor pattern, enabling "extending any class" with custom initialization

> **New: "Eject" union cases** — union cases can "point to a custom class" rather than auto-generating them, enabling "fine-grained control over every parts of your models"

Other:
> Generated files now include `// dart format off` when formatting is disabled
> "Possible to have a private constructor for unions"

## What this supports / refutes

- ANSWERS "what changed in freezed 3 vs 2", precisely and with two named breaking changes:
  1. **`map`/`when` (and variants) were REMOVED.** freezed no longer generates its own pattern-matching helpers; you are expected to use Dart 3's native `switch`/pattern matching instead. This is the single biggest migration cost for existing freezed 2 codebases.
  2. **Class modifiers are now mandatory.** A `@freezed` class must be declared `abstract`, `sealed`, or must manually `implements _$MyClass`. This confirms the "move to `sealed`/`abstract` class modifiers" framing.
- SUPPORTS: `copyWith`, `==`, `hashCode`, `toString` generation was **NOT** listed as removed or changed in 3.0.0. The breaking list covers only `map`/`when` removal and the class-modifier requirement. So `@freezed` still generates the data-class boilerplate the same way; what it stopped generating is the union dispatch helpers.
- SUPPORTS: freezed 3.0.0 (2025-02-25) shipped **~1 month after the Dart macros cancellation** (2025-01-29, source 71). The direction of travel is freezed leaning *on* native Dart 3 language features rather than competing with them.
- CONTEXT for the "is freezed still needed" question: with `map`/`when` gone, freezed's remaining value proposition narrows to codegen of `copyWith`/`==`/`toString`/JSON glue plus deep-copy helpers — exactly the residue that sources 75 and 76 argue can be replaced by hand or by `equatable`.

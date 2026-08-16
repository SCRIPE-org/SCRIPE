# Riverpod — "About code generation" (official docs source)
- URL fetched: https://raw.githubusercontent.com/rrousselGit/riverpod/master/website/docs/concepts/about_code_generation.mdx
- Canonical rendered URL: https://riverpod.dev/docs/concepts/about_code_generation — **FETCH FAILED** (no output); retrieved docs source from the project repo instead
- Retrieved: 2026-08-16
- Type: official-docs (first-party, vendor)
- Credibility (1-5): 5 — the maintainer's own position statement on his own tooling
- Recency: reflects the post-macro-cancellation position (macros cancelled 2025-01-29, see 16)
- Bias: vendor docs. Notably this source argues AGAINST adopting the maintainer's own generator package, which is evidence against self-serving bias.

## Verbatim quotes

> "When using Riverpod, code generation is completely optional. It is entirely possible to use Riverpod without."

On whether to adopt it:
> "Only if you already use code-generation for other things"

> "if you are not already using code generation in your project, it is probably not worth it to start using it just for Riverpod"

Historical context:
> "When the Dart team was working on a feature called 'macros', using code generation was the recommended way to use Riverpod. Unfortunately, those have been cancelled."

## What this supports / refutes
- **DIRECTLY REFUTES the "code generation is the recommended path now" clause of H2.** Riverpod's own documentation states codegen is "completely optional" and that starting it "just for Riverpod" is "probably not worth it."
- Establishes the timeline: codegen **used to be** the recommended path, contingent on Dart macros. Macros were cancelled (see 16), and the recommendation was walked back. Any 2024-era guidance claiming "riverpod_generator is the future default" is **stale**.
- CORROBORATED by adoption data in 12: riverpod_generator at 877k weekly downloads vs riverpod core at 2.85M — roughly 31%, consistent with "optional, minority path."
- PRACTICAL consequence for a 1-3 dev team: Riverpod can be adopted **without** a `build_runner watch` loop, which removes one of the most commonly cited operational objections to it.

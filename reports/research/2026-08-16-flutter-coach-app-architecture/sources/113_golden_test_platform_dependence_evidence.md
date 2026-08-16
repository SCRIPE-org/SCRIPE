# Golden tests are platform-dependent — official warning + open Flutter issue + practitioner guidance
- URL: https://api.flutter.dev/flutter/flutter_test/matchesGoldenFile.html
- URL: https://github.com/flutter/flutter/issues/131559
- URL: https://leancode.co/glossary/golden-tests-in-flutter
- Retrieved: 2026-08-16
- Type: official-docs + github + vendor-blog (three source types converging on one claim)
- Credibility (1-5): 5 (API docs), 4 (open flutter/flutter issue — real reproduction, unresolved), 4 (LeanCode)
- Recency: API docs undated; issue opened **July 29, 2023**, still **open**; LeanCode article **August 9, 2023**
- Bias: none on the first two; LeanCode is content marketing but technically specific.

## Verbatim quotes

### matchesGoldenFile (official flutter_test API)
> "Asserts that a Finder, Future<ui.Image>, or ui.Image matches the golden image file identified by `key`, with an optional `version` number."

> "The master golden image files that are tested against can be created or updated by running `flutter test --update-goldens` on the test."

**The official platform-dependence warning — verbatim:**
> "Custom fonts may render differently across different platforms, or between different versions of Flutter. For example, a golden file generated on Windows with fonts will likely differ from the one produced by another operating system."

Retrieved: by default Flutter uses the **Ahem** font for testing; custom fonts can be loaded per-test or globally via `flutter_test_config.dart`.

### flutter/flutter issue #131559 (OPEN)
Title:
> "Golden tests paint different pixels using same Docker image on different platforms"

State: **Open** since July 29, 2023. Labels: **P2 (Important)**, a: tests, framework, team-framework, triaged-framework.

The reproduction, verbatim from the reporter:
> "we generate goldens with the Docker image on Windows, and then we run the goldens with the Docker image on Mac, and we get a random smattering of mismatched pixels."

> "Why would we get any difference in pixel output at all when we're running the same Ubuntu Docker image?"

Discrepancies ranged from single pixels to 30-90 pixel mismatches. **No Flutter team response or resolution path visible at retrieval.**

### LeanCode — Golden Tests in Flutter: Common Mistakes, Best Practices
Best practices, verbatim:
> "Test small, isolated widgets."
> "Lock themes, fonts, and surface sizes."
> "Run golden tests on Linux in CI."
> "Keep test data deterministic."
> "Use Alchemist instead of raw `flutter_test`."

Common mistakes, verbatim:
> "Generating goldens on one OS and validating on another without font control."
> "Testing highly dynamic widgets."
> "Treating golden tests as snapshot tests for entire screens."
> "Expecting Hot Reload to update golden files."

On updating:
> "Always review visual diffs before committing updated goldens."

## What this supports / refutes

- **CONFIRMS the classic problem from a first-party source**: Flutter's own API docs warn that a golden generated on Windows "will likely differ from the one produced by another operating system."
- **ESCALATES it beyond what most write-ups claim**: issue #131559 shows the difference persists **even inside the same Ubuntu Docker image** when the *host* OS differs. Docker is therefore **not** a complete fix. This is the most important nuance in the whole golden-test question and it is still open and unresolved at P2 as of retrieval. Anyone planning "we'll just dockerize goldens" should read this first.
- CONFIRMS the accepted mitigations, converging with alchemist's own docs (source 93): pin fonts explicitly, pin surface size and theme, generate and verify goldens on **one** platform (Linux in CI), and keep goldens scoped to small isolated widgets rather than whole screens.
- SUPPORTS a concrete MVP decision: goldens are worth it for a **design-system component library** (small, stable, isolated widgets — exactly the "test small, isolated widgets" advice) and are a maintenance liability for full screens.
- CROSS-LINK: source 110's engine PR gives the underlying cause from first-party engineers — "Skia font manager for Apple platforms uses Core Text APIs that may not yield the same text metrics as the libraries used on Linux."

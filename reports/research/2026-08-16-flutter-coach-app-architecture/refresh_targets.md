# Refresh Targets — delta-update protocol for this research folder

Baseline retrieval date: **2026-08-16**. This file lists what decays, how fast, and what to re-check
before relying on a verdict. Re-run the cheap tier before any architecture decision that costs more
than a week of work.

---

## Tier 1 — check before ANY re-use (cheap, high decay)

| Target | URL | What changed would matter | Current baseline |
|---|---|---|---|
| flutter_bloc release cadence | https://pub.dev/packages/flutter_bloc | A release after 2025-05-02 removes the staleness caveat; continued silence past ~24mo strengthens it | 9.1.1, 2025-05-02 (15.5mo stale at baseline) |
| bloc core | https://pub.dev/packages/bloc | v10 would be a re-evaluation trigger | 9.2.1, 2026-05-12 |
| flutter_riverpod | https://pub.dev/packages/flutter_riverpod | v4 major, or offline-persistence/mutations graduating from experimental | 3.4.2, 2026-07-28 |
| Riverpod offline persistence + mutations | riverpod changelog | Currently EXPERIMENTAL, "may change in breaking ways without a major version bump" — graduation would change the offline verdict | experimental at baseline |
| drift | https://pub.dev/packages/drift | drift 3.0 exists in dev (`drift3: Migrate query extensions` commit) with unknown migration cost | 2.34.3, 2026-07-27 |
| freezed | https://pub.dev/packages/freezed | `4.0.0-dev.3` pending at baseline; a v4 stable changes the models verdict | 3.2.5, 2026-02-03 |
| SCRIPE backend auth contract | `SCRIPE-Backend/src/Modules/Identity/.../RefreshTokenCommandHandler.cs` | If rotation/immediate-revocation changes, the single-flight refresh requirement changes | rotates + revokes immediately |

## Tier 2 — check quarterly (medium decay)

| Target | URL | Why |
|---|---|---|
| OWASP MASTG test corpus | https://github.com/OWASP/owasp-mastg/tree/master/tests-beta | Profile assignments (`profiles:` frontmatter) drive the whole security checklist. Directory is named `tests-beta` — a move to stable `tests/` would need a re-census. Baseline: 201 tests, 99 carry L1. |
| OWASP MASVS | https://mas.owasp.org/MASVS/ | v2.1.0 (2024-01-18) at baseline. A v3 could restructure groups again. |
| Flutter app-architecture docs | https://docs.flutter.dev/app-architecture/recommendations | The Strongly-recommend vs Conditional tiering is the backbone of the H3 verdict. Pages carry **no visible date** — diff the text, don't trust a timestamp. |
| Flutter official survey | https://flutter.dev/blog/ | Q2 2026 did **not** measure state management. If a future edition does, it becomes the tiebreak evidence H1/H2 currently lack. |
| melos | https://pub.dev/packages/melos | 8.3.0, ~2026-08-15, publisher Invertase. Watch for maintainership transfer. |
| Dart pub workspaces | https://dart.dev/tools/pub/workspaces | Page updated 2026-05-15. Glob support in `workspace:` would reduce melos's remaining value. |

## Tier 3 — check annually / on trigger (low decay)

| Target | Trigger |
|---|---|
| Dart macros | Only if `dart-lang/language#4271` ("static enough metaprogramming") closes. Open 18 months at baseline. Macros themselves cancelled 2025-01-29 — treat as permanent. |
| isar | Abandoned (last stable 2023-04-25, last commit 2025-06-14). Only revisit if the repo revives. |
| hive v2 | Abandoned (2022-06-30). `hive_ce` is the successor. |
| realm | Vendor-deprecated (Atlas Device Sync EOL announced Sept 2024). Do not revisit. |
| golden_toolkit | Discontinued. Successor is alchemist / built-in goldens. |
| iOS bitcode | Deprecated since Xcode 14. Settled; no action. |
| CLDR plural rules | Arabic's 6 categories are stable linguistic data. Chart v47 at baseline. |

---

## Known gaps to close on next pass

These were NOT verified at baseline and any claim depending on them is marked accordingly in the
findings report:

1. **Hiring-market data for bloc vs Riverpod.** No primary job-board data retrieved. All claims are
   community/recruiter blogs. If constraint (c) is load-bearing, buy or scrape real posting data.
2. **build_runner performance on a large project.** No first-party benchmark exists. Only one
   self-reported anecdote ("40k lines... a minute to generate on an m1"). Measure on your own repo.
3. **drift + SQLCipher official documentation.** `drift.simonbinder.eu` returned empty on repeated
   fetches at baseline. Verify encryption support first-hand before committing.
4. **Cost of retrofitting offline later.** Every search hit was SEO/agency content with no
   measurements. Moot for this project (offline is mandatory) but unresolved generally.
5. **Publication dates for docs.flutter.dev architecture pages.** None rendered. The official
   guidance cannot be dated, only diffed.
6. **Whether riverpod core downloads double-count flutter_riverpod.** Almost certainly yes
   transitively; no family total was computed and none should be quoted.

## Method note for the next researcher

Every pub.dev figure in this folder was read from the live page or the JSON API `latest.published`
field on 2026-08-16. One sub-agent caught its own hallucinated version-history table mid-run
(claimed freezed 3.2.4 → 2024-12-19, contradicting freezed 3.0.0 at 2025-02-25) and discarded it —
see `sources/65_pubdev_freezed.md`. Re-derive numbers; do not copy them forward from this folder
without re-fetching.

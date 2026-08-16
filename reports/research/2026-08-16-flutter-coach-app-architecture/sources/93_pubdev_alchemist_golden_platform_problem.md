# alchemist on pub.dev — the platform-dependent golden rendering problem and its accepted fix
- URL: https://pub.dev/packages/alchemist
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5 for metadata; 4 for the technical claims (vendor-authored README, but the claim is independently checkable and matches known Flutter behavior)
- Recency: Latest version 0.14.0, published **5 months ago** (≈ March 2026)
- Bias: Betterment authored it; incentive to present its own approach as the solution.

## Verbatim quotes

Description:
> "A support package that aims to make golden testing in Flutter easier and more streamlined."

**On why goldens differ across machines — the exact statement of the classic problem:**
> "The reason for this distinction is that the output of platform tests is dependent on the platform the test is running on. In particular, individual platforms are known to render text differently than others."

**On the fix:**
> "CI tests, on the other hand, were made to circumvent this, and will always have the same output regardless of the platform."

**On the font mechanism behind the fix:**
> "Additionally, CI tests are always run using the Ahem font family, which is a font that solely renders square characters. This is done to ensure that CI tests are platform agnostic — their output is always consistent regardless of the host platform."

## Retrieved facts

| Field | Value |
|---|---|
| Latest version | **0.14.0** |
| Published | **5 months ago** |
| Publisher | **betterment.dev** (verified) |
| Likes | 219 |
| Pub points | 160 |
| Downloads | 353k |
| Status | NOT discontinued |
| License | MIT |

## What this supports / refutes

- CONFIRMS the "goldens differ between macOS and CI Linux" problem is real and is caused specifically by **platform text rendering differences**, quoted from a maintained package's own docs.
- CONFIRMS the accepted mitigation: split goldens into **platform tests** (run locally, pixel-accurate, platform-specific) and **CI tests** (font-substituted to Ahem, deterministic across platforms).
- IMPORTANT CAVEAT for this project: the Ahem-font CI approach renders **square blocks instead of glyphs**. That means CI goldens verify *layout and box geometry*, not glyph shaping. For an **Arabic RTL** app this is a significant limitation — Arabic's whole visual risk surface is contextual glyph shaping, ligatures and cursive joining, and Ahem-based CI goldens will not catch shaping regressions. Arabic text rendering must be verified by platform goldens or by manual/visual review, not by Ahem CI goldens. (This is my inference from the quoted mechanism, not a claim made by Betterment.)

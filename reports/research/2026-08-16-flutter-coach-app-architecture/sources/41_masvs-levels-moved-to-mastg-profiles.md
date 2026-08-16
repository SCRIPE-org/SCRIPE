# MASVS verification levels L1/L2/R were REMOVED from MASVS and reworked as MAS Testing Profiles in MASTG

- URL: https://mas.owasp.org/MASVS/03-Using_the_MASVS/ — raw source at https://raw.githubusercontent.com/OWASP/owasp-masvs/master/Document/03-Using_the_MASVS.md
- Retrieved: 2026-08-16
- Type: official-standard
- Credibility (1-5): 5 — this is the standard speaking about its own structure, in its own source repo.
- Recency: MASVS v2.1.0 (2024-01-18) is the latest tagged release; the refactor described happened in 2023 (v2.0.0, 2023-04-01).
- Bias: none material.

## Verbatim quotes — THE decisive passage

From the section headed `## MAS Testing Profiles` inside `03-Using_the_MASVS.md`:

> "The MAS project has traditionally provided three verification levels (L1, L2 and R), which were revisited during the MASVS refactoring in 2023, and have been reworked as [\"MAS Testing Profiles\"](https://mas.owasp.org/MASTG/0x03b-Testing-Profiles/) and moved over to the OWASP MASTG."

And on the rationale:

> "These profiles are now aligned with the [NIST OSCAL (Open Security Controls Assessment Language)](https://pages.nist.gov/OSCAL/) standard, which is a comprehensive catalog of security controls that can be used to secure information systems."

> "However, it is important to note that implementing these profiles fully or partially should be a risk-based decision made in consultation with business owners."

Corroborating structural evidence (not a quote — a fact about the files):
- `OWASP_MASVS.yaml` contains `metadata`, `groups`, and per-group `controls`. It contains **no** `level`, `L1`, `L2`, or `R` field anywhere.
- None of the 24 `controls/MASVS-*.md` files contains the strings "L1", "L2", or a level annotation. Each has only `## Control` and `## Description`.

Legacy trace showing the levels DID once exist in MASVS v1 — from `Document/CHANGELOG.md`, entry for V1.2-RC (5 October 2019):

> "Requirement MSTG-ARCH-11 added to include a Responsible Disclosure policy for L2 applications."

And from `Document/01-Foreword.md` (which still uses the word "profiles"):

> "The MASVS is an attempt to standardize these requirements using profiles that fit different threat scenarios."

## What this supports / refutes

- **REFUTES the premise in the brief.** The user's belief that "MASVS still uses L1/L2/R verification levels" is wrong for 2026. The levels were removed from MASVS during the 2023 v2.0.0 refactor and relocated to the MASTG as "MAS Testing Profiles".
- **REFUTES the phrase "MASVS L1" as a valid 2026 term.** The correct current terminology is **MAS-L1** (a MASTG testing profile), not "MASVS-L1" and not "MASVS Level 1". MASVS controls are unlevelled; profiles are applied to MASTG *tests*.
- SUPPORTS: an "L1 baseline" concept still exists and is still meaningful — it just lives in a different document and under a different name.
- Practical consequence: you cannot say "control MASVS-STORAGE-1 is L1". Levels attach to tests, not controls. You can only say "these MASTG tests under MASVS-STORAGE carry the L1 profile". See source 42.

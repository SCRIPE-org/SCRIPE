# SFAOCR1-12 Context Governance Report

Date: 2026-07-06  
Branch: `docs/SFAOCR1-12-context-governance`  
Task type: repository context governance, documentation organization, AI rules maintenance.

## Scope

This task is documentation governance only.

No backend, frontend, mobile, database, module, or feature implementation was performed.

## Jira Status

Requested Jira project:

- Key: `SFAOCR1`
- Name: `SCRIPE Football Academy OS - Clean Release 1`
- Starting issue: `SFAOCR1-12`

Atlassian Rovo status:

- Search attempted for `SFAOCR1-12 SCRIPE Football Academy OS Clean Release 1`.
- Result: blocked.
- Error: `403`, app not installed on the Atlassian instance.

Missing access:

- Jira connector/app installation
- Jira project access verification
- Jira issue/session access
- Issue export or API access

No Jira issue content was guessed.

## Files Located

Highest priority located:

- `SCRIPE_AI_CONTEXT_MASTER.md`
- `SCRIPE-Vertical/football-academy-os/SCRIPE_SHOWCASE_AND_FOOTBALL_OS_CONTINUATION_GUIDE.md`
- `SCRIPE_Enterprise_Business_Foundation_Ultimate_Master_Blueprint.md`
- `AGENTS.md`
- `CODEX.md`
- `CLAUDE.md`
- `README.md`
- `PRODUCT.md`
- `.antigravity-plan.md`

Vertical located:

- `SCRIPE-Vertical/football-academy-os/strategy/SCRIPE_Sports_Academy_OS_Ultimate_Vision_Bible.md`
- `SCRIPE-Vertical/football-academy-os/mvp/SCRIPE_Sports_Academy_OS_MVP_Execution_Blueprint.md`
- `SCRIPE-Vertical/football-academy-os/research/SCRIPE_Sports_Academy_OS_Market_Research_Deep_Dive.md`
- `SCRIPE-Vertical/football-academy-os/validation/SCRIPE_Sports_Academy_OS_Validation_Interview_Pack.md`
- `SCRIPE-Vertical/football-academy-os/validation/SCRIPE_Sports_Academy_OS_Validation_Interview_Pack_EN.md`
- `SCRIPE-Vertical/football-academy-os/validation/SCRIPE_Sports_Academy_OS_Validation_Interview_Pack.docx`
- `SCRIPE-Vertical/football-academy-os/validation/SCRIPE_Sports_Academy_OS_Validation_Interview_Pack.pdf`
- `SCRIPE-Vertical/football-academy-os/validation/SCRIPE_Sports_Academy_OS_Validation_Interview_Pack_AR_Dark_Purple_RTL.pdf`
- `SCRIPE-Vertical/football-academy-os/validation/SCRIPE_Sports_Academy_OS_Validation_Interview_Pack_EN_Dark_Purple.pdf`
- `SCRIPE-Vertical/football-academy-os/research/SCRIPE_Sports_Academy_OS_Research_And_Blueprints_Bundle.zip`
- `SCRIPE-Vertical/football-academy-os/showcase/SCRIPE_Football_Academy_OS_Super_Showcase_README.md`
- `SCRIPE-Vertical/football-academy-os/showcase/SCRIPE_Football_Academy_OS_Super_Showcase_Bilingual_Animated_Pack.zip`
- `SCRIPE-Vertical/football-academy-os/showcase/SCRIPE_Football_Academy_OS_Super_Showcase_Bilingual_Animated_Pack/`

Root/supporting areas inspected:

- `reports/`
- `guides/`
- `enterprise-architecture-phases-15-22/`
- `tools/`
- `docs/`

## Expected Files Not Found

These files were referenced by planning/context material or the task prompt but were not located:

- `SCRIPE_New_Chat_Context_Brief_Neutral_Vertical_Thinking.md`
- `football_academy_player_performance_intelligence_master_spec.md`
- root `index.html`
- `SCRIPE_Sports_Academy_OS_Validation_Interview_Pack_AR.md`
- pilot offer/runbook files named in the continuation guide
- `SCRIPE_Football_Academy_OS_MASTER_Showcase_EN.html`
- `SCRIPE_Football_Academy_OS_MASTER_Showcase_AR_RTL.html`
- `SCRIPE_Football_Academy_OS_MASTER_Showcase_Audit.md`

## Changes Made

- Added `SCRIPE-Vertical/README.md` as the vertical index, reading-order guide, inventory, missing-file list, target organization proposal, archive rules, and implementation guardrail.
- Updated `AGENTS.md`, `CODEX.md`, and `CLAUDE.md` with:
  - `SFAOCR1` Jira rule
  - `SFAOCR1-12` starting issue rule
  - Football Academy OS locked decisions
  - official contact and branding rules
  - documentation governance rules
  - no-guessing rule when Jira is unavailable
- Replaced hardcoded Droprompt API key examples in agent docs with `<DROPROMPT_API_KEY from environment>`.

## Organization Pass Completed

The Football Academy OS material has been grouped under:

```text
SCRIPE-Vertical/football-academy-os/
```

Completed moves:

| New folder | Contents |
|---|---|
| `football-academy-os/` | Continuation guide and local vertical index |
| `football-academy-os/strategy/` | Ultimate Vision Bible |
| `football-academy-os/mvp/` | MVP / Release 1 Execution Blueprint |
| `football-academy-os/research/` | Market Research Deep-Dive and research bundle ZIP |
| `football-academy-os/validation/` | Validation interview pack MD/DOCX/PDF assets |
| `football-academy-os/showcase/` | Super showcase README, ZIP, and extracted HTML pack |
| `football-academy-os/archive/` | Reserved for old showcase attempts; no files placed there yet |

No application source code was changed. No content files were intentionally deleted. The old `SCRIPE-Vertical/showcase/` directory was removed only after it was empty.

## Completed Move Map

| Old path | New path | Reason |
|---|---|---|
| `SCRIPE_SHOWCASE_AND_FOOTBALL_OS_CONTINUATION_GUIDE.md` | `SCRIPE-Vertical/football-academy-os/SCRIPE_SHOWCASE_AND_FOOTBALL_OS_CONTINUATION_GUIDE.md` | Football-specific handoff belongs with vertical |
| `SCRIPE-Vertical/SCRIPE_Sports_Academy_OS_Ultimate_Vision_Bible.md` | `SCRIPE-Vertical/football-academy-os/strategy/SCRIPE_Sports_Academy_OS_Ultimate_Vision_Bible.md` | Strategy source |
| `SCRIPE-Vertical/SCRIPE_Sports_Academy_OS_MVP_Execution_Blueprint.md` | `SCRIPE-Vertical/football-academy-os/mvp/SCRIPE_Sports_Academy_OS_MVP_Execution_Blueprint.md` | MVP source |
| `SCRIPE-Vertical/SCRIPE_Sports_Academy_OS_Market_Research_Deep_Dive.md` | `SCRIPE-Vertical/football-academy-os/research/SCRIPE_Sports_Academy_OS_Market_Research_Deep_Dive.md` | Research source |
| `SCRIPE-Vertical/SCRIPE_Sports_Academy_OS_Research_And_Blueprints_Bundle.zip` | `SCRIPE-Vertical/football-academy-os/research/SCRIPE_Sports_Academy_OS_Research_And_Blueprints_Bundle.zip` | Research bundle |
| `SCRIPE-Vertical/SCRIPE_Sports_Academy_OS_Validation_Interview_Pack*` | `SCRIPE-Vertical/football-academy-os/validation/` | Validation assets |
| `SCRIPE-Vertical/showcase/*` | `SCRIPE-Vertical/football-academy-os/showcase/` | Showcase assets |

## Next Steps

1. Install/enable Atlassian Rovo app and confirm Jira access to `SFAOCR1`.
2. Read `SFAOCR1-1`, `SFAOCR1-12`, and subtasks.
3. Import missing expected files if they exist outside this checkout.
4. Add any old showcase attempts to `SCRIPE-Vertical/football-academy-os/archive/` with source notes.
5. After governance is stable, start a separate implementation-planning task for Football OS Release 1.

## Verification

Recommended verification for this docs-only task:

```powershell
git diff -- AGENTS.md CODEX.md CLAUDE.md README.md PRODUCT.md SCRIPE-Vertical/README.md reports/SFAOCR1-12_Context_Governance_Report_2026-07-06.md
rg -n "DROPROMPT_API_KEY|SFAOCR1|Football is the wedge|support@scripe.org" AGENTS.md CODEX.md CLAUDE.md SCRIPE-Vertical/README.md reports/SFAOCR1-12_Context_Governance_Report_2026-07-06.md
```

No `scripe check` was run because no application code, docs portal source, or locale files were changed.

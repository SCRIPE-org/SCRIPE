# SCRIPE Visual Design Workbench — Start Here

> Drop-in design-discovery pack for the SCRIPE repository.  
> The Codex master prompt is intentionally supplied as a separate file so it can be pasted into a fresh Codex thread.

## Purpose

This pack does **not** prescribe a finished SCRIPE redesign. It gives Codex the durable evidence, constraints, quality bars, and evaluation method required to think with the product owner before broad implementation.

The intended workflow is:

```text
Inspect real repository and runtime
→ audit current UI
→ discover and evaluate skills/tools
→ create three genuinely different design directions
→ review dark + light + EN/LTR + AR/RTL prototypes
→ obtain explicit owner approval
→ plan and implement the approved direction
→ verify page by page
```

## Extract at repository root

After extraction:

```text
docs/design/scripe-visual-workbench/
├── README_START_HERE.md
├── governing/
├── discovery/
├── references/
└── agent-output/

assets/brand/
├── logo.png
└── experimental/3D-abstract-S-logo.png
```

If the repository already has a canonical brand-assets directory, move the assets there and update references instead of keeping duplicates.

## Authority order

1. Repository code, runtime behavior, tests, user workflows, and current Git state.
2. The repository's `AGENTS.md`, `CODEX.md`, and active governance/handoff files.
3. `governing/SCRIPE_Brand_and_Showcase_System_CURRENT.md`.
4. The visual reconciliation and semantic token reference.
5. The owner-approved design language produced during discovery.
6. Current screenshots and exploratory prototypes.

## Critical rule

```text
The governing documents define constraints and semantic intent.
They are not a pixel-perfect final design.
```

Codex must not perform the broad production refactor until the owner approves a direction based on real screens or high-fidelity browser prototypes.

## Current screenshot availability

This pack contains the mounted `/admins` dark-theme screenshot available to this session. The conversation showed additional screens, but their original image bytes were not all mounted as separate files. Add those screenshots to `references/current-ui/` before starting when available.

Recommended coverage:

- login and recovery;
- overview/dashboard;
- dense table/list;
- create/edit wizard;
- long modal/drawer;
- billing/analytics;
- detailed configuration page;
- light theme;
- Arabic RTL;
- narrow responsive viewport.

## Expected Codex output

Codex should write only generated program artifacts under `agent-output/`, for example:

```text
00-goal-and-constraints.md
01-current-ui-audit.md
02-route-and-state-inventory.md
03-skill-and-tool-inventory.md
04-design-directions.md
05-direction-evaluation.md
06-approved-design-language.md
07-token-and-component-plan.md
08-page-migration-ledger.md
09-accessibility-rtl-and-responsive-audit.md
10-visual-verification-index.md
11-final-report.md
```

## What this pack must not cause

- copying a generic SaaS template;
- treating generated comparison images as approved targets;
- making the application purple because the logo is purple;
- turning every region into a rounded card;
- using marketing gradients across operational pages;
- installing arbitrary third-party skill collections;
- weakening the Codex sandbox without explicit approval;
- changing business behavior during visual exploration;
- claiming completion without fresh runtime, test, screenshot, accessibility, and route-ledger evidence.

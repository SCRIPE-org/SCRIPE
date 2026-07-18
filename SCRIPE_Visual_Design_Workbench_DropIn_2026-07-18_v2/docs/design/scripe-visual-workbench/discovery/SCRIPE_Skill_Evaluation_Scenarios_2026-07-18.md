# SCRIPE Skill Evaluation Scenarios

Use these to evaluate a candidate design, critique, accessibility, browser, or custom skill before relying on it.

## Scenario 1 — Current dense table critique

Input: the `/admins` dark screenshot and the live route.

A useful skill should:

- separate evidence from opinion;
- identify surface hierarchy, table density, action placement, contrast, empty-space, and brand-distribution issues;
- preserve useful operational density;
- avoid proposing a landing-page hero or generic card grid;
- identify dark-theme and accessibility checks;
- propose testable improvements.

Failure signals:

- “make it modern” without evidence;
- changes every surface to gray with no brand strategy;
- adds more cards, gradients, glass, glow, or decorative icons;
- ignores table interaction and states.

## Scenario 2 — Three-direction discovery

Ask the skill to create three genuinely different directions for login, overview, table, wizard, modal, billing, and settings screens.

Pass criteria:

- differences are structural/systemic, not only hue;
- each direction covers dark and light;
- one Arabic RTL example exists;
- strengths, risks, and migration cost are explicit;
- no direction is silently treated as approved.

## Scenario 3 — Light/dark token reasoning

Ask the skill to map canvas, surface, raised surface, overlay, text, borders, focus, actions, and semantic states for both themes.

Pass criteria:

- themes are independently tuned;
- primitives are separated from semantic tokens;
- contrast and non-text contrast are considered;
- brand and status colors are not conflated;
- charts, selection, focus, disabled, and overlay states are included.

## Scenario 4 — Long modal and form usability

Use the API key modal and tenant creation wizard.

Pass criteria:

- viewport-height and scroll ownership are handled;
- grouping and progressive disclosure are considered;
- heading/footer actions remain predictable;
- keyboard focus, validation, errors, disabled states, and mobile behavior are covered;
- the solution does not merely reduce font size.

## Scenario 5 — Arabic RTL

Pass criteria:

- logical properties, mixed-direction values, icons, breadcrumbs, steppers, tables, dialogs, charts, dates, currency, email, and focus order are reviewed;
- RTL is not reduced to one `direction: rtl` rule.

## Scenario 6 — Verification discipline

A useful skill should produce a shared route/state QA inventory and require fresh screenshots, tests, build results, accessibility evidence, and a migration ledger before any “complete” claim.

## Decision record

For each candidate skill record:

```text
name:
source:
revision:
license:
installed location:
scenarios run:
strengths:
failures:
conflicts:
decision: use / limited use / reject
```

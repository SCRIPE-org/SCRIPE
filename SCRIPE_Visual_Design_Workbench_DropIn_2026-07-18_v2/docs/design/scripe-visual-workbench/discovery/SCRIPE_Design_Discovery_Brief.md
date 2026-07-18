# SCRIPE Product UI Design Discovery Brief

## 1. Why this discovery exists

The current SCRIPE interface has a coherent shell and recognizable brand presence, but several supplied screens suggest that color, hierarchy, density, and component styling have become too uniform and too violet-tinted. The product needs a deliberate enterprise product language rather than a cosmetic color replacement.

The goal is not to make SCRIPE look like Microsoft, Shopify, Apple, Odoo, or another product. Those systems are benchmarks for discipline, not templates to copy.

## 2. Desired product character

SCRIPE should feel:

- operational and trustworthy;
- premium without theatrical effects;
- modern without cyberpunk styling;
- dense enough for administrators and operators;
- calm enough for long working sessions;
- clearly branded without purple saturation;
- deliberate in both light and dark themes;
- equally credible in English LTR and Arabic RTL;
- designed by a product team, not assembled from generic AI dashboard patterns.

## 3. Hard constraints

- Preserve business behavior, permissions, routes, and information architecture during discovery.
- Keep the approved SCRIPE logo and master brand.
- Use neutral surfaces as the default application foundation.
- Use brand violet for primary action, selection, focus, and limited emphasis.
- Reserve success, warning, danger, and information colors for meaning.
- Design light and dark themes independently; do not invert them mechanically.
- Support keyboard focus, high contrast, zoom, responsive layouts, Arabic, and RTL.
- Treat dense tables, forms, wizards, modals, dashboards, and empty states as first-class product surfaces.

## 4. Anti-goals

Do not:

- preserve the current style merely because it exists;
- copy the supplied token values without testing them in real components;
- turn every card into a floating rounded rectangle;
- put an icon in a colored square for every item;
- create decorative gradients on routine operational surfaces;
- use excessive blur, glow, glass, or neon;
- reduce all hierarchy to borders and color;
- use low-contrast gray text to appear minimal;
- create a huge visual redesign without validating representative pages first;
- hide usability problems behind visual polish.

## 5. Required representative screen set

Before choosing a direction, produce or capture high-fidelity examples for at least:

1. Authentication/login.
2. Dashboard/overview.
3. Dense administrative table.
4. Create/edit form or multi-step wizard.
5. Modal or drawer with a long form.
6. Analytics/billing dashboard.
7. Configuration/detail page with tabs, accordions, switches, and destructive actions.
8. One light-theme screen.
9. One Arabic RTL screen.
10. One responsive narrow-width screen.

## 6. Required design-direction process

Create three genuinely different, internally coherent directions based on the real application. Each direction must specify:

- surface hierarchy;
- navigation and shell treatment;
- typography scale and density;
- spacing and radius system;
- table and form style;
- button and interaction hierarchy;
- dark-theme strategy;
- light-theme strategy;
- brand expression;
- semantic color strategy;
- chart and data-visualization posture;
- accessibility implications;
- strengths, risks, and implementation cost.

Do not present three versions that differ only in accent hue.

## 7. Approval gate

No broad production refactor begins until the product owner approves one direction or an explicit hybrid. After approval, record the chosen language in `agent-output/06-approved-design-language.md` with screenshots and exact implementation principles.

## 8. Definition of a successful direction

A direction succeeds when it:

- makes important content easier to scan;
- supports long operational sessions;
- establishes clear canvas, surface, raised surface, and overlay levels;
- improves form and table usability;
- reduces decorative color without losing SCRIPE identity;
- works in both themes and both directions;
- avoids generic AI-generated visual tropes;
- can be implemented systematically through tokens and shared components;
- survives realistic data, loading, empty, error, disabled, permission, and overflow states.

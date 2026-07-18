# SCRIPE Current UI — Visual Audit Seed

> This is a starting hypothesis based on supplied screenshots. Codex must verify every point against the running application and may correct this audit.

## Existing strengths

- The shell is structurally consistent across modules.
- Navigation, breadcrumb, page heading, and primary actions are recognizable.
- Core typography is generally legible.
- The product has a clear SCRIPE brand signature.
- Dark mode has consistent overall tonal control.
- Tables, forms, cards, tabs, and modals already share reusable patterns.

## Primary risks observed

### 1. Purple distribution is too broad

Canvas, cards, table headers, borders, focus states, and containers often sit within the same violet family. This weakens surface hierarchy and makes the brand color feel like a background material rather than an interaction accent.

### 2. Too many components share the same visual weight

Cards, table containers, form panels, accordions, and overlays can look equally important. The user has to infer hierarchy mainly from size and position.

### 3. Repeated AI-dashboard patterns

Patterns that can make the product feel generated or template-like include:

- repeated same-radius cards;
- uniform icon-in-colored-tile treatments;
- decorative accent colors without stable meaning;
- large empty canvases around small content regions;
- over-regular grids with limited content prioritization;
- identical container styling across unrelated jobs.

These patterns are not automatically wrong, but they must earn their place through function.

### 4. Dense pages need stronger information architecture

Tables and configuration pages need clearer column hierarchy, row states, bulk action behavior, empty/loading states, sticky actions where useful, and stronger distinction between content and chrome.

### 5. Forms and wizards need operational efficiency

The create-tenant screen appears visually centered and polished, but the form panel may consume more vertical space than necessary. Step progress, field grouping, helper text, disabled actions, error handling, and save/exit behavior should be tested against realistic operator workflows.

### 6. Modal density and viewport behavior

The API-key modal is tall and scroll-heavy. Long forms need stronger grouping, persistent headings/actions where appropriate, responsive width rules, visible focus, and predictable scroll behavior.

### 7. Dashboard semantics need discipline

Metric cards should communicate hierarchy and status without making every card a colored object. Green, amber, blue, and violet should have stable meanings. Empty charts should not look like complete analytics.

### 8. Light mode requires independent review

The prior light theme looked lavender-tinted. The target light theme should use neutral canvas and white/neutral surfaces, with brand color focused on action and selection.

## Questions Codex must answer from runtime evidence

- Which surfaces are tokens and which are hard-coded?
- Which current components are truly shared?
- Which routes carry the highest visual inconsistency?
- Which screens are used for long sessions versus occasional configuration?
- Which colors are semantic and which are decorative?
- Where does the product rely on color alone?
- Which forms or modals overflow at common laptop heights?
- Does focus remain visible inside dialogs and sticky headers?
- Does Arabic create clipping, reversed iconography, or broken alignment?
- Are charts, tables, and calendars theme-aware?
- Are empty, loading, error, disabled, and permission-denied states designed?

## Suggested first audit pages

1. `/login`
2. `/overview`
3. `/admins`
4. `/tenants/create`
5. `/integrations/apikeys`
6. `/entitlements/billing-hub`
7. `/entitlements/editions/:id`

The route list must be discovered from the repository; these examples are not exhaustive.

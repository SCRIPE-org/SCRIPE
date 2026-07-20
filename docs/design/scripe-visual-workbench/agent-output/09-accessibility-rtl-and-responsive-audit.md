# Accessibility, RTL, and Responsive Audit

**Scope:** Current production frontend static evidence plus isolated design-direction prototypes  
**Runtime status:** Isolated production-worktree runtime and deterministic browser fixture available; live-backend E2E remains separate
**Standard target:** WCAG 2.2 AA and equivalent keyboard/assistive behavior in English and Arabic

**Execution update (2026-07-20):** shared dialog/drawer/form/table and Nexus landmark/skip-link contracts were repaired and regression tested. The browser matrix passes 12/12 at 1440, 390, and 320 in English/light and Arabic/dark. It caught a genuine 320px WCAG 1.4.10 reflow failure where an inline desktop-rail display override collapsed main content; that defect is fixed and locked by focused tests. This remains partial evidence, not WCAG certification.

Open shell debt remains explicit: several breadcrumb dropdowns are about 20×20px and home/theme/language/notification controls about 33px, below the preferred 44px target. Only the Workbench/gallery controls currently carry the tested 44px contract.

## Executive finding

The repository has a meaningful localization foundation—78 English/Arabic locale pairs and strong key parity—but accessibility, RTL runtime initialization, responsive semantics, and automated verification are not yet governed as release gates. The highest-risk findings are focus suppression in the shared dialog, unreliable background inerting in `GenericModal`, and setting `lang`/`dir` only after client hydration.

This audit does not assert that every physical left/right utility is defective. It identifies the 354 TSX occurrences as a review surface because only visual/runtime evidence can distinguish directional controls from intentionally physical placement.

## Current application findings

| Severity | Area | Evidence | Consequence | Required disposition after direction approval |
|---|---|---|---|---|
| P1 | Document language/direction | Root `src/app/layout.tsx` does not render authoritative `lang`/`dir`; `i18n-provider.tsx` mutates them after hydration | Initial assistive-tech and layout interpretation can be wrong; Arabic can flash LTR | Resolve locale on the server or in an authoritative pre-hydration path; test first paint and navigation changes |
| P1 | Dialog focus | Shared `dialog.tsx` prevents initial focus and return focus | Keyboard users can lose their position and focus can remain behind/away from the modal | Restore standards-compliant initial focus, trap, Escape, and return-focus behavior with regression tests |
| P1 | Modal background isolation | `GenericModal` uses `modal={false}` and manually searches for `[data-radix-dialog-content]`, which is not present on the inspected content path | Background content can remain interactive or the manual inert logic can silently fail | Use one tested modal contract; remove selector-dependent inert workarounds |
| P1 | Automated accessibility coverage | No axe, jest-axe, pa11y, screenshot assertions, or CI accessibility gate found | Regressions are invisible until manual review | Add component-level axe checks and browser-level keyboard/landmark/name/contrast checks to CI |
| P2 | Landmark hierarchy | Nexus layout and route content can each render `<main>` | Assistive navigation can expose nested/duplicate main landmarks | Make the layout own the single main landmark; routes provide sections/headers |
| P2 | Skip navigation | A skip-link setting exists but no reliable runtime skip link was found | Keyboard users traverse global chrome on every navigation | Add one visible-on-focus skip link targeting the single page main |
| P2 | RTL physical placement | 354 TSX files contain physical left/right utility usage | Drawers, icons, chevrons, spacing, and timelines may fail to mirror | Classify intentional-physical versus logical-directional usage and migrate the latter |
| P2 | Drawer semantics | Inspected drawer/modal defaults use physical right placement and hard-coded English fallback text | Arabic interaction order and announcements can be inconsistent | Use logical inline-end placement and localized accessible labels |
| P2 | Visual state proof | Locale key parity exists, but no RTL visual regression or interaction suite exists | Forms, tables, calendars, charts, and overlays can break despite translation parity | Capture Arabic/RTL reference states at desktop and narrow widths |
| P2 | Storybook coverage | One story despite 221 shared UI source files; preview lacks theme/i18n/RTL decorators | Shared states cannot be reviewed systematically | Add theme, density, locale, direction, reduced-motion, and state decorators plus foundation stories |
| P3 | Toolchain reproducibility | No `packageManager`/`engines`; CI installs latest pnpm; Playwright webServer invokes npm | Local and CI behavior can drift | Pin Node/pnpm, use one package manager, and expose canonical browser-test scripts |
| P2 | Locale usage integrity | Locale validation reported 10,780 registry keys with zero EN/AR parity gaps, but 30 undefined edition-comparison usages and 5,919 dead keys | The affected UI can expose untranslated keys or fallback copy; translator/review load remains high | Define the 30 used keys in both locales, classify generated/dynamic references, then remove genuinely dead keys in bounded batches |

## Required keyboard behavior

The approved production system must prove:

- one skip link and one main landmark per route;
- visible focus on every interactive control in light and dark themes;
- logical tab order in LTR and RTL;
- dialogs receive sensible initial focus, trap focus, close on Escape where safe, and return focus to the trigger;
- drawers announce name, role, state, and scope, and mirror to inline-end in RTL;
- table row actions have unique accessible names;
- menus, comboboxes, calendars, tabs, switches, steppers, charts, and pagination work without pointer input;
- destructive or security-sensitive actions require explicit confirmation and preserve the triggering context;
- loading uses `aria-busy`/appropriate live behavior without repeated announcements;
- empty and error states expose a useful recovery action;
- reduced-motion prevents nonessential movement.

## RTL review matrix

| Surface | What must mirror | What must not be blindly mirrored |
|---|---|---|
| Global/product navigation | rail/sidebar order, section chevrons, inline spacing | canonical logo artwork |
| Forms and wizards | label/control alignment, step sequence, previous/next placement | phone numbers, codes, API-key prefixes |
| Tables | text alignment, pagination order, action-menu anchoring | numeric/accounting direction where locale rules require LTR islands |
| Dialogs and drawers | inline-start/end placement, close/action order, focus return | security tokens and identifiers |
| Calendars/schedules | navigation controls, day progression, resource labels | time values where mixed-direction readability requires isolation |
| Charts | label alignment, legend order when meaningful | chronological axes unless the chosen locale convention explicitly reverses them |
| Football pitch/evidence | surrounding controls and text | the sporting coordinate model unless domain rules define a mirrored viewpoint |

## Responsive review matrix

Required reference widths are 1440, 1024, 768, 390, and 320 CSS pixels, plus zoom/reflow at 200% and text spacing overrides. At each width verify:

- no lost actions or inaccessible table fields;
- no page-level horizontal overflow except an explicitly labeled data scroller;
- touch targets and control spacing remain usable;
- dialog/drawer content is reachable at 200% zoom;
- sticky headers do not obscure focus;
- dense tables expose a deliberate narrow strategy rather than silently hiding critical data;
- Arabic strings do not clip and mixed-direction identifiers remain readable;
- status never relies on color alone.

## Prototype evidence

The isolated prototypes implement:

- authoritative `html lang` and `dir` before rendering;
- a visible-on-focus skip link and one main landmark;
- explicit labels for all tested inputs and names for all buttons;
- logical inline/block CSS properties for primary layout placement;
- no page-level horizontal overflow in the 390 × 844 administrator reference;
- named dialog semantics and status text plus color/shape;
- reduced-motion handling;
- explicit loading, empty, and error states.

The 42-scenario browser report recorded zero runtime errors, duplicate IDs, unnamed buttons, unlabeled fields, broken images, page-level overflow, or landmark-count failures. This is structural evidence, not a complete WCAG certification: automated contrast, real screen-reader output, complex keyboard widgets, zoom, forced colors, and user testing remain required after direction approval.

## Recommended post-approval test stack

1. Expand Storybook coverage for tokens, Button, Input, Select, Badge/Status, Card/Section, Dialog/Drawer, Table, GenericCrudView, charts, and calendars.
2. Add axe-based component checks to the existing Vitest/Testing Library setup.
3. Add Playwright keyboard and accessibility scenarios for the seven seed workflows in English/Arabic, light/dark, desktop/narrow.
4. Add deterministic screenshot comparison for the approved visual matrix.
5. Run manual NVDA + Chrome/Firefox and VoiceOver + Safari checks at wave gates.
6. Add 200% zoom, text-spacing, reduced-motion, high-contrast/forced-colors, and RTL visual review.

The final sentence above described the 2026-07-18 discovery phase. Production-worktree fixes have since been applied in the approved isolated branch; manual screen-reader, zoom/text-spacing, forced-colors, live-backend, and route-specific evidence remain open gates.

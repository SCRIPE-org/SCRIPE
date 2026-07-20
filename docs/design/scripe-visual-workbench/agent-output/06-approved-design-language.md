# SCRIPE Approved Product Design Language

> Status: **owner approved for production planning and phased implementation**  
> Approval date: 2026-07-20 (reconfirmed; supersedes the 2026-07-19 self-asserted approval below)  
> Approved direction: **bounded hybrid** — Direction A as the universal foundation, with the two evidence-backed B/C borrowings defined below  
> Supersedes: the pre-approval stop language in `00-goal-and-constraints.md` and `05-direction-evaluation.md`; it does not supersede repository architecture, security, product, or domain governance

## Approval record

**2026-07-20 correction:** the 2026-07-19 entry below inferred owner approval of this specific direction from a general "go build the UI/UX program" go-ahead, with no verifiable owner sign-off against the actual A/B/C choice. That gap was identified and the decision was reopened with the owner. On reopening, independent review of this document's actual content (color/typography/spacing/component/shell/route-archetype contract below) found it substantively sound and closely aligned with `SCRIPE_Brand_and_Showcase_System_CURRENT.md` and with a fresh, independently-reasoned structural direction (page-per-entity drill-down via the mandatory `DETAIL` route archetype, modal reserved for quick/destructive actions only — already required by this document's own rules, see "Component and interaction grammar" and "Explicit prohibitions"). The owner then explicitly delegated direction selection back to this agent ("make everything recommended for u"). This document is therefore re-adopted on its merits, not on the original shaky provenance. One concrete gap found during reconfirmation: the already-implemented `/admins` pilot (`AdminsView.tsx`) opens View/Edit as in-place modals via `GenericCrudView`, which violates this document's own anti-modal-default rule — tracked as a required fix in `08-page-migration-ledger.md`, not a reason to change the language itself.

**2026-07-19 original entry (kept for record):** The owner first approved isolated workbench-only corrections and then authorized a whole-application UI/UX improvement program. The authorization is recorded as approval of the recommended bounded hybrid because that is the only previously evaluated hybrid with defined limits:

1. **Direction A — Operational Ledger** is the production foundation.
2. **Direction B — Command Canvas** contributes a contextual inspector only to evidence-heavy review workflows.
3. **Direction C — Structured Atlas** contributes comfortable density and progressive disclosure only to onboarding, configuration, and lower-frequency reading workflows.

This is not permission to merge three unrelated visual systems, restart product discovery, redesign business workflows without evidence, or change domain behavior under the label of UX.

## Product scene

SCRIPE is used by platform administrators and sports-operations staff during long, interrupted work sessions on ordinary office laptops, shared venue workstations, and narrow mobile browsers, often while scanning dense schedules, identities, financial states, evidence, and exceptions in English or Arabic. The interface therefore defaults to a calm, light operational canvas in bright environments, provides an independently tuned neutral dark mode for lower-light work, and spends brand color only where it helps a user locate state or action.

## Product outcome

The finished interface must feel like one mature sports-operations operating system across every app route, subpage, detail page, overlay, empty/error/loading state, theme, language, and supported viewport. It must be:

- fast to scan and safe to operate;
- dense where work is dense and comfortable where comprehension matters;
- recognizably SCRIPE without violet-washed surfaces;
- familiar in its controls and distinctive in its operational hierarchy;
- equally intentional in light/dark and English/Arabic;
- accessible to WCAG 2.2 AA as the release floor;
- implementable through the existing Next.js, Tailwind, Radix, semantic-token, repository, service, and module architecture.

## Non-negotiable foundation: Operational Ledger

Direction A governs the global shell, navigation, token contract, surface hierarchy, action grammar, status language, default density, data tables, schedules, attendance, receivables, permissions, audit trails, and most CRUD/detail work.

Its structural signature is:

- a neutral operational canvas with clearly bounded work surfaces;
- a compact context strip or page header that exposes location, state, and primary action without marketing-scale hero space;
- strong row, section, and grouping rhythm instead of endless equal cards;
- visible ownership of filters, selection, bulk actions, pagination, and row actions;
- restrained violet for primary action, current selection, and unmistakable SCRIPE context;
- semantic success, warning, danger, and information colors used for meaning, never decoration;
- thin neutral dividers and low or no elevation for ordinary hierarchy;
- one consistent component vocabulary across modules.

## Bounded borrowing 1: Command Canvas inspector

The Direction B inspector is allowed only when all of the following are true:

- the user is reviewing a queue, record, conflict, or body of evidence;
- side-by-side context materially reduces navigation or comparison cost;
- selection can be represented in a stable URL or equally recoverable state;
- the inspector has a clear accessible name, focus transfer, focus return, close behavior, and responsive fallback;
- the narrow layout becomes an explicit full-screen detail step rather than a crushed split view.

Initial eligible domains are booking-conflict resolution, privileged-access review, safeguarding review, compliance evidence review, and Football Intelligence head-coach review. Ordinary create/edit forms, settings, and generic CRUD details do not earn an inspector automatically.

## Bounded borrowing 2: Structured Atlas comfort

Direction C's comfortable density and progressive disclosure are allowed for:

- onboarding and activation;
- infrequent configuration;
- multi-step setup;
- explanatory read-only detail;
- product/workspace orientation;
- empty states that teach a first useful action.

Comfortable density must not turn operational tables, schedules, attendance, receivables, audit logs, or permission matrices into card galleries. At narrow widths it collapses structurally to one column and preserves the action path.

## Visual system contract

### Color

- Use a **restrained** product color strategy: neutral surfaces plus one violet brand/action accent occupying no more than a small minority of the ordinary application canvas.
- Light theme uses a true neutral or minimally brand-tinted background, white/neutral raised surfaces, dark readable ink, and neutral separators.
- Dark theme uses near-black neutral—not violet-black—canvas, neutral raised surfaces, readable light ink, and distinct border/elevation values.
- Brand accent means primary action, current selection, focus/context, or an intentional SCRIPE marker.
- Status color never acts alone: pair it with text, icon/shape, or explicit status naming.
- Decorative gradients, colored elevation, glow, and glass blur are prohibited in ordinary product UI.
- Tenant branding may influence bounded brand moments, but cannot invalidate contrast, status semantics, focus, or security states.

### Typography

- Use the existing locally hosted Inter for Latin UI and Cairo for Arabic UI unless a later, explicitly approved brand program proves a better compatible system.
- Use a compact fixed product scale, not fluid marketing display type.
- Preserve readable body line length around 65–75 characters on prose surfaces; allow wider data structures where appropriate.
- Headings communicate page/section hierarchy; labels, buttons, and data remain familiar and untheatrical.
- Arabic text receives sufficient line height and width for expansion; mixed-direction identifiers use deliberate LTR isolation.

### Spacing and density

- Default operational density is compact-comfortable: efficient scanning without sub-44-pixel coarse-pointer targets.
- Dense tables may use compact visual rows while every actionable target remains accessible.
- Comfortable mode is semantic and scoped, not a global zoom or arbitrary whitespace multiplier.
- Spacing follows a small token scale and expresses grouping: tighter within a control group, wider between sections.
- Empty canvas is not a substitute for hierarchy. Wide screens should improve scan paths or expose useful context, not merely stretch rows.

### Surfaces, radius, border, and elevation

- Canvas, shell chrome, ordinary surface, raised surface, overlay, and selected surface each have one semantic role.
- Prefer dividers, section rhythm, and background contrast to nested cards.
- Cards are reserved for a true bounded object, comparison, or independent summary; nested cards are prohibited.
- Ordinary cards and sections use restrained radii, generally 8–12 px and never 32 px novelty rounding.
- Do not pair a decorative 1 px border with a wide soft shadow. Ordinary surfaces choose a border or subtle elevation according to hierarchy.
- Overlays alone earn stronger elevation; elevation remains neutral.

### Iconography and data visualization

- Keep one established icon family and consistent stroke/size rules.
- Icons clarify actions or states; decorative multicolor icon tiles are not a default page grammar.
- Charts use a centralized, color-blind-conscious semantic palette, clear labels, truthful zero/empty/error/stale states, and accessible summaries.
- Financial, scheduling, and performance colors must retain the same meaning across modules and themes.

### Motion

- Product motion communicates state change, feedback, loading, selection, or overlay transition only.
- Ordinary transitions target 150–250 ms; no bounce, elastic, or orchestrated page-load choreography.
- Content is visible without animation, and every nonessential effect honors `prefers-reduced-motion`.
- Buttons do not scale theatrically on routine hover/press.

## Component and interaction grammar

Every interactive component must define and test default, hover, focus-visible, active, selected/checked/expanded where applicable, disabled, loading, error, and high-contrast behavior. Component-specific rules follow.

- **Buttons:** one primary action per bounded region; secondary, quiet, and destructive variants are visually distinct; icon-only controls require names and usable targets.
- **Inputs:** persistent labels, contextual help, announced errors, clear required/read-only/disabled states, locale-aware values, and no placeholder-as-label behavior.
- **Selects/menus/popovers:** Radix keyboard/typeahead/portal behavior is preserved; no clipped menus or nested interactive elements.
- **Dialogs:** a modal is not the first layout choice. When justified, it has a title, description, initial focus, trap, Escape behavior where safe, inert background, reachable content at zoom, and trigger focus restoration.
- **Drawers/inspectors:** use logical inline-end placement, mirror in RTL, expose selected-record context, and become a full-screen detail step on narrow screens.
- **Tables:** visible column hierarchy, explicit data-scroller ownership, sticky regions that never obscure focus, labeled row actions, selection/bulk-action clarity, and deliberate narrow behavior.
- **Forms/wizards:** stable grouping, short decision steps, visible progress, validation near the source plus a recoverable summary where useful, and persistent actions on constrained heights.
- **Tabs/accordions:** use for peer sections or progressive disclosure, not to hide required steps; selection is keyboard accessible and URL-backed when deep linking matters.
- **Status/alerts/toasts:** one semantic vocabulary; explicit message, severity, consequence, and recovery action; destructive events are confirmed and reversible when the domain permits.
- **Loading/empty/error/permission:** skeletons preserve layout; empty states teach a useful next action; errors explain recovery; permission and feature/quota states are explicit and never disguised as empty data.

## Shell and information architecture

- Preserve existing routes and workspace/module ownership.
- The active Nexus-style shell is the first migration target, not a license to maintain dozens of production shell grammars.
- One skip link and one `main` landmark exist per route.
- Global navigation communicates workspace, product pack, current section, tenant context, and lock/permission state without relying on color.
- Side navigation collapses deliberately; it does not merely shrink labels.
- Breadcrumbs, page title, tabs, and contextual actions form a consistent page-header contract.
- Command search may accelerate navigation but does not replace discoverable module navigation.

## Theme and customization governance

The current runtime exposes many palettes, backgrounds, shadows, table styles, gradients, layouts, and login templates. Approval does not authorize silently deleting customer-facing options. The migration must:

1. establish canonical SCRIPE defaults;
2. map supported customization values onto semantic roles;
3. quarantine previews/experimental expressions from ordinary product surfaces;
4. deprecate or remove contradictory settings only through a separate compatibility decision with migration evidence;
5. keep accessibility invariants non-overridable;
6. prevent tenant custom CSS from bypassing security, focus, readable contrast, or protected UI semantics.

## Localization and RTL contract

- English and Arabic ship together for every changed surface.
- `lang` and `dir` are authoritative before meaningful render, not corrected only after hydration.
- Use logical CSS properties and logical placement for navigation, spacing, drawers, step order, and action anchoring.
- Do not blindly mirror canonical artwork, security tokens, codes, phone numbers, accounting identifiers, time values, or football coordinate models.
- Dates, times, numbers, currency, pluralization, and lists use locale-aware formatting.
- No concatenated translated sentences or hard-coded user-facing strings.

## Accessibility contract

WCAG 2.2 AA is the release floor. Each completed wave must prove:

- text contrast of at least 4.5:1 and applicable 3:1 large-text/UI contrast;
- visible, unobscured focus and logical keyboard order;
- semantic names, labels, descriptions, headings, landmarks, and live feedback;
- complete keyboard operation without traps;
- correct dialog/drawer focus behavior;
- 200% zoom and 320 CSS px reflow without lost actions or content;
- coarse-pointer target usability;
- color-independent status and validation;
- reduced-motion and high/forced-contrast behavior;
- English/LTR and Arabic/RTL automated plus manual evidence.

## Responsive contract

Reference widths are 1440, 1366, 1024, 768, 390, and 320 CSS px, plus 200% zoom. Responsive changes are structural:

- shell rails become deliberate navigation controls;
- split inspectors become full-screen details;
- multi-column forms collapse in decision order;
- tables expose a labeled data scroller, priority columns, or an alternate record view without silently hiding critical data;
- sticky actions remain reachable and never cover focused content;
- no page-level horizontal overflow is accepted outside a deliberate data viewport.

## Route archetype contract

All routes are migrated through shared archetypes so the app becomes more coherent without flattening genuine work differences:

- `AUTH`: focused, security-first branded moment;
- `DASH`: exceptions, work queues, decisions, and truthful summaries;
- `CRUD`: filters, data, selection, bulk/row actions, and recovery states;
- `DETAIL`: record identity, status, related evidence, history, and explicit transitions;
- `FORM`: grouped decisions, validation, progress, and safe exit;
- `STUDIO`: preview/editor separation with accessible controls and bounded experimentation;
- `HUB`: clear workspace choice/activation and capability explanation;
- `DOCS`: readable content system, treated as a separate visual workstream;
- `PLACEHOLDER`: honest capability state and useful next step, never fake completion.

## Behavior-preservation boundary

The UI/UX program may improve visual hierarchy, content grouping, responsive presentation, accessible semantics, labels/help/error copy, and interaction ergonomics. It must not change, without a separately reviewed product/domain work package:

- routes, API contracts, DTOs, query/mutation semantics, or state machines;
- backend permission, feature, quota, tenant, or security enforcement;
- module ownership, domain boundaries, repositories, services, or cross-module data access;
- financial, booking, identity, compliance, communication, integration, or evidence truth;
- destructive-action eligibility, authorization, or audit requirements;
- localization meaning or legal/compliance content.

Frontend presentation continues to resolve domain repository interfaces through established DI and never bypasses repositories/services to call HTTP directly.

## Explicit prohibitions

- No production-wide palette search-and-replace.
- No fifth visual system layered beside existing systems.
- No glassmorphism, gradient text, glow, colored shadows, or violet canvas wash in ordinary application UI.
- No nested-card or identical-card-grid default grammar.
- No novelty navigation, custom scrollbars, invented form controls, or modal-by-default flows.
- No inaccessible compactness, hidden focus, color-only status, or placeholder-only labels.
- No `left`/`right` assumptions where logical placement is intended.
- No route marked complete from source existence, compilation, or one default screenshot alone.

## Migration and evidence rule

Implementation proceeds in test-first vertical waves: contract tests and failing regression evidence, minimal shared change, affected route migration, targeted tests, visual matrix, accessibility/RTL/manual review, and ledger update. A route is complete only when its relevant realistic and non-default states pass the approved theme/locale/viewport evidence matrix.

The detailed token/component compatibility design belongs in `07-token-and-component-plan.md`. Every route and state disposition belongs in `08-page-migration-ledger.md`. Final proof and remaining limitations belong in `11-final-report.md`.

## Approval disposition

**Approved:** the bounded hybrid and a phased whole-application migration under this contract.  
**Not approved by implication:** external publishing, dependency installation, destructive repository operations, user-owned service interruption, unreviewed deletion of customization options, backend/domain redesign, or deployment.

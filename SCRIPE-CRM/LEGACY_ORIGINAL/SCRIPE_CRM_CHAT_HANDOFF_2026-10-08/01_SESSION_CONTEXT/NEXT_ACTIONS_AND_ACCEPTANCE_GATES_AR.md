# Next Execution — UI/UX Quality Gates & Scope Freeze

## Current objective (not code implementation)

Finish improving SCRIPE CRM Figma, preserve existing high-fidelity work and SCRIPE lime-first dark system. Decisions and artifacts should make implementation easier rather than adding unnecessary abstraction.

## Gate 1 — Visual accuracy per page

For **every 12 Desktop screen**, render real screenshots at high enough fidelity to inspect: alignment, spacing rhythm, typography hierarchy, data density, card layouts, table affordances, active nav and breadcrumb, actions placement, visual connectors, responsive constraints, empty/overloaded conditions. Compare deliberately to project reference images and user-provided Admin screenshot. Reject screens that look generic or worse than references. Capture list of concrete defects and fix in same file. Check specific primary workflows manually: Lead list/detail, Account directory/detail, Contacts, Opportunity Kanban/detail, Pipeline Studio, Activities and Settings.

## Gate 2 — Reusable design system (not just library counts)

Use Figma component instances for repeated elements in actual screens: KPI, Buttons, Inputs, Tabs, Table Rows, Avatars, status badges and navigation. Component variants should cover hover/focus/pressed/disabled/error/selected realistically. Design tokens must map from Figma and brand without hard-coded random new accent colors. Consolidate layered panels and clearly named frames. **Do not migrate all content into Auto Layout blindly**: preserve complex graphs/kanban geometry with deliberate constraints and tested resize behavior.

## Gate 3 — Responsive and bidirectional

Desktop 1672×941 source layouts are not enough. Define breakpoints/real behavior (large/standard desktop, tablet, mobile) per screen. Clarify which tables scroll, cards stack, drawers become full-screen, and how Kanban horizontal overflow works. RTL Arabic must be designed as actual layout, including directions for dates, amount/currency/numbers, badges, breadcrumb, keyboard focus and Arabic typography. Current three 390×844 mobile screens are **only samples**, not all CRM mobile UX.

## Gate 4 — Data, behavior, security + empty states

Visualize: no result, loading/skeleton, error/retry, access denied, validation errors, saving/success, optimistic update conflict, offline/latency, token expired, partial failure. Avoid exposing other tenants' Party candidates or a full Platform Console in Tenant CRM. Match/contact lookup should be opt-in/confirmatory; never auto-merge on fuzzy match. Lead creation should retain raw intake, not instant Party. Opportunity Won should not automatically provision a tenant.

## Gate 5 — Component Interaction/Prototypes

Actual UI prototypes for create lead → save → qualify → Party match/link or create → create opportunity (or direct opportunity if approved) → allowed stage transitions → won/lost outcome → HQ-specific approved fulfillment request. Confirmation, permission errors and undo/retry states. Do not imply clicks are functional because a Figma rectangle exists; test actual clickable prototypes and navigation.

## Gate 6 — Product scope compatibility

Overlay `CRM_P0_DECISION_PACKAGE_RC2.md` six pending signoffs on UI. Explicitly tag conceptual Figma features versus P0 acceptance. One editable default pipeline vs multi-pipeline UI; proper terminal won/lost; permissions and record ownership; WorkManagement tasks/Communication delivery; custom project handoff not SaaS tenant; CRM reports do not claim money truth. Adopt the owner's final signoff; do not decide major business items silently.

## Gate 7 — Implementation handoff *only after approval*

Produce final per-screen handoff: design link, named component library, fonts, tokens, dimensions and resizing rules, interactions, API integration owner/contracts, state matrix, acceptance criteria, accessibility, RTL, test assertions, implementation order. Backend Party readiness and CRM code status require fresh repository check; Codex local workflow only when explicitly requested, and no automatic cloud PR.

## Stop conditions / Do not do

- No unapproved implementation/code/deployment/Jira mass mutations.
- No rewrite from scratch; no random color palette departure from SCRIPE logo.
- No unverifiable claim of «100% production-ready» or WCAG compliance without actual testing.
- No spending another long discussion on architecture if user wants concrete Figma improvements.
- No treating background screenshot data as real customers, real revenue, actual plans, or authorized P0 scope.

## Desired working rhythm

Small batches of 2–3 pages, inspect screenshots before/after and fix, then run responsive/interaction QA, then report meaningful results (not tool logs). If user says «كمل», execute next batch.

# Original User Request

## Initial Request — 2026-06-28T15:39:36+03:00

Overhaul the SCRIPE commercial docs into an audience-first B2B2C SaaS product experience, covering three distinct journeys (Business Clients, Investors, and Enterprise/B2B2C clients), removing developer-facing codebase-buyer copy, and completing all missing technical module docs while ensuring no leftover "UIS" branding remains.

Working directory: d:\01_PROJECTS\SCRIPE
Integrity mode: demo

## Requirements

### R1. Complete Commercial Documentation Overhaul
- Rewrite existing commercial pages to focus on SaaS subscription benefits (what the client receives, how they grow from startup to enterprise).
- Create 19 new files detailing:
  - Business client journeys, workspace tours, marketplace and pricing.
  - Interactive Investor/Co-Founder/Partner portal pages.
  - Enterprise B2B2C value propositions (white-labeling, SLAs, isolation).
- Remove all developer-oriented jargon (CLI, clean architecture, database configurations) from the commercial section.

### R2. Interactive Persona Selector Component
- Design and build an interactive UX component within the docs layout (or specifically on the `investor-overview` page) that asks visitors about their role ("I am an Investor", "I want to be a Co-founder", "I want to be a Partner") and dynamically highlights/shows content tailored to their primary concerns.

### R3. Module & Plugin Ecosystem Documentation
- Commercial Section: A visual-centric showcase/tour of the marketplace showing how clients can extend their SaaS workspaces.
- Technical Section: A developer integration guide outlining how plugins hook into the core modular monolith.

### R4. Technical Documentation Completeness
- Document all missing modules (Subscriptions, Editions, Audit logs, Security monitoring, Webhooks, Compliance, Marketplace, Ecosystem recycle-bin).
- Create cross-cutting infrastructure guides (background jobs, cache invalidation, outbox events, ID encryption, multi-DB provider switching, rate limiting).

### R5. Complete "UIS" Brand/Code Cleanup
- Scan and replace any legacy "UIS" or "uis" project name remnants in the documentation content, diagrams, code blocks, and locale keys (e.g., changing UISDomainEventPublisher to ScripeDomainEventPublisher, uis_http_requests to scripe_http_requests) to ensure a single, consistent brand name: SCRIPE.

## Acceptance Criteria

### Content & Interactive Features
- [ ] The `investor-overview` page includes a working, high-fidelity interactive component to select and display content for Investors, Co-founders, and Partners.
- [ ] No commercial section mentions backend file structures, database tables, or developer setups.
- [ ] All 19 commercial pages are created, registered in `registry.ts`, and localized in all 7 languages.
- [ ] Technical modules and cross-cutting guides are completely written in EN and AR.

### Quality & System Integrity
- [ ] Zero instances of the project word "UIS" or "uis" exist in any docs content file (except valid UI-state prefixes like `useUIStore`).
- [ ] `scripe validate-locales` passes with 0 missing keys.
- [ ] `scripe build frontend` compiles with 0 build errors.

## Follow-up — 2026-06-28T13:28:34Z

Audit the documentation overhaul:
Step 1: Rebrand 'UIS' / 'uis' to 'SCRIPE' / 'scripe' (rename files, update code).
Step 2: Activate and register 9 commented-out pages.
Step 3: Create 10 new commercial pages.
Step 4: Create 5 new technical module pages.
Step 5: Implement interactive Persona Selector component and register it.
Step 6: Validate & verify with `scripe validate-locales` and `scripe build frontend` (both pass cleanly).
Ensure all requirements and constraints in the workspace have been met. Return a clear VICTORY CONFIRMED or VICTORY REJECTED verdict with a detailed report.


## Follow-up — 2026-06-28T16:42:29Z

Re-architect the SCRIPE docs portal to fully overhaul every commercial sub-page (70+ pages) into custom, high-fidelity visual showcase views (not plain document styling), synchronize the OKLCH theme variables precisely with the SCRIPE 3D logo's color profiles (deep violet, royal purple, magenta, and neon blue on a pure black background), and enhance the technical documentation reader UI.

Working directory: d:\01_PROJECTS\SCRIPE
Integrity mode: demo

## Requirements

### R1. Dynamic Landing Page Engine for All 70+ Commercial Sub-Pages
- Enhance `CommercialContent.tsx` and `DocContent.tsx` to act as a premium landing page layout engine.
- Instead of standard text paragraphs and tables, style all section nodes inside `.commercial-content-body` as highly polished marketing landing components:
  - **`feature-grid`**: Render as beautiful bento cards with micro-hover interactive physics and glowing borders.
  - **`table`**: Render as clean, spacing-optimized comparison tables or spec-sheets with no generic dividing lines.
  - **`flowchart`**: Render as custom graphical pipelines with neon connections and custom node states.
  - **`list`**: Render as 2-column feature tick lists or horizontal-scroll pill groups.
  - **`info`**: Render as glowing glassmorphic alert cards with custom indicator tags.
- Rework the main header/footer navigation to let users browse through categories and sub-pages seamlessly.

### R2. Color Palette Alignment with the SCRIPE Logo
- Redefine all CSS variable tokens in `commercial.css` to match the exact 3D logo asset:
  - Primary Background: Pure deep dark space/slate-black (`oklch(0.08 0.015 270)`).
  - Elevated Surfaces: Dark indigo-black (`oklch(0.12 0.02 270)`).
  - Brand Violet/Purple: Neon electric violet (`oklch(0.60 0.25 300)`).
  - Brand Blue/Indigo: Neon royal blue (`oklch(0.55 0.28 260)`).
  - Accent Magenta: Glowing magenta-pink (`oklch(0.65 0.25 330)`).
- Replace any generic cyan/light-blue coloring with the royal neon blue and deep violet profiles.
- Integrate the 3D logo (`app-logo.png` / `scripe-icon-3d.png`) visually in landing hero sections as a glowing background orb or floating centerpiece.

### R3. Interactive Technical Docs Reader UI
- Redesign the technical portal sidebar (`DocsSidebar.tsx`) with smooth collapse toggles, subtle active-states highlighting, and clean hierarchy.
- Elevate table of contents (`DocsToc.tsx`) layout.
- Polish code blocks to include a floating header, visual scroll indicators, and responsive line-wrapping options.

## Acceptance Criteria

### Visual & Interactive Quality
- [ ] The commercial color scheme is verified to match the royal purple/blue/magenta and dark background of the official SCRIPE logo.
- [ ] Every commercial page (all 70+ slugs) renders as a visual-heavy landing layout (no sidebars, full-width sections, bento visual styles).
- [ ] No generic light-cyan accent colors exist anywhere in the commercial CSS.
- [ ] Clean responsive layouts and typography on mobile devices (no clipping of headings, labels, or CTAs).

### Technical & System Quality
- [ ] `scripe validate-locales` passes with 0 errors.
- [ ] `scripe build frontend` compiles with 0 errors.

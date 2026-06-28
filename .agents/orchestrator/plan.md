# Plan — SCRIPE Docs Re-architecting

This plan details the implementation of requirements R1, R2, and R3 for the SCRIPE documentation portal.

## Milestone 1: Technical Analysis & Design Verification (Completed)
- Scanned the codebase and identified all routing, content registration, views, and styles.
- Formulated the exact structural mappings for the dynamic landing page engine, logo color mappings, and interactive controls.

## Milestone 2: Color Palette Alignment (R2)
- Update `commercial.css` variables to map to brand colors:
  - Violet (`#7c3aed` / `oklch(0.49 0.25 292.17)`) -> primary, active buttons, headings.
  - Purple (`#a855f7` / `oklch(0.65 0.25 292.05)`) -> accents, gradients.
  - Cyan (`#22d3ee` / `oklch(0.78 0.18 202.08)`) -> glowing highlights.
  - Blue (`#3b82f6` / `oklch(0.62 0.19 252.12)`) -> secondary links, info status.
- Update `docs.css` to set the primary HSL variables to match the logo violet `#7c3aed` (HSL: `262 83% 58%`).

## Milestone 3: Dynamic Landing Page Engine (R1)
- Define new block section schemas in `DocSection.ts`:
  - `landing-hero-block`
  - `stats-strip-block`
  - `value-props-block`
  - `cta-banner-block`
- Implement renderer components in `presentation/components/content/`:
  - `LandingHeroBlock.tsx`
  - `StatsStripBlock.tsx`
  - `ValuePropsBlock.tsx`
  - `CtaBannerBlock.tsx`
- Integrate new sections into `DocContent.tsx`.
- Update `CommercialDocsView.tsx` to handle standard sections and premium landing layout configurations dynamically.
- Migrate `why-scripe-overview.ts` and `investor-overview.ts` to register their structures via the new dynamic sections, resolving layout hardcoding.

## Milestone 4: Interactive Technical Docs Reader UI (R3)
- Add a collapsible sidebar toggle on the right border of `DocsSidebar.tsx` to toggle distraction-free mode.
- Build a ReaderToolbar overlay in `TechnicalDocsView.tsx` with:
  - Font size adjustment (`A-` and `A+` buttons setting state between `text-sm`, `text-base`, and `text-lg`).
  - Max-width layout toggle (adjusting main content container width from `max-w-3xl` to `max-w-6xl` or class-based equivalents).
- Enhance heading rendering in `DocContent.tsx` to display hover anchors that copy deep links to clipboard.
- Enhance `DocsToc.tsx` with an `IntersectionObserver` to highlight the current heading on scroll dynamically.

## Milestone 5: Quality Gate Verification
- Run `scripe validate-locales` to check translation consistency.
- Run `scripe build frontend` to check that the Next.js compilation succeeds with 0 errors.

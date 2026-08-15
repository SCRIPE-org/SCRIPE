# Original User Request

## Initial Request — 2026-06-28T15:51:05Z

You are the Docs Builder & Rebrander subagent. Your ID is docs_builder_1.
Your working directory is d:\01_PROJECTS\SCRIPE\.agents\worker_docs_builder_1/.
Your task is to implement the SCRIPE documentation overhaul:

### Step 1: Rebrand "UIS" / "uis" to "SCRIPE" / "scripe"
- Scan all files in `SCRIPE-Frontend/src/modules/docs` (content, locales, components, navigation, registry).
- Replace "UIS" with "SCRIPE" and "uis" with "scripe" (e.g. `UISDomainEventPublisher` -> `ScripeDomainEventPublisher`, `AddUISMediator` -> `AddScripeMediator`, `uis_http_requests` -> `scripe_http_requests`, `uis db` -> `scripe db` / `scripe db update`). Keep in mind:
  - Skip "prerequisites" (natural word).
  - Skip "UIs" when it is the plural of user interface (e.g. "settings UIs").
  - Do NOT touch `useUIStore` (valid UI-state prefix).
- Rename the following files/folders:
  - `src/data/content/infrastructure/uis-cli.ts` -> `src/data/content/infrastructure/scripe-cli.ts`
  - `src/data/content/commercial/why-uis-overview.ts` -> `src/data/content/commercial/why-scripe-overview.ts`
  - `src/locales/comm-pages/why-uis` -> `src/locales/comm-pages/why-scripe`
- Update all registry imports, navigation references, and locale index exports accordingly.

### Step 2: Activate and Register 9 Commented-Out Pages
- Uncomment the 9 imports in `registry.ts` (lines 64-68, 71, 206-208):
  - `modules/entitlements/billing-engine`
  - `modules/entitlements/invoices`
  - `modules/entitlements/dunning`
  - `modules/entitlements/tenant-plans`
  - `modules/entitlements/user-subscriptions`
  - `modules/entitlements/revenue-analytics`
  - `commercial/billing-payments`
  - `commercial/entitlements-tenant-plans`
  - `commercial/entitlements-user-subscriptions`
- Register them in `navigation.ts` in the appropriate categories (billing, subscription management, entitlements, revenue analytics under technical/commercial sections).
- Export their locales in `src/locales/pages/index.ts` and `src/locales/comm-pages/index.ts` (under correct naming e.g. `billingEngineEn`, etc.).
- Ensure their locales are added to `allDocs{Lang}` lists in `docs-registry/*.ts` for all 7 languages.

### Step 3: Create 10 New Commercial Pages
- Create the 10 commercial page files in `src/data/content/commercial/`:
  1. `business-client-journeys.ts`
  2. `workspace-tours.ts`
  3. `marketplace-showcase.ts`
  4. `pricing-showcase.ts`
  5. `investor-overview.ts` (Hosts the "persona-selector" section!)
  6. `co-founder-journey.ts`
  7. `partner-journey.ts`
  8. `white-labeling.ts`
  9. `sla-guarantees.ts`
  10. `tenant-isolation.ts`
- Write professional, high-fidelity SaaS-oriented content focusing on the commercial values, benefits, journeys, SLA, tenant isolation, white-labeling, etc.
- Register all 10 files in `registry.ts`.
- Register all 10 files in `navigation.ts` under appropriate categories (e.g. why SCRIPE, Pricing, Enterprise, or new sections).
- Create translations for all 10 pages in all 7 languages (EN, AR, FR, ES, DE, RU, ZH) under relevant locale directories (e.g. `pricing`, `enterprise`, `why-scripe` or a new `investor` directory), and export/merge them in `comm-pages/index.ts` and `docs-registry/*.ts`.

### Step 4: Create 5 New Technical Module Pages
- Create the 5 technical module files:
  1. `src/data/content/modules/audit-logs.ts`
  2. `src/data/content/modules/security-monitoring.ts`
  3. `src/data/content/modules/webhooks.ts`
  4. `src/data/content/modules/marketplace.ts`
  5. `src/data/content/modules/ecosystem-recycle-bin.ts`
- Write high-quality technical guides detailing the C# architectures, models, pipeline behaviors, caches, etc. for these modules.
- Register all 5 files in `registry.ts`.
- Register all 5 files in `navigation.ts` under the "modules" category.
- Create page-level translations in all 7 languages under `src/locales/pages/` (folders: `audit-logs`, `security-monitoring`, `webhooks`, `marketplace`, `ecosystem-recycle-bin`), export them in `pages/index.ts`, and merge them in `docs-registry/*.ts`.

### Step 5: Implement Interactive Persona Selector
- Modify `DocSection.ts`:
  - Add `"persona-selector"` to `DocSectionType`.
  - Export `PersonaSelectorSection` extending `DocSectionBase` with type `"persona-selector"`.
  - Add `PersonaSelectorSection` to `DocSection` union.
- Modify `DocContent.tsx`:
  - Import `PersonaSelector` and add case `"persona-selector"` to render the `<PersonaSelector />` component.
- Create `src/presentation/components/content/PersonaSelector.tsx`:
  - Render an interactive UI selector that asks: "What is your primary interest?" with options "I am an Investor", "I want to be a Co-founder", "I want to be a Partner".
  - When selected, dynamically display cards/tabs with details on investment opportunity, SaaS growth ROI, partner/co-founder responsibilities, etc. Make it high-fidelity using `@core/ui/button`, `@core/ui/card`, etc.
  - Translate the persona selector copy in the localizations.
- In `src/data/content/commercial/investor-overview.ts`, include a section with `{ type: "persona-selector" }`.

### Step 6: Validate & Verify
- Run `scripe validate-locales` and fix any key mismatches.
- Run `scripe build frontend` to verify that everything compiles successfully with no errors.
- Ensure all legacy "UIS" instances (case-insensitive) are gone from doc content files.

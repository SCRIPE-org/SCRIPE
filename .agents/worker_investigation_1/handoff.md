# Handoff Report — Documentation Overhaul Investigation

## Observation

We scanned the `SCRIPE-Frontend/src/modules/docs` directory for occurrences of legacy "UIS" or "uis" (ignoring `useUIStore`). We also compared `registry.ts` and `navigation.ts` with the content directories (`commercial` and `modules/entitlements`) to locate commented-out files, missing navigation items, and verify what files/registrations/locales are missing.

Here are the detailed findings:

### 1. Legacy "UIS"/"uis" Occurrences
We identified both case-sensitive and case-insensitive remnants of the legacy name. Below is the categorized list of files and specific occurrences (excluding "prerequisites", which is a natural English word containing the substring `uis`, and `useUIStore`):

#### File Names containing legacy name:
- `src/data/content/infrastructure/uis-cli.ts` (Should be renamed to `scripe-cli.ts` or `cli.ts`)
- `src/data/content/commercial/why-uis-overview.ts` (Should be renamed to `why-scripe-overview.ts` or `why-overview.ts`)
- `src/locales/comm-pages/why-uis/` (Locale folder containing `en.ts`, `ar.ts`, `de.ts`, `es.ts`, `fr.ts`, `ru.ts`, `zh.ts` - should be renamed to `why-scripe/`)

#### Occurrences in Content & Code Blocks:
- **`src/data/content/architecture/cqrs-pipeline.ts`** (Line 694): `services.AddUISMediator(`
- **`src/data/content/architecture/domain-events.ts`** (Lines 114, 115, 119, 386, 387): `UISDomainEventPublisher`
- **`src/data/content/commercial/why-uis-overview.ts`** (Numerous places): `whyUISOverview`, `uisApproach`, etc.
- **`src/data/content/commercial/competitive-advantages.ts`** (Lines 19, 22-26): `uisApproach`, `compUISI1` to `compUISI5`
- **`src/data/content/commercial/compliance-gdpr.ts`** (Line 14): `uisFeatureCol`
- **`src/data/content/commercial/localization-i18n.ts`** (Line 33): `uisRTL`
- **`src/data/content/commercial/observability-monitoring.ts`** (Lines 81-86): Prometheus metrics named `uis_http_requests_total`, `uis_http_request_duration_ms`, `uis_db_query_duration_ms`, `uis_cache_hits_total`, `uis_active_sessions`, `uis_background_jobs_total`
- **`src/data/content/features/dashboard-builder.ts`** (Line 302): `uis_admin_prefs_version` (localStorage key)
- **`src/data/content/infrastructure/load-testing.ts`** (Lines 71, 77, 102-104, 122-123, 329, 333, 340, 343): k6 trend/rate metrics (`uis_login_duration`, `uis_login_fail_rate`, `uis_token_refresh_duration`), database backups (`uis_full.bak`, `uis_backup.dump`), and database name (`uis_db`)
- **`src/data/content/modules/plugins/plugins-overview.ts`** (Line 686): `uis db update -m Plugins` (code snippet)
- **`src/data/content/registry.ts`** (Lines 119, 134): `import "./infrastructure/uis-cli";`, `import "./commercial/why-uis-overview";`
- **`src/data/navigation.ts`** (Lines 486, 662, 668): `infrastructure.uisCli.title`, `nav.commercialWhyUIS`, `commercial.whyUISOverview.title`

#### Occurrences in Locales (docs-registry, pages, and comm-pages):
- **`src/locales/comm-pages/index.ts`** (Lines 5-11, 98): re-exports and lazy loader maps for `why-uis`
- **`src/locales/docs-registry/{ar,de,en,es,fr,ru,zh}.ts`** (Lines 16, 52): imports and merges `commWhyUIS`
- **`src/locales/pages/architecture/fr.ts`** (Line 396): `monolithe UIS`
- **`src/locales/pages/architecture/ru.ts`** (Line 395): `архитектуре UIS`
- **`src/locales/pages/architecture/zh.ts`** (Line 383): `UIS 模块化`
- **`src/locales/pages/common/{ar,de,en,es,fr,ru,zh}.ts`** (Line 65): `commercialWhyUIS: "Why SCRIPE"` (requires rebranding)
- **`src/locales/pages/features/de.ts`** (Lines 561, 591, 1041): `UISs Enterprise-Klasse`, `UISs Provider-basiertem`, `UISs zentrale`
- **`src/locales/pages/features/zh.ts`** (Lines 988, 1001): `UIS的核心`, `UIS前端完整的`
- **`src/locales/pages/get-started/{ar,de,en,es,fr,ru,zh}.ts`**: `UIS_` environment variable prefix
- **`src/locales/pages/infrastructure/de.ts`** (Lines 358, 400): `UISs Health-Endpoints`, `UISs Enterprise Audit Trail`
- **`src/locales/pages/infrastructure/{ar,de,en,es,fr,ru,zh}.ts`**: `uis_login_duration`, `uis_login_fail_rate` descriptions
- **`src/locales/pages/modules/de.ts`** (Lines 13, 32, 54): `UISs Engine`, `UISs standardmäßigem`, `UISs Standard-Registrierungsmuster`
- **`src/locales/pages/modules/zh.ts`** (Lines 707, 716, 746, 763): `UIS` in translation content
- **`src/locales/comm-pages/customization/de.ts`** (Lines 37, 40): `UISs Barrierefreiheitskontrollen`, `UISs Customizer`

---

### 2. Commented-out Files & Missing Navigation Entries

#### Commented-out in `registry.ts`:
- **6 Technical Submodules**:
  1. `modules/entitlements/billing-engine` (exists in filesystem)
  2. `modules/entitlements/invoices` (exists in filesystem)
  3. `modules/entitlements/dunning` (exists in filesystem)
  4. `modules/entitlements/tenant-plans` (exists in filesystem)
  5. `modules/entitlements/user-subscriptions` (exists in filesystem)
  6. `modules/entitlements/revenue-analytics` (exists in filesystem)
- **3 Commercial Submodules**:
  7. `commercial/billing-payments` (exists in filesystem)
  8. `commercial/entitlements-tenant-plans` (exists in filesystem)
  9. `commercial/entitlements-user-subscriptions` (exists in filesystem)

#### Missing from `navigation.ts`:
All of the above 9 files are entirely missing from `navigation.ts`. Additionally:
- `modules/entitlements/crm-leads` is imported in `registry.ts` but is missing from `navigation.ts`.

---

### 3. The 19 New Files to Create/Register

To satisfy the R1 requirement of shifting the commercial docs to a B2B2C SaaS-audience focus and covering the technical/billing submodules, we need exactly 19 files. 9 of these already exist in the filesystem but are commented-out/unregistered. The remaining 10 are new pages that must be created from scratch.

#### A. 9 Existing but Commented-out/Unregistered Files:
1. `src/data/content/modules/entitlements/billing-engine.ts` (Technical Billing Engine)
2. `src/data/content/modules/entitlements/invoices.ts` (Technical Invoices)
3. `src/data/content/modules/entitlements/dunning.ts` (Technical Dunning)
4. `src/data/content/modules/entitlements/tenant-plans.ts` (Technical Tenant Plans)
5. `src/data/content/modules/entitlements/user-subscriptions.ts` (Technical User Subscriptions)
6. `src/data/content/modules/entitlements/revenue-analytics.ts` (Technical Revenue Analytics)
7. `src/data/content/commercial/billing-payments.ts` (Commercial Billing/Payments)
8. `src/data/content/commercial/entitlements-tenant-plans.ts` (Commercial Tenant Plans)
9. `src/data/content/commercial/entitlements-user-subscriptions.ts` (Commercial User Subscriptions)

#### B. 10 New Commercial Pages to Create:
10. `src/data/content/commercial/business-client-journeys.ts` (Business client journeys)
11. `src/data/content/commercial/workspace-tours.ts` (SaaS Workspace tour)
12. `src/data/content/commercial/marketplace-showcase.ts` (Marketplace tour)
13. `src/data/content/commercial/pricing-showcase.ts` (SaaS Pricing matrix)
14. `src/data/content/commercial/investor-overview.ts` (Investor Portal overview - hosts the Persona Selector component!)
15. `src/data/content/commercial/co-founder-journey.ts` (Co-founder journey)
16. `src/data/content/commercial/partner-journey.ts` (Strategic Partner opportunities)
17. `src/data/content/commercial/white-labeling.ts` (Enterprise White-labeling guide)
18. `src/data/content/commercial/sla-guarantees.ts` (Enterprise SLA & Support guarantees)
19. `src/data/content/commercial/tenant-isolation.ts` (Enterprise Security & Tenant Isolation details)

---

### 4. Missing Locales & Registrations

- **Locales missing for the 6 technical submodules (commented-out)**:
  - Page-level locales exist in `src/locales/pages/` under `billing-engine/`, `dunning/`, `invoices/`, `revenue-analytics/`, `tenant-plans/`, and `user-subscriptions/` for all 7 languages.
  - However, they are NOT exported in `src/locales/pages/index.ts` (except `revenue-analytics` which is exported) nor registered in its `pageLoaders` registry map.
  - `crm-leads` is missing its page-level locales in `src/locales/pages/` completely, and is not imported in `locales/docs-registry/*.ts` or exported in `locales/pages/index.ts`.
- **Locales missing for the 3 commercial submodules (commented-out)**:
  - They are missing from `src/locales/comm-pages/entitlements/` or other relevant sections since the translations for these individual sub-pages do not exist inside the commercial locales yet.
- **Locales missing for the 10 new commercial pages**:
  - Entirely missing from the commercial locale directories (they must be created and added under `comm-pages/enterprise`, `comm-pages/pricing`, and a new folder `comm-pages/investor` or similar, and registered in `comm-pages/index.ts` and `docs-registry/*.ts`).
- **Missing Technical Modules (from R4)**:
  - Five modules have neither content files nor registrations nor locales:
    - **Audit logs** (needs content in `src/data/content/modules/audit-logs.ts`)
    - **Security monitoring** (needs content in `src/data/content/modules/security-monitoring.ts`)
    - **Webhooks** (needs content in `src/data/content/modules/webhooks.ts`)
    - **Marketplace** (needs content in `src/data/content/modules/marketplace.ts`)
    - **Ecosystem recycle-bin** (needs content in `src/data/content/modules/ecosystem-recycle-bin.ts`)
  - All of these need corresponding page locales in `src/locales/pages/` (for all 7 languages), and imports in `registry.ts`, `navigation.ts`, `locales/pages/index.ts`, and `docs-registry/*.ts`.

---

## Logic Chain

1. We used the case-sensitive and case-insensitive search queries to isolate legacy references. We carefully excluded the word "prerequisites" which contains `uis` in standard English.
2. By reading `registry.ts`, we discovered the exact 9 imports that were commented out.
3. By checking the files under `modules/entitlements` and `commercial` in the filesystem, we confirmed that all 9 commented-out files actually exist but are deactivated.
4. By analyzing the B2B2C SaaS-focused commercial requirements in R1, R2 and R4, we mapped the required topics (client journeys, workspace tours, marketplace/pricing, investor portal, co-founder/partner portal, white-labeling, SLAs, and tenant isolation) to a clean set of 10 new files, which combined with the 9 commented-out files, makes exactly 19 files.
5. By scanning the `src/locales/pages/` and `src/locales/comm-pages/` directories, we pinpointed exactly where locales are missing, and which files need exports and registration updates.

---

## Caveats

- **False Positives**: The word "prerequisites" and its translations (like French "prérequis", Spanish "requisitos") contain the string `uis`. These are natural words and must NOT be renamed.
- **Plural UIs**: In `locales/comm-pages/modules/en.ts`, the term "settings UIs" is a valid plural of UI and should remain.
- **German/Chinese Translations**: The German (`de.ts`) and Chinese (`zh.ts`) page translations have several specific instances of "UIS" (e.g. `UISs Health-Endpoints`, `UISs Enterprise Audit Trail`) which must be localized to "SCRIPE" or "SCRIPEs".

---

## Conclusion

We have successfully mapped all legacy branding instances and created a comprehensive list of the 19 files (9 existing commented-out, 10 new commercial) that need to be activated/created. We also identified which registrations and translations are missing for both the 19 files and the missing technical modules.

---

## Verification Method

The orchestrator can verify this report by:
1. Grepping for the specific files in `src/data/content/commercial` and checking their contents.
2. Checking `registry.ts` lines 64-68, 71, and 206-208 to verify the commented-out imports.
3. Checking `navigation.ts` lines 539-653 to verify that the 7 technical submodules/modules are missing from the navigation schema.

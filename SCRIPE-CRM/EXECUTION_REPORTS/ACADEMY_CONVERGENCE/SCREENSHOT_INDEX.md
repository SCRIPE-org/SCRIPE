# SCRIPE Academy ↔ `origin/development` Convergence — Unmocked Playwright Screenshot Evidence Index (`74` Captures)

All **74** high-resolution PNG screenshots were captured against a **real Kestrel `.NET 10` backend (`:5035` on disposable PostgreSQL `SCRIPE_CONV_BASE_A`, `SCRIPE_UAT` untouched)** and a **real Next.js 16 production build (`:3000`)** with zero mocked API responses, zero console/page errors, zero HTTP 5xx responses, and direct pixel-level sign-off by `@qa-playwright`, `@qa-lead` (`#484`), `@ux-expert` (`#471`), `@ux-a11y` (`#481`), `@product-business-lead` (`#472`/`#485`), and `@security-lead` (`#487`).

---

## 1. Batch 1 — Canonical `TanStackCrudTable` Core Modules & Academy Operational Tables (`32` Captures)

| # | File (`screenshots/batch1/`) | Module / Route | Theme / Locale / Viewport | Verified Invariant |
|---|---|---|---|---|
| 1 | `b1_01_crm_leads_light_en.png` | `CRM` `/crm/leads` | Light · EN LTR · `1440×900` | `TanStackCrudTable` cutover + `customTableProps` parity |
| 2 | `b1_02_crm_leads_dark_en.png` | `CRM` `/crm/leads` | Dark · EN LTR · `1440×900` | Flat-matte Obsidian contrast (`FE-037 = 0`) |
| 3 | `b1_03_crm_leads_mobile_dark.png` | `CRM` `/crm/leads` | Dark · EN LTR · `390×844` | Responsive `< md` mobile cards, `0` horizontal overflow |
| 4 | `b1_04_crm_leads_ar_rtl.png` | `CRM` `/crm/leads` | Dark · AR RTL · `1440×900` | RTL column & action menu alignment |
| 5 | `b1_05_crm_opportunities_light_en.png` | `CRM` `/crm/opportunities` | Light · EN LTR · `1440×900` | Pipeline list + sorting parity |
| 6 | `b1_06_hrms_staff_dark_en.png` | `HRMS` `/hrms/staff-members` | Dark · EN LTR · `1440×900` | Staff directory `TanStackCrudTable` |
| 7 | `b1_07_hrms_qualifications_dark_en.png` | `HRMS` `/hrms/qualifications` | Dark · EN LTR · `1440×900` | Qualifications CRUD list |
| 8 | `b1_08_hrms_assignments_dark_en.png` | `HRMS` `/hrms/staff-assignments` | Dark · EN LTR · `1440×900` | Branch/role assignments list |
| 9 | `b1_09_hrms_staff_mobile_390.png` | `HRMS` `/hrms/staff-members` | Dark · EN LTR · `390×844` | Mobile card fallback (`md:hidden`) |
| 10 | `b1_10_admins_light_en.png` | `Identity` `/admins` | Light · EN LTR · `1440×900` | Admin management `GenericCrudView` -> `TanStackCrudTable` |
| 11 | `b1_11_admins_dark_en.png` | `Identity` `/admins` | Dark · EN LTR · `1440×900` | Dark surface + status pills |
| 12 | `b1_12_admins_mobile_390.png` | `Identity` `/admins` | Dark · EN LTR · `390×844` | `390px` mobile card rendering |
| 13 | `b1_13_roles_dark_en.png` | `Identity` `/roles` | Dark · EN LTR · `1440×900` | Roles & PBAC templates list |
| 14 | `b1_14_venue_receivables_light_en.png` | `Venue` `/venue/money/receivables` | Light · EN LTR · `1440×900` | Venue Finance receivables parity |
| 15 | `b1_15_venue_receivables_dark_en.png` | `Venue` `/venue/money/receivables` | Dark · EN LTR · `1440×900` | Dark theme financial badges |
| 16 | `b1_16_venue_resources_dark_en.png` | `Venue` `/venue/resources` | Dark · EN LTR · `1440×900` | Venue resources + `SportsCore` sport reference |
| 17 | `b1_17_academy_fees_light_en.png` | `Academy` `/academy/fees-receivables` | Light · EN LTR · `1440×900` | **`W3-CATCH-06` Recaptured:** `All (2)` = `Invoiced (1)` + `Waived (1)`, `Tariq` `Invoiced` |
| 18 | `b1_18_academy_fees_dark_en.png` | `Academy` `/academy/fees-receivables` | Dark · EN LTR · `1440×900` | **`W3-CATCH-06` Recaptured:** Dark `CrudStatusTabs` badge contrast + Finance Inspector `Invoiced` |
| 19 | `b1_19_academy_fees_light_ar_rtl.png` | `Academy` `/academy/fees-receivables` | Light · AR RTL · `1440×900` | **`W3-CATCH-06` Recaptured:** `مفوترة (1)` + Latin numerals `500.00 SAR` |
| 20 | `b1_20_academy_fees_tablet_768.png` | `Academy` `/academy/fees-receivables` | Light · EN LTR · `768×1024` | **`GF-P2-01` Recaptured:** Unclipped `768px` tablet topbar & breadcrumbs + reconciled `Invoiced (1)` & `Waived (1)` |
| 21 | `b1_21_academy_fees_mobile_390.png` | `Academy` `/academy/fees-receivables` | Dark · EN LTR · `390×844` | Single-column `StatGrid` mobile stacking (`500 SAR` unclipped) |
| 22 | `b1_22_academy_enrollments_light_en.png` | `Academy` `/academy/enrollments` | Light · EN LTR · `1440×900` | `operational-split` enrollments + `0` opaque wire IDs |
| 23 | `b1_23_academy_enrollments_dark_en.png` | `Academy` `/academy/enrollments` | Dark · EN LTR · `1440×900` | Dark enrollments split inspector |
| 24 | `b1_24_academy_enrollments_ar_rtl.png` | `Academy` `/academy/enrollments` | Dark · AR RTL · `1440×900` | AR RTL enrollments & status badges |
| 25 | `b1_25_academy_enrollments_mobile_390.png` | `Academy` `/academy/enrollments` | Dark · EN LTR · `390×844` | Mobile enrollments cards (`0` overflow) |
| 26 | `b1_26_academy_groups_light_en.png` | `Academy` `/academy/groups` | Light · EN LTR · `1440×900` | **`W3-CATCH-04` Verified:** `3` populated `HILAL` squads visible to Tenant Admin |
| 27 | `b1_27_academy_groups_dark_en.png` | `Academy` `/academy/groups` | Dark · EN LTR · `1440×900` | Dark training groups & capacity bars |
| 28 | `b1_28_academy_groups_mobile_390.png` | `Academy` `/academy/groups` | Dark · EN LTR · `390×844` | Mobile training group cards |
| 29 | `b1_29_academy_sessions_table_light_en.png` | `Academy` `/academy/sessions` | Light · EN LTR · `1440×900` | Live created session persisted across hard page reload |
| 30 | `b1_30_academy_sessions_calendar_dark_en.png` | `Academy` `/academy/sessions` | Dark · EN LTR · `1440×900` | 7-col `month-grid` calendar view |
| 31 | `b1_31_academy_sessions_calendar_ar_rtl.png` | `Academy` `/academy/sessions` | Dark · AR RTL · `1440×900` | AR RTL calendar grid |
| 32 | `b1_32_academy_sessions_mobile_390.png` | `Academy` `/academy/sessions` | Dark · EN LTR · `390×844` | Mobile sessions toolbar (duplicate toggle overlap resolved) |

---

## 2. Batch 2 — Platform Cutover, `/settings` `stage.tsx`, All `18` Academy Routes & Security Gates (`34` Captures)

| # | File (`screenshots/batch2/`) | Module / Route | Theme / Locale / Viewport | Verified Invariant |
|---|---|---|---|---|
| 33 | `b2_01_settings_stage_light_en.png` | `Core Settings` `/settings` | Light · EN LTR · `1440×900` | `stage.tsx` migrated onto `TanStackCrudTable` (`GenericTable` retired); unclipped preview pills |
| 34 | `b2_02_settings_stage_dark_en.png` | `Core Settings` `/settings` | Dark · EN LTR · `1440×900` | Dark `stage.tsx` table density preview |
| 35 | `b2_03_party_people_light_en.png` | `PartyKernel` `/party/people` | Light · EN LTR · `1440×900` | Batch 2 `GenericCrudView` consumer regression |
| 36 | `b2_04_custom_fields_light_en.png` | `CustomFields` `/custom-fields` | Light · EN LTR · `1440×900` | Batch 2 custom fields table parity |
| 37 | `b2_05_entitlements_editions_dark_en.png` | `Entitlements` `/entitlements/editions` | Dark · EN LTR · `1440×900` | Editions matrix (`Academy.Enabled` + quotas) |
| 38 | `b2_06_work_items_light_en.png` | `WorkManagement` `/work-management` | Light · EN LTR · `1440×900` | Batch 2 work items list |
| 39 | `b2_07_data_exchange_jobs_dark_en.png` | `DataTransfer` `/data-exchange` | Dark · EN LTR · `1440×900` | DataExchange hub (`5` Academy datasets wired) |
| 40 | `b2_08_sileo_playground_light.png` | `Core UI` Sileo Toast | Light · EN LTR · `1440×900` | Sileo toast & `useConfirmedAction` light contrast |
| 41 | `b2_09_sileo_playground_dark.png` | `Core UI` Sileo Toast | Dark · EN LTR · `1440×900` | Sileo toast dark contrast (`globals.css` line 7 order intact) |
| 42 | `b2_10_academy_overview_light_en.png` | `Academy` `/academy` | Light · EN LTR · `1440×900` | Recaptured live KPIs (`100.0 %` & `500 SAR` unclipped, `0` fabricated mocks) |
| 43 | `b2_11_academy_overview_dark_en.png` | `Academy` `/academy` | Dark · EN LTR · `1440×900` | **`GF-P2-01` Recaptured:** Dark overview KPI strip (`100.0 %` & `500 SAR` unclipped) & live quota bars |
| 44 | `b2_12_academy_overview_ar_rtl.png` | `Academy` `/academy` | Dark · AR RTL · `1440×900` | AR RTL overview with uniform `ar-EG-u-nu-latn` Latin digits |
| 45 | `b2_13_academy_overview_mobile_390.png` | `Academy` `/academy` | Dark · EN LTR · `390×844` | `390px` mobile overview (`0` overflow) |
| 46 | `b2_14_academy_programs_light_en.png` | `Academy` `/academy/programs` | Light · EN LTR · `1440×900` | Programs catalog & quota-backed creation |
| 47 | `b2_15_academy_offerings_dark_en.png` | `Academy` `/academy/offerings` | Dark · EN LTR · `1440×900` | Program offerings (`WeeklySchedulePicker` + MVVM clean) |
| 48 | `b2_16_academy_seasons_light_en.png` | `Academy` `/academy/seasons` | Light · EN LTR · `1440×900` | Seasons & terms (`academy-programs` PBAC aligned) |
| 49 | `b2_17_academy_locations_dark_en.png` | `Academy` `/academy/locations` | Dark · EN LTR · `1440×900` | External training locations |
| 50 | `b2_18_academy_setup_sports_light_en.png` | `Academy` `/academy/setup/sports` | Light · EN LTR · `1440×900` | Multi-sport activation (`SportsCore` catalog) |
| 51 | `b2_19_academy_athletes_light_en.png` | `Academy` `/academy/athletes` | Light · EN LTR · `1440×900` | Athlete directory (`ATH-00001..00003`, non-wrapping `DOB: 2018-08-20`) |
| 52 | `b2_20_academy_athletes_dark_en.png` | `Academy` `/academy/athletes` | Dark · EN LTR · `1440×900` | Dark athlete cards & minor safeguarding |
| 53 | `b2_21_academy_athletes_mobile_390.png` | `Academy` `/academy/athletes` | Dark · EN LTR · `390×844` | `390px` mobile athlete directory |
| 54 | `b2_22_public_card_light_en.png` | `Public` `/academy/card/[token]` | Light · EN LTR · `1440×900` | Non-PII public pass: real scannable PNG QR in `bg-white` quiet zone, `Intake Date: 2026-09-01`, **`0` bearer token footer / `0` `AthleteId`** |
| 55 | `b2_23_public_card_ar_rtl.png` | `Public` `/academy/card/[token]` | Dark · AR RTL · `1440×900` | Bilingual AR RTL public pass (`أكاديمية الهلال` / real branch & sport names) |
| 56 | `b2_24_academy_trials_light_en.png` | `Academy` `/academy/trials` | Light · EN LTR · `1440×900` | Populated `Khaled Omar` trial + API-driven 5-criteria `TrialRubricScorer` |
| 57 | `b2_24b_academy_trials_dark_en.png` | `Academy` `/academy/trials` | Dark · EN LTR · `1440×900` | Dark `TrialRubricScorer` 1–10 evaluation grid |
| 58 | `b2_25_academy_group_detail_dark_en.png` | `Academy` `/academy/groups/[id]` | Dark · EN LTR · `1440×900` | Squad detail roster (`0` `kOL039fB` wire-ID leak, single `[Active]` badge) |
| 59 | `b2_26_academy_attendance_light_en.png` | `Academy` `/academy/attendance` | Light · EN LTR · `1440×900` | Attendance session queue |
| 60 | `b2_27_academy_attendance_session_dark_en.png` | `Academy` `/academy/attendance/[sessionId]` | Dark · EN LTR · `1440×900` | **`W3-CATCH-05` Verified:** Live attendance roll-call (`1 saved`, `Present`, `Correct` + `History`) |
| 61 | `b2_27b_academy_attendance_session_light_en.png` | `Academy` `/academy/attendance/[sessionId]` | Light · EN LTR · `1440×900` | Light attendance register |
| 62 | `b2_27c_academy_attendance_session_ar_rtl.png` | `Academy` `/academy/attendance/[sessionId]` | Dark · AR RTL · `1440×900` | AR RTL attendance register (`المحفوظ: 1`) |
| 63 | `b2_27d_academy_attendance_session_mobile_390.png` | `Academy` `/academy/attendance/[sessionId]` | Dark · EN LTR · `390×844` | `390px` mobile coach pitch-side roll-call |
| 64 | `b2_28_academy_reports_light_en.png` | `Academy` `/academy/reports` | Light · EN LTR · `1440×900` | Operational metrics (`OfferingNameAr` + real sport names, `0` `Codex` copy) |
| 65 | `b2_29_gate_feature_unavailable_sports_starter.png` | `Gate` `/academy` (`sports-starter`) | Dark · EN LTR · `1440×900` | `<FeatureUnavailableGate featureKey="Academy.Enabled" />` on disabled edition |
| 66 | `b2_30_gate_tenant_context_required.png` | `Gate` `/academy` (`Super Admin`) | Dark · EN LTR · `1440×900` | `<TenantContextRequiredGate />` when platform Super Admin has no tenant selected |

---

## 3. Wave 4 — 8-Persona Role/Branch/FLS Live UAT Matrix (`8` Captures)

| # | File (`screenshots/wave4/`) | UAT Persona | Branch / Scope Boundary | Verified Live Result |
|---|---|---|---|---|
| 67 | `w4_01_director_overview.png` | **Academy Director** (`uat.academydirector@hilal.local`) | All `HILAL` branches (`branches.scope-override`) | Full multi-branch KPIs (`100.0 %`, `500 SAR`), quotas (`3/500`, `2/50`, `3/50`), all management CTAs |
| 68 | `w4_02_branchmgr_riyadh_groups.png` | **Branch Manager — Riyadh** (`uat.branchmanager@hilal.local`) | `OperationalScopeGrant` (`Branch = Riyadh` only) | Sees Riyadh squads ONLY; Jeddah groups & sessions return `0` / `404` |
| 69 | `w4_03_headcoach_riyadh_groups.png` | **Head Coach — Riyadh** (`uat.coach@hilal.local`) | Assigned Riyadh football groups | Scoped to assigned Riyadh squads & attendance roll-call; medical/guardian FLS enforced |
| 70 | `w4_04_swimcoach_jeddah_athletes.png` | **Specialist Swim Coach — Jeddah** (`uat.swimcoach@hilal.local`) | `OperationalScopeGrant` (`Branch = Jeddah` + assigned swim squad) | Strict Jeddah-only athlete visibility; Riyadh athletes invisible (`404` on direct encrypted ID) |
| 71 | `w4_05_frontdesk_riyadh_athletes.png` | **Front Desk Intake — Riyadh** (`uat.frontdesk@hilal.local`) | `Branch = Riyadh` intake & guardian contact | Athlete intake + guardian contact workflows permitted in Riyadh; medical notes & Jeddah blocked |
| 72 | `w4_06_finance_receivables.png` | **Finance Operator** (`uat.finance@hilal.local`) | Commercial & receivables scope | **`W3-CATCH-06` Recaptured:** Reconciled `All (2)` = `Invoiced (1)` + `Waived (1)`, CSV export (`CsvFormulaGuard`), medical FLS masked |
| 73 | `w4_07_auditor_readonly_groups.png` | **Read-Only Auditor** (`uat.auditor@hilal.local`) | Tenant-wide read-only (`*.view`, `0` mutation perms) | Zero Create/Edit/Delete CTAs rendered; direct `POST`/`PUT`/`DELETE` API calls rejected `403`; PII redacted (`0` raw National IDs) |
| 74 | `w4_08_guardian_session.png` | **End-User Guardian Boundary** | Non-Admin Customer Identity | Rejected `401`/`403` from backoffice Admin `/login` & `/api/v1/academy/*` while public `/academy/card/[token]` QR pass works anonymously with `0` PII |

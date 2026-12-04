# SCRIPE HRMS — UI/UX, Theme, Localization & Responsive Matrix

- **Branch:** `HRMS`
- **Next.js Version:** `16.4.6` (Turbopack)
- **Themes Verified:** Light (`#f7f8f5` ground / `#ffffff` surface) & Dark (`#050506` ground / `#0d0d0e` surface) with Nexus tokens (`--nx-ground`, `--nx-surface`, `--nx-ink`, `--nx-on-fill`)
- **Languages & Direction Verified:** English (`dir="ltr"`) & Arabic (`dir="rtl"`) with `scripe validate-locales`: **0 missing EN/AR keys globally**, **0 undefined keys** in `hrms/*` and `organization-core/*`
- **Architecture Compliance (`scripe arch-check --json`):** Score `96` (`frontendScore: 96`, `backendScore: 95`), `0` critical violations (`hrmsOrgCritical: 0`)

---

## 1. Responsive Viewport Coverage Matrix

Measured via live Playwright assertions (`document.documentElement.scrollWidth <= window.innerWidth + 2`) in `hrms-release-readiness.spec.ts` (`RR-2`) and `hrms-final-quality-gate.spec.ts` (`Gate 4`) across both EN/Light and AR/Dark modes:

| Viewport Width | Device Class | Tested Routes | Overflow Result | Layout Behavior Notes |
|---|---|---|---|---|
| `320 x 640` | Narrow Mobile | `/organization/departments`, `/hrms/attendance`, `/hrms/leaves`, `/hrms/recruitment` | **0 overflow** | Desktop secondary rail (`240px`) hidden cleanly (`hidden lg:flex`); filters & cards stack cleanly |
| `360 x 740` | Standard Mobile | `/hrms/recruitment`, `/hrms/employees` | **0 overflow** (`#nexus-content` width > 240px) | Verified visually in `08-employees-ar-dark-360-mobile.png`; secondary rail hidden, filters & cards full-width. Minor observation: topbar user pill badge sits near edge on 360px RTL |
| `390 x 844` | Modern Mobile | `/hrms/employees` | **0 overflow** | Clean single-column responsive card stack |
| `768 x 1024` | Tablet Portrait | `/hrms/attendance`, `/hrms/leaves`, `/hrms/recruitment` | **0 overflow** | Secondary rail remains collapsed into mobile drawer below `1024px` (`lg:flex`) |
| `1024 x 768` | Tablet Landscape / Small Desktop | `/hrms/leaves` | **0 overflow** | Dual-rail sidebar (`64px` + `240px`) visible at `lg` breakpoint; horizontal tables legible |
| `1280 x 800` | Standard Laptop | `/hrms/payroll`, `/hrms/employees` | **0 overflow** | Verified visually in `05-employees-en-dark-1280.png` |
| `1440 x 900` | Standard Desktop | `/organization/departments`, `/hrms/recruitment`, `/hrms/leaves`, `/hrms/payroll` | **0 overflow** | Verified visually in `02`, `03`, `04`, `06`, `07`, `09` screenshots |
| `1920 x 1080` | Wide Desktop | `/organization/departments`, `/hrms` | **0 overflow** | Balanced container widths with generous breathing room |

---

## 2. Mode & Feature Screen Matrix (Settled UI Inspection)

| Screen | EN + Light | EN + Dark | AR + Light (RTL) | AR + Dark (RTL) | Visual & Functional Notes |
|---|---|---|---|---|---|
| `/organization/departments` | Pass (`02-departments-en-light-1440.png`) | Pass (DOM/overflow) | Pass (`06-departments-ar-light-1440.png`) | Pass (`07-ar-rtl-organization-departments.png`) | RTL table alignment, parent/child hierarchy, crisp badges & actions |
| `/hrms/recruitment` | Pass (`03-recruitment-en-light-1440.png`) | Pass (DOM/overflow) | Pass (`RR-2` DOM) | Pass (`04-ar-rtl-dark-recruitment-directory.png`) | Multi-round interview & conversion UI, bilingual status badges |
| `/hrms/employees` | Pass (`hrms-final-quality-gate`) | Pass (`05-employees-en-dark-1280.png`) | Pass (`RR-2` DOM) | Pass (`08-employees-ar-dark-360-mobile.png`, `08-ar-rtl-hrms-employees.png`) | Desktop table -> mobile stacked cards cleanly below `lg` |
| `/hrms/employees/[id]` | Pass (`01-employee-profile-8tabs-light-en.png`) | Pass (`RR-1`) | Pass (`RR-1` reload) | Pass (`05-ar-rtl-dark-candidate-converted-profile.png`) | All 8 tabs rendered; edit dialog preserves email/phone/dept & switches EN<->AR cleanly |
| `/hrms/attendance` | Pass (`Gate 3`) | Pass (`Gate 4`) | Pass (`RR-2` DOM) | Pass (`03-attendance-ar-rtl-dark.png`) | Incomplete status badge + correction modal (`Gate 3`, `RR-1`) |
| `/hrms/leaves` | Pass (`04-leaves-en-light-1440.png`) | Pass (`Gate 4`) | Pass (`RR-2` DOM) | Pass (`09-leaves-ar-dark-1440.png`) | Schedule-aware leave calculation, tabs, and RTL headers aligned |
| `/hrms/payroll` | Pass (`01-payroll-finalized-fixed-en-light.png`) | Pass (`Gate 4`) | Pass (`07-payroll-ar-light-1440.png`) | Pass (`RR-2` DOM) | Real `FinalizedAtUtc` timestamp persisted across reload; AR empty-state hints fixed 100% Arabic |

---

## 3. UI/UX Defects Fixed During Release-Readiness & Closure Gates

1. **Finalized Payroll Reload Timestamp (`1/1/1970`) & Banner Localization:** `GetPayrollRunByIdQueryHandler` now populates `FinalizedAtUtc`, `FinalizedBy`, `PaymentStatus`, `PaymentReference`, `PaymentMethod`, and `PaymentReportedAtUtc`, and `PayrollManagementView.tsx` uses localized `finalizedSnapshotTitle` / `finalizedSnapshotDesc` keys.
2. **Arabic Payroll Empty-State Hardcoded English Text:** Replaced hardcoded English strings in `PayrollManagementView.tsx:473-475` with `hrms.payroll.emptyPeriodsHint` and `hrms.payroll.emptyRunsHint` (`payroll.en.ts` / `payroll.ar.ts`).
3. **Mobile Secondary Rail Overlap on `320px`-`768px`:** Removed inline `display: "flex"` in `nexus-secondary-rail.tsx` that overrode Tailwind's `hidden lg:flex`, eliminating mobile content squishing while preserving the `lg:hidden` slide-over drawer.
4. **Closure Gate 2 Mobile Modal Responsive Fixes (`ManualPunchModal.tsx` & `EmployeeProfileView.tsx`):**
   - Stacked 2-column date/time/field grids to `grid-cols-1 sm:grid-cols-2` so native `<input type="date">` calendar pickers and paired inputs do not clip or cramp on `320px`–`390px` mobile screens.
   - Added `max-h-[90vh] overflow-y-auto` on `DialogContent` in `ManualPunchModal.tsx` and the Edit Employee Profile modal in `EmployeeProfileView.tsx` so tall forms remain scrollable on compact viewports.
   - Masked PII edit modal (`openEditPersonal()`) clears editable inputs and renders server-masked strings (`**********1234`) in `placeholder` with localized `leaveBlankToKeep` guidance and `#pers-nid` `dir="ltr"`.
5. **Final Release Blocker Task 1 — Arabic Payroll KPI Cards & Modals (`PayrollManagementView.tsx`, `PayslipModal.tsx`, `EmployeeBreakdownDrawer.tsx`, `RecordPaymentModal.tsx`, `CreatePeriodModal.tsx`, `GenerateRunModal.tsx`):**
   - Localized all 3 KPI sub-captions (`acrossStaffCount`, `netPayableAfterWithholdings`, `itemsRequireReviewAttention` / `zeroAnomaliesFlagged`), KPI run status, period status, table `Ready` / `General` / `wageBasis` / empty-filter labels, plus surrounding breakdown/payslip/payment-method labels in `payroll.en.ts` & `payroll.ar.ts`.
   - Verified post-fix via `PayrollLocalization.test.tsx` (`5/5` passed) and direct inspection of [10-payroll-ar-dark-1920.png](file:///d:/Projects/Scripe/SCRIPE/docs/hrms/final-quality-gate/screenshots/closure-gate/10-payroll-ar-dark-1920.png).

---

## 4. Closure Gate 2 Critical Modal & Viewport Visual Audit (`2026-11-28`)

Executed in `Closure Gate 2` (`e2e/hrms-3closure-gates.spec.ts` — **PASS**) checking `docOverflow === false`, `dlgWidth <= vw + 2`, non-clipped footer CTAs, zero raw translation keys, and direct visual inspection across all 12 captures in `docs/hrms/final-quality-gate/screenshots/closure-gate/`:

| Viewport & Mode | Form / Dialog Verified | Result | Screenshot |
|---|---|---|---|
| `360x740` EN Light | Create Department Modal | **PASS** | `01-dept-create-en-light-360.png` |
| `390x844` EN Dark | Add New Candidate Modal (`+20` PhoneInput) | **PASS** | `02-candidate-create-en-dark-390.png` |
| `320x640` EN Dark | Quick Add Employee Modal (`+20` PhoneInput) | **PASS** | `03-emp-quick-add-en-dark-320.png` |
| `360x740` AR Dark RTL | Personal Details Edit Modal (`#pers-nid` `dir="ltr"` + masked placeholder) | **PASS** | `04-personal-details-ar-dark-360.png` |
| `390x844` AR Dark RTL | New Employment Contract Modal | **PASS** | `04b-contracts-ar-dark-390.png` |
| `768x1024` AR Dark RTL | Register Compensation Rate Modal | **PASS** | `04c-compensation-ar-dark-768.png` |
| `768x1024` AR Light RTL | Edit Employee Profile Modal (stacked responsive fix) | **PASS** | `05-emp-edit-ar-light-768.png` |
| `1024x768` AR Dark RTL | Candidate Profile + Schedule Interview Modal | **PASS** | `06-interview-schedule-ar-dark-1024.png` |
| `390x844` AR Light RTL | Attendance Manual Punch Modal (mobile stacked fix) | **PASS** | `07-attendance-manual-punch-ar-light-390.png` |
| `1280x800` AR Light RTL | Leave Requests Tab + Submit Leave Request Modal | **PASS** | `08-leave-request-ar-light-1280.png` |
| `1440x900` / `1920x1080` AR Dark RTL | Payroll Create Period Modal & Finalized Run View | **PASS** (All KPI cards, sub-captions, period status, table wage basis & badges render 100% Arabic cleanly) | `09-payroll-create-period-ar-dark-1440.png`, `10-payroll-ar-dark-1920.png` |

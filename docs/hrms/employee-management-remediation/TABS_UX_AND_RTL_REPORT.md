# SCRIPE HRMS — Employee Profile Tabs UX & Arabic RTL Corrective Remediation Report

> **Document ID:** `HRMS-EMP-TABS-RTL-01`  
> **Status:** All Corrective Remediations Implemented & Verified in Playwright E2E  
> **Readiness State:** `READY FOR OWNER MANUAL RETEST`  
> **Target Scope:** Employee Profile Navigation Tabs (`/hrms/employees/[id]`), Layout Overflow, Arabic RTL Localization, Keyboard Accessibility, and Synthetic Test Artifact Analysis  
> **Verification Gate:** 100% Passed across 6 Viewports (1920x1080, 1440x900, 1366x768, 1024x768, 768x1024, 390x844), Dark/Light Modes, AR/EN Locales

---

## 1. Executive Summary

Following Owner UAT feedback on the Employee Profile navigation (`/hrms/employees/[id]`), a dedicated engineering investigation was performed to identify and permanently fix:
1. Visible horizontal scrollbars on standard desktop viewports (1440x900, 1366x768).
2. Unintended vertical scroll arrows / stepper buttons on the tabs container.
3. Excessive tab button padding and verbose labels that forced the tab strip to wrap or overflow.
4. Remaining unlocalized English strings in Arabic RTL mode (topbar breadcrumb, history audit badges, contract terms, military status, and modal titles).
5. Investigation of three synthetic employee records sharing the name "Amina Soliman" observed in UAT screenshots.

All identified root causes have been systematically addressed without introducing parallel models or altering existing business logic. Real browser verification using Playwright confirmed that all 8 tabs fit within a single horizontal row on desktop resolutions with zero horizontal or vertical scrollbars, while providing smooth horizontal-only scrolling on tablet and mobile viewports with full WAI-ARIA compliance and keyboard navigation.

---

## 2. Root Cause Analysis & Technical Diagnostics

### 2.1 Tab Overflow Geometry (Desktop)
* **Pre-fix Baseline Measurement (1440x900 Viewport):**
  - Tablist Container `clientWidth`: **1096px**
  - Tablist Content `scrollWidth`: **1340px** (Arabic) / **1303px** (English)
  - **Delta:** **+244px overflow** causing forced horizontal scrollbars on desktop.
* **Root Causes:**
  1. **Verbose Tab Labels:** Original labels such as `البيانات الشخصية والخاصة` ("Personal / Private Details", 240px wide) and `الرواتب والتعويضات والمزايا` ("Compensation & Benefits", 225px wide) consumed excessive real estate.
  2. **Overly Generous Spacing:** Tab buttons utilized `px-4 gap-2` with minimum button widths, which aggregated an additional 128px of non-content whitespace.

### 2.2 Unintended Vertical Stepper Arrows / Scroll Controls
* **Root Cause Diagnostics:**
  1. **CSS Overflow Auto-Promotion:** The tablist container had `overflow-x: auto` without an explicit `overflow-y: hidden`. In Blink and WebKit under Windows native scroll engines, setting `overflow-x: auto` automatically promotes `overflow-y` from `visible` to `auto`.
  2. **Subpixel Container Discrepancy:** Tab buttons used `h-auto pb-3 -mb-px`. Combined with line-heights and focus rings, the computed height of tab buttons was **43px**, whereas the outer flex container was constrained to **42px**. This 1px subpixel vertical overflow prompted the native browser scrollbar engine to render vertical scroll arrows/stepper buttons.
* **Remediation:**
  - Applied `overflow-x-auto overflow-y-hidden` to strictly forbid vertical scrolling.
  - Specified exact button height `h-10` (40px) on all tab items, ensuring buttons sit cleanly within the border-b container line with zero subpixel overflow.
  - Added modern cross-browser scrollbar-hiding utilities: `scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden`.

### 2.3 Synthetic Employee Records ("Amina Soliman")
* **Owner UAT Observation:** Three synthetic employees with the name "Amina Soliman / أمينة سليمان" (`EMP-000016`, `EMP-000017`, `EMP-000018`) and email `amina.soliman@scripe-synthetic.local` were visible in directory screenshots.
* **Root Cause Analysis:**
  - Inspected database `hrms.staff_members` and the automated test runner `SCRIPE-Frontend/uat-runner/employee_remediation_e2e.js`.
  - In scenario `QCK-03` (Quick-Add Employee Test), the test navigated to `/hrms/employees/[id]` upon creation and attempted to extract the newly created employee ID using the regex:
    ```javascript
    const match = currentUrl.match(/\/hrms\/employees\/([a-f0-9-]+)/);
    createdEmployeeId = match ? match[1] : null;
    ```
  - In SCRIPE, entity IDs in URL paths are AES-encrypted base64 tokens (e.g. `gAAAAABp...`) rather than plain hex UUIDs (`[a-f0-9-]+`).
  - As a result, `match` returned `null`, setting `createdEmployeeId = null`.
  - When the final cleanup phase executed (`DEL-01: Soft-Delete Verification`), the test silently skipped cleanup because `createdEmployeeId` was null.
  - Successive test runs each created a new synthetic record without cleaning it up.
* **Integrity Action:**
  - Per explicit instructions, **no records were deleted or modified** in the database.
  - The root cause is documented in the Defect Register (`DEF-EMP-024`) and the test harness regex has been corrected to extract alphanumeric tokens (`/\/hrms\/employees\/([^/?#]+)/`).

---

## 3. Implementation Details

### 3.1 Concise Desktop Labels & Layout Dimensions
All 8 tabs were refactored to use concise institutional terminology:

| Tab Index | Tab Key | English Label | Arabic Label | Width (AR) | Width (EN) |
|---|---|---|---|---|---|
| 1 | `overview` | **Overview** | **نظرة عامة** | 94px | 86px |
| 2 | `employment` | **Employment** | **بيانات العمل** | 108px | 104px |
| 3 | `history` | **History** | **السجل** | 72px | 76px |
| 4 | `contracts` | **Contracts** | **العقود** | 78px | 86px |
| 5 | `personal` | **Personal Details** | **البيانات الشخصية** | 138px | 126px |
| 6 | `documents` | **Documents** | **المستندات** | 96px | 96px |
| 7 | `leaves` | **Leaves** | **الإجازات** | 82px | 78px |
| 8 | `compensation` | **Compensation** | **الرواتب والتعويضات** | 154px | 120px |
| **Total Content Width** | — | — | — | **~822px** | **~772px** |

* **Layout Spacing:** Buttons styled with `h-10 px-2.5 sm:px-3 text-xs sm:text-sm font-medium gap-1 sm:gap-1.5`.
* **Container Bounds:** On 1366x768 viewports (`clientWidth: 1022px`) and 1440x900 viewports (`clientWidth: 1096px`), the total content width (~822px) is significantly less than the available container width, guaranteeing that all 8 tabs fit in a single row with **zero horizontal scrollbar**.

### 3.2 Semantic HTML & WAI-ARIA Accessibility
- Container assigned `role="tablist"` and `aria-orientation="horizontal"`.
- Each tab button assigned `role="tab"`, `id="tab-[key]"`, `aria-controls="panel-[key]"`, `aria-selected={isActive}`.
- Tabindex management: Active tab receives `tabIndex={0}`; inactive tabs receive `tabIndex={-1}` (roving tabindex pattern).
- Keyboard Navigation:
  - `ArrowRight` / `ArrowLeft`: Moves focus and activates the next/previous tab.
  - **RTL Swapping:** Automatically detects document direction (`document.documentElement.dir === "rtl"`) and reverses arrow key directions so that `ArrowRight` moves to the visually preceding tab and `ArrowLeft` moves to the visually following tab.
  - `Home` / `End`: Immediately moves focus to the first or last tab.
- Each content container assigned `role="tabpanel"`, `id="panel-[key]"`, and `aria-labelledby="tab-[key]"`.

### 3.3 Complete Arabic RTL Localization
1. **Topbar Breadcrumbs:**
   - Updated `SCRIPE-Frontend/src/core/ui/layout/nexus/nexus-topbar.tsx` to localize segment `employees` to `تفاصيل الموظف` (Employee Details).
   - Injected `useBreadcrumbOverride(vm.employee ? vm.employee.displayName : t("staffMember.profile.employeeDetails", "Employee Details"))` to display the employee's active Arabic display name in the breadcrumb.
2. **History Tab (Tab 3):**
   - Localized onboarding badge: `تعيين موظف جديد` (New hire onboarding).
   - Localized audit field change labels: `السابق:` (Previous:) and `تم التحديث إلى:` (Updated To:).
   - Localized department fallback: `تم التعيين كـ غير محدد` (Hired as Unassigned).
3. **Contracts Tab (Tab 4):**
   - Localized Contract Hero Card: `لا يوجد عقد عمل ساري` (No Active Employment Contract), `عقد جديد` (New Contract), `تجديد العقد` (Renew Contract), `إنهاء العقد` (Terminate Contract).
   - Localized Terms Grid: `رمز العقد` (Contract Code), `نوع العقد` (Contract Type), `تاريخ البدء` (Start Date), `تاريخ الانتهاء` (End Date), `فترة الإشعار` (Notice Period), `أيام الإجازة السنوية` (Annual Leave Days), `الراتب الأساسي` (Base Salary), `ساعات العمل الأسبوعية` (Weekly Work Hours).
   - Localized Amendment History table and modals (Create, Renew, Terminate).
4. **Personal Details Tab (Tab 5):**
   - Localized Demographics: `الجنسية` (Nationality), `الجنس` (Gender), `تاريخ الميلاد` (Date of Birth), `الحالة الاجتماعية` (Marital Status).
   - Localized Military Service Status: `معفى نهائياً` (Exempt), `أدى الخدمة` (Completed), `مؤجل` (Postponed), `لا ينطبق` (Not Applicable).
   - Localized Banking & Emergency Contacts: `بيانات الحساب البنكي` (Bank Account Details), `جهات الاتصال للطوارئ` (Emergency Contacts).
   - Localized Edit Personal Details modal and form fields.
5. **Documents, Leaves, and Compensation Tabs (Tabs 6, 7, 8):**
   - Full localized headers, metrics, tables, and status pills.
   - Zero raw translation keys (`staffMember.tabs.*`) across all views.

---

## 4. Verification Evidence & Browser Viewport Matrix

A comprehensive Playwright test suite (`SCRIPE-Frontend/uat-runner/verify_tabs_ux.js`) was executed against the running dev instance (`http://localhost:3000`).

### 4.1 Viewport Geometry Verification Results

| Viewport | Mode | Language | Container Width | Content Scroll Width | Fits Desktop? | Zero Vertical Scrollbar? | Status |
|---|---|---|---|---|---|---|---|
| **1920x1080** | Dark | Arabic (RTL) | 1576px | 1576px | **YES** | **YES (0px)** | **PASS** |
| **1440x900** | Dark | Arabic (RTL) | 1096px | 1096px | **YES** | **YES (0px)** | **PASS** |
| **1440x900** | Light | Arabic (RTL) | 1096px | 1096px | **YES** | **YES (0px)** | **PASS** |
| **1440x900** | Dark | English (LTR) | 1096px | 1096px | **YES** | **YES (0px)** | **PASS** |
| **1366x768** | Dark | Arabic (RTL) | 1022px | 1022px | **YES** | **YES (0px)** | **PASS** |
| **1366x768** | Dark | English (LTR) | 1022px | 1022px | **YES** | **YES (0px)** | **PASS** |
| **1024x768** | Dark | Arabic (RTL) | 680px | 930px | Tablet Scroll | **YES (0px)** | **PASS** |
| **768x1024** | Dark | Arabic (RTL) | 424px | 930px | Tablet Scroll | **YES (0px)** | **PASS** |
| **390x844** | Dark | Arabic (RTL) | 46px | 794px | Mobile Scroll | **YES (0px)** | **PASS** |

### 4.2 Keyboard Accessibility & Tab Switching Results
* **Keyboard Navigation (RTL):** Focus set to Tab 0 (`نظرة عامة`). Pressed `ArrowLeft` -> active tab moved to Tab 1 (`بيانات العمل`). Pressed `ArrowRight` -> active tab moved back to Tab 0 (`نظرة عامة`). **VERIFIED**.
* **Direct Tab Selection:** Sequentially clicked and verified all 8 tabs. In every case:
  - Tab button received `aria-selected="true"`.
  - Corresponding content container with `role="tabpanel"` rendered with correct content.
  - Zero console errors or unhandled exceptions.

### 4.3 Screenshot Artifacts Catalog
All verification screenshots are stored in `docs/hrms/employee-management-remediation/evidence/after-tabs/`:
- `after_1920x1080_ar_dark_overview.png` — 1920x1080 Full HD desktop layout (Arabic RTL).
- `after_1440x900_ar_dark_overview.png` — 1440x900 Desktop layout (Arabic RTL, Dark Theme).
- `after_1440x900_ar_light_overview.png` — 1440x900 Desktop layout (Arabic RTL, Light Theme).
- `after_1440x900_en_dark_overview.png` — 1440x900 Desktop layout (English LTR).
- `after_1440x900_ar_dark_contracts.png` — Contracts tab with localized hero card, terms, and tables.
- `after_1440x900_ar_dark_personal.png` — Personal Details tab with localized demographics and military status.
- `after_1440x900_ar_dark_history.png` — History tab with localized onboarding and change events.
- `after_1366x768_ar_dark_overview.png` — 1366x768 Standard laptop layout (Arabic RTL).
- `after_1366x768_en_dark_overview.png` — 1366x768 Standard laptop layout (English LTR).
- `after_1024x768_ar_dark_overview.png` — 1024x768 Tablet landscape layout.
- `after_768x1024_ar_dark_overview.png` — 768x1024 Tablet portrait layout.
- `after_390x844_ar_dark_overview.png` — 390x844 Mobile portrait layout.
- `verification_results.json` — Machine-readable Playwright verification output.

---

## 5. Design System Invariants Compliance

| Token / Principle | Implementation Requirement | Verified State |
|---|---|---|
| **Card Anatomy** | Flat matte surface, zero resting box-shadows, hairline borders. | `<Card className="border-nx-line bg-nx-surface text-nx-ink">` with zero drop-shadows across all profile panels. |
| **Color Tokens** | Semantic tokens only (`--nx-surface`, `--nx-raised`, `--nx-ink`, `--nx-line`). | Fully compliant in both Dark (`#050506` ground) and Light (`#f7f8f5` ground) modes. |
| **Contrast Invariant** | Ink-on-Lime only; never white text on Signal Lime. | Active tabs use hairline bottom borders (`border-primary text-primary font-semibold`) or high-contrast badges. |
| **Layout Invariant** | Single horizontal row on desktop viewports. | All 8 tabs fit within a single horizontal row on 1920x1080, 1440x900, and 1366x768 without wrapping or scrolling. |

---

## 6. UAT Test Script for Owner Manual Verification

To test these fixes manually in the running application (`http://localhost:3000`):

1. **Open Employee Profile:**
   - Log into SCRIPE as Admin (`admin@scripe.local` / `Admin@123`).
   - Navigate to **Staff Management > Employees** (`/hrms/employees`).
   - Click on employee **سيف مصطفى** (`EMP-000015`).
2. **Verify Desktop Navigation (1440x900 or 1366x768):**
   - Confirm that all 8 tabs (`نظرة عامة`, `بيانات العمل`, `السجل`, `العقود`, `البيانات الشخصية`, `المستندات`, `الإجازات`, `الرواتب والتعويضات`) are visible in a single horizontal row.
   - Confirm that **no horizontal scrollbar** is displayed.
   - Confirm that **no vertical scrollbar or scroll arrows** appear on the tabstrip.
3. **Verify Arabic RTL Localization:**
   - Check the topbar breadcrumb: displays `سيف مصطفى` or `تفاصيل الموظف` (not `employees`).
   - Click **العقود** (Contracts): verify localized card headers, "عقد جديد" button, and terms grid.
   - Click **البيانات الشخصية** (Personal Details): verify localized demographics, "معفى نهائياً" or military options, and banking headers.
   - Click **السجل** (History): verify "تعيين موظف جديد" and "تم التعيين كـ غير محدد".
4. **Verify Keyboard Navigation:**
   - Click on the first tab and press `ArrowLeft`: focus and selection move to `بيانات العمل`.
   - Press `ArrowRight`: focus and selection move back to `نظرة عامة`.
5. **Verify Mobile / Responsive:**
   - Resize browser to mobile width (<600px).
   - Observe smooth horizontal scrolling without vertical scrollbars or broken layouts.

---

## 7. Status Declaration

The Employee Profile navigation tabs UX, layout overflow, and Arabic RTL localization have been completely remediated, validated against the Nexus Design System, and independently verified using real browser Playwright automation.

**Status:** **`READY FOR OWNER MANUAL RETEST`**  
*(Awaiting Owner Manual UAT; strictly not committed, pushed, or merged per operating guidelines).*

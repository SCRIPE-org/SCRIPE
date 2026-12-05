# SCRIPE HRMS — Owner UAT Handoff & Manual Testing Guide

**Document ID:** `SCRIPE-HRMS-OWNER-UAT-HANDOFF`  
**Date:** October 31, 2026  
**Status:** **OPERATIONAL — READY FOR OWNER TESTING**  
**Environment:** Staging / Local Pre-Deployment  

---

## 1. Environment Access Coordinates

Both the SCRIPE Frontend and Backend services are currently running and healthy in the background. You can open your browser immediately to access and test every HRMS feature manually.

| Component | Target URL | Notes |
|:---|:---|:---|
| **Frontend Application** | [http://localhost:3000](http://localhost:3000) | Next.js 15.1 App Router |
| **HRMS Module Workspace** | [http://localhost:3000/hrms](http://localhost:3000/hrms) | Direct HRMS Operational Hub |
| **Backend Web API** | [http://localhost:5035](http://localhost:5035) | ASP.NET Core 10.0 Web API |
| **API Swagger Documentation** | [http://localhost:5035/swagger/index.html](http://localhost:5035/swagger/index.html) | OpenAPI 3.0 Interactive Docs |
| **Database Engine** | `localhost:5432` (`SCRIPE_SHARED`) | PostgreSQL 18.6 with isolated `hrms` schema |

---

## 2. Test Tenant & Authentication Accounts

Use the following pre-seeded test accounts to test authorized administrative workflows as well as permission boundary security.

### 2.1 Authorized Administrator (Full Access)
* **Login URL:** [http://localhost:3000/login](http://localhost:3000/login)
* **Identifier (Email):** `ahly.admin@scripe-dev.local`
* **Password:** *Standard development testing password* (`P@ssw0rd`)
* **Role:** `T_AHLY_SA` (Tenant Super Admin — Al Ahly SC)
* **Permissions:** Unrestricted access across all HRMS Phases 01–06 (Staff Profiles, Lifecycle Changes, Contracts, Personal Records, Documents, Schedules, Attendance, Leaves, Compensation, and Payroll Finalization).

### 2.2 Restricted Non-HR User (PBAC Negative Boundary Test)
* **Identifier (Email):** `ahly.pitch_mgr@scripe-dev.local`
* **Password:** `P@ssw0rd`
* **Role:** `T_AHLY_PITCH_MGR` (Pitch & Grounds Supervisor)
* **Expected Behavior:** Accessing `/hrms` is blocked by frontend route guards (redirected to `/overview`), and direct API calls return **HTTP 403 Forbidden**.

---

## 3. Available Fictional Test Employees

The test database contains pre-configured employee profiles ready for testing:

| Employee Code | Full Name | Email | Job Title | Profile State |
|:---|:---|:---|:---|:---|
| **`EMP-000003`** | **Laila Hassan** | `laila.hassan.uat@scripe-dev.local` | Lead Software Engineer | Complete Phases 01–06 Lifecycle (Contract, PII, Schedule, Attendance, Leaves, Compensation, October 2026 Payroll Run) |
| **`EMP-000002`** | **Omar Farouk** | `omar.farouk.uat@scripe-dev.local` | Senior Software Engineer | Complete Phases 01–06 Lifecycle (Contract, PII, Schedule, Attendance, Leaves, Compensation, October 2026 Payroll Run) |
| **`EMP-8CF646AD`** | **Tarek El-Sayed** | `tarek.sayed@scripe-dev.local` | Head Football Coach | Active Coaching Staff Member |
| **`EMP-753D86D6`** | **Sarah Jenkins** | `sarah.jenkins@scripe-dev.local` | Lead Sports Physiotherapist | Active Medical & Performance Staff |
| **`EMP-D18F13`** | **Karim Bennani** | `karim.bennani@scripe-dev.local` | Racquet & Padel Director | Active Sports Operations Staff |

---

## 4. Owner Manual Testing Checklist & Direct Links

Follow this concise testing sequence to evaluate each functional domain of the HRMS module:

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                               HRMS WORKSPACE TEST PATHWAY                               │
│                                                                                         │
│  [1. Dashboard] ──> [2. Employees] ──> [3. Profile Tabs] ──> [4. Schedules]            │
│          │                                                           │                  │
│          ▼                                                           ▼                  │
│  [5. Attendance] ──> [6. Leaves] ───> [7. Compensation] ──> [8. Payroll & Payslips]    │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

### 1. HR Overview Dashboard
* **URL:** [http://localhost:3000/hrms](http://localhost:3000/hrms)
* **What to Test:**
  * [ ] Review active headcount census (Active Employees: 6).
  * [ ] Verify Department and Branch distribution breakdown.
  * [ ] Check monthly payroll summary widget.
* **Evidence:** [STAGING_11_hrms_overview_dashboard.png](file:///D:/Projects/Scripe/SCRIPE/docs/hrms/full-system-uat/evidence/screenshots/STAGING_11_hrms_overview_dashboard.png)

### 2. Employee Directory & Creation
* **URL:** [http://localhost:3000/hrms/employees](http://localhost:3000/hrms/employees)
* **What to Test:**
  * [ ] Test search bar (search by name "Laila" or code "EMP-000003").
  * [ ] Click **"Add Employee"** button to open modal dialog.
  * [ ] Test form validation by submitting with empty required fields.
  * [ ] Create a test employee and verify automatic sequential code assignment.
  * [ ] Click any employee row to navigate to their detailed profile.
* **Evidence:** [STAGING_01_employee_created.png](file:///D:/Projects/Scripe/SCRIPE/docs/hrms/full-system-uat/evidence/screenshots/STAGING_01_employee_created.png)

### 3. Job Catalog & Organization
* **Job Grades:** [http://localhost:3000/hrms/job-grades](http://localhost:3000/hrms/job-grades)
  * [ ] Verify `sort_order` mapping and grade level progression (`UAT-GRD-09`).
* **Job Positions:** [http://localhost:3000/hrms/job-positions](http://localhost:3000/hrms/job-positions)
  * [ ] Browse positions catalog (`UAT-ENG-01`).

### 4. Employee Profile Subtabs (Lifecycle, Contracts, PII, Documents)
Open Laila Hassan's profile via directory or direct link:
* **Overview Tab:** [STAGING_02_employee_profile_overview.png](file:///D:/Projects/Scripe/SCRIPE/docs/hrms/full-system-uat/evidence/screenshots/STAGING_02_employee_profile_overview.png)
  * [ ] Verify profile header, status badge ("Active"), and contact info.
* **Contracts Tab:** [STAGING_03_contract_tab.png](file:///D:/Projects/Scripe/SCRIPE/docs/hrms/full-system-uat/evidence/screenshots/STAGING_03_contract_tab.png)
  * [ ] Verify active contract (`CNT-2026-002`), base salary (20,000 EGP), and full-time permanent agreement.
* **Personal Details Tab:** [STAGING_04_personal_records.png](file:///D:/Projects/Scripe/SCRIPE/docs/hrms/full-system-uat/evidence/screenshots/STAGING_04_personal_records.png)
  * [ ] Verify 14-digit Egyptian National ID (`29505051234567`), bank coordinates (Banque Misr), and emergency contact.
  * [ ] Confirm confidentiality masking in UI.
* **Documents Tab:** [STAGING_05_documents_tab.png](file:///D:/Projects/Scripe/SCRIPE/docs/hrms/full-system-uat/evidence/screenshots/STAGING_05_documents_tab.png)
  * [ ] Verify statutory ID card scan (`national_id_laila.pdf`) with 10-year validity.
* **Compensation Tab:** [STAGING_06_compensation_tab.png](file:///D:/Projects/Scripe/SCRIPE/docs/hrms/full-system-uat/evidence/screenshots/STAGING_06_compensation_tab.png)
  * [ ] Verify base monthly rate (20,000.00 EGP) and recurring Housing Allowance (2,000.00 EGP).

### 5. Work Schedules & Shifts
* **Work Schedules:** [http://localhost:3000/hrms/work-schedules](http://localhost:3000/hrms/work-schedules)
  * [ ] Inspect standard 5-day Sunday–Thursday 40h schedule (`UAT-SCHED-STD`).
* **Shift Templates:** [http://localhost:3000/hrms/shift-templates](http://localhost:3000/hrms/shift-templates)
  * [ ] Inspect 09:00–17:00 daytime shift with 15-minute grace tolerance.
* **Evidence:** [STAGING_07_work_schedules.png](file:///D:/Projects/Scripe/SCRIPE/docs/hrms/full-system-uat/evidence/screenshots/STAGING_07_work_schedules.png)

### 6. Attendance & Time Tracking
* **URL:** [http://localhost:3000/hrms/attendance](http://localhost:3000/hrms/attendance)
* **What to Test:**
  * [ ] View daily punch times (In: 08:58, Out: 17:02).
  * [ ] Verify worked hours calculation (8.07 hours) within shift grace window.
* **Evidence:** [STAGING_08_attendance_view.png](file:///D:/Projects/Scripe/SCRIPE/docs/hrms/full-system-uat/evidence/screenshots/STAGING_08_attendance_view.png)

### 7. Leave Management
* **URL:** [http://localhost:3000/hrms/leaves](http://localhost:3000/hrms/leaves)
* **What to Test:**
  * [ ] Verify statutory Leave Types (Annual, Casual, Sick).
  * [ ] Inspect employee balance ledger (21 entitled days, 2 days used, 19 remaining).
  * [ ] Check approved leave request for Laila Hassan.
* **Evidence:** [STAGING_09_leaves_view.png](file:///D:/Projects/Scripe/SCRIPE/docs/hrms/full-system-uat/evidence/screenshots/STAGING_09_leaves_view.png)

### 8. Payroll Runs & Payslip Breakdown
* **URL:** [http://localhost:3000/hrms/payroll](http://localhost:3000/hrms/payroll)
* **What to Test:**
  * [ ] View October 2026 Regular payroll period and run `PR-2026-10-01`.
  * [ ] Click Laila Hassan to expand detailed payslip line items:
    * Basic Salary: **20,000.00 EGP**
    * Housing Allowance: **2,000.00 EGP**
    * Gross Remuneration: **22,000.00 EGP**
    * Employee Social Insurance (11% of 16,700 cap): **-1,837.00 EGP**
    * Employer Social Insurance (18.75% of 16,700 cap): **3,131.25 EGP** *(Employer liability)*
    * Salary Income Tax (Law 91/2005): **-2,145.00 EGP**
    * Martyrs & Victims Fund (0.05%): **-11.00 EGP**
    * Net Payable: **18,007.00 EGP**
* **Evidence:** [STAGING_10_payroll_view.png](file:///D:/Projects/Scripe/SCRIPE/docs/hrms/full-system-uat/evidence/screenshots/STAGING_10_payroll_view.png)

### 9. Nexus Design System & Accessibility Invariants
* **Arabic RTL Layout:** Toggle language to Arabic (or inspect [STAGING_12_arabic_rtl_overview.png](file:///D:/Projects/Scripe/SCRIPE/docs/hrms/full-system-uat/evidence/screenshots/STAGING_12_arabic_rtl_overview.png)). Verify right-to-left document flow and Cairo font.
* **Light Theme Parity:** Toggle to Light theme in the header navigation (or inspect [STAGING_13_light_theme_overview.png](file:///D:/Projects/Scripe/SCRIPE/docs/hrms/full-system-uat/evidence/screenshots/STAGING_13_light_theme_overview.png)). Verify crisp white surfaces (`#ffffff`) bounded by muted grey borders (`#d5d9d3`), zero resting shadows, and ink-on-lime primary contrast.
* **Responsive Scaling:** Resize your browser window to test mobile (390px) and tablet (768px) layout responsiveness.
  * [STAGING_14_mobile_viewport_390px.png](file:///D:/Projects/Scripe/SCRIPE/docs/hrms/full-system-uat/evidence/screenshots/STAGING_14_mobile_viewport_390px.png)
  * [STAGING_15_tablet_viewport_768px.png](file:///D:/Projects/Scripe/SCRIPE/docs/hrms/full-system-uat/evidence/screenshots/STAGING_15_tablet_viewport_768px.png)

---

## 5. Final Cumulative Payroll Verification (3 Consecutive Periods)

A focused calculation test was performed for the **SAME employee across three consecutive payroll periods** using the official Egyptian Tax Authority (ETA / مصلحة الضرائب المصرية) cumulative methodology (Law No. 91 of 2005 as amended by Law No. 7 of 2024 / Law 151 of 2026, Law No. 148 of 2019, and Law No. 4 of 2021).

### Financial Verification Ledger

```
Period 1 (Jan 2026): Base EGP 15,000
├── Period Gross Earnings:          15,000.00 EGP
├── Employee Social Insurance (11%): 1,650.00 EGP  (15,000 within 2,700–16,700 bounds)
├── Cumulative Taxable Earnings:    13,350.00 EGP  (15,000 - 1,650)
├── Annualized Taxable Base:       160,200.00 EGP  (13,350 / 1 * 12)
├── Net Annual Taxable Income:     140,200.00 EGP  (less 20,000 exemption, Art. 8 lower 10)
├── Annual Tax Liability:           17,790.00 EGP  (0 + 1,500 + 2,250 + 14,040 @ 20%)
├── Calculated Cumulative Tax:       1,482.50 EGP  (17,790 / 12)
├── Previously Assessed/Withheld:        0.00 EGP
├── Tax Due for Current Period:      1,482.50 EGP
├── Martyrs & Victims Fund (0.05%):      7.50 EGP
└── Employee Net Payable:           11,860.00 EGP

Period 2 (Feb 2026): Salary Increased to EGP 20,000
├── Period Gross Earnings:          20,000.00 EGP
├── Employee Social Insurance (11%): 1,837.00 EGP  (Capped at 2026 NOSI limit: 16,700 EGP)
├── Cumulative Taxable Earnings:    31,513.00 EGP  (13,350 + [20,000 - 1,837 = 18,163])
├── Annualized Taxable Base:       189,078.00 EGP  (31,513 / 2 * 12)
├── Net Annual Taxable Income:     169,070.00 EGP  (less 20,000 exemption, Art. 8 lower 10)
├── Annual Tax Liability:           23,564.00 EGP  (0 + 1,500 + 2,250 + 19,814 @ 20%)
├── Calculated Cumulative Tax:       3,927.33 EGP  (23,564 * 2 / 12)
├── Previously Assessed/Withheld:    1,482.50 EGP  (Month 1 tax)
├── Tax Due for Current Period:      2,444.83 EGP  (3,927.33 - 1,482.50)
├── Martyrs & Victims Fund (0.05%):     10.00 EGP
└── Employee Net Payable:           15,708.17 EGP

Period 3 (Mar 2026): Base EGP 20,000 + EGP 5,000 One-Time Performance Bonus
├── Period Gross Earnings:          25,000.00 EGP
├── Employee Social Insurance (11%): 1,837.00 EGP  (Capped at 16,700; bonus exempt from SI)
├── Cumulative Taxable Earnings:    54,676.00 EGP  (31,513 + [25,000 - 1,837 = 23,163])
├── Annualized Taxable Base:       218,704.00 EGP  (54,676 / 3 * 12)
├── Net Annual Taxable Income:     198,700.00 EGP  (less 20,000 exemption, Art. 8 lower 10)
├── Annual Tax Liability:           29,490.00 EGP  (0 + 1,500 + 2,250 + 25,740 @ 20%)
├── Calculated Cumulative Tax:       7,372.50 EGP  (29,490 * 3 / 12)
├── Previously Assessed/Withheld:    3,927.33 EGP  (Months 1 & 2 tax: 1,482.50 + 2,444.83)
├── Tax Due for Current Period:      3,445.17 EGP  (7,372.50 - 3,927.33)
├── Martyrs & Victims Fund (0.05%):     12.50 EGP
└── Employee Net Payable:           19,705.33 EGP
```

### Key Methodology Findings
1. **Prior-Period Tax Credit & Smoothing:** Under official ETA cumulative rules, the EGP 5,000 one-time bonus in March is spread over the YTD elapsed months ($m=3$). Rather than annualizing the bonus 12-fold (which would incorrectly push the employee into the 22.5% bracket), the cumulative calculation taxes the bonus at the true marginal 20% rate, producing **3,445.17 EGP** tax due and protecting the employee from over-withholding.
2. **Engine Support:** The `EgyptianStatutoryCalculator` engine supports both `Calculate` (direct periodic annualization) and `CalculateCumulative` (official ETA cumulative year-to-date with prior-tax deduction).
3. **Immutability Invariant:** Finalized payroll runs remain strictly immutable. Attempting to recalculate a finalized run is rejected with `Conflict: RunFinalized`.

---

## 6. Environment Limitations & Notes

* **Hot Reloading:** Both Next.js Turbopack and ASP.NET Core dev servers are active. Any code or styling changes will reflect immediately.
* **Database Isolation:** PostgreSQL operates with dedicated schema `hrms`. Tables are isolated and protected against cross-module physical foreign keys.
* **Development Password Invariant:** In local development, all pre-seeded administrative test accounts use the password `P@ssw0rd`.

You may now begin manual UAT by visiting [http://localhost:3000/login](http://localhost:3000/login).


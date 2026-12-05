# SCRIPE HRMS Dashboard — Baseline Investigation & As-Built Audit Report

**Audit Date:** 2026-11-13  
**Auditor:** Antigravity Autonomous Pair-Programming Agent (Google DeepMind)  
**Target:** HRMS Executive Overview Dashboard (`/hrms`) & Staff Management Navigation  
**Evidence Baseline:** [evidence/before/](file:///D:/Projects/Scripe/SCRIPE/docs/hrms/dashboard-remediation/evidence/before/)

---

## 1. Executive Summary & Observed Runtime Reality

The HRMS Dashboard is currently accessible at `/hrms`, served by ASP.NET Core 10 backend on `http://localhost:5035/api/v1/hrms-overview` and rendered by Next.js 16 (Turbopack) on `http://localhost:3000/hrms`.

Baseline testing and browser inspection with Chromium confirmed the following architectural and UX defects:
1. **Missing Sidebar Overview Link (Navigation Discoverability Defect):**
   When the user switches to the `hrms` workspace (Staff Management) or lands on `/hrms`, the secondary rail (sidebar) does **not** include an "Overview" or "Dashboard" navigation item. Once the user clicks "Staff Members" (`/hrms/employees`), there is no sidebar link to return to the Dashboard. The user must manually edit the URL or use browser history.
2. **Organizational Distribution Anonymity (Label Defect):**
   In `GetHrmsOverviewQueryHandler.cs`, department and branch breakdown mappings hardcode the literal string `"Department"` and `"Branch"` instead of the actual department/branch entity names. Consequently, the UI displays `Dept (3)`, `Dept (2)` instead of meaningful organizational insight.
3. **Attendance Zero vs. Missing Data Misrepresentation (Integrity Defect):**
   When no attendance records exist for the selected date (e.g., today prior to morning clock-ins or on non-working days), the dashboard displays all punch metrics as `0` alongside a static `ScheduledCount` equal to active employees. This misleadingly implies that all employees were expected and failed to attend, rather than clearly stating that no punch records have been recorded yet for the selected date.
4. **Workforce KPI Cards Non-Interactive (UX Defect):**
   The metric cards (Total Staff, Active, Probation, Pending Start, Ended) are static `<div>` elements without clickable navigation to filtered directory/report views.
5. **Operational Action Center Drill-Downs Incomplete:**
   "Expiring Contracts" links to a report modal, but the directory quick-links do not carry the pre-filtered state for pending leaves or unassigned wage rates.

---

## 2. As-Built Widget Matrix & Technical Audit

| Widget | Backend Source | Data Owner | Calculation | Scope | Current Behavior | Defect | Required Fix |
|:---|:---|:---|:---|:---|:---|:---|:---|
| **Header Bar & Controls** | Client State & `StaffMembersController.GetBranchOptions` | `hrms` | Date string picker, branch lookup, refresh trigger, reports trigger | Tenant, Branch, Date | Renders dropdowns and buttons | Branch selector resets to empty string without explicit "All Branches" label consistency; Refresh does not invalidate TanStack Query cache | Fix branch options mapping, ensure query invalidation on refresh |
| **Workforce Pulse** | `GetHrmsOverviewQuery` -> `HrmsOverviewRepository.GetOverviewDataAsync` | `hrms` | Total = count of non-deleted staff; Active = `IsActive && HireDate <= today && EndDate > today`; Probation = `ProbationEndDate >= today && Outcome != Passed`; PendingStart = `HireDate > today`; Ended = `!IsActive \|\| EndDate <= today` | Tenant, Branch, Date | Displays 4 KPI tiles and department badges | KPI cards are static (not clickable); Department badges display literal text `"Dept"` instead of department name; Branch distribution is computed on backend but omitted in UI | Make KPI tiles navigate to filtered `/hrms/employees` or report; map real department & branch names; render both department and branch allocation |
| **Operational Attention Pulse** | `GetHrmsOverviewQuery` | `hrms` | Contracts expiring within 30d/60d; Pending leaves count; Active staff without compensation record or contract base rate | Tenant, Branch, Date | Shows 3 sub-cards with counts, mini-lists, and action buttons | Action total is simple sum (which is correct as items are mutually exclusive); "Open Directory" button does not filter by unassigned compensation | Add clickable filter navigation to relevant views; preserve context |
| **Daily Attendance Snapshot** | `GetHrmsOverviewQuery` -> `AttendanceRecords` + `LeaveRequests` | `hrms` | Present = records with `CheckInTime`; Late = records with `LateMinutes > 0`; Incomplete = `Status == Incomplete`; ConfirmedAbsent = `IsConfirmedAbsence`; ApprovedLeave = approved leaves on date; Scheduled = `activeCount` | Tenant, Branch, Date | Shows 6 tiles with numbers | When attendance record count for date is 0, it shows 0s with full scheduled count, implying 100% absence rather than "No attendance records recorded for this date" | Implement explicit Zero vs. Missing Data state; display informative banner/notice when date has no punch records |
| **Compensation Baseline & Wage Basis** | `GetHrmsOverviewQuery` (permission: `compensation.view`) | `hrms` | Groups by `WageBasis` (Monthly, Daily, Hourly); Monthly comparable sum; Unassigned count = `activeCount - assignedStaffIds` | Tenant, Branch, Date | Shows 4 breakdown tiles + permission lock banner | Displays correctly when authorized; unassigned basis does not link to filter | Provide clear completeness indicator and direct navigation |
| **Operational Reports Modal** | `GetWorkforceCensusQuery`, `GetExpiringContractsQuery` | `hrms` | Paginated queries for census and contracts | Tenant, Branch | Modal with 2 tabs, search, pagination, and days filter | Missing CSV/print export support; closing modal does not reset filters | Enhance modal with export capability and clean state management |

---

## 3. Baseline Screenshot Index

The following screenshots were captured from the running instance prior to any code modifications:

1. `01_baseline_dashboard_en_desktop.png`: English Dark mode desktop view showing existing widgets.
2. `02_baseline_sidebar_on_employees.png`: Staff Members page showing missing "Overview" item in the secondary navigation rail.
3. `03_baseline_dashboard_ar_desktop.png`: RTL Arabic view showing alignment and layout.
4. `04_baseline_dashboard_tablet.png`: Tablet viewport (768x1024) layout.
5. `05_baseline_dashboard_mobile.png`: Mobile viewport (390x844) layout showing card stacking.

---

## 4. Remediation Plan

We will now execute the remediation across all phases:
- **Phase B:** Add `Overview` item to `HrmsMenuProvider.cs`, seed it into DB, and update frontend navigation fallbacks/active states.
- **Phase C & G:** Fix Department and Branch name resolution in backend `HrmsOverviewRepository` and `GetHrmsOverviewQueryHandler`; update `WorkforcePulseCard` with clickable KPI cards and meaningful department + branch distribution.
- **Phase D:** Enhance Operational Attention Pulse with direct filtered actions.
- **Phase E:** Implement true Attendance Zero vs. Missing Data distinction with clean UI messaging.
- **Phase F:** Polish Compensation Overview completeness indicators and accessibility.
- **Phase H & I:** Refine Date/Branch filters, ensure TanStack query invalidation on refresh, and add export/reporting utilities.
- **Phase J & K:** Verify Arabic RTL strings, Cairo typography, Light/Dark theme parity (Nexus tokens), and accessible ARIA attributes.
- **Phase M:** Execute comprehensive Playwright E2E suite and produce final acceptance reports.


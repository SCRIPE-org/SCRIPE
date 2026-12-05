# SCRIPE HRMS Employee Management — Baseline Findings & Pre-Remediation Audit

**Audit Date:** 2026-11-14  
**Audit Scope:** Employee Directory (`/hrms/employees`), Employee Profile (`/hrms/employees/[id]`), Quick Add Modal, Edit Profile Modal, Localization, Accessibility  
**Evidence Directory:** `docs/hrms/employee-management-remediation/evidence/before/`  

---

## 1. Verified Baseline Defects

| Defect ID | Feature Area | Severity | Description | Evidence Screenshot |
|---|---|---|---|---|
| **DEF-EMP-01** | Data Integrity | **Critical** | `EMP-000015` Profile Overview shows Primary Department as EMPTY, Job Position as "No Position Assigned" | `03_baseline_emp15_profile_overview.png` |
| **DEF-EMP-02** | Data Integrity | **Critical** | `EMP-000015` Employment tab shows Job Grade as EMPTY (`"—"`), Direct Manager as EMPTY (`"—"`) | `04_baseline_emp15_employment_tab.png` |
| **DEF-EMP-03** | Data Inconsistency | **Critical** | Edit Profile Modal correctly preselects all fields, proving data exists in DB but is omitted in profile projections | `05_baseline_emp15_edit_modal.png` |
| **DEF-EMP-04** | Directory Filtering | **Major** | Directory Department column displays `—` for employees matching department filter (e.g. `EMP-000003` - Laila Hassan) | `01_baseline_directory_en.png` |
| **DEF-EMP-05** | Localization (RTL) | **Major** | Directory and Profile leak English strings when Arabic is selected ("Employees", "Add Employee", "Department", etc.) | `02_baseline_directory_ar_leaks.png` |
| **DEF-EMP-06** | UX / Interaction | **Medium** | Directory row is not clickable; requires clicking tiny text link; redundant "Eye" icon in actions column | `01_baseline_directory_en.png` |
| **DEF-EMP-07** | Documents Tab | **Medium** | `Egyptian National ID (Verified)` rendered with badge `Passport` due to enum integer mismatch | `06_baseline_documents_passport_badge.png` |
| **DEF-EMP-08** | Validation | **Medium** | Phone number field accepts arbitrary text/lengths without validation | Code Inspection |
| **DEF-EMP-09** | Responsiveness | **Minor** | Quick Add modal is tall and single-column, forcing excessive scrolling on 1440x900 desktop screens | Code Inspection |
| **DEF-EMP-10** | UX / Jargon | **Minor** | Profile displays internal engineering jargon: `Acyclic verified reporting chain within tenant` | `04_baseline_emp15_employment_tab.png` |

---

## 2. Before Screenshots Inventory

- `01_baseline_directory_en.png`: Full English directory with empty department column and redundant Eye icon.
- `02_baseline_directory_ar_leaks.png`: Directory with Arabic active showing extensive English headers, buttons, and placeholders.
- `03_baseline_emp15_profile_overview.png`: `EMP-000015` Profile Overview showing empty Primary Department and "No Position Assigned".
- `04_baseline_emp15_employment_tab.png`: `EMP-000015` Employment tab showing empty Job Grade, empty Direct Manager, and internal jargon.
- `05_baseline_emp15_edit_modal.png`: `EMP-000015` Edit modal showing preselected values for Department, Position, Grade, and Manager.
- `06_baseline_documents_passport_badge.png`: `EMP-000003` Documents tab showing `Egyptian National ID (Verified)` labeled with `Passport`.

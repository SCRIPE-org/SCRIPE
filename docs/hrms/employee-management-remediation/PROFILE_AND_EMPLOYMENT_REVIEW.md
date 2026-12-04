# SCRIPE HRMS Employee Management — Profile & Employment Technical Review

> **Document Code:** `HRMS-EMP-PROF-REV-01`  
> **Status:** Production Remediation Completed & Verified  
> **Target Scope:** Employee Profile Shell (`EmployeeProfileView.tsx`), Header, Overview Tab, Employment Tab, Edit Profile Modal, and Documents Tab

---

## 1. Executive Summary

The Employee Profile is the comprehensive operational record of a staff member. During Owner UAT, critical data-inconsistency defects were reported for employee `سيف مصطفى` (`EMP-000015`):
- Home Branch, Primary Department, and Job Title were missing or unmapped in the profile header and Overview tab.
- Job Grade and Direct Manager were not displayed in the Employment tab.
- Internal engineering jargon (`Acyclic verified reporting chain within tenant`, `Purge notices`) caused confusion for operational HR users.
- The Edit Profile modal opened with empty selection dropdowns instead of pre-populating the employee's existing assignments.
- Egyptian National ID cards were mislabeled as `Passport` due to an unaligned integer enum value in the database.

All of these issues have been remediated, cross-verified against live database records, and proven through Playwright E2E browser automation.

---

## 2. Detailed Remediation Breakdown

### 2.1 EMP-000015 Resolution Verification
The authoritative data mappings for `EMP-000015` (`سيف مصطفى`) are now fully resolved across all views:

| Field | Owner Selected Value | Profile Header | Overview Tab | Employment Tab | Edit Profile Modal |
|---|---|---|---|---|---|
| **Employee Code** | `EMP-000015` | `EMP-000015` (`dir="ltr"`) | `EMP-000015` (`dir="ltr"`) | — | — |
| **Home Branch** | `Gezira Main Campus` | `Gezira Main Campus` | `Gezira Main Campus` | — | Preselected (`Gezira Main Campus`) |
| **Primary Dept** | `First Team & Elite Academy` | `First Team & Elite Academy` | `First Team & Elite Academy` | — | Preselected (`First Team & Elite Academy`) |
| **Job Title / Position**| `Lead Operations Engineer` | `Lead Operations Engineer` | — | `Lead Operations Engineer` | Preselected (`Lead Operations Engineer`) |
| **Job Grade** | `Grade 7 — Operations Lead` | — | — | `Grade 7 — Operations Lead` | Preselected (`Grade 7 — Operations Lead`) |
| **Direct Manager** | `Mohamed Emad` | — | — | `Mohamed Emad` | Preselected (`Mohamed Emad`) |

### 2.2 Removal of Engineering Jargon
In alignment with SCRIPE professional standards, internal software architectural jargon was removed and replaced with clear institutional terminology:

| Legacy String (Prohibited) | Remediated String (English) | Remediated String (Arabic) |
|---|---|---|
| `Acyclic verified reporting chain within tenant` | `Verified organizational reporting hierarchy` | `معتمد وفق الهيكل الإداري للمنشأة` |
| Internal soft-delete audit purge notice | `Organizational Record Retention Policy` | `سياسة حفظ السجلات المؤسسية` |

### 2.3 Edit Profile Modal Preselection & Cache Synchronization
- When opening the Edit Profile dialog, `useEmployeeProfileViewModel` initializes `formData` with the employee's existing IDs (`homeBranchId`, `primaryDepartmentId`, `jobDefinitionId`, `jobGradeId`, `directManagerId`).
- Department options dynamically reload based on the selected `homeBranchId`.
- Upon saving, the ViewModel immediately synchronizes the TanStack Query cache with both the returned IDs and resolved names (`homeBranchName`, `primaryDepartmentName`, `jobTitle`, `jobGradeLabel`, `directManagerName`), eliminating stale UI states or blank flashes.

### 2.4 Document Classification Fix (Egyptian National ID)
- In `hrms.staff_documents`, document records titled `Egyptian National ID` were stored with `document_type = 1` (`Passport`).
- Standardized document classification so `document_type = 0` corresponds to `NationalId`.
- Updated database records:
  ```sql
  UPDATE hrms.staff_documents SET document_type = 0 WHERE title ILIKE '%National ID%';
  ```
- The Documents tab now renders a crisp `National ID` badge (verified in screenshot `13_emp15_documents_national_id_badge_after.png`).

---

## 3. Verified Acceptance Criteria

- [x] **INT-01 (Profile Header & Overview):** Header and Overview tab display `EMP-000015`, `Gezira Main Campus`, `First Team & Elite Academy`, and `Lead Operations Engineer`.
- [x] **INT-02 (Employment Tab):** Shows `Job Grade 7 — Operations Lead`, `Direct Manager Mohamed Emad`, and jargon-free reporting line notice.
- [x] **INT-03 (Edit Preselection):** Edit modal opens with all branch, department, position, grade, and manager values preselected.
- [x] **INT-04 (Document Classification):** National ID card renders `National ID` badge (not `Passport`).

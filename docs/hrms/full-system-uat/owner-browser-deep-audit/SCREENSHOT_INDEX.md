# SCRIPE HRMS — Visual Evidence Screenshot Index

**Audit Identifier:** `UAT-OWNER-DEEP-AUDIT-20261103-WAVES1-10`  
**Location on Disk:** `docs/hrms/full-system-uat/owner-browser-deep-audit/evidence/screenshots/`  
**Total Screenshots Captured:** 58 Images  

Every screenshot documented below was captured from a live, real browser session (`headless: false`, Chromium 141) against the running Next.js frontend (`:3000`), ASP.NET Core backend (`:5035`), and PostgreSQL database (`SCRIPE_SHARED`).

---

## 1. Initial Application & Login Sequence

| Screenshot Link | File Name | Route / View | Scenario ID | Description & Verified Behavior |
|---|---|---|---|---|
| [INIT_01](evidence/screenshots/INIT_01_login_page_loaded.png) | `INIT_01_login_page_loaded.png` | `/login` | `ENV-01` | Initial Next.js login page loaded with clean typography and branding. |
| [INIT_02](evidence/screenshots/INIT_02_login_form_filled.png) | `INIT_02_login_form_filled.png` | `/login` | `ENV-04` | Credential entry (`ahly.admin@scripe-dev.local`) with input masking. |
| [INIT_03](evidence/screenshots/INIT_03_authenticated_landing.png) | `INIT_03_authenticated_landing.png` | `/overview` | `ENV-04` | Successful login landing showing active tenant header (Al Ahly SC). |
| [INIT_04](evidence/screenshots/INIT_04_hrms_overview_desktop_dark.png) | `INIT_04_hrms_overview_desktop_dark.png` | `/hrms` | `ENV-06` | HRMS Overview landing with KPI cards, branch selector, and sidebar. |
| [INIT_05](evidence/screenshots/INIT_05_hrms_employees_directory.png) | `INIT_05_hrms_employees_directory.png` | `/hrms/employees` | `EMP-01` | Employee Directory table loaded with search bar, filters, and action buttons. |
| [INIT_06](evidence/screenshots/INIT_06_hrms_employee_profile.png) | `INIT_06_hrms_employee_profile.png` | `/hrms/employees/[id]` | `EMP-11` | Detailed Employee Profile loaded with horizontal tab bar and action drawer. |

---

## 2. Wave 1 — Environment, Navigation & Legacy Routes

| Screenshot Link | File Name | Route / View | Scenario ID | Description & Verified Behavior |
|---|---|---|---|---|
| [WAVE1_01](evidence/screenshots/WAVE1_01_landing_response.png) | `WAVE1_01_landing_response.png` | `/` | `ENV-01` | Root landing page responding 200 OK. |
| [WAVE1_02](evidence/screenshots/WAVE1_02_admin_dashboard_authenticated.png) | `WAVE1_02_admin_dashboard_authenticated.png` | `/overview` | `ENV-04` | Authenticated admin dashboard displaying multi-module navigation. |
| [WAVE1_03](evidence/screenshots/WAVE1_03_unauthenticated_redirect_login.png) | `WAVE1_03_unauthenticated_redirect_login.png` | `/login` | `ENV-05` | Unauthenticated access to `/hrms` cleanly redirected to `/login` with redirect query. |
| [WAVE1_04](evidence/screenshots/WAVE1_04_deep_link_after_reload.png) | `WAVE1_04_deep_link_after_reload.png` | `/hrms/employees` | `ENV-10` | Deep link reload verification; session preserved without premature logout. |
| [WAVE1_05](evidence/screenshots/WAVE1_05_hrms_overview_full.png) | `WAVE1_05_hrms_overview_full.png` | `/hrms` | `ENV-06` | Full HRMS Overview stage showing metrics: Active Employees, Leaves, Attendance. |
| [WAVE1_06](evidence/screenshots/WAVE1_06_hrms_overview_branch_dropdown_open.png) | `WAVE1_06_hrms_overview_branch_dropdown_open.png` | `/hrms` | `ENV-06` | Home Branch filter dropdown open showing `All Branches`, `Gezira Main Campus`, etc. |
| [WAVE1_07](evidence/screenshots/WAVE1_07_legacy_staff_members.png) | `WAVE1_07_legacy_staff_members.png` | `/hrms/staff-members` | `LEG-01` | Legacy Staff Members route rendering table with pagination and controls. |
| [WAVE1_08](evidence/screenshots/WAVE1_08_legacy_employment_records.png) | `WAVE1_08_legacy_employment_records.png` | `/hrms/employment-records` | `LEG-02` | Legacy Employment Records route loaded with historical assignments. |
| [WAVE1_09](evidence/screenshots/WAVE1_09_legacy_staff_assignments.png) | `WAVE1_09_legacy_staff_assignments.png` | `/hrms/staff-assignments` | `LEG-03` | Legacy Staff Assignments route displaying branch and venue allocations. |
| [WAVE1_10](evidence/screenshots/WAVE1_10_legacy_qualifications.png) | `WAVE1_10_legacy_qualifications.png` | `/hrms/qualifications` | `LEG-04` | Legacy Qualifications catalog loaded. |
| [WAVE1_11](evidence/screenshots/WAVE1_11_legacy_certifications.png) | `WAVE1_11_legacy_certifications.png` | `/hrms/certifications` | `LEG-05` | Legacy Certifications catalog loaded. |
| [WAVE1_12](evidence/screenshots/WAVE1_12_legacy_staff_competencies.png) | `WAVE1_12_legacy_staff_competencies.png` | `/hrms/staff-competencies` | `LEG-06` | Legacy Staff Competencies catalog loaded. |
| [WAVE1_13](evidence/screenshots/WAVE1_13_legacy_staff_availabilities.png) | `WAVE1_13_legacy_staff_availabilities.png` | `/hrms/staff-availabilities` | `LEG-07` | Legacy Staff Availabilities calendar grid loaded. |

---

## 3. Wave 2 — Employee Core & Owner Slice 2 Regression

> **Critical Verification Focus:** Directory $\rightarrow$ Quick Add $\rightarrow$ Profile Edit $\rightarrow$ Back to Directory **without manual browser refresh**.

| Screenshot Link | File Name | Route / View | Scenario ID | Description & Verified Behavior |
|---|---|---|---|---|
| [WAVE2_01](evidence/screenshots/WAVE2_01_employees_directory_initial.png) | `WAVE2_01_employees_directory_initial.png` | `/hrms/employees` | `EMP-01` | Employee Directory initial view displaying table of existing staff. |
| [WAVE2_02](evidence/screenshots/WAVE2_02_directory_search_mohamed.png) | `WAVE2_02_directory_search_mohamed.png` | `/hrms/employees` | `EMP-08` | Instant search for `Mohamed` filtering table to matching rows in real time. |
| [WAVE2_03](evidence/screenshots/WAVE2_03_quick_add_modal_empty.png) | `WAVE2_03_quick_add_modal_empty.png` | `/hrms/employees` | `EMP-02` | `+ Add Employee` Quick Add modal opened; Full Legal Name field displayed. |
| [WAVE2_04](evidence/screenshots/WAVE2_04_quick_add_validation_error.png) | `WAVE2_04_quick_add_validation_error.png` | `/hrms/employees` | `EMP-03` | Empty form submission validation; required field errors visible. |
| [WAVE2_04b](evidence/screenshots/WAVE2_04b_quick_add_modal_filled.png) | `WAVE2_04b_quick_add_modal_filled.png` | `/hrms/employees` | `NAME-01` | Quick Add form filled with 4-part Arabic name `محمود أحمد عبد العزيز الشريف 8798`. |
| [WAVE2_05](evidence/screenshots/WAVE2_05_profile_after_initial_creation.png) | `WAVE2_05_profile_after_initial_creation.png` | `/hrms/employees/[id]` | `NAME-01` | Newly created employee profile showing code `EMP-000014` and canonical Arabic name. |
| [WAVE2_06](evidence/screenshots/WAVE2_06_edit_profile_dialog_filled.png) | `WAVE2_06_edit_profile_dialog_filled.png` | `/hrms/employees/[id]` | `NAME-02` | Edit Profile modal modifying name to `محمود أحمد عبد العزيز الشريف المعدل 8798`. |
| [WAVE2_07](evidence/screenshots/WAVE2_07_profile_header_updated.png) | `WAVE2_07_profile_header_updated.png` | `/hrms/employees/[id]` | `NAME-02` | Profile header instantly reflects edited name upon saving without delay. |
| [WAVE2_08](evidence/screenshots/WAVE2_08_directory_immediate_no_refresh.png) | `WAVE2_08_directory_immediate_no_refresh.png` | `/hrms/employees` | `NAME-03` | **SLice 2 PROOF:** Directory immediately renders updated name **WITHOUT MANUAL REFRESH**. |
| [WAVE2_09](evidence/screenshots/WAVE2_09_directory_search_new_name.png) | `WAVE2_09_directory_search_new_name.png` | `/hrms/employees` | `NAME-04` | **IMMEDIATE SEARCH:** Searching `المعدل` filters to updated row immediately without refresh. |
| [WAVE2_10](evidence/screenshots/WAVE2_10_directory_second_edit_no_refresh.png) | `WAVE2_10_directory_second_edit_no_refresh.png` | `/hrms/employees` | `NAME-05` | Second consecutive edit `محمود الشريف الثاني 8798` reflected immediately. |
| [WAVE2_11](evidence/screenshots/WAVE2_11_directory_after_hard_reload.png) | `WAVE2_11_directory_after_hard_reload.png` | `/hrms/employees` | `EMP-11` | Directory after browser hard reload; database persistence verified. |

---

## 4. Wave 3 — Job Positions & Job Grades

| Screenshot Link | File Name | Route / View | Scenario ID | Description & Verified Behavior |
|---|---|---|---|---|
| [WAVE3_01](evidence/screenshots/WAVE3_01_job_positions_list.png) | `WAVE3_01_job_positions_list.png` | `/hrms/job-positions` | `JOB-01` | Job Positions catalog displaying code, title, department, and active status. |
| [WAVE3_02](evidence/screenshots/WAVE3_02_job_position_modal_open.png) | `WAVE3_02_job_position_modal_open.png` | `/hrms/job-positions` | `JOB-01` | Add Job Position modal opened with required field controls. |
| [WAVE3_03](evidence/screenshots/WAVE3_03_job_position_modal_filled.png) | `WAVE3_03_job_position_modal_filled.png` | `/hrms/job-positions` | `JOB-02` | Job Position form filled with code `JOB-UAT-99` and title `Senior Systems Engineer`. |
| [WAVE3_04](evidence/screenshots/WAVE3_04_job_grades_list.png) | `WAVE3_04_job_grades_list.png` | `/hrms/job-grades` | `JOB-04` | Job Grades catalog table showing grade levels, codes, and salary ranges. |
| [WAVE3_05](evidence/screenshots/WAVE3_05_job_grade_modal_open.png) | `WAVE3_05_job_grade_modal_open.png` | `/hrms/job-grades` | `JOB-04` | Add Job Grade modal open with SortOrder and salary band inputs. |

---

## 5. Wave 4 — Lifecycle, Contracts, Personal Records & Documents

| Screenshot Link | File Name | Route / View | Scenario ID | Description & Verified Behavior |
|---|---|---|---|---|
| [WAVE4_01](evidence/screenshots/WAVE4_01_profile_employment_tab.png) | `WAVE4_01_profile_employment_tab.png` | `/hrms/employees/[id]` | `LIF-01` | Employment tab displaying Branch, Department, Manager, and Status details. |
| [WAVE4_02](evidence/screenshots/WAVE4_02_profile_history_tab.png) | `WAVE4_02_profile_history_tab.png` | `/hrms/employees/[id]` | `LIF-07` | Career History timeline showing chronological promotions and assignments. |
| [WAVE4_03](evidence/screenshots/WAVE4_03_profile_contracts_tab.png) | `WAVE4_03_profile_contracts_tab.png` | `/hrms/employees/[id]` | `CON-01` | Contracts tab displaying active contract, term type, start date, and expiry. |
| [WAVE4_04](evidence/screenshots/WAVE4_04_add_contract_modal_open.png) | `WAVE4_04_add_contract_modal_open.png` | `/hrms/employees/[id]` | `CON-02` | Add Contract modal open with type selector (Fixed/Indefinite) and dates. |
| [WAVE4_05](evidence/screenshots/WAVE4_05_profile_personal_tab.png) | `WAVE4_05_profile_personal_tab.png` | `/hrms/employees/[id]` | `PII-01` | Personal Records tab with contact details, masked National ID, and emergency contacts. |
| [WAVE4_06](evidence/screenshots/WAVE4_06_profile_documents_tab.png) | `WAVE4_06_profile_documents_tab.png` | `/hrms/employees/[id]` | `DOC-01` | Documents tab listing uploaded files with category tags and expiry badges. |
| [WAVE4_07](evidence/screenshots/WAVE4_07_upload_document_modal_open.png) | `WAVE4_07_upload_document_modal_open.png` | `/hrms/employees/[id]` | `DOC-02` | Upload Document modal open with file picker and document category selector. |

---

## 6. Waves 5–8 — Scheduling, Attendance, Leaves, Compensation & Payroll

| Screenshot Link | File Name | Route / View | Scenario ID | Description & Verified Behavior |
|---|---|---|---|---|
| [WAVE5_01](evidence/screenshots/WAVE5_01_attendance_workspace.png) | `WAVE5_01_attendance_workspace.png` | `/hrms/attendance` | `ATT-01` | Daily Presence attendance grid showing punch timestamps and status badges. |
| [WAVE5_03](evidence/screenshots/WAVE5_03_work_schedules_list.png) | `WAVE5_03_work_schedules_list.png` | `/hrms/work-schedules` | `SCH-01` | Work Schedules catalog displaying weekly hours, break rules, and grace periods. |
| [WAVE5_04](evidence/screenshots/WAVE5_04_shift_templates_list.png) | `WAVE5_04_shift_templates_list.png` | `/hrms/shift-templates` | `SCH-03` | Shift Templates list with Morning, Evening, and Rotational shift definitions. |
| [WAVE6_01](evidence/screenshots/WAVE6_01_leave_management_workspace.png) | `WAVE6_01_leave_management_workspace.png` | `/hrms/leaves` | `LEV-01` | Leave Management workspace showing requests table, balance cards, and status filter. |
| [WAVE7_01](evidence/screenshots/WAVE7_01_profile_compensation_tab.png) | `WAVE7_01_profile_compensation_tab.png` | `/hrms/employees/[id]` | `CMP-01` | Compensation tab displaying monthly base salary rate, currency, and allowances. |
| [WAVE8_01](evidence/screenshots/WAVE8_01_payroll_management_workspace.png) | `WAVE8_01_payroll_management_workspace.png` | `/hrms/payroll` | `PAY-01` | Egyptian Payroll management workspace showing payroll periods and runs table. |

---

## 7. Wave 9 — UI/UX, Design Tokens, Themes & Responsive Viewports

| Screenshot Link | File Name | Route / View | Scenario ID | Description & Verified Behavior |
|---|---|---|---|---|
| [WAVE9_01](evidence/screenshots/WAVE9_01_desktop_1440_dark_overview.png) | `WAVE9_01_desktop_1440_dark_overview.png` | `/hrms` | `UIX-01` | Desktop 1440px Dark Theme: Flat matte slab cards, hairline `--nx-line` borders. |
| [WAVE9_02](evidence/screenshots/WAVE9_02_desktop_1440_dark_directory.png) | `WAVE9_02_desktop_1440_dark_directory.png` | `/hrms/employees` | `UIX-01` | Desktop 1440px Dark Theme Directory: Dense data layout, zero resting shadows. |
| [WAVE9_03](evidence/screenshots/WAVE9_03_tablet_768_overview.png) | `WAVE9_03_tablet_768_overview.png` | `/hrms` | `UIX-02` | Tablet 768px Overview: Collapsed icon sidebar, responsive 2-column KPI grid. |
| [WAVE9_04](evidence/screenshots/WAVE9_04_tablet_768_directory.png) | `WAVE9_04_tablet_768_directory.png` | `/hrms/employees` | `UIX-02` | Tablet 768px Directory: Filter bar cleanly wraps, table maintains horizontal readability. |
| [WAVE9_05](evidence/screenshots/WAVE9_05_mobile_390_overview.png) | `WAVE9_05_mobile_390_overview.png` | `/hrms` | `UIX-03` | Mobile 390px Overview: Single-column stacked cards, mobile-friendly touch targets. |
| [WAVE9_06](evidence/screenshots/WAVE9_06_mobile_390_directory.png) | `WAVE9_06_mobile_390_directory.png` | `/hrms/employees` | `UIX-03` | Mobile 390px Directory: Stacked card view replacing table, full-width add button. |
| [WAVE9_07](evidence/screenshots/WAVE9_07_light_theme_overview.png) | `WAVE9_07_light_theme_overview.png` | `/hrms` | `UIX-04` | Light Theme Overview: Full token parity, `--nx-ground: #f7f8f5`, crisp dark ink text. |
| [WAVE9_08](evidence/screenshots/WAVE9_08_light_theme_directory.png) | `WAVE9_08_light_theme_directory.png` | `/hrms/employees` | `UIX-04` | Light Theme Directory: High contrast, dark ink on Signal Lime badges, no washed-out text. |
| [WAVE9_09](evidence/screenshots/WAVE9_09_arabic_rtl_overview.png) | `WAVE9_09_arabic_rtl_overview.png` | `/hrms` | `UIX-05` | Arabic RTL Overview: Right-to-left layout direction, Arabic metrics, flipped navigation. |
| [WAVE9_10](evidence/screenshots/WAVE9_10_arabic_rtl_directory.png) | `WAVE9_10_arabic_rtl_directory.png` | `/hrms/employees` | `UIX-05` | Arabic RTL Directory: Arabic column headers, correct text alignment, natural RTL flow. |


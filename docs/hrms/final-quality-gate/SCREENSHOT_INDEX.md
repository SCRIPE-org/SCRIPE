# SCRIPE HRMS — Visual Screenshot Evidence Index

All screenshots listed below were captured during live Chromium Playwright runs against PostgreSQL 18 (`SCRIPE_UAT`) and Next.js `16.4.6` (latest release-readiness set) or `16.4.2` (initial gate/baseline sets) and inspected directly.

## 0. Final Closure Gate Critical Forms & Dialogs (`docs/hrms/final-quality-gate/screenshots/closure-gate/` — `2026-11-28`, Next.js `16.4.6`)

| File | Mode & Viewport | Form / Dialog Verified | Inspection Notes |
|---|---|---|---|
| [01-dept-create-en-light-360.png](file:///d:/Projects/Scripe/SCRIPE/docs/hrms/final-quality-gate/screenshots/closure-gate/01-dept-create-en-light-360.png) | EN + Light (`360x740`) | Create Department Modal | Crisp light surfaces, Ink-on-Lime CTA, zero horizontal overflow |
| [02-candidate-create-en-dark-390.png](file:///d:/Projects/Scripe/SCRIPE/docs/hrms/final-quality-gate/screenshots/closure-gate/02-candidate-create-en-dark-390.png) | EN + Dark (`390x844`) | Add New Candidate Modal | Clean `+20` Egypt phone input (`0/10 digits`) and sticky footer |
| [03-emp-quick-add-en-dark-320.png](file:///d:/Projects/Scripe/SCRIPE/docs/hrms/final-quality-gate/screenshots/closure-gate/03-emp-quick-add-en-dark-320.png) | EN + Dark (`320x640`) | Quick Add Employee Modal | Narrowest mobile viewport cleanly stacks inputs + `#c6ff00` focus border |
| [04-personal-details-ar-dark-360.png](file:///d:/Projects/Scripe/SCRIPE/docs/hrms/final-quality-gate/screenshots/closure-gate/04-personal-details-ar-dark-360.png) | AR RTL + Dark (`360x740`) | Edit Personal Details Modal | Arabic labels with `#pers-nid` displaying `**********1234` placeholder safely |
| [04b-contracts-ar-dark-390.png](file:///d:/Projects/Scripe/SCRIPE/docs/hrms/final-quality-gate/screenshots/closure-gate/04b-contracts-ar-dark-390.png) | AR RTL + Dark (`390x844`) | Create Employment Contract Modal | Arabic RTL labels, clean date pickers, legible Ink-on-Lime `عقد جديد` |
| [04c-compensation-ar-dark-768.png](file:///d:/Projects/Scripe/SCRIPE/docs/hrms/final-quality-gate/screenshots/closure-gate/04c-compensation-ar-dark-768.png) | AR RTL + Dark (`768x1024`) | Register Approved Base Rate Modal | Arabic RTL form + live `EGP 500.00-` card behind scrim |
| [05-emp-edit-ar-light-768.png](file:///d:/Projects/Scripe/SCRIPE/docs/hrms/final-quality-gate/screenshots/closure-gate/05-emp-edit-ar-light-768.png) | AR RTL + Light (`768x1024`) | Edit Employee Profile Modal | Post-fix sharp Ink-on-Lime `حفظ التعديلات`, crisp phone/select alignment |
| [06-interview-schedule-ar-dark-1024.png](file:///d:/Projects/Scripe/SCRIPE/docs/hrms/final-quality-gate/screenshots/closure-gate/06-interview-schedule-ar-dark-1024.png) | AR RTL + Dark (`1024x768`) | Schedule Interview Round Modal | Dual-rail desktop shell + centered RTL modal, quick duration chips |
| [07-attendance-manual-punch-ar-light-390.png](file:///d:/Projects/Scripe/SCRIPE/docs/hrms/final-quality-gate/screenshots/closure-gate/07-attendance-manual-punch-ar-light-390.png) | AR RTL + Light (`390x844`) | Manual Attendance Punch Modal | Post-fix single-column mobile stack prevents date picker clipping; legible CTA |
| [08-leave-request-ar-light-1280.png](file:///d:/Projects/Scripe/SCRIPE/docs/hrms/final-quality-gate/screenshots/closure-gate/08-leave-request-ar-light-1280.png) | AR RTL + Light (`1280x800`) | Submit Leave Request Modal | Accessible disabled neutral submit styling, crisp RTL fields |
| [09-payroll-create-period-ar-dark-1440.png](file:///d:/Projects/Scripe/SCRIPE/docs/hrms/final-quality-gate/screenshots/closure-gate/09-payroll-create-period-ar-dark-1440.png) | AR RTL + Dark (`1440x900`) | Create Payroll Period Modal | Centered dark RTL dialog with localized Arabic notes placeholder over finalized payroll table |
| [10-payroll-ar-dark-1920.png](file:///d:/Projects/Scripe/SCRIPE/docs/hrms/final-quality-gate/screenshots/closure-gate/10-payroll-ar-dark-1920.png) | AR RTL + Dark (`1920x1080`) | Payroll Run View (`PR-2026-11-01`) | Confirms `EGP 21,750.00` gross (`عبر 4 موظف`), `EGP 16,567.64` net (`صافي الأجر المستحق بعد الاستقطاعات`), `بنود تتطلب انتباه ومراجعة المشرف`, `معتمد نهائياً`, `مفتوحة`, `شهري`, `عام` |

---

## 1. Release-Readiness Verified Screenshots (`docs/hrms/final-quality-gate/screenshots/release-readiness/` — Next.js `16.4.6`)

| File | Mode & Viewport | Screen / State Verified | Inspection Notes |
|---|---|---|---|
| [01-payroll-finalized-fixed-en-light.png](file:///d:/Projects/Scripe/SCRIPE/docs/hrms/final-quality-gate/screenshots/release-readiness/01-payroll-finalized-fixed-en-light.png) | EN + Light (`1280x800`) | `/hrms/payroll` after reload (`RR-1`) | Confirms `FINALIZED & SEALED SNAPSHOT (11/27/2026, 9:57:49 AM)`, `ahlyadmin`, `BankTransfer - RR-BANK-2027-02`, `PR-2027-02-01` |
| [02-departments-en-light-1440.png](file:///d:/Projects/Scripe/SCRIPE/docs/hrms/final-quality-gate/screenshots/release-readiness/02-departments-en-light-1440.png) | EN + Light (`1440x900`) | `/organization/departments` | Crisp flat cards, bilingual columns (`First Team & Elite Academy` / `الفريق الأول...`), zero overflow |
| [03-recruitment-en-light-1440.png](file:///d:/Projects/Scripe/SCRIPE/docs/hrms/final-quality-gate/screenshots/release-readiness/03-recruitment-en-light-1440.png) | EN + Light (`1440x900`) | `/hrms/recruitment` | Pipeline summary & candidate directory aligned |
| [04-leaves-en-light-1440.png](file:///d:/Projects/Scripe/SCRIPE/docs/hrms/final-quality-gate/screenshots/release-readiness/04-leaves-en-light-1440.png) | EN + Light (`1440x900`) | `/hrms/leaves` | Leave balances, tabs, and year filter aligned |
| [05-employees-en-dark-1280.png](file:///d:/Projects/Scripe/SCRIPE/docs/hrms/final-quality-gate/screenshots/release-readiness/05-employees-en-dark-1280.png) | EN + Dark (`1280x800`) | `/hrms/employees` | Nexus Dark tokens (`--nx-ground` / `--nx-surface`), Signal Lime CTA with `#0d0d0e` ink |
| [06-departments-ar-light-1440.png](file:///d:/Projects/Scripe/SCRIPE/docs/hrms/final-quality-gate/screenshots/release-readiness/06-departments-ar-light-1440.png) | AR RTL + Light (`1440x900`) | `/organization/departments` | Full RTL sidebar & breadcrumb mirroring, zero mixed English UI chrome |
| [07-payroll-ar-light-1440.png](file:///d:/Projects/Scripe/SCRIPE/docs/hrms/final-quality-gate/screenshots/release-readiness/07-payroll-ar-light-1440.png) | AR RTL + Light (`1440x900`) | `/hrms/payroll` | Verified post-fix: 100% Arabic empty-state headline, hint copy, and CTAs |
| [08-employees-ar-dark-360-mobile.png](file:///d:/Projects/Scripe/SCRIPE/docs/hrms/final-quality-gate/screenshots/release-readiness/08-employees-ar-dark-360-mobile.png) | AR RTL + Dark (`360x740` Mobile) | `/hrms/employees` | Verified post-fix: desktop secondary rail hidden (`hidden lg:flex`), filters and employee cards stacked cleanly |
| [09-leaves-ar-dark-1440.png](file:///d:/Projects/Scripe/SCRIPE/docs/hrms/final-quality-gate/screenshots/release-readiness/09-leaves-ar-dark-1440.png) | AR RTL + Dark (`1440x900`) | `/hrms/leaves` | Clean Dark RTL tabs, headers, and borders |

---

## 2. Quality Gate & Baseline Spec Screenshots

### Quality Gate (`docs/hrms/final-quality-gate/screenshots/quality-gate/`)
- [01-employee-profile-8tabs-light-en.png](file:///d:/Projects/Scripe/SCRIPE/docs/hrms/final-quality-gate/screenshots/quality-gate/01-employee-profile-8tabs-light-en.png) — Employee Profile 8 tabs in Light EN
- [02-payroll-finalized-light-en.png](file:///d:/Projects/Scripe/SCRIPE/docs/hrms/final-quality-gate/screenshots/quality-gate/02-payroll-finalized-light-en.png) — Initial Quality Gate snapshot (captured pre-fix `1/1/1970` defect that triggered our fix)
- [03-attendance-ar-rtl-dark.png](file:///d:/Projects/Scripe/SCRIPE/docs/hrms/final-quality-gate/screenshots/quality-gate/03-attendance-ar-rtl-dark.png) — Attendance Workspace in Dark AR RTL

### Baseline Functional Specs (`docs/hrms/final-quality-gate/screenshots/baseline-specs/`)
- `01-en-organization-departments.png`, `02-dept-detail-dialog.png`, `03-hrms-quick-add-modal.png`, `04-hrms-employee-profile.png`, `05-hrms-overview-workforce-pulse.png`, `06-hrms-directory-filtered.png`, `07-ar-rtl-organization-departments.png`, `08-ar-rtl-hrms-employees.png`, `09-ar-rtl-hrms-overview.png`
- `01-en-light-recruitment-directory.png`, `02-en-candidate-multi-round-interview.png`, `03-en-converted-employee-profile.png`, `04-ar-rtl-dark-recruitment-directory.png`, `05-ar-rtl-dark-candidate-converted-profile.png`

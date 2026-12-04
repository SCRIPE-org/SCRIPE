# 03 — Phase 01 UX / Visual Implementation Reference

**Goal:** Turn seven isolated technical Staff CRUD screens into an understandable daily **Employee Workspace** while preserving working routes/contracts. **Build on existing SCRIPE Nexus UI**, not an isolated design prototype.

## 1. Information architecture

```text
SCRIPE > HR
├── Employees                      /hrms/[existing-or-approved-employees-route]
│   ├── Directory                   (list/search/filters)
│   ├── Quick Add                   (dialog/drawer or concise page)
│   └── Employee Profile            (overview / employment / history)
└── HR Settings
    ├── Job Positions              (job definitions/catalog)
    └── Job Grades                 (optional grade catalog)
```

**Routing compatibility:** existing `/hrms`, `/hrms/staff-members`, `/hrms/employment-records`, `/hrms/staff-assignments`, `/hrms/staff-availabilities`, `/hrms/staff-competencies`, `/hrms/qualifications` and `/hrms/certifications` are **reported**. Agent must inspect actual routes and consumers. Prefer the least disruptive path migration:

- Keep legacy URLs working via compatible routes/redirects when semantics match and access remains controlled.
- Do NOT remove useful qualifications/certifications/competencies/availability pages just because they are outside the Phase 01 redesign. Preserve permitted access while keeping everyday navigation focused.
- An HR landing page can point to Employees. **Do not add an HR Dashboard** or a fake widget-only command center in this Phase.
- Never ship clickable empty menus for Contracts, Attendance, Leave, Payroll or Benefits.

## 2. Screen A — Employee Directory

**Navigation:** HR → Employees  
**Use case:** operator can find an employee within accessible scope and open/edit.

### Layout

- Existing SCRIPE shell/header/sidebar and breadcrumb.
- Page title `Employees` / `الموظفون` with short neutral description and `Add Employee` primary action when authorized.
- Search (employee code + name) with enter/debounce following existing API semantics.
- Compact filter row: Branch, Department, Status. Keep filters usable at tablet/mobile widths; `Clear` only if needed.
- Real server-paginated table on desktop: avatar/initials & employee name, employee number, job, department, branch, status and row action. On mobile: responsive table pattern already used in SCRIPE or lean cards, with no horizontal overflow hiding key actions.
- Counts: optional, **only when accurate and scoped**; no fabricated total/active/on-leave/new-this-month KPIs.
- Clear `No employees`, `No results`, Loading/Skeleton, Error + Retry, Feature not enabled, Unauthorized states.

### Behaviors

- Status badges use **existing semantic status tokens**, not arbitrary decorative colors.
- Search/filters/page can be represented in URL when established repo pattern supports it; preserve user context after profile return.
- No employee PII in list beyond approved name/work info.
- Handle very long names, Arabic and English mixed punctuation, keyboard navigation and focus.

## 3. Screen B — Quick Add Employee

- Single form, not stepper or onboarding wizard.
- Required: `Full Name`, `Home Branch`, `Hire Date`.
- Optional: `Primary Department`, `Job Position`, `Direct Manager`, `Work Email/Phone`.
- Show generated Employee Code after successful save. Job/Grade and additional departments may be edited from Profile.
- Manager searchable picker and Organization branch/department picker use scoped real server data; do not fetch all tenants/branches.
- Existing SCRIPE form input validation, labels, text directions, calendar handling and clear error messages.
- Prevent double-click submission, show progress/submit failure. Do not claim create failed if backend success is ambiguous; use safe retry semantics.
- `Cancel` leaves page unchanged. Successful create routes to employee profile.
- No Arabic name field requirement by default unless verified existing identity model mandates one. Do not invent required DOB, gender, nationality, national ID or salary fields.

## 4. Screen C — Unified Employee Profile

**Header:** name, code, safe current status, job, department/branch, `Edit` action if authorized; avoid crowded quick actions.

**Supported sections:**

1. **Overview:** core identification and current organization/work contact (permission-aware).
2. **Employment:** hire date, home branch, primary/additional departments, job definition, optional grade and direct manager. Edits in scoped form/drawer.
3. **History:** material profile/assignment updates from existing audit/record provenance, authorized and redacted as required. Do not invent historical actions in data.

Legacy qualifications/certifications/competencies/availability can remain accessible via established routes or verified profile links (optional P01 UI refinement), but don't redesign them or add unused profile tabs. Don't display salary, leave balances, attendance metrics, contract attachments, medical fields or national ID in P01.

**Guardrails:** show server errors with recoverable state, change manager without automatic grant, reject invalid branch/department transitions with helpful messages, preserve record version on conflict.

## 5. Screen D — HR Settings > Job Positions and Grades

- Use current SCRIPE table/CRUD UI when it serves a simple catalog well.
- Positions: Code, Title, Description? Active status, employee use count only if cheap and permission-safe; Add/Edit/Inactivate.
- Grades: Code, Label, optional Sort Order/Description, Active status; Add/Edit/Inactivate.
- Prevent destructive removal when referenced, explain validation errors and remain tenant isolated.
- Do not add a visual Org Chart, Job Families, Salary Bands or Vacancy/Headcount planner.

## 6. Visual source of truth

**MANDATORY:** inspect current implementation of **Nexus Token System** (example report tokens `bg-nx-ground`, `bg-nx-surface`, `border-nx-line`), `@core/ui/*`, `@core/crud`, existing SCRIPE tables/forms/dialogs/nav and actual light/dark modes. Reuse them; avoid raw form HTML and ad hoc style frameworks when shared components exist.

Canonical brand/visual intent (read repository references if available):

- Neutral-first application surfaces; violet is primary interaction/selection accent; operational info may use restrained blue/cyan; semantic status colors for actual states only.
- No purple-washed canvas, glows/gradients on routine cards, rainbow icon cards, large resting shadows, or new independent color palette.
- Both modes independently readable; focus visibility; accessible contrast.
- EN + AR translated interface with real RTL composition, not a mirrored screenshot. Use existing locale registries; no untranslated hard-coded strings.
- Responsive desktop/tablet/mobile; spacing and typography consistent with surrounding SCRIPE modules.
- Use **the existing SCRIPE logo asset**, not one recreated from a screenshot.

### Optional previews in this pack

- `design-reference/directory_light_en.png`: structure and density inspiration for directory only.
- `design-reference/employee_profile_light_en.png`: layout inspiration for profile header/overview only; **its national ID, leave balances and other post-P01 tabs/metrics MUST NOT be reproduced in Phase 01**.

Screenshots are not a new Design System, not exact CSS specs, and may contain invented example content. **Real product data replaces all examples.**

## 7. UX acceptance walkthroughs

- **English/light:** open Employees → filter branch → search employee code → open/edit → save → reload. UI remains responsive.
- **Arabic/dark:** same sequence, RTL alignment, numeric/code fragments readable LTR in mixed Arabic, dropdown alignment and breadcrumbs correct.
- **Form invalid states:** missing required branch/date, invalid department, manager cycle, stale update, duplicate employee code; show business-relevant errors.
- **Permission:** viewer sees directory/profile but not Add/Edit or settings mutation; direct unauthorized deep URLs fail server-side.
- **Empty/no results:** meaningful CTA only if operator has create permission.
- **Mobile:** primary actions remain accessible at 360px; no table clip, overflowing employee names, unreachable filters or hidden submit button.

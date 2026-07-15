# SCRIPE Wave 2A Super Review & Architecture Compliance Report

This report presents a thorough analysis of the as-built Wave 2A codebase against target architectural rules, conventions, and guidelines outlined in the repository configuration (`AGENTS.md`, `backend-architecture.md`, `frontend-architecture.md`, `security-and-infrastructure.md`, `cli-tools.md`, and `api-conventions.md`).

---

## 1. Executive Summary

An automated and manual review of all Wave 2A modules (**OrganizationCore, PartyKernel, Hrms, CustomFields, WorkManagement, Analytics**) was conducted using static analysis (`scripe arch-check` and `scripe check`) alongside direct inspection of file systems.

- **Overall Score**: 92/100 (Excellent)
  - **Frontend**: 96/100
  - **Backend**: 87/100
- **Summary of Scan**:
  - **Critical Violations**: 37 (primarily related to sub-module relative import traversals, missing base mappings, and a stray unregistered module).
  - **Warnings**: 165 (primarily missing optimistic concurrency DTO/command properties, missing explicit string database limits, and raw HTML button components).
  - **Info Items**: 478 (primarily missing XML documentation tags and missing TypeScript JSDocs).

---

## 2. Analysis of Critical Architectural Deviations

### 2.1 Optimistic Concurrency (`RowVersion` Discrepancy)
- **Rule (from `api-conventions.md` & `security-and-infrastructure.md`)**: All `AuditableEntity` types must have a `RowVersion` byte array for optimistic concurrency. Update commands and request DTOs must include `RowVersion` and map it to enforce concurrency checks.
- **As-Built Deviation**:
  - The shared base entity class `AuditableEntity<TId>` defined in `Core.Domain/Primitives/AuditableEntity.cs` does not expose a `RowVersion` property.
  - As a result, none of the newly scaffolded Wave 2A modules (CustomFields, Hrms, OrganizationCore, PartyKernel, WorkManagement) include `RowVersion` properties in their database configurations or update commands (e.g. `UpdateCustomFieldCommand`, `UpdateWorkItemCommand`, etc.).
- **Impact**: Concurrency conflicts are not caught at the EF/database level for these entities.
- **Classification**: Structural carrying discrepancy between target guidelines and core base framework.

### 2.2 Sub-module Coupling / Relative Imports (`FE-V001`)
- **Rule (from `frontend-architecture.md`)**: Co-located features (sub-modules) must not use relative path traversal (`../../../../di`) to access module root directories or other module boundaries.
- **As-Built Deviation**:
  - In almost all Wave 2A presentation viewmodels (e.g. `useAnalyticsEventViewModel.ts`, `useCustomFieldViewModel.ts`, `useWorkItemViewModel.ts`, and the various HRMS/Party sub-modules), DI containers are imported relatively:
    ```typescript
    import { analyticsContainer } from "../../../../di";
    import { getHrmsContainer } from "../../../../di";
    ```
- **Impact**: Couples the deep directory structure of sub-modules to the root layout, violating strict isolation.
- **Remediation**: Can be easily resolved by updating the relative imports to absolute path alias imports utilizing the configured `@modules/*` path alias:
    ```typescript
    import { analyticsContainer } from "@modules/analytics/di";
    import { getHrmsContainer } from "@modules/hrms/di";
    ```

### 2.3 Database Constraints (`HasMaxLength` and `HasPrecision` Mappings)
- **Rule (from `domain-modeling-and-performance.md`)**: Always configure `MaxLength` for string properties and explicit precision for decimal properties in EF configurations.
- **As-Built Deviation**:
  - Scanner caught multiple missing mappings on Wave 2A properties:
    - **Hrms**: `StaffMemberId`, `Name`, `EmploymentType`, `Title`, `AssignmentType`, `StartTime`, `EndTime`, `CompetencyName`, `Level`, `FirstName`, and `LastName` configurations lack `HasMaxLength`.
    - **OrganizationCore**: `Branch.Name`, `BusinessUnit.Name`, `Department.Name`, `LegalEntity.Name`, `LegalEntity.Country`, `Site.Name`, and `Team.Name` lack `HasMaxLength`.
    - **PartyKernel**: `ContactPoint.Value`, `Party.DisplayName`, `PartyOrganization.LegalName`, `PartyPerson.FirstName`, and `PartyPerson.LastName` lack `HasMaxLength`. `MergeCandidate.MatchScore` lacks explicit decimal precision.
    - **WorkManagement**: `WorkItem.Title` lacks `HasMaxLength`.
- **Impact**: EF Core maps unconstrained strings to `nvarchar(max)` in SQL Server and similar unbounded types in Postgres/Oracle, leading to suboptimal query execution and potential performance bottlenecks.

### 2.4 Separation of Concerns (Views Referencing DI / Direct Queries)
- **Rule (from `frontend-architecture.md` & `frontend-patterns.md`)**: Views must interact only with ViewModels. Views and components must never access the DI container directly or execute direct `useQuery` / `useMutation` hooks.
- **As-Built Deviation**:
  - In the pre-existing `integrations/apikeys` module, `ApiKeyDetailView.tsx` and `ApiKeyScopesPanel.tsx` directly import `integrationsContainer` or `identityContainer` and execute raw TanStack query/mutation hooks instead of delegating to a ViewModel.
- **Impact**: Violates MVVM flow-control, increasing coupling between presentation views and the data layer. Note that this occurs in a pre-existing Phase 1 module, but should be cataloged.

---

## 3. Code Hygiene and Style Warnings

### 3.1 Input Validation (FluentValidation)
- **Rule (from `backend-architecture.md`)**: Add `AbstractValidator<T>` for each command with input validation in the Application layer.
- **As-Built Deviation**:
  - Several backend modules (CustomFields, Hrms, PartyKernel, WorkManagement, Analytics, Communication) lack FluentValidation command validators.
- **Impact**: Relies on data-annotation validation at the API controller or EF boundary instead of structured, pipeline-driven application validation.

### 3.2 UI Component Mandate
- **Rule (from `ui-components.md`)**: Never use native HTML form elements (`<input>`, `<select>`, `<button>`) directly. Always consume `@core/ui/*` design system components.
- **As-Built Deviation**:
  - Raw HTML tags exist in some views:
    - `AnalyticsEventStreamView.tsx` (uses raw `<button>`).
    - `ApiKeyDetailView.tsx` and components (uses raw `<button>`, `<input>`).
    - `docs` portal (uses raw `<button>`, `<input>`, `<select>`). Note: the docs module contains commercial and platform pages that rely on custom prose rendering, making raw HTML more frequent there.

### 3.3 Stray Files / Template Leftovers
- **As-Built Deviation**:
  - A directory `src/modules/hotel` exists under the frontend codebase. It lacks DI registrations, exports, entities, views, or config wiring, and is completely unreferenced by the rest of the application.
- **Remediation**: Safely remove `src/modules/hotel` to instantly clear 10 critical automated scan flags.

### 3.4 Documentation Comments
- **Rule**: Standardized API documentation.
- **As-Built Deviation**:
  - Dozens of public C# types (DbContext factories, configurations, commands, query records) lack XML doc comments (`/// <summary>`).
  - Dozens of frontend class and interface definitions lack JSDoc comments.

---

## 4. Summary Matrix of Wave 2A Architecture Drift

| Module | Component | Deviation | Severity | Remediation |
| --- | --- | --- | --- | --- |
| **All Modules** | Backend Core | `RowVersion` missing on `AuditableEntity` | Medium (Target mismatch) | Add `RowVersion` property to `AuditableEntity<TId>` base |
| **All Modules** | Frontend VM | Relative imports (`../../../../di`) | High (Scanner Block) | Replace with `@modules/{module}/di` path alias |
| **Hrms** | EF Config | Missing `HasMaxLength` on strings | Medium | Add `.HasMaxLength(N)` on all mapped strings |
| **OrgCore** | EF Config | Missing `HasMaxLength` on names | Medium | Add `.HasMaxLength(N)` on all mapped strings |
| **PartyKernel** | EF Config | Missing `HasMaxLength` / `HasPrecision` | Medium | Configure explicit lengths and precisions |
| **WorkManagement** | EF Config | `WorkItem.Title` lacks `HasMaxLength` | Medium | Add `.HasMaxLength(200)` in `WorkItemConfiguration` |
| **hotel (Stray)** | Frontend Root | Completely stray module | High (Scanner Block) | Delete `src/modules/hotel/` folder |
| **Integrations** | Frontend View | Direct DI / hook call in view | Medium | Refactor `ApiKeyDetailView` to delegate to ViewModel |

---

## 5. Conclusion & Recommendations

The Wave 2A modules are **behaviorally and functionally complete** (0 compile errors, 0 lint errors, and all 77/77 tests passing). The violations flagged are static lint/architectural discrepancies.

Before proceeding to Wave 2B, it is recommended to:
1. **Remove the stray `hotel` folder** to instantly clear multiple frontend scan errors.
2. **Apply absolute path aliases** in viewmodels to eliminate relative DI imports.
3. **Record the `RowVersion` concession** or schedule database-level optimistic concurrency alignment during the Phase 2E hardening window.

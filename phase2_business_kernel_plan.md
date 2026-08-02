# Phase 2 — Business Kernel: Super-Detailed Implementation Plan


> [!CAUTION]
> **SUPERSEDED FOR CURRENT EXECUTION — 2026-07-16.**  
> This file is retained for historical architecture/migration archaeology. Its old phase sequence does not govern the current Sports Operations OS roadmap. Any migration decision is valid only where restated by `SCRIPE_Module_Ownership_and_Roadmap_Reconciliation_2026-07-16.md` and the current authority stack.  
> In particular, the current canonical model separates **Party & Relationship Kernel** from **CRM**, preserves `CRM.PlatformSales` and `CRM.TenantCRM`, keeps SCRIPE platform subscriptions in **Entitlements**, places tenant sellable plans/prices in **Catalog & Pricing**, and places tenant-business money in **Finance**.


> **Depends on:** [`implementation_plan.md`](file:///C:/Users/seifmoustafa/.gemini/antigravity-ide/brain/d10782bd-4e57-432a-8663-1787fd3b368a/implementation_plan.md) v1.2  
> **Source of Truth:** [`SCRIPE_Enterprise_Business_Foundation_Ultimate_Master_Blueprint.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE_Enterprise_Business_Foundation_Ultimate_Master_Blueprint.md) §6.2, §6.3, §6.6, §6.8, §6.14  
> **Vertical Context:** [`SCRIPE_AI_CONTEXT_MASTER.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE_AI_CONTEXT_MASTER.md) + [`SCRIPE_Sports_Academy_OS_MVP_Execution_Blueprint.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Vertical/football-academy-os/mvp/SCRIPE_Sports_Academy_OS_MVP_Execution_Blueprint.md)  
> **Status:** 🔵 NEXT — Phase 1 is DONE (✅ verified 2026-07-08)  
> **Prerequisite Gate:** Phase 1 MUST be 100% complete before any Phase 2 module begins. ✅ PASSED.
> **Phase 1 UX Debt Resolved:** ✅ `2026-07-09` — API Key scopes field upgraded from free-text input to a grouped multi-select permission picker (fetches from `GET /api/v1/Permissions`, groups by module, displays `"Name (code)"`). See `ScopesPicker.tsx`.

---

## 0. Phase 2 Overview

Phase 2 builds the **Business Kernel** — the 5 horizontal modules that underpin every future business feature across ALL verticals. Without these 5 modules, nothing above them (CRM, Finance, Documents, Scheduling, ServiceManagement, Sports) can be built correctly.

```mermaid
graph TD
    subgraph P1["✅ Phase 1 — Foundation (DONE)"]
        C["Communication"]
        I["Integrations"]
        M["Media"]
    end

    subgraph P2["🔵 Phase 2 — Business Kernel (NEXT)"]
        ORG["Organization\n(Branch, Dept, Location)"]
        HRMS["HRMS Core\n(Staff, Employment, Availability)"]
        CF["CustomFields\n(EAV Extension Engine)"]
        WM["WorkManagement\n(Tasks, Comments, Activity)"]
        AN["Analytics Foundation\n(Dashboards, Metrics, Reports)"]
    end

    subgraph P2V["Phase 2.V — Vertical (After P2)"]
        SC["Sports Core"]
        FP["Football Pack"]
    end

    subgraph P3Plus["Phase 3+ — Business Modules"]
        CRM["CRM"]
        DOCS["Documents"]
        SM["ServiceManagement"]
        SCHED["Scheduling/Booking"]
        WF["Workflow"]
        CAT["Catalog"]
        FIN["Finance"]
        INV["Inventory"]
    end

    P1 --> P2
    ORG --> HRMS
    ORG --> WM
    CF --> HRMS
    CF --> WM
    P2 --> P2V
    P2 --> P3Plus
```

### Phase 2 Modules
| # | Module | Blueprint Ref | CLI Command | Backend API Prefix | Status |
|---|---|---|---|---|---|
| 2.1 | **Organization** | §6.2 | `scripe new-module Organization` | `/api/v1/organization` | 🔵 First |
| 2.2 | **HRMS** | §6.3 | `scripe new-module HrmsCore` | `/api/v1/hrms` | 🔵 After Org |
| 2.3 | **CustomFields** | §6.14 | `scripe new-module CustomFields` | `/api/v1/customfields` | 🔵 Parallel with Org |
| 2.4 | **WorkManagement** | §6.6 | `scripe new-module WorkManagement` | `/api/v1/work-management` | 🔵 After Org |
| 2.5 | **Analytics Foundation** | §6.8 | `scripe new-module Analytics` | `/api/v1/analytics` | 🔵 After all |
| 2.6 | **IncomingWebhookEndpoint** | Audit §7 | `scripe new-feature Integrations IncomingWebhookEndpoint` | `/api/v1/incoming-webhooks/{tenant-slug}/{token}` | 🔵 After 2.1 |

### Dependency Build Order (CRITICAL)
```
Step 1: CustomFields + Organization  → build in parallel (no inter-dependency)
Step 2: HRMS                         → depends on Organization (BranchRef contract)
Step 3: WorkManagement               → depends on Organization (BranchRef contract)
Step 4: Analytics Foundation         → depends on all above emitting analytics contracts
```

---

## 1. Universal Rules for ALL Phase 2 Modules

> [!CAUTION]
> Every module MUST follow ALL of these without exception. No shortcuts.

### 1.1 Architecture Guardrails

- **3-Project pattern:** `{Module}.Domain` / `{Module}.Application` / `{Module}.Infrastructure`
- **Dependency direction:** Domain ← Application ← Infrastructure. Never reverse.
- **Cross-module refs:** IDs, contracts (C# records), and integration events ONLY. No EF navigation across modules.
- **NEVER import another module's `DbContext` or `Repository`** — use cross-module read models or message contracts
- **Entitlements gates:** Every write operation checks feature gate via `IFeatureChecker` before executing
- **Quota checks:** Every creation checks quota via `IQuotaChecker` (e.g., max branches per plan)
- **Soft delete everywhere:** `AuditableEntity` is the base. No hard deletes.
- **Optimistic concurrency:** `RowVersion` on every entity. Update DTOs include it.

### 1.2 Access Control Pipeline (Every Module)

```
Authenticated → Feature Gate → Quota Check → Permission Check
→ Branch Scope Check (Organization) → ABAC/PBAC → Field Security → Audit Log
```

### 1.3 Full-Stack Definition of Done (Per Module)

| Layer | Requirement |
|---|---|
| Backend Domain | Entities inheriting `AuditableEntity`, enums with explicit values, no infra deps |
| Backend Application | CQRS (Commands + Queries separated), FluentValidation validators, DTO mapping, no entity leakage |
| Backend Infrastructure | DbContext config, repository implementations, EF entity configurations (MaxLength, Precision, FK, Index) |
| Backend Controller | Standard CRUD order, `[AdminOnly]`, `[EnableRateLimiting("per-user")]`, pagination guard `Math.Min(pageSize, 100)` |
| Permissions | Seeded in `PermissionSeeder.cs` with `RequiredModule` set correctly |
| Feature Gates | Registered in `FeatureSeeder.cs` |
| Background Jobs | Using `IAutoRegisteredJob` pattern; BOTH DI registrations present |
| Migrations | `scripe db add-migration` for all 3 providers |
| Frontend Module | Sub-module pattern: `src/modules/{module}/{sub-module}/src/{domain,data,presentation}` |
| Frontend DI | Wired in `di.ts` |
| Frontend Locales | EN + AR at minimum; registered in `module-registry.ts` |
| Docs Portal | Updated page in `src/modules/docs/src/data/content/modules/` |
| Tests | Unit (domain rules) + Integration (tenant isolation) + Permission tests |
| Build | `scripe build backend` = 0 errors; `scripe build frontend` = compiles |
| Arch Check | `scripe arch-check` = 0 critical violations |

---

## 2. Module 2.1 — Organization

**Blueprint:** §6.2 | **Mission:** Enterprise structure, branches, org units, locations

### 2.1.1 Domain Model

```csharp
// Branch.cs — Primary org unit
public class Branch : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;         // Unique short code
    public Guid TenantId { get; set; }
    public Guid? ParentBranchId { get; set; }                // Tree hierarchy
    public virtual Branch? ParentBranch { get; set; }
    public BranchStatus Status { get; set; } = BranchStatus.Active;
    public Guid? PrimaryLocationId { get; set; }             // FK to Location (same module)
    public virtual ICollection<Department> Departments { get; set; } = new List<Department>();
}

public enum BranchStatus { Active = 1, Inactive = 2, Archived = 3 }

// Department.cs
public class Department : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public Guid BranchId { get; set; }
    public virtual Branch Branch { get; set; } = default!;
    public Guid? ManagerStaffMemberId { get; set; }          // ID ref to HRMS — not FK
}

// Location.cs
public class Location : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public string AddressLine1 { get; set; } = string.Empty;
    public string? AddressLine2 { get; set; }
    public string City { get; set; } = string.Empty;
    public string Country { get; set; } = string.Empty;
    public string Timezone { get; set; } = string.Empty;
    public double? Latitude { get; set; }
    public double? Longitude { get; set; }
    public Guid TenantId { get; set; }
    public Guid BranchId { get; set; }
}

// WorkingCalendar.cs
public class WorkingCalendar : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public Guid LocationId { get; set; }
    public DayOfWeek FirstDayOfWeek { get; set; } = DayOfWeek.Sunday;
    public virtual ICollection<WorkingDay> WorkingDays { get; set; } = new List<WorkingDay>();
    public virtual ICollection<CalendarHoliday> Holidays { get; set; } = new List<CalendarHoliday>();
}

public class WorkingDay : AuditableEntity
{
    public Guid CalendarId { get; set; }
    public DayOfWeek Day { get; set; }
    public TimeOnly StartTime { get; set; }
    public TimeOnly EndTime { get; set; }
}

public class CalendarHoliday : AuditableEntity
{
    public Guid CalendarId { get; set; }
    public string Name { get; set; } = string.Empty;
    public DateOnly Date { get; set; }
    public bool IsRecurring { get; set; }
}

// OrgUnit.cs — catch-all for operational grouping
public class OrgUnit : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;         // configurable type label
    public Guid BranchId { get; set; }
    public Guid TenantId { get; set; }
}

// BranchBrandingContext.cs — per-branch branding overrides
public class BranchBrandingContext : AuditableEntity
{
    public Guid BranchId { get; set; }
    public string? LogoUrl { get; set; }
    public string? PrimaryColor { get; set; }
    public string? SecondaryColor { get; set; }
    public string? CustomDomain { get; set; }
}
```

### 2.1.2 Cross-Module Contracts (Published by Organization)

```csharp
// Organization.Application/Contracts/OrganizationContracts.cs
namespace Scripe.Organization.Application.Contracts;

public record BranchRef(Guid BranchId, string Name, string Code, Guid TenantId);
public record LocationRef(Guid LocationId, string Name, string Timezone, string Country);
public record DepartmentRef(Guid DepartmentId, string Name, Guid BranchId);
```

### 2.1.3 Commands & Queries

```
Commands:
  CreateBranchCommand           → Returns Result<Guid>
  UpdateBranchCommand           → Returns Result + IInvalidatesCache
  DeleteBranchCommand           → Soft delete
  RestoreBranchCommand          → Restore from recycle bin
  CreateDepartmentCommand
  UpdateDepartmentCommand
  DeleteDepartmentCommand
  CreateLocationCommand
  UpdateLocationCommand
  DeleteLocationCommand
  SetBranchBrandingCommand
  CreateWorkingCalendarCommand
  AddHolidayCommand
  RemoveHolidayCommand

Queries:
  GetBranchByIdQuery            → BranchResponse
  GetBranchesQuery              → PagedResult<BranchListResponse>
  GetBranchHierarchyQuery       → Tree<BranchNode> (flattened list with depth)
  GetDepartmentsByBranchQuery   → PagedResult<DepartmentListResponse>
  GetLocationsByBranchQuery     → PagedResult<LocationListResponse>
  GetWorkingCalendarQuery       → WorkingCalendarResponse
```

### 2.1.4 Permissions

```
organization.branches.view
organization.branches.create
organization.branches.update
organization.branches.delete
organization.branches.restore
organization.departments.view
organization.departments.create
organization.departments.update
organization.departments.delete
organization.locations.view
organization.locations.create
organization.locations.update
organization.locations.delete
organization.calendars.view
organization.calendars.manage
organization.branding.manage
organization.audit
```

### 2.1.5 API Endpoints

| Method | Endpoint | Permission |
|---|---|---|
| GET | `/api/v1/organization/branches` | branches.view |
| POST | `/api/v1/organization/branches` | branches.create |
| GET | `/api/v1/organization/branches/{id}` | branches.view |
| PUT | `/api/v1/organization/branches/{id}` | branches.update |
| DELETE | `/api/v1/organization/branches/{id}` | branches.delete |
| POST | `/api/v1/organization/branches/{id}/restore` | branches.restore |
| GET | `/api/v1/organization/branches/hierarchy` | branches.view |
| GET | `/api/v1/organization/departments` | departments.view |
| POST | `/api/v1/organization/departments` | departments.create |
| PUT | `/api/v1/organization/departments/{id}` | departments.update |
| DELETE | `/api/v1/organization/departments/{id}` | departments.delete |
| GET | `/api/v1/organization/locations` | locations.view |
| POST | `/api/v1/organization/locations` | locations.create |
| PUT | `/api/v1/organization/locations/{id}` | locations.update |
| DELETE | `/api/v1/organization/locations/{id}` | locations.delete |
| GET | `/api/v1/organization/audit` | audit |

### 2.1.6 EF Configuration Rules

```csharp
builder.Property(x => x.Name).HasMaxLength(200).IsRequired();
builder.Property(x => x.Code).HasMaxLength(20).IsRequired();
builder.HasIndex(x => new { x.TenantId, x.Code }).IsUnique();
builder.HasIndex(x => x.TenantId);
builder.HasOne(x => x.ParentBranch).WithMany().HasForeignKey(x => x.ParentBranchId)
       .OnDelete(DeleteBehavior.Restrict);
```

### 2.1.7 Background Jobs

```csharp
// Organization.Infrastructure/BackgroundJobs/OrganizationSoftDeleteCleanupJob.cs
public class OrganizationSoftDeleteCleanupJob : IAutoRegisteredJob
{
    public string JobId => "organization-soft-delete-cleanup";
    public string CronExpression => "0 3 * * *";  // Daily 3AM
}
// DI: services.AddScoped<OrganizationSoftDeleteCleanupJob>();
// DI: services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<OrganizationSoftDeleteCleanupJob>());
```

### 2.1.8 Frontend Sub-Module Structure

```
src/modules/organization/
├── di.ts
├── index.ts
├── branches/
│   ├── locales/
│   │   ├── branches.en.ts
│   │   └── branches.ar.ts
│   └── src/
│       ├── domain/entities/Branch.ts
│       ├── domain/interfaces/IBranchRepository.ts
│       ├── data/models/BranchDto.ts
│       ├── data/services/BranchService.ts
│       ├── data/repositories/BranchRepository.ts
│       ├── data/mappers/BranchMapper.ts
│       └── presentation/
│           ├── viewmodels/useBranchViewModel.ts
│           ├── views/BranchListView.tsx
│           ├── views/BranchDetailView.tsx
│           └── components/BranchHierarchyTree.tsx
├── departments/   (same pattern)
├── locations/     (same pattern)
└── calendars/     (same pattern)
```

### 2.1.9 Sports Consumption Rules

- Academy branches → reference `Branch.Id` as `BranchId` in Sports Core entities
- Training pitches/grounds → reference `Location.Id` as `LocationId`
- Season-specific branches do NOT exist — a branch is a permanent org entity
- **Squads are NOT in Organization** — squads belong to Sports Core module
- Football-specific branding overrides → use `BranchBrandingContext` per academy branch

---

## 3. Module 2.2 — HRMS Core

**Blueprint:** §6.3 | **Mission:** Staff identity separate from login identity

### 3.1 Domain Model

```csharp
// StaffMember.cs
public class StaffMember : AuditableEntity
{
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public string? ProfilePhotoMediaId { get; set; }         // ID ref to Media
    public string? Email { get; set; }
    public string? PhoneNumber { get; set; }
    public Guid TenantId { get; set; }
    public Guid? LinkedAdminId { get; set; }                 // ID ref to Identity.Admin (NOT FK)
    public StaffStatus Status { get; set; } = StaffStatus.Active;
    public virtual ICollection<EmploymentRecord> EmploymentRecords { get; set; } = new List<EmploymentRecord>();
    public virtual ICollection<StaffAssignment> Assignments { get; set; } = new List<StaffAssignment>();
    public virtual ICollection<RoleCapability> RoleCapabilities { get; set; } = new List<RoleCapability>();
    public virtual ICollection<TrainingRecord> TrainingRecords { get; set; } = new List<TrainingRecord>();
}

public enum StaffStatus
{
    Active = 1,
    OnLeave = 2,
    Inactive = 3,
    Terminated = 4,
    Suspended = 5
}

// EmploymentRecord.cs
public class EmploymentRecord : AuditableEntity
{
    public Guid StaffMemberId { get; set; }
    public virtual StaffMember StaffMember { get; set; } = default!;
    public string JobTitle { get; set; } = string.Empty;
    public string? ContractType { get; set; }                // FullTime | PartTime | Freelance | Intern
    public DateOnly StartDate { get; set; }
    public DateOnly? EndDate { get; set; }
    public EmploymentStatus Status { get; set; } = EmploymentStatus.Active;
}

public enum EmploymentStatus { Active = 1, Ended = 2, OnLeave = 3 }

// StaffAssignment.cs
public class StaffAssignment : AuditableEntity
{
    public Guid StaffMemberId { get; set; }
    public Guid BranchId { get; set; }                       // ID ref to Organization.Branch
    public Guid? DepartmentId { get; set; }                  // ID ref to Organization.Department
    public string Role { get; set; } = string.Empty;
    public bool IsPrimary { get; set; }
    public DateOnly EffectiveFrom { get; set; }
    public DateOnly? EffectiveTo { get; set; }
}

// Availability.cs
public class Availability : AuditableEntity
{
    public Guid StaffMemberId { get; set; }
    public DayOfWeek Day { get; set; }
    public TimeOnly StartTime { get; set; }
    public TimeOnly EndTime { get; set; }
    public bool IsAvailable { get; set; } = true;
}

// RoleCapability.cs
public class RoleCapability : AuditableEntity
{
    public Guid StaffMemberId { get; set; }
    public string Capability { get; set; } = string.Empty;  // Tag/label
    public int ProficiencyLevel { get; set; }               // 1-5
    public DateOnly? VerifiedOn { get; set; }
    public string? VerifiedByStaffMemberId { get; set; }    // ID ref
}

// TrainingRecord.cs
public class TrainingRecord : AuditableEntity
{
    public Guid StaffMemberId { get; set; }
    public string CourseName { get; set; } = string.Empty;
    public string? Provider { get; set; }
    public DateOnly CompletedOn { get; set; }
    public DateOnly? ExpiresOn { get; set; }
    public string? CertificateMediaId { get; set; }         // ID ref to Media
}

// StaffDocumentRef.cs — just the reference, actual file in Media/Documents
public class StaffDocumentRef : AuditableEntity
{
    public Guid StaffMemberId { get; set; }
    public string DocumentType { get; set; } = string.Empty;
    public string MediaFileId { get; set; } = string.Empty; // ID ref to Media
    public string? Description { get; set; }
    public DateOnly? ExpiresOn { get; set; }
}
```

### 3.2 Cross-Module Contracts (Published by HRMS)

```csharp
namespace Scripe.HrmsCore.Application.Contracts;

public record StaffMemberRef(Guid StaffMemberId, string DisplayName, Guid TenantId);
public record StaffAvailabilityRef(Guid StaffMemberId, IReadOnlyList<DayOfWeek> AvailableDays);
```

### 3.3 CRITICAL Semantic Boundary

> [!IMPORTANT]
> **Identity.Admin** = the login/backoffice operator. Exists in Identity module.  
> **HRMS.StaffMember** = the business HR profile. Exists in HRMS module.  
> The link is `StaffMember.LinkedAdminId` — an ID value, NOT a foreign key. No `Include()` across modules.  
> **Sports.CoachSportProfile** references `StaffMemberId` — never the reverse.

### 3.4 Commands & Queries

```
Commands:
  CreateStaffMemberCommand
  UpdateStaffMemberCommand
  LinkStaffToAdminCommand          (sets LinkedAdminId)
  TerminateStaffCommand
  AddEmploymentRecordCommand
  EndEmploymentRecordCommand
  CreateStaffAssignmentCommand
  SetPrimaryAssignmentCommand
  UpdateAvailabilityCommand
  AddRoleCapabilityCommand
  AddTrainingRecordCommand
  AttachDocumentCommand

Queries:
  GetStaffMemberByIdQuery          → StaffMemberResponse
  GetStaffMembersQuery             → PagedResult<StaffMemberListResponse>
  GetStaffMembersByBranchQuery     → PagedResult<StaffMemberListResponse>
  GetStaffAvailabilityQuery        → AvailabilityResponse
  GetStaffTrainingRecordsQuery     → TrainingRecordListResponse
  GetStaffDocumentsQuery           → DocumentRefListResponse
```

### 3.5 Permissions

```
hrms.staff.view | hrms.staff.create | hrms.staff.update | hrms.staff.delete
hrms.staff.link-admin | hrms.staff.terminate
hrms.assignments.view | hrms.assignments.manage
hrms.availability.view | hrms.availability.manage
hrms.training.view | hrms.training.manage
hrms.documents.view | hrms.documents.manage
hrms.audit
```

### 3.6 Background Jobs

```csharp
// ExpiringCertificationAlertJob.cs — daily scan for training records expiring in 30 days
public class ExpiringCertificationAlertJob : IAutoRegisteredJob
{
    public string JobId => "hrms-expiring-certification-alert";
    public string CronExpression => "0 8 * * *";            // Daily 8AM
}

// HrmsSoftDeleteCleanupJob.cs — daily soft delete purge
public class HrmsSoftDeleteCleanupJob : IAutoRegisteredJob
{
    public string JobId => "hrms-soft-delete-cleanup";
    public string CronExpression => "0 3 * * *";
}
```

### 3.7 Sports Consumption Rules

- `CoachSportProfile` (Sports Core) has: `public Guid StaffMemberId { get; set; }` (ID only, no FK nav)
- HRMS does NOT know about `CoachSportProfile` — dependency flows one way
- `SpecialistProfile` (physio, nutritionist, scout) is a `StaffMember` + Sports tags
- Coach availability for session planning = `HRMS.Availability` data fed to `Scheduling` module

---

## 4. Module 2.3 — CustomFields

**Blueprint:** §6.14 | **Mission:** Safe extension fields without schema chaos

### 4.1 Domain Model

```csharp
// FieldDefinition.cs
public class FieldDefinition : AuditableEntity
{
    public Guid TenantId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;         // machine-readable key
    public FieldType Type { get; set; }
    public string EntityType { get; set; } = string.Empty;   // "Player" | "StaffMember" | "Branch" etc.
    public bool IsRequired { get; set; }
    public bool IsSearchable { get; set; }
    public bool IsExportable { get; set; }
    public int DisplayOrder { get; set; }
    public Guid? GroupId { get; set; }
    public virtual FieldGroup? Group { get; set; }
    public virtual ICollection<FieldValidationRule> ValidationRules { get; set; } = new List<FieldValidationRule>();
    public virtual ICollection<FieldVisibilityRule> VisibilityRules { get; set; } = new List<FieldVisibilityRule>();
    public virtual ICollection<FieldDefinitionLocalization> Localizations { get; set; } = new List<FieldDefinitionLocalization>();
    public virtual ICollection<FieldSelectOption> SelectOptions { get; set; } = new List<FieldSelectOption>();
}

public enum FieldType
{
    Text = 1,
    Number = 2,
    Date = 3,
    DateTime = 4,
    Boolean = 5,
    Select = 6,
    MultiSelect = 7,
    File = 8,
    Url = 9,
    Email = 10,
    PhoneNumber = 11
}

// FieldGroup.cs
public class FieldGroup : AuditableEntity
{
    public Guid TenantId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string EntityType { get; set; } = string.Empty;
    public int DisplayOrder { get; set; }
}

// FieldValidationRule.cs
public class FieldValidationRule : AuditableEntity
{
    public Guid FieldDefinitionId { get; set; }
    public ValidationRuleType RuleType { get; set; }
    public string? Value { get; set; }                       // JSON-encoded rule value
    public string? ErrorMessage { get; set; }
}

public enum ValidationRuleType { Required = 1, MinLength = 2, MaxLength = 3, Min = 4, Max = 5, Regex = 6, Email = 7, Url = 8 }

// FieldVisibilityRule.cs
public class FieldVisibilityRule : AuditableEntity
{
    public Guid FieldDefinitionId { get; set; }
    public VisibilityConditionType ConditionType { get; set; }
    public string? ConditionValue { get; set; }              // permission | role | field-value condition
}

public enum VisibilityConditionType { AlwaysVisible = 1, PermissionRequired = 2, RoleRequired = 3, DependsOnField = 4 }

// FieldSelectOption.cs
public class FieldSelectOption : AuditableEntity
{
    public Guid FieldDefinitionId { get; set; }
    public string Label { get; set; } = string.Empty;
    public string Value { get; set; } = string.Empty;
    public int DisplayOrder { get; set; }
}

// FieldDefinitionLocalization.cs
public class FieldDefinitionLocalization : AuditableEntity
{
    public Guid FieldDefinitionId { get; set; }
    public string LanguageCode { get; set; } = string.Empty; // "en" | "ar" | "fr"
    public string Label { get; set; } = string.Empty;
    public string? Placeholder { get; set; }
    public string? HelpText { get; set; }
}

// EntityFieldValue.cs — EAV store
public class EntityFieldValue : AuditableEntity
{
    public Guid TenantId { get; set; }
    public string EntityType { get; set; } = string.Empty;
    public Guid EntityId { get; set; }
    public Guid FieldDefinitionId { get; set; }
    public virtual FieldDefinition FieldDefinition { get; set; } = default!;
    public string? Value { get; set; }                       // JSON-typed value
    public FieldType ValueType { get; set; }
}
```

### 4.2 Architecture Note: EAV with Type Safety

The `EntityFieldValue.Value` column stores JSON. A separate view/index table `FieldSearchIndex` (searchable columns per type) is maintained via a background job or trigger for fast field-value searches.

```csharp
// FieldSearchIndex.cs — denormalized search table
public class FieldSearchIndex : BaseEntity
{
    public Guid TenantId { get; set; }
    public string EntityType { get; set; } = string.Empty;
    public Guid EntityId { get; set; }
    public Guid FieldDefinitionId { get; set; }
    public string? SearchableValue { get; set; }             // Flattened for LIKE/full-text search
    public FieldType ValueType { get; set; }
}
```

### 4.3 Commands & Queries

```
Commands:
  CreateFieldDefinitionCommand
  UpdateFieldDefinitionCommand
  DeleteFieldDefinitionCommand
  ReorderFieldsCommand
  CreateFieldGroupCommand
  SetEntityFieldValueCommand      → Upserts EntityFieldValue + updates FieldSearchIndex
  DeleteEntityFieldValueCommand

Queries:
  GetFieldDefinitionsByEntityTypeQuery  → List<FieldDefinitionResponse>
  GetEntityFieldValuesQuery             → List<FieldValueResponse>
  GetFieldDefinitionByIdQuery           → FieldDefinitionResponse
  SearchEntitiesByFieldValueQuery       → uses FieldSearchIndex
```

### 4.4 Background Jobs

```csharp
// FieldSearchIndexRebuildJob.cs — nightly rebuild of search index
public class FieldSearchIndexRebuildJob : IAutoRegisteredJob
{
    public string JobId => "customfields-search-index-rebuild";
    public string CronExpression => "0 2 * * *";
}
```

### 4.5 Sports Consumption Rules

- Player extra fields: `nationality`, `jerseyNumber`, `bloodType`, `emergencyContactPhone`, `medicalNotes`, `parentConsentSigned`
- Staff extra fields: `coachingLicenseNumber`, `licenseExpiry`, `specializations`
- Academy uses `EntityType = "Player"` and `EntityType = "StaffMember"` 
- CustomFields NEVER knows about the Player domain entity class — only string entity type label

---

## 5. Module 2.4 — WorkManagement

**Blueprint:** §6.6 | **Mission:** Tasks, notes, follow-ups and lightweight collaboration

### 5.1 Domain Model

```csharp
// WorkItem.cs — polymorphic task
public class WorkItem : AuditableEntity
{
    public Guid TenantId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public WorkItemStatus Status { get; set; } = WorkItemStatus.Todo;
    public WorkItemPriority Priority { get; set; } = WorkItemPriority.Normal;
    public DateTime? DueAt { get; set; }
    public string? OwnerEntityType { get; set; }             // "Player" | "StaffMember" | "Branch" etc.
    public Guid? OwnerEntityId { get; set; }
    public Guid? BoardId { get; set; }
    public virtual WorkItemStatusBoard? Board { get; set; }
    public virtual ICollection<WorkItemAssignment> Assignments { get; set; } = new List<WorkItemAssignment>();
    public virtual ICollection<WorkItemComment> Comments { get; set; } = new List<WorkItemComment>();
    public virtual ICollection<WorkItemChecklist> Checklists { get; set; } = new List<WorkItemChecklist>();
    public virtual ICollection<ActivityEntry> ActivityLog { get; set; } = new List<ActivityEntry>();
}

public enum WorkItemStatus { Todo = 1, InProgress = 2, Blocked = 3, Done = 4, Cancelled = 5 }
public enum WorkItemPriority { Low = 1, Normal = 2, High = 3, Critical = 4 }

// WorkItemAssignment.cs
public class WorkItemAssignment : AuditableEntity
{
    public Guid WorkItemId { get; set; }
    public Guid AssigneeAdminId { get; set; }                // ID ref to Identity.Admin
    public bool IsLead { get; set; }
}

// WorkItemComment.cs
public class WorkItemComment : AuditableEntity
{
    public Guid WorkItemId { get; set; }
    public Guid? ParentCommentId { get; set; }               // Threaded
    public string Content { get; set; } = string.Empty;
    public Guid AuthorAdminId { get; set; }                  // ID ref
    public virtual ICollection<Mention> Mentions { get; set; } = new List<Mention>();
}

// WorkItemChecklist.cs
public class WorkItemChecklist : AuditableEntity
{
    public Guid WorkItemId { get; set; }
    public string Title { get; set; } = string.Empty;
    public virtual ICollection<ChecklistItem> Items { get; set; } = new List<ChecklistItem>();
}

public class ChecklistItem : AuditableEntity
{
    public Guid ChecklistId { get; set; }
    public string Text { get; set; } = string.Empty;
    public bool IsCompleted { get; set; }
    public int DisplayOrder { get; set; }
}

// WorkItemStatusBoard.cs — Kanban configuration per entity type
public class WorkItemStatusBoard : AuditableEntity
{
    public Guid TenantId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string EntityType { get; set; } = string.Empty;
    public virtual ICollection<BoardColumn> Columns { get; set; } = new List<BoardColumn>();
}

public class BoardColumn : AuditableEntity
{
    public Guid BoardId { get; set; }
    public string Name { get; set; } = string.Empty;
    public WorkItemStatus MappedStatus { get; set; }
    public int DisplayOrder { get; set; }
    public string? Color { get; set; }
}

// ActivityEntry.cs — immutable audit stream
public class ActivityEntry : AuditableEntity
{
    public Guid TenantId { get; set; }
    public string EntityType { get; set; } = string.Empty;
    public Guid EntityId { get; set; }
    public Guid? WorkItemId { get; set; }
    public string ActivityType { get; set; } = string.Empty; // "Created" | "Assigned" | "StatusChanged" etc.
    public string? Description { get; set; }
    public Guid ActorAdminId { get; set; }
    public string? MetadataJson { get; set; }
}

// Mention.cs
public class Mention : AuditableEntity
{
    public Guid CommentId { get; set; }
    public Guid MentionedAdminId { get; set; }               // ID ref to Identity.Admin
    public bool IsNotified { get; set; }
}
```

### 5.2 Background Jobs

```csharp
// OverdueWorkItemAlertJob.cs
public class OverdueWorkItemAlertJob : IAutoRegisteredJob
{
    public string JobId => "work-management-overdue-alert";
    public string CronExpression => "0 9 * * *";             // Daily 9AM
    // Finds overdue items, dispatches notification events to Communication module
}

// MentionNotificationJob.cs
public class MentionNotificationJob : IAutoRegisteredJob
{
    public string JobId => "work-management-mention-notify";
    public string CronExpression => "*/5 * * * *";           // Every 5 minutes
}
```

### 5.3 Sports Consumption Rules

- `DevelopmentPlan` (Sports Core) owns a collection of `WorkItemIds` from WorkManagement
- Coach can see work items related to their assigned players
- Squad management actions create `ActivityEntry` entries consumable by both Sports and analytics
- Overdue development tasks trigger Communication notifications (via integration events)

---

## 6. Module 2.5 — Analytics Foundation

**Blueprint:** §6.8 | **Mission:** Dashboards, metrics, report builder — permission-aware aggregations

> [!NOTE]
> Analytics Foundation (Phase 2) provides the dashboard engine and metric system.
> Analytics Expansion (Phase 10) adds cohorts, data marts, scheduled reports, and cross-module snapshots.

### 6.1 Domain Model

```csharp
// Dashboard.cs
public class Dashboard : AuditableEntity
{
    public Guid TenantId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public DashboardScope Scope { get; set; } = DashboardScope.Personal;
    public Guid? OwnedByAdminId { get; set; }                // null = shared
    public bool IsDefault { get; set; }
    public virtual ICollection<DashboardWidget> Widgets { get; set; } = new List<DashboardWidget>();
}

public enum DashboardScope { Personal = 1, Shared = 2, Tenant = 3 }

// DashboardWidget.cs
public class DashboardWidget : AuditableEntity
{
    public Guid DashboardId { get; set; }
    public string WidgetType { get; set; } = string.Empty;   // "MetricCard" | "LineChart" | "Table" | "BarChart" | "PieChart"
    public string Title { get; set; } = string.Empty;
    public string DataSourceContractKey { get; set; } = string.Empty; // points to registered data source
    public string ConfigJson { get; set; } = string.Empty;   // JSON config (filters, time range, grouping)
    public int GridX { get; set; }
    public int GridY { get; set; }
    public int GridW { get; set; }
    public int GridH { get; set; }
}

// MetricDefinition.cs
public class MetricDefinition : AuditableEntity
{
    public Guid TenantId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string FormulaJson { get; set; } = string.Empty;  // JSON formula definition
    public string Category { get; set; } = string.Empty;     // "HR" | "Attendance" | "Performance"
    public bool IsSystemDefined { get; set; }                // platform-level vs tenant-defined
}

// SavedReport.cs
public class SavedReport : AuditableEntity
{
    public Guid TenantId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string DataSourceContractKey { get; set; } = string.Empty;
    public string ColumnsJson { get; set; } = string.Empty;
    public string FiltersJson { get; set; } = string.Empty;
    public string? SortJson { get; set; }
    public Guid OwnedByAdminId { get; set; }
    public bool IsShared { get; set; }
}

// AnalyticsPermissionPolicy.cs — field masking + data scope per role
public class AnalyticsPermissionPolicy : AuditableEntity
{
    public Guid TenantId { get; set; }
    public string PolicyName { get; set; } = string.Empty;
    public string RoleId { get; set; } = string.Empty;       // ID ref to Identity.Role
    public string AllowedDataScopeJson { get; set; } = string.Empty;  // BranchIds, etc.
    public string MaskedFieldsJson { get; set; } = string.Empty;
}

// AnalyticsDataSourceRegistry.cs — in-memory registry of data source contracts
// This is NOT a DB entity. It is a DI-registered collection that modules register into.
// Each module (HR, Sports, Compliance) registers: key → IAnalyticsDataSource implementation.
```

### 6.2 Data Source Contract Pattern (Key Arch Decision)

```csharp
// Analytics.Application/Contracts/IAnalyticsDataSource.cs
public interface IAnalyticsDataSource
{
    string Key { get; }                // "hrms.staff-summary" | "sports.player-progress"
    string DisplayName { get; }
    Task<AnalyticsResult> QueryAsync(AnalyticsQuery query, CancellationToken ct);
}

// Each module registers its data sources in DI:
// e.g. in HrmsCore.Infrastructure.DependencyInjection.cs:
services.AddSingleton<IAnalyticsDataSource, StaffSummaryDataSource>();
```

### 6.3 Sports Consumption

Analytics powers:
- **Academy Dashboard**: total players, active squads, session count, attendance rate, trial pipeline
- **Coach Performance**: training sessions delivered, player evaluation scores, development task completion
- **Financial Preview**: upcoming payments, overdue invoices (after Finance module)
- Custom metric definitions for KPIs like "player retention rate", "squad attendance %" etc.

---

## 7. Cross-Cutting Requirements (All Phase 2 Modules)

### 7.1 Integration Events (Emit from each module)

Each module emits these events as integration events to the event bus:

```
Organization:
  BranchCreatedEvent(BranchId, Name, TenantId)
  BranchUpdatedEvent(BranchId, Name, TenantId)
  BranchDeletedEvent(BranchId, TenantId)
  LocationUpdatedEvent(LocationId, TenantId)

HRMS:
  StaffMemberCreatedEvent(StaffMemberId, DisplayName, TenantId)
  StaffMemberTerminatedEvent(StaffMemberId, TenantId)
  StaffAssignmentChangedEvent(StaffMemberId, OldBranchId, NewBranchId)

WorkManagement:
  WorkItemCreatedEvent(WorkItemId, TenantId, OwnerEntityType, OwnerEntityId)
  WorkItemStatusChangedEvent(WorkItemId, OldStatus, NewStatus, TenantId)
  MentionCreatedEvent(MentionId, MentionedAdminId, CommentId)

CustomFields:
  FieldDefinitionCreatedEvent(FieldId, EntityType, TenantId)
  EntityFieldValueSetEvent(EntityId, EntityType, FieldId, TenantId)

Analytics:
  DashboardViewedEvent(DashboardId, AdminId, TenantId)
  ReportExportedEvent(ReportId, AdminId, TenantId)
```

### 7.2 Docs Portal Updates (All Phase 2 Modules)

For each module, update the docs portal at:
```
SCRIPE-Frontend/src/modules/docs/src/data/content/modules/{module-slug}.ts
SCRIPE-Frontend/src/modules/docs/src/locales/pages/modules/{module-slug}.en.ts
SCRIPE-Frontend/src/modules/docs/src/locales/pages/modules/{module-slug}.ar.ts
```

> [!IMPORTANT]
> Per AGENTS.md rules, NEVER create `.md` files for docs. ALL platform docs go into the docs portal content files above.

### 7.3 Entitlements Feature Gates (Register for each module)

```
Feature: Organization.MaxBranches (Numeric, quota = 1 for Starter, 5 for Pro, -1 for Enterprise)
Feature: Organization.BranchHierarchy (Boolean, false = Starter, true = Pro+)
Feature: HRMS.MaxStaffMembers (Numeric, quota per plan)
Feature: HRMS.StaffDocuments (Boolean)
Feature: WorkManagement.KanbanBoards (Boolean)
Feature: WorkManagement.MaxWorkItemsPerMonth (Numeric)
Feature: Analytics.CustomDashboards (Boolean)
Feature: Analytics.SavedReports (Boolean)
Feature: CustomFields.MaxFieldsPerEntityType (Numeric)
```

### 7.4 Locale Keys (Minimum EN + AR)

Each module's locales must cover:
- Navigation labels
- Column headers for every list view
- Form field labels and placeholders
- Validation error messages
- Empty state messages
- Success/error toast messages
- Status labels for every enum

---

## 8. Phase 2 Execution Order

### Sprint 1 (Parallel Start)
- [ ] `scripe new-module Organization` → scaffold
- [ ] `scripe new-module CustomFields` → scaffold (can build in parallel, no org dep)
- [ ] Design domain entities per this plan for both
- [ ] Write FluentValidation validators
- [ ] Seed permissions
- [ ] `scripe db add-migration InitOrganization -m Organization`
- [ ] `scripe db add-migration InitCustomFields -m CustomFields`
- [ ] Build: `scripe build backend` → 0 errors

### Sprint 2 (HRMS + WorkManagement)
- [ ] `scripe new-module HrmsCore` → scaffold
- [ ] `scripe new-module WorkManagement` → scaffold
- [ ] Implement HRMS entities, StaffMemberRef contract
- [ ] Implement WorkManagement entities, polymorphic owner pattern
- [ ] Register cross-module contracts (not cross-module FKs!)
- [ ] Background jobs: ExpiringCertificationAlertJob, OverdueWorkItemAlertJob
- [ ] `scripe db add-migration InitHrms -m HrmsCore`
- [ ] `scripe db add-migration InitWorkManagement -m WorkManagement`
- [ ] Build: `scripe build backend` → 0 errors

### Sprint 3 (Analytics Foundation)
- [ ] `scripe new-module Analytics` → scaffold
- [ ] Register `IAnalyticsDataSource` pattern in DI
- [ ] Implement Dashboard, Widget, MetricDefinition, SavedReport entities
- [ ] Register Organization + HRMS data source providers
- [ ] `scripe db add-migration InitAnalytics -m Analytics`
- [ ] Build: `scripe build backend` → 0 errors

### Sprint 4 (Frontend All Modules)
- [ ] Build all 5 frontend sub-module structures
- [ ] Wire DI containers
- [ ] Implement domain entities, services, repositories, mappers
- [ ] Implement viewmodels + views for: Branches, Departments, Locations, StaffMembers, WorkItems, Dashboards, FieldDefinitions
- [ ] Register locales in `module-registry.ts`
- [ ] `scripe build frontend` → compiles

### Sprint 5 (Tests + Docs + Quality Gate)
- [ ] Unit tests for all domain entities
- [ ] Integration tests: tenant isolation for all 5 modules
- [ ] Permission tests: all privileged endpoints
- [ ] Update docs portal for all 5 modules
- [ ] `scripe validate-locales` → EN/AR parity
- [ ] `scripe arch-check` → 0 critical violations
- [ ] `scripe check` → full gate passes

---

## 9. What Phase 2 Unlocks

When Phase 2 is complete, these become buildable:

| Future Phase | What Phase 2 enables |
|---|---|
| **Phase 2.V — Sports Core** | `Squad.BranchId` → Organization; `CoachSportProfile.StaffMemberId` → HRMS; extra player fields → CustomFields; training notes → WorkManagement |
| **Phase 3 — CRM** | Contacts linked to `BranchId`; guardians searched via CustomFields values; contact work items via WorkManagement |
| **Phase 4 — Documents** | Document ownership by `StaffMember.Id`, org scope by `Branch.Id` |
| **Phase 5 — ServiceManagement** | Cases owned by staff from HRMS, cases filtered by branch scope from Organization |
| **Phase 5.5 — Scheduling/Booking** | Sessions scheduled in `Location`, availability from HRMS |
| **Phase 7 — Catalog** | Package availability by `Branch`, customer custom fields via CustomFields |

---

## 10. Risk Register

| Risk | Impact | Mitigation |
|---|---|---|
| EAV performance (CustomFields) | High | FieldSearchIndex denormalization + scoped queries |
| Branch hierarchy depth | Medium | Enforce max depth (5 levels) in FluentValidation |
| HRMS ↔ Identity semantic confusion | High | Strict code review gate: `LinkedAdminId` = ID only, NO EF include |
| Analytics data source coupling | High | `IAnalyticsDataSource` interface + NO module knows about Analytics internals |
| WorkManagement polymorphism complexity | Medium | Test every `OwnerEntityType` in integration tests |
| Missing locale parity (AR) | Medium | `scripe validate-locales` in every PR pipeline |

---

*This plan is governed by [`implementation_plan.md`](file:///C:/Users/seifmoustafa/.gemini/antigravity-ide/brain/d10782bd-4e57-432a-8663-1787fd3b368a/implementation_plan.md) v1.2 and the [Ultimate Master Blueprint](file:///d:/01_PROJECTS/SCRIPE/SCRIPE_Enterprise_Business_Foundation_Ultimate_Master_Blueprint.md) §6.2, §6.3, §6.6, §6.8, §6.14.*  
*DO NOT start implementation until Phase 1 gate is confirmed passed. ✅ PASSED 2026-07-08.*

---

## 11. Module 2.6 — IncomingWebhookEndpoint

> **From:** [`incoming_webhook_audit.md`](file:///C:/Users/seifmoustafa/.gemini/antigravity-ide/brain/d10782bd-4e57-432a-8663-1787fd3b368a/incoming_webhook_audit.md) §7  
> **Dependency:** After Organization (needs TenantId scope), parallel with other P2 modules  
> **Mission:** Allow tenants to define unique URLs that external apps can POST payloads to (like webhook.site, but SCRIPE-hosted)

### 11.1 Domain Entity

```csharp
// Integrations.Domain/Entities/IncomingWebhookEndpoint.cs
public class IncomingWebhookEndpoint : AuditableEntity
{
    public Guid TenantId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string SlugToken { get; set; } = string.Empty;    // URL-safe unique token
    public string? Description { get; set; }
    public IncomingWebhookAuthMode AuthMode { get; set; } = IncomingWebhookAuthMode.UrlObscurity;
    public string? HmacSecret { get; set; }                  // For HMAC-SHA256 mode
    public bool IsActive { get; set; } = true;
    public string? AllowedSourceIps { get; set; }            // CSV of IP CIDRs (optional allow-list)
    public string? TargetEventType { get; set; }             // Maps to internal domain event
}

public enum IncomingWebhookAuthMode
{
    UrlObscurity = 1,      // Only the URL token protects it (like webhook.site)
    HmacSha256 = 2,        // HMAC-SHA256 signature verification (like Stripe)
    ApiKey = 3,            // Require X-API-Key header to match a tenant API key
}

// IncomingWebhookDelivery.cs — immutable log of received payloads
public class IncomingWebhookDelivery : AuditableEntity
{
    public Guid EndpointId { get; set; }
    public Guid TenantId { get; set; }
    public string? SourceIp { get; set; }
    public string HeadersJson { get; set; } = string.Empty;
    public string BodyJson { get; set; } = string.Empty;
    public string? SignatureHeader { get; set; }             // X-Hub-Signature or similar
    public bool IsVerified { get; set; }                     // HMAC check result
    public DeliveryStatus Status { get; set; } = DeliveryStatus.Received;
    public string? ErrorMessage { get; set; }
    public DateTime ReceivedAt { get; set; } = DateTime.UtcNow;
}

public enum DeliveryStatus { Received = 1, Verified = 2, Failed = 3, Ignored = 4 }
```

### 11.2 URL Pattern

```
POST /api/v1/incoming-webhooks/{tenantSlug}/{token}
```

- `tenantSlug`: Tenant's unique short code (from Organization.Branch or Identity.Tenant)
- `token`: `IncomingWebhookEndpoint.SlugToken` (UUID-based, URL-safe)
- Route is **anonymous** (no JWT) — auth is handled by the endpoint's AuthMode
- Rate limit: 60 req/min per IP (separate from the `per-user` policy)

### 11.3 Auth Verification Logic

```csharp
// IncomingWebhookController.cs
[HttpPost("{tenantSlug}/{token}")]
[AllowAnonymous]
[EnableRateLimiting("incoming-webhooks")]
public async Task<IActionResult> ReceiveWebhook(
    string tenantSlug, string token, CancellationToken ct)
{
    // 1. Resolve endpoint by (tenantSlug, token)
    // 2. Check IsActive
    // 3. Check IP allow-list (if configured)
    // 4. Verify signature per AuthMode:
    //    - UrlObscurity: pass through
    //    - HmacSha256: compute HMAC-SHA256(body, HmacSecret), compare to X-Hub-Signature-256
    //    - ApiKey: compare X-API-Key header to tenant API key with incoming-webhooks scope
    // 5. Log IncomingWebhookDelivery (always, even on failure)
    // 6. Dispatch IncomingWebhookReceivedEvent → triggers downstream automation
}
```

### 11.4 Permissions

```
integrations.incoming-webhooks.view
integrations.incoming-webhooks.create
integrations.incoming-webhooks.update
integrations.incoming-webhooks.delete
integrations.incoming-webhooks.view-deliveries
```

### 11.5 Frontend Sub-Module

```
src/modules/integrations/incoming-webhooks/
├── locales/
│   ├── incoming-webhooks.en.ts
│   └── incoming-webhooks.ar.ts
└── src/
    ├── domain/entities/IncomingWebhookEndpoint.ts
    ├── domain/entities/IncomingWebhookDelivery.ts
    ├── domain/interfaces/IIncomingWebhookRepository.ts
    ├── data/models/
    ├── data/services/IncomingWebhookService.ts
    ├── data/repositories/IncomingWebhookRepository.ts
    ├── data/mappers/IncomingWebhookMapper.ts
    └── presentation/
        ├── viewmodels/useIncomingWebhooksViewModel.ts
        ├── views/IncomingWebhooksView.tsx          ← list with URL display + delivery log tab
        └── components/
            ├── EndpointUrlDisplay.tsx               ← copy-to-clipboard URL chip
            ├── DeliveryLogTable.tsx                 ← recent deliveries + status
            └── HmacSecretDialog.tsx                 ← show/rotate HMAC secret
```

### 11.6 UX Design Notes

- The endpoint URL (`https://api.scripe.org/hooks/in/{slug}/{token}`) must be copyable with one click
- Show a QR code option for mobile app testing
- Delivery log: last 100 deliveries with status, source IP, body preview, timestamp
- HMAC secret: shown once at creation, rotatable with confirmation dialog
- Auth mode selector uses radio cards (not a plain select) for clarity
- Empty state: "No requests received yet" with a test instruction

### 11.7 Sprint Placement

Build alongside Sprint 2 (HRMS + WorkManagement). The entity is small and the controller pattern is identical to outgoing webhooks. Estimated: 2 days backend + 1 day frontend.

# SCRIPE HRMS — Phase 02 Sprint 03 Execution Report
## Personal Records & Employee Documents

**Date:** 2026-10-27  
**Module:** `HRMS` (`SCRIPE-Backend/src/Modules/Hrms`, `SCRIPE-Frontend/src/modules/hrms/hrms`)  
**Status:** **ACCEPTED & COMPLETE (PHASE 02 COMPLETE)**  

---

## 1. Executive Summary

Sprint 03 of HRMS Phase 02 has been implemented and verified end-to-end, concluding the full scope of Phase 02. This sprint delivers Egyptian-law-compliant personal records management, Field-Level Security (FLS) privacy masking, occupational health and fitness profiles, and confidential employee document lifecycle management.

Key outcomes delivered:
1. **Personal Records Domain Aggregate (`StaffPersonalRecord`):**
   - Implemented 1:1 relationship with `StaffMember` inheriting `AuditableEntity<Guid>, ITenantAwareEntity`.
   - **Demographics:** `DateOfBirth`, `Gender`, `Nationality`, `MaritalStatus`.
   - **Military Service Status:** Strong enum (`MilitaryStatus`: `NotApplicable`, `Completed`, `Exempted`, `Postponed`, `InService`) compliant with Egyptian Labor & Conscription Law.
   - **Government Identifiers:** Egypt-first 14-digit National ID validation (`^\d{14}$`), Social Insurance Number, Tax ID.
   - **Emergency Contact:** Name, relationship, primary emergency phone.
   - **Family & Dependents:** Tracked dependent headcounts for family medical/benefit entitlements.
   - **Banking & Payroll Routing:** Bank Name, Account Number, IBAN, SWIFT/BIC code.
   - **Occupational Health & Fitness:** Scope restricted strictly to work capacity and operational fitness (`MedicalFitnessStatus`: `NotSpecified`, `Fit`, `FitWithRestrictions`, `Unfit`, `UnderReview`), Certificate Expiry Date, and explicit Work Restrictions / Accommodations. Clinical diagnoses, medical histories, and health secrets are strictly excluded from HRMS data models.
2. **Field-Level Security (FLS) & Privacy Masking Engine:**
   - Implemented `PersonalRecordMaskingHelper` to protect highly sensitive PII:
     - **National ID (14 digits):** Masks middle 6 digits while preserving governorate/birthdate prefix and check digit (`2900515******4`).
     - **Social Insurance & Tax ID:** Truncates and masks trailing digits (`123456***`, `987-654-***`).
     - **Bank Account Number:** Masks all but last 4 digits (`************1234`).
     - **IBAN:** Preserves country code and check digits + last 4 digits, masking middle 11 characters (`EG12***********1234`).
   - `GetStaffPersonalRecordQueryHandler` checks `ICurrentUser.HasPermission("personal-records.view-sensitive")`. Unless the caller holds this explicit permission, PII is masked server-side before leaving the API boundary, with `IsMasked: true` telemetry.
3. **Classified Employee Documents Aggregate (`StaffDocument`):**
   - Implemented `StaffDocument` domain entity inheriting `AuditableEntity<Guid>, ITenantAwareEntity`.
   - Document Types: `NationalIdCard`, `Passport`, `BirthCertificate`, `MilitaryServiceCertificate`, `EducationDegreeCertificate`, `CriminalRecordCheck`, `SocialInsuranceForm1`, `MedicalFitnessCertificate`, `DrivingLicense`, `Other`.
   - Tracks file metadata (`DocumentMediaId`, `FileName`, `FileSize`, `MimeType`), tenure validity (`IssueDate`, `ExpiryDate`), confidentiality flags (`IsConfidential`), and computed expiry states (`IsExpired`, `ExpiringSoon` $\le 30$ days).
   - Controlled deletion and retrieval commands with permission gating (`employee-documents.view`, `create`, `delete`).
4. **Multi-Provider Database Migrations & Status:**
   - Generated idempotent migrations for **PostgreSQL**, **SQL Server**, and **Oracle**: `20261027152744_Phase02_Sprint03_Personal_Records_And_Documents`.
   - Applied migration to active PostgreSQL database via `scripe db update -m Hrms`.
   - Verified status via `scripe db status -m Hrms`: **6 applied, 0 pending**.
5. **Nexus-Compliant Frontend & Employee Profile Tabs:**
   - Added two dedicated tabs to `EmployeeProfileView`:
     - **Personal / Private Details Tab:** 5 structured metric and detail cards (Demographics, Government Identifiers with Masked PII notice badge, Emergency Contact, Banking & Payroll, Occupational Fitness). Includes a full Nexus-compliant Edit Dialog with National ID validation and masking indicators.
     - **Documents Tab:** Visual document cards displaying type pill, confidential padlock badge, expiry status (green/amber/red indicator), issue/expiry dates, file size, download link, and single-click delete confirmation. Includes an Upload Document modal dialog with document type selectors, file picker, and metadata fields.
6. **Bilingual Locale Parity:** Added complete translations to `staff-member.en.ts` and `staff-member.ar.ts` covering all demographics, military statuses, medical fitness states, document types, banking fields, validation rules, and action tooltips.
7. **Verification & Quality Gates:**
   - Backend build: **0 errors, 0 warnings**.
   - Backend test suite: **282 passed, 0 failed, 4 skipped**.
   - Frontend tests: **14 passed, 0 failed** in `src/modules/hrms`.
   - Endpoint casing contract: **2 passed, 0 violations**.
   - Frontend Turbopack production build: verified with zero compilation errors.

---

## 2. Changes Implemented

### 2.1 Backend (Domain, Application, Infrastructure, API)

| Layer | File | Description |
|---|---|---|
| **Domain** | `StaffPersonalRecord.cs` | Domain entity inheriting `AuditableEntity<Guid>, ITenantAwareEntity` for demographics, military service, Egyptian National ID, banking, and occupational fitness. |
| **Domain** | `StaffDocument.cs` | Domain entity inheriting `AuditableEntity<Guid>, ITenantAwareEntity` for classified employee files, metadata, and expiry tracking. |
| **Domain** | `StaffDocumentType.cs` | Domain enumeration of legal and operational document types. |
| **Domain** | `MedicalFitnessStatus.cs` | Domain enumeration for occupational work capacity. |
| **Domain** | `MilitaryStatus.cs` | Domain enumeration for military service statuses. |
| **Domain** | `IStaffPersonalRecordRepository.cs` | Repository contract for personal records lookup by staff member ID. |
| **Domain** | `IStaffDocumentRepository.cs` | Repository contract for document listing, filtering by type, and expiry queries. |
| **Infrastructure** | `StaffPersonalRecordRepository.cs` | EF Core implementation with tenant isolation. |
| **Infrastructure** | `StaffDocumentRepository.cs` | EF Core implementation with tenant isolation and expiry calculations. |
| **Infrastructure** | `StaffPersonalRecordConfiguration.cs` | EF Core mapping with unique index on `(TenantId, StaffMemberId)` enforcing 1:1 integrity. |
| **Infrastructure** | `StaffDocumentConfiguration.cs` | EF Core mapping with indexes on `(TenantId, StaffMemberId, DocumentType)` and `(TenantId, ExpiryDate)`. |
| **Infrastructure** | `HrmsDbContext.cs` | Added `DbSet<StaffPersonalRecord> StaffPersonalRecords` and `DbSet<StaffDocument> StaffDocuments`. |
| **Infrastructure** | `DependencyInjection.cs` | Registered personal record and document repositories. |
| **Infrastructure** | `HrmsPermissionProvider.cs` | Added permissions: `personal-records.view`, `update`, `view-sensitive`, `employee-documents.view`, `create`, `delete`. |
| **Infrastructure** | `Migrations/*` | Multi-provider migrations: `20261027152744_Phase02_Sprint03_Personal_Records_And_Documents`. |
| **Application** | `PersonalRecordDTOs.cs` | Request and response contracts for personal record upsert and queries. |
| **Application** | `StaffDocumentDTOs.cs` | Request and response contracts for document upload, retrieval, and listing. |
| **Application** | `PersonalRecordMaskingHelper.cs` | PII privacy engine applying selective masking to National ID, Social Insurance, Tax ID, Bank Account, and IBAN. |
| **Application** | `StaffPersonalRecordMappingRule.cs` | AstraFlow mapping rule for personal records. |
| **Application** | `StaffDocumentMappingRule.cs` | AstraFlow mapping rule for employee documents. |
| **Application** | `UpsertStaffPersonalRecordCommand.cs` + Handler | Command upserting personal records with Egyptian National ID regex validation (`^\d{14}$`). |
| **Application** | `CreateStaffDocumentCommand.cs` + Handler | Command creating a classified document record linked to media storage. |
| **Application** | `DeleteStaffDocumentCommand.cs` + Handler | Command deleting a document record. |
| **Application** | `PersonalRecordQueries.cs` + Handler | Query fetching personal record with automated FLS privacy masking. |
| **Application** | `StaffDocumentQueries.cs` + Handler | Queries fetching employee documents and expiring document rosters. |
| **Application** | `Phase02Sprint03PersonalRecordsTests.cs` | 6 unit tests covering upsert, Egyptian ID validation, FLS masking, unmasked access, document creation, and deletion. |
| **API** | `StaffPersonalRecordsController.cs` | Controller with endpoints: `GET staff/{staffMemberId}`, `PUT staff/{staffMemberId}`. |
| **API** | `StaffDocumentsController.cs` | Controller with endpoints: `GET staff/{staffMemberId}`, `GET {id}`, `POST`, `DELETE {id}`. |

### 2.2 Frontend (UI, Data Layer, Locales)

| Layer | File | Description |
|---|---|---|
| **Domain** | `StaffPersonalRecord.ts` | Domain entity with getters, defaults, and `isMasked` property. |
| **Domain** | `StaffDocument.ts` | Domain entity with getters, expiry status flags, and `isConfidential` property. |
| **Data** | `PersonalRecordModel.ts` | DTO interfaces for personal record requests and responses. |
| **Data** | `StaffDocumentModel.ts` | DTO interfaces for document requests and responses. |
| **Data** | `PersonalRecordMapper.ts` | Mapper converting personal record DTOs to domain entities. |
| **Data** | `StaffDocumentMapper.ts` | Mapper converting document DTOs to domain entities. |
| **Data** | `personal-record.endpoints.ts` | Kebab-case endpoints (`api/v1/staff-personal-records`). |
| **Data** | `staff-document.endpoints.ts` | Kebab-case endpoints (`api/v1/staff-documents`). |
| **Data** | `PersonalRecordService.ts` & `StaffDocumentService.ts` | Data services invoking backend APIs. |
| **Data** | `PersonalRecordRepository.ts` & `StaffDocumentRepository.ts` | Repositories integrating services and mappers. |
| **DI** | `di.ts` | Registered services and repositories in `HrmsContainer`. |
| **Permissions** | `permission-constants.ts` | Added `PERSONAL_RECORD_VIEW`, `UPDATE`, `VIEW_SENSITIVE`, `EMPLOYEE_DOCUMENT_VIEW`, `CREATE`, `DELETE`. |
| **Presentation** | `useEmployeeProfileViewModel.ts` | Added state and actions for `personal` and `documents` tabs, data loaders, edit dialog handlers, document upload, and deletion. |
| **Presentation** | `EmployeeProfileView.tsx` | Added Personal Details tab (5 structured cards), Documents tab (cards with badges, download, delete), and 2 Nexus-compliant dialogs. |
| **Locales** | `staff-member.en.ts` & `staff-member.ar.ts` | Added complete bilingual translations for all fields, enums, tabs, dialogs, and validation messages. |
| **Tests** | `HrmsPresentation.test.ts` | Added 4 unit tests covering entity invariants, masking preservation, and mapper round-trips. |

---

## 3. Verification & Acceptance Evidence

### 3.1 Backend Test Execution

```powershell
dotnet test SCRIPE-Backend/tests/Hrms.Application.Tests/Hrms.Application.Tests.csproj
```

**Results:**
- **Passed:** 282
- **Failed:** 0
- **Skipped:** 4
- **Total:** 286
- **Exit Code:** 0

Unit tests specifically verifying Sprint 03 functionality (`Phase02Sprint03PersonalRecordsTests.cs`):
1. `Upsert_CreatesPersonalRecord_WhenNoneExists()` — **PASSED**
2. `Upsert_EgyptianNationalId_FailsValidation_WhenInvalidFormat()` — **PASSED**
3. `Get_MasksSensitivePii_WhenUserLacksPermission()` — **PASSED** (verifies `2900515******4` masking)
4. `Get_ReturnsUnmaskedPii_WhenUserHasPermission()` — **PASSED**
5. `CreateDocument_CreatesStaffDocument_Successfully()` — **PASSED**
6. `DeleteDocument_RemovesDocument_Successfully()` — **PASSED**

### 3.2 Database Migration Status

```powershell
scripe db status -m Hrms
```

**Applied Migrations in Hrms Module:**
1. `20261026000000_Phase01_Initial_Hrms`
2. `20261026120000_Phase01_Add_Staff_Members`
3. `20261026140000_Phase01_Fix_Staff_Member_Configuration`
4. `20261027131825_Phase02_Sprint01_Lifecycle_And_History`
5. `20261027144140_Phase02_Sprint02_Employment_Contracts`
6. `20261027152744_Phase02_Sprint03_Personal_Records_And_Documents`
- **Pending Migrations:** 0
- **PostgreSQL Database:** `localhost:5432/SCRIPE_SHARED` (schema: `hrms`)

### 3.3 Frontend Vitest Suite

```powershell
pnpm --dir SCRIPE-Frontend test src/modules/hrms --run
```

**Results:**
- `HrmsPresentation.test.ts`: **14 passed, 0 failed**
  - StaffMember entity invariants & fallbacks (2 tests)
  - StaffMemberMapper transformation (1 test)
  - JobDefinition & JobGrade contracts (2 tests)
  - Bilingual locale parity for EN/AR (2 tests)
  - Sprint 01 Lifecycle history invariants (1 test)
  - Sprint 02 EmploymentContract invariants & mapper (2 tests)
  - Sprint 03 StaffPersonalRecord invariants, masking, & mapper (2 tests)
  - Sprint 03 StaffDocument invariants, expiry flags, & mapper (2 tests)

### 3.4 Endpoint Casing Contract

```powershell
pnpm --dir SCRIPE-Frontend test src/core/config/api-endpoints/__tests__/endpoint-casing-contract.test.ts --run
```

**Results:**
- **2 passed, 0 failed** (100% compliant kebab-cased endpoints).

---

## 4. Security & Compliance Review

1. **Egypt Labor & Conscription Law Compliance:**
   - Military status tracks standard legal categories (`Exempted`, `Completed`, `Postponed`, `InService`, `NotApplicable`).
   - National ID strictly requires 14 digits matching the civil registry numbering standard.
   - Social Insurance and Tax ID are captured for mandatory employer contributions.
2. **PII Protection & Least Privilege:**
   - Sensitive government and financial credentials are protected by server-side masking.
   - Non-privileged HR staff view masked representations only (`2900515******4`, `************1234`, `EG12***********1234`).
   - Plaintext access requires explicit `personal-records.view-sensitive` permission.
3. **Medical Privacy (Occupational Fitness Boundary):**
   - The data model strictly records work readiness (`Fit`, `FitWithRestrictions`, `Unfit`, `UnderReview`) and operational accommodations.
   - No diagnostic codes, medical histories, or clinical notes are permitted in HRMS entities.
4. **Document Access Governance:**
   - Classified documents are marked with `isConfidential` flags and segregated under dedicated permission gates (`employee-documents.view`, `create`, `delete`).

---

## 5. Acceptance Status

- [x] Personal records domain aggregate and repository implemented
- [x] Egypt-first demographics, military status, and National ID validation implemented
- [x] FLS privacy masking helper and permission gating implemented
- [x] Occupational fitness profile implemented with non-clinical boundary
- [x] Classified employee documents aggregate and repository implemented
- [x] Multi-provider migrations generated and applied to PostgreSQL (0 pending)
- [x] Frontend data layer, DI wiring, and viewmodels implemented
- [x] Nexus design system UI with 5 personal record cards, documents grid, and 2 dialogs
- [x] Full bilingual EN/AR translations registered
- [x] All automated test suites passing (282 backend, 14 frontend, 2 endpoint casing)

**Verdict:** **ACCEPTED — SPRINT 03 COMPLETE & READY FOR PHASE 02 FINAL ACCEPTANCE SIGN-OFF.**

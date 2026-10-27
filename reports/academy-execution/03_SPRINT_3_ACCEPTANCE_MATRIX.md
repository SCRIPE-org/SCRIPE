# SCRIPE Academy — Sprint 3 Acceptance Matrix
**Milestone**: Checkpoint #3 — Sprint 3 Acceptance (MVP Alpha)  
**Status**: VERIFIED & PASS  

| ID | Requirement / Acceptance Criteria | Implementation Source | Test / Verification Evidence | Status |
|---|---|---|---|:---:|
| **ACAD-S3-01** | Trial Application Intake & Scheduling | `AcademyTrial.cs`, `RequestTrialCommand`, `AcademyTrialsController.cs` | Unit test `RequestTrial_WithValidData_CreatesTrial` (PASS) | **PASS** |
| **ACAD-S3-02** | Technical Evaluation & Coach Recommendation Separation (Two-Key Principle) | `SubmitTrialEvaluationCommand`, `DecideTrialCommand`, `AcademyTrial.cs` | Unit tests `SubmitTrialEvaluation_RecordsCoachNotesAndRecommendation`, `DecideTrial_AsAdmin_ApprovesTrial` (PASS) | **PASS** |
| **ACAD-S3-03** | Governed Enrollment & Atomic Capacity Reservation | `CreateGovernedEnrollmentCommand`, `AcademyEnrollment.cs`, `ProgramOffering.EnrolledCount` atomic update | Unit tests `CreateGovernedEnrollment_WithCapacity_IncrementsOfferingCount`, `CreateGovernedEnrollment_WhenOfferingIsFull_FailsWithCapacityExceeded` (PASS) | **PASS** |
| **ACAD-S3-04** | CatalogPricing Reference & Commercial Price Snapshot | `AcademyEnrollment.CatalogPriceId`, `PriceAmount`, `PriceCurrency` snapshot fields | EF configuration `AcademyEnrollmentConfiguration.cs`, Unit test verification | **PASS** |
| **ACAD-S3-05** | Idempotent Finance Obligation Handoff | `HandoffEnrollmentToFinanceCommand`, `BillingStatus.Invoiced`, `InvoiceReference` | Unit tests `HandoffEnrollmentToFinance_GeneratesInvoiceReferenceAndUpdatesStatus`, `HandoffEnrollmentToFinance_WhenAlreadyInvoiced_IsIdempotent` (PASS) | **PASS** |
| **ACAD-S3-06** | Host Controllers Module Ownership & PBAC | `AcademyTrialsController.cs`, `AcademyEnrollmentsController.cs` decorated with `[BelongsToModule("Academy")]`, `[Authorize]`, `[PermissionRequired]` | `RuntimeArchitectureTests.ApiControllers_AllHaveBelongsToModule` (42 passed) | **PASS** |
| **ACAD-S3-07** | Frontend Trials Submodule (MVVM) | `src/modules/academy/trials/` (Domain, Data, Presentation) | Vitest `AcademyTrialsService.test.ts` (4 passed) | **PASS** |
| **ACAD-S3-08** | Frontend Enrollments Submodule (MVVM) | `src/modules/academy/enrollments/` (Domain, Data, Presentation) | Vitest `AcademyEnrollmentsService.test.ts` (3 passed) | **PASS** |
| **ACAD-S3-09** | Frontend Workspace Route Connectors | `src/app/(modules)/(workspace-academy)/academy/trials/page.tsx`, `src/app/(modules)/(workspace-academy)/academy/enrollments/page.tsx` | Route files compiled, `tsc --noEmit` 0 errors | **PASS** |
| **ACAD-S3-10** | Zero Venue Coupling & Tenant Isolation | Cross-tenant rejection in queries and commands; zero Venue dependencies | Database configuration, compiler verification | **PASS** |

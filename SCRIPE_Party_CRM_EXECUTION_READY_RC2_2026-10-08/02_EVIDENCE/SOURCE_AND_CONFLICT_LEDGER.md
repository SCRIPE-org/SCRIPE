# Evidence Ledger and Known Documentation Conflicts

**This file is an initial evidence checkpoint, not the complete enterprise audit.**

## GitHub main references inspected

| Scope | Ref/commit | Examples inspected | What this can establish |
|---|---|---|---|
| Backend | `d5fc2468b3393ff35d67cb2724342eb49dd89943` | Party entities, create/update handlers, EF configurations, list search, PartyReader; HRMS StaffMember; legacy PlatformLead | Source-level behavior at this commit, not all-runtime truth |
| Frontend | `102d521acf3946f2dbaf614d010449b7e387b613` | Party CRUD views; Venue CustomerPickerService, CustomerSelection and BookingWorkspace | UI/service API shape, not rendered/live usability certification |
| Codex audit | `2026-10-07` static Party report | 7 Party resources, tenancy, cross-module references, merge, tests files | Secondary audit evidence; explicitly no tests executed |

## Evidence links and architectural implications

| Finding | Evidence | State | Consequence |
|---|---|---|---|
| Root Party.Type mutable | [UpdatePartyCommandHandler.cs](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/main/src/Modules/PartyKernel/PartyKernel.Application/Commands/UpdatePartyCommandHandler.cs) `entity.Type = request.Type` | `AS_BUILT_CODE` | Contradicts ADR-002; needs correction and data audit |
| Separate creation commits | [CreatePartyCommandHandler.cs](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/main/src/Modules/PartyKernel/PartyKernel.Application/Commands/CreatePartyCommandHandler.cs), [CreatePartyPersonCommandHandler.cs](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/main/src/Modules/PartyKernel/PartyKernel.Application/Commands/CreatePartyPersonCommandHandler.cs) | `AS_BUILT_CODE` | Atomic parent+typed profile not implemented |
| Party Person requires First and Last | [PartyPerson.cs](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/main/src/Modules/PartyKernel/PartyKernel.Domain/Entities/PartyPerson.cs), [CreatePartyPersonRequest.cs](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/main/src/Modules/PartyKernel/PartyKernel.Application/DTOs/CreatePartyPersonRequest.cs) | `AS_BUILT_CODE` | Full-name-first schema must be designed and migrated carefully |
| Party lookup by DisplayName substring | [PartySearchSpec.cs](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/main/src/Modules/PartyKernel/PartyKernel.Domain/Specifications/PartySearchSpec.cs) | `AS_BUILT_CODE` | Not verified Arabic/English fuzzy multi-identifier resolution |
| Venue quick-create Name/Type only | [CustomerSelection.tsx](https://github.com/SCRIPE-org/SCRIPE-Frontend/blob/main/src/modules/venue/booking/src/presentation/components/CustomerSelection.tsx) and [CustomerPickerService.ts](https://github.com/SCRIPE-org/SCRIPE-Frontend/blob/main/src/modules/venue/booking/src/data/services/CustomerPickerService.ts) | `AS_BUILT_CODE` | Insufficient business context and creates parent-only record |
| HRMS StaffMember duplicates name/email | [StaffMember.cs](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/main/src/Modules/Hrms/Hrms.Domain/Entities/StaffMember.cs) | `AS_BUILT_CODE` | Decide Party link/mastered identity later, no side changes now |
| Platform lead is in Entitlements | [PlatformLead.cs](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/main/src/Modules/Entitlements/Entitlements.Domain/Entities/PlatformLead.cs) | `AS_BUILT_CODE` | Migrate sales concerns to single reusable CRM; not immediate destructive delete |
| Party workspace is tenant-only | [PartyKernelMenuProvider.cs](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/main/src/Modules/PartyKernel/PartyKernel.Infrastructure/Providers/PartyKernelMenuProvider.cs) | `AS_BUILT_CODE` | Compatible with SCRIPE HQ internal tenant, but must still verify server authorization |

## High-impact `docs.zip` conflicts

### Conflict DOC-001 — Automatic Party fuzzy dedup / merge falsely presented as existing

- `detailed-docs/technical-docs/10-module-party-kernel/04-deduplication-merge.md` claims "Phonetic fuzzy matching, match confidence scoring, and safe merge execution" and publishes `/api/v1/party-kernel/merge-candidates/{id}/merge` as an existing endpoint.
- `detailed-docs/technical-docs/10-module-party-kernel/2.9-party-kernel-overview.md` includes an illustrated advanced abstract `Party : TenantAggregateRoot`, Jaro-Winkler match engine and aggregate role handling.
- Current code and 2026-10-07 Codex audit indicate CRUD MergeCandidate and status changes, not real merge execution; actual `Party` class differs materially from the illustrated abstract class.
- **Resolution:** `REFERENCE_UNVERIFIED / FUTURE_TARGET_CANDIDATE`; must not be reused as current capability or copy-pasted as existing code. Approve exact target separately.

### Conflict DOC-002 — HRMS illustrative aggregate diverges from actual StaffMember

- `detailed-docs/technical-docs/09-module-hrms/2.8-hrms-overview.md` depicts a rich aggregate with `EmployeeNumber`, `FullNameEn/Ar`, `Certifications`, `Availabilities` and `AssignToShift`.
- Source-inspected `Hrms.Domain.Entities.StaffMember` currently contains `IdentityUserId`, `FirstName`, `LastName`, `Email`, `JobTitle`, `IsActive` and no PartyId in that entity.
- **Resolution:** Reference product ideas only, not an implementation report; full HRMS inventory still required before implementing linkage.

### Conflict DOC-003 — CRM lead scope currently confused with generic CRM

- `detailed-docs/technical-docs/08-module-entitlements/10-crm-leads.md` describes the platform Contact Sales -> Tenant conversion pipeline as "CRM" and presents one-click conversion.
- Current Entitlements `PlatformLead` is an existing platform-sales concern; 2026-10-08 ADR-001 requires the reusable CRM for both SCRIPE HQ and tenants, with provisioning as a privileged optional outcome, not the definition of Won.
- **Resolution:** Respect the historic workflow as migration input, not the future generic CRM domain.

### Conflict DOC-004 — Venue journey example uses a richer CreateParty payload than existing API

- `detailed-docs/technical-docs/26-tutorials/04-user-journey-workforce-crm.md` contains a `POST /api/v1/parties` example that includes nested contacts, roles and relationships.
- Current `CreatePartyRequest` exposes only `Type`, `DisplayName`, optional LinkedAdminId and LinkedUserId; the nested example is not supported by the inspected request.
- **Resolution:** Mark as aspirational workflow, not AS-BUILT API documentation.

## Data/source integrity warnings

- Local repository root `MASTER_PRD.md` and `MASTER_ARD.md` are very large inherited documents; their `GOVERNING/CURRENT` headers do **not** prove each embedded feature has been reconciled with 2026-10-08 decisions or current code.
- Public commercial documentation is an especially high-risk source for mistakenly claiming production features. Separate `MARKETING_CLAIM` from `AS_BUILT`.
- The previous audit did not execute migrations/test suites. Do not infer PostgreSQL/SQL Server/Oracle verified parity from files merely existing.
- The founder's current priority supersedes older execution sequencing only as *planning direction*; do not rewrite or delete active parallel Venue implementation.

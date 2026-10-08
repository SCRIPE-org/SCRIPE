# HRMS — Early Party Alignment Dossier

**Scope:** Source-limited baseline to protect CRM-first sequencing; not a claim HRMS is audited end-to-end. CRM precedes HRMS in founder's desired sequence, but link cardinality should be resolved before the Party data contract freezes.

## Inspected source

- `StaffMember` has `TenantId`, `IdentityUserId`, `FirstName`, `LastName`, `Email`, `JobTitle`, `IsActive`; no `PartyId` in this entity.
- `StaffAvailability` contains `StaffMemberId`, day-of-week, start/end time and IsAvailable (weekly availability only).
- `StaffAssignment` contains StaffMember/OrganizationUnit strings, assignment type, effective dates.
- Tree indicates HRMS entities `EmploymentRecord`, `Certification`, `Qualification`, `StaffCompetency` and 7 corresponding controller families. Their real workflows/rules have not been fully audited.

## Architecture questions to decide before refactor

- Does every StaffMember require Party Person from initial record creation or can an incomplete legacy staff record be linked during controlled migration?
- What exact tenure/employment semantics permit rehire, multiple concurrent jobs, secondments, contractors and staff with no login?
- Identity admin vs general User vs staff account binding: unique? multiple memberships? per-tenant?
- What remains in HRMS for preferred name, job title and workplace contact versus Party canonical contact? Can the same person be both customer and staff without duplicating Party?
- If Party identity is merged or anonymized, what restrictions preserve HR employment records and history?
- How to protect sensitive HR data independently of Party contact/name data and from ordinary CRM salespeople?

## Do not conflate

- Party = person identity and core contact facts.
- HRMS = employment, workforce relationship, certifications, qualification, assignment and availability.
- Identity = authentication and system actor rights.
- CRM = selling relationship and opportunity lifecycle.
- OrganizationCore = internal departments/branches/sites and effective assignment targets.

## Suggested later acceptance

- One canonical PartyID across staff/customer/guardian roles within a tenant.
- A staff member is not required to have login; a login is not evidence of employment.
- A person can hold historically valid multiple employment and CRM roles without conflicting identity.
- Name/contact edits have one governed source and read models, with explicit field privacy.
- Concurrent staff updates, effective dates and tenant-bound references are verified on supported providers.

## Source

- [StaffMember](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/Hrms/Hrms.Domain/Entities/StaffMember.cs)
- [StaffAvailability](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/Hrms/Hrms.Domain/Entities/StaffAvailability.cs)
- [StaffAssignment](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/Hrms/Hrms.Domain/Entities/StaffAssignment.cs)

# ADR-2026-10-08-002 — Atomic Party Creation, Stable Canonical Identity, and Immutable Party Category

**Truth type:** GOVERNING  
**Lifecycle:** APPROVED (domain design principle; detailed contract and migration implementation OPEN)  
**Date:** 2026-10-08  
**Approval:** The founder explicitly approved the proposed Group B atomic-create / immutable-type / stable-identity / progressive-enrichment principle in the conversation.  
**Implementation:** TARGET; source review only; no code changes, builds, database or runtime verification.  
**Predecessor:** ADR-2026-10-08-001 (SCRIPE HQ internal tenant using the same Party kernel as customer tenants)  
**Related workbench:** `PARTY_GROUP_B_GITHUB_AS_BUILT_DISCUSSION_2026-10-08.md`

## Problem

Current Party API commits a root Party separately from `PartyPerson`/`PartyOrganization`, permitting incomplete records. `UpdatePartyCommandHandler` changes `Party.Type` without validating its subtype. Child update commands permit changing the foreign `PartyId`. Venue Quick Create currently creates only the root Party, leading to records with no Person/Organization details. Together, these permit an identity to be incompletely or inconsistently represented across CRM, Venue, HRMS and Finance.

## Approved decision

1. **Party is the canonical durable business identity** for a Person or Organization within the owning tenant. Consumers reference the stable `PartyId`; Person/Organization-specific rows are implementation details of PartyKernel, not independent identities for consumers.
2. **Create Person and Create Organization are atomic business operations.** A successful operation persists the root Party and exactly one correctly typed subtype profile as one consistent unit; failure leaves neither an orphan root nor an orphan profile.
3. **Party.Type is immutable after creation** for ordinary update APIs. The Person/Organization subtype's `PartyId` association is also immutable; changing user-facing attributes or business roles must not retype or reattach a real-world identity.
4. **Progressive data enrichment is supported:** creation need only collect a valid minimum for the requesting workflow, after which names, contacts, addresses, identifiers and relationships can be completed without changing `PartyId`. **No fabricated surname, DOB, phone, government number or verified claim** is needed merely to satisfy current technical fields. The exact minimum, name representation and context-specific required fields will be decided in the next data-model group.
5. This decision does not force an account/login, CRM record, HRMS record or Venue reservation at Party creation. Those stay independent domain responsibilities.
6. The Party's tenant ownership and cross-tenant isolation remain mandatory. SCRIPE HQ uses Party inside its approved **internal tenant**; Platform Control Plane data is a separate ownership context.

## Rejected

- Leaving partial Party roots as a valid normal outcome of the standard creation flow.
- Letting generic PUT change Person to Organization or vice versa.
- Reassigning an existing Person/Organization subtype to a different PartyId in ordinary CRUD.
- Treating `PartyPerson.Id` or `PartyOrganization.Id` as an alternative cross-module canonical person identity.
- Generating artificial last names or government IDs to make a profile technically savable.
- Making every Party creator collect the maximum legally/operationally conceivable set of fields on day one.

## As-built evidence (GitHub backend main SHA `d5fc2468b3393ff35d67cb2724342eb49dd89943`)

- `src/Modules/PartyKernel/PartyKernel.Application/Commands/CreatePartyCommandHandler.cs` persists Party separately.
- `.../CreatePartyPersonCommandHandler.cs` and `.../CreatePartyOrganizationCommandHandler.cs` perform later subtype creates, each saving separately.
- `.../UpdatePartyCommandHandler.cs` directly assigns `entity.Type = request.Type`.
- `.../UpdatePartyPersonCommandHandler.cs` and `.../UpdatePartyOrganizationCommandHandler.cs` allow reassigning `entity.PartyId`.
- `.../Infrastructure/Persistence/Configurations/PartyPersonConfiguration.cs` and `PartyOrganizationConfiguration.cs` impose a unique PartyId *within each subtype table*, not the full aggregate invariant.
- Frontend `src/modules/venue/booking/src/data/services/CustomerPickerService.ts`: `create(displayName,type)` only calls POST `/Parties`.
- Frontend Party/Person/Organization views expose editable Type/manual PartyId in generic CRUD.

## Important unresolved detailed design questions — NOT approved here

- Person legal/full/display/preferred/multilingual name storage; nullable vs required name components.
- What exact data constitutes a minimally valid Person vs Organization in each flow (Venue vs CRM vs invoicing vs regulated onboarding).
- Explicit `Draft/Active/Verified/Incomplete` states, identity-evidence trust levels, provenance, and attribute verification.
- The controlled correction workflow for a mistaken category, particularly before vs after commercial references exist.
- Retirement, deletion, merge and alias semantics; legal retention, consent, transaction snapshots.
- Atomic inclusion of optional ContactPoints/Addresses and duplicate warnings in one create operation; failure behavior and idempotency.
- API versioning, legacy CRUD compatibility and migration of existing incomplete/inconsistent records.
- Exact DB constraints/provider parity and concurrency controls.
- Whether each subrecord has an independent row identity internally; implementation choice does not override public PartyId stability.

## Implementation acceptance gates — defined, not executed

- Creating a Person/Organization either persists a complete root+matching subtype or persists nothing on failure.
- Generic update cannot change `Party.Type` or existing subtype's `PartyId`.
- Existing Venue quick create creates a valid Person (not a Party-only root) without requiring invented attributes, and returns canonical PartyId.
- No unsupported typed subtype row; no duplicate subtype association; tenant scope enforced.
- Fail/retry/idempotency, row concurrency, migration/backfill and API compatibility scenarios pass.
- SQL Server, PostgreSQL and Oracle migrations and runtime parity checked with integration tests, not assumed from source files.

## What gets authored after the next decision discussions

Party module PRD, aggregate invariants and ARD, target ERD/data dictionary, create/update API contracts, error codes, search and match contracts, privacy/access policies, migration/repair plan, UX workflows and traceable Jira backlog. The ADR is an approved constraint, **not** evidence of an implemented feature.

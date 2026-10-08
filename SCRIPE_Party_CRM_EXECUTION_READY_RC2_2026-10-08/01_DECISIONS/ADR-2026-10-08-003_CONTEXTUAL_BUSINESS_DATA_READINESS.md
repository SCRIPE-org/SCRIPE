# ADR-2026-10-08-003 — Contextual Data Readiness as a Shared Business Contract

**Date:** 2026-10-08  
**Truth type:** GOVERNING — founder-approved **principle / business requirement**, not approved detailed design.  
**Status:** APPROVED IN PRINCIPLE; implementation contracts, storage and configuration remain OPEN.  
**Scope:** Party, CRM and all consuming horizontal/vertical modules; Venue phone rule explicitly captured with later Venue-specific treatment.

## Decision

1. `PartyKernel` owns stable reusable Person/Organization identity, typed contact points, relationships and evidence; **one mandatory global set of all possible business-contact fields is not appropriate** for every use case.
2. The **business operation or owner module** determines which additional data must be present and sufficiently trustworthy at its specific lifecycle transition, and the **server**, not only the frontend, enforces that rule. Missing information should be completed on the **existing Party**, not by fabricating values or creating duplicates.
3. Requirement rules may be configurable, but invariants of data integrity, security, privacy and mandatory compliance cannot be disabled by an ordinary tenant policy. Party does not own Venue booking rules, CRM pipelines, Finance invoice law or HRMS employment obligations.
4. For **Venue booking**, the founder expressly requires a **telephone contact** and rejects a no-phone booking exception. The precise person (customer/booker/representative), number format/verification, checkpoint in booking lifecycle, and UX are for the later Venue-specific requirements/contract phase. `Email-only` or `walk-in without phone` are **not** approved substitutes for this Venue rule.
5. The founder also notes that Venue bookings should involve advance payment/deposit. This is **captured as an outstanding Venue/Finance requirement**; amount, enforcement, reconciliation and exception policy are deliberately not discussed/approved in this CRM/Party workstream.
6. This decision applies generally to CRM, HRMS, Academy, Finance, Venue and future products: **different business actions may require different data**, with one canonical Party identity underneath. The approved principle does NOT specify every module's field set.

## Not decided

- Concrete schema or microservice/shared policy engine; per-field metadata, versioning, inheritance and dynamic overrides.
- Entire Party Person/Organization attribute inventory, internationalized names, identifiers, address model.
- The CRM Lead entry requirements and qualification/communication policy.
- Tenant customization ceilings, per-country/document uniqueness, phone ownership verification or masked lookup.
- Runtime-proof enforcement points and transition atomicity for Venue booking/deposit.

## Scope and priority

Document the constraints in the long-form Source Pack, and implement generic Party/CRM readiness contracts before expanding Venue-specific workflow. No new Venue or Finance implementation is authorized by this ADR. Test and migration plans must be approved separately.

## Evidence

Founder approval in conversation on 2026-10-08. Direct-inspected frontend Venue customer quick-create accepted name/type only; current Party create contracts did not atomically create subtype or contact. `SCRIPE_PartyKernel_Deep_AsBuilt_Boundary_and_CRM_Readiness_Audit.md` (2026-10-07) remains static evidence; no tests were run by this ADR.

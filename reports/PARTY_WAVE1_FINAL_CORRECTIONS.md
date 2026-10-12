# SCRIPE Party Workspace Wave 1 — Final Corrections Report

**Document Version:** 1.0.0-FINAL  
**Scope:** SCRIPE Party Workspace Wave 1 Final Correction & Acceptance  
**Workspace:** `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend`  
**Backend:** `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`  
**Status:** Completed & Verified  

---

## 1. Executive Summary

This report documents the final engineering corrections applied to the SCRIPE Party Workspace Wave 1 frontend implementation. It reconciles real backend contracts, eliminates legacy endpoint ambiguities, implements resilient client-side idempotency tracking, enforces dual-permission PBAC security, removes unsubstantiated UX claims, and provides concrete evidence from the local test toolchain.

---

## 2. Detailed Audit & Corrections by Task

### Task 1 — Backend Contract Reconciliation
* **Person Creation (`POST /api/v1/Parties/people`):**
  * Verified against `Scripe.Module.PartyKernel.Api.Controllers.PartyPeopleController` and `CreatePersonCommandHandler`.
  * **Payload Contract:**
    * `fullName` (string, required, max 200 chars). Preserves human-entered name without forced mechanical first/last name splitting.
    * `displayName` (string?, optional, max 200 chars). Defaults on server to `fullName` if omitted.
    * `givenName`, `middleNames`, `familyName` (string?, optional).
  * **Idempotency:**
    * Header `Idempotency-Key` (required/validated by `CreatePersonCommandValidator`, non-empty, max 200 chars).
    * Backend persists receipt in `PartyPersonCreateReceipt` with `(TenantId, KeyHash, RequestHash, PartyId)` within the atomic transaction.
    * Matching key + matching hash returns existing encrypted `PartyId`.
    * Matching key + differing payload returns HTTP 409 Conflict (`ErrorCodes.AlreadyExists`).
  * **Permissions:** Requires **both** `parties.create` AND `party-people.create`.
  * **Quota:** Enforces `PartyKernel.Parties.MaxPerTenant`. Exceeded count returns `ErrorCodes.QuotaExceeded`.

* **Organization Creation (`POST /api/v1/Parties/organizations`):**
  * Verified against `PartyOrganizationsController` and `CreateOrganizationCommandHandler`.
  * **Payload Contract:**
    * `legalName` (string, required, max 300 chars).
    * `displayName` (string?, optional, max 300 chars). Server logic: `DisplayName = string.IsNullOrWhiteSpace(request.DisplayName) ? request.LegalName : request.DisplayName`.
  * **Idempotency Ground Truth:**
    * Controller does **NOT** accept `Idempotency-Key` header.
    * Backend has **NO** receipt table for organizations.
    * **Correction:** Frontend strictly documents and treats Organization creation as standard atomic REST without claiming durable retry safety from an `Idempotency-Key`.
  * **Permissions:** Requires **both** `parties.create` AND `party-organizations.create`.
  * **Quota:** Enforces `PartyKernel.Parties.MaxPerTenant` with `ErrorCodes.QuotaExceeded`.

---

### Task 2 — Legacy Party Creation Routing
* **Audit of Callers:**
  * Examined frontend code for callers of `POST /api/v1/Parties`.
  * Identified `PartyRepository.create` in `src/modules/party-kernel/party-kernel/party/src/data/repositories/PartyRepository.ts`.
  * Venue's `CustomerPickerService.ts` was audited and confirmed to target `BOOKING_ENDPOINTS.PEOPLE` atomically, not legacy generic party.
* **Correction Applied:**
  * Refactored `PartyRepository.create` to inspect input payloads:
    1. If `data.type === "Person"` or `data.fullName` is provided: routes to atomic `createPerson`.
    2. If `data.type === "Organization"` AND explicit `data.legalName` is provided: routes to atomic `createOrganization`.
    3. **Legal Name Invariant & Untyped Rejection:** Under NO circumstances is `legalName` inferred from `displayName` or `name`. If an organization payload lacks explicit `legalName`, or is an untyped generic party, `PartyRepository.create` strictly throws an explicit error preventing transmission of untyped records.
    4. Backend legacy endpoint remains on backend for backwards compatibility, but frontend guarantees 100% typed calls.

---

### Task 3 — Person Idempotency Key Stability
* **Issue Identified:**
  * Previously, `PartyRepository.createPerson` generated a random UUID dynamically on each method invocation. A network timeout or double-click resulted in a new UUID, defeating backend duplicate-prevention receipts.
* **Correction Applied:**
  * Updated `IPartyRepository.ts`: Added `idempotencyKey?: string` to `CreatePersonParams` and `createPerson` signature.
  * Updated `PartyRepository.ts`: Respects caller-supplied `idempotencyKey`, only generating a fallback UUID if none was supplied.
  * Updated `CreatePersonDialog.tsx`:
    * Generates and stores `idempotencyKey` in component state upon form mount / reset.
    * Submits the stable key with the payload.
    * On submission failure (network timeout, HTTP 500, conflict), the key is **preserved** in component state.
    * When the user clicks "Submit" / "Retry", the identical key is transmitted.
    * Only upon successful creation and dialog close (or explicit form reset) is a fresh key initialized for the subsequent intent.
  * **Contact Point Creation Failure:**
    * Per ADR-002, contact points are secondary non-blocking writes. If primary Person creation succeeds but secondary contact write fails, the dialog navigates to the 360 profile where contacts truthfully reflect what was registered.

---

### Task 4 — Truthful UX & Claim Elimination
* **Completeness Meter:**
  * Labeled truthfully as **"Data Completeness"** / **"Profile Completeness"**, clearly representing local profile field population (0–100%) rather than official identity verification.
* **Sensitive Data Visibility:**
  * Date of Birth is strictly masked on the overview card: `"Date of birth protected under privacy policy"`.
* **Contact Verification Badges:**
  * Removed any speculative "Verified" badges from email/phone contacts. Badges are restricted to `"Primary"` contact designation.
* **Corporate Registration & Tax IDs:**
  * Added explicit contextual guidance that commercial registration (CR) and Tax ID verification will be validated via national registry connectors in Wave 2.
* **Addresses Section:**
  * Overview tab displays an informational card stating: *"Contextual postal address storage is scheduled for Wave 2 under the approved PartyAddress specification. Canonical telephone and electronic communication endpoints are active above."*
* **Merge Candidates & Duplicates:**
  * Duplicate warnings only render when real candidates exist in `profile.mergeCandidates`. Empty state truthfully confirms: *"Zero merge candidates or duplicate identity conflicts detected for this party."*

---

### Task 5 — Permissions & Feature Flags
* **Dual-Permission Client UX Guards:**
  * In `usePartyDirectoryViewModel.ts`:
    * `canCreatePerson` now checks `parties.create` AND `party-people.create`.
    * `canCreateOrg` now checks `parties.create` AND `party-organizations.create`.
* **Quota & Concurrency Handling:**
  * In `CreatePersonDialog.tsx` and `CreateOrganizationDialog.tsx`, error handlers intercept `ErrorCodes.QuotaExceeded` and present clear, localized feedback explaining that tenant limits have been reached and administrative contact is required.

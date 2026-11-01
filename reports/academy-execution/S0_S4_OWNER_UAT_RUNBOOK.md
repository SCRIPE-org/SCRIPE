# SCRIPE Academy — Product Owner UAT Runbook (S0–S4)
**Scope**: Full End-to-End Vertical Slice (Sprints 0 through 4)  
**Status**: PREPARED — **PENDING OWNER EXECUTION (`NOT RUN`)**  
**Execution Environment**: Non-Production Dedicated Academy-Only Tenant  

> [!IMPORTANT]
> This runbook is prepared for the Product Owner to conduct hands-on User Acceptance Testing. Automated tests have verified backend contracts and UI compilation, but formal acceptance requires the Product Owner's manual sign-off on each scenario.

---

## 1. Test Session Fixture & Environment Setup

| Environment Variable | Value / Configuration |
|---|---|
| **API Host** | `https://localhost:5001` (or test non-prod host) |
| **Frontend Web App** | `http://localhost:3000` |
| **Tenant Context** | `Al-Hilal Academy Non-Prod` (`TenantId: 11111111-1111-1111-1111-111111111111`) |
| **Branch A** | `Riyadh Main Campus` (`BranchId: aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa`) |
| **Branch B** | `Jeddah Satellite Branch` (`BranchId: bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb`) |
| **Sports Enabled** | `Football` (`Code: FOOTBALL`), `Swimming` (`Code: SWIMMING`) |
| **Feature Packs** | `Academy.Enabled = true`, `Venue.Enabled = false` |

### Test Personas
1. **Tenant Owner**: Full root tenant administrative permissions.
2. **Academy Director**: Multi-branch operational management authority (`ACADEMY_DIRECTOR`).
3. **Academy Admin**: Branch A operational coordinator (`ACADEMY_ADMIN`).
4. **Head Coach**: Football Head Coach certified in SportsCore (`HEAD_COACH`).
5. **Coach**: Swimming Coach assigned to Jeddah branch (`COACH`).
6. **Finance Operator**: Authorized invoice clearance and billing reviewer (`FINANCE_OPERATOR`).
7. **Safeguarding Officer**: Authorized youth protection and medical data reviewer (`SPECIALIST_STAFF`).
8. **Unauthorized Actor**: Authenticated user without Academy permissions or tenant membership.

---

## 2. Acceptance Test Inventory (30 Scenarios)

### Block 1: Access Control, Setup & Operations (UAT-01 to UAT-06)

#### UAT-01 — Tenant Owner Login & Academy Workspace Access
- **Persona**: Tenant Owner
- **Steps**:
  1. Navigate to `/login` and authenticate as Tenant Owner.
  2. Click on the module switcher and select **Academy**.
  3. Verify landing on `/academy` (Command Center).
- **Expected Result**: Dashboard renders with operational overview metrics; zero reference or requirement for Venue licenses or active venues.
- **Status**: `NOT RUN`

#### UAT-02 — Unauthorized Actor Direct Access & Negative Security Gate
- **Persona**: Unauthorized Actor
- **Steps**:
  1. Authenticate with an account lacking Academy roles.
  2. Attempt direct navigation to `/academy` and `/academy/athletes`.
  3. Send raw HTTP GET request to `/api/v1/academy/overview`.
- **Expected Result**: Web UI displays Access Restricted banner; API responds with `403 Forbidden` without leaking tenant data.
- **Status**: `NOT RUN`

#### UAT-03 — Create Academy Season and Operational Terms
- **Persona**: Academy Admin
- **Steps**:
  1. Navigate to `/academy/seasons`.
  2. Click **New Season** (`+`).
  3. Input Name: "Season 2026/2027", Start: `2026-09-01`, End: `2027-06-30`.
  4. Submit form and verify season appears in the active list.
- **Expected Result**: Season is created and persisted; available for offering scheduling.
- **Status**: `NOT RUN`

#### UAT-04 — Create Football and Swimming Programs from SportsCore Taxonomy
- **Persona**: Academy Admin
- **Steps**:
  1. Navigate to `/academy/programs`.
  2. Create "Youth Football Development" (select Sport: Football, Age: 6-12).
  3. Create "Learn-to-Swim Program" (select Sport: Swimming, Age: 5-10).
- **Expected Result**: Both programs persist linking to canonical SportsCore sports without creating shadow sport registries.
- **Status**: `NOT RUN`

#### UAT-05 — Add Rented External Location (Zero Venue Dependency)
- **Persona**: Academy Admin
- **Steps**:
  1. Navigate to `/academy/locations`.
  2. Click **Add Location**. Input "Al-Amal School Pitch", Address: "King Fahd Rd, Riyadh".
  3. Save location.
- **Expected Result**: Saved as an external rental location; `Venue.Enabled` remains false and zero Venue schema tables are touched.
- **Status**: `NOT RUN`

#### UAT-06 — Create Two Offerings Across Two Branches with Capacity Limits
- **Persona**: Academy Admin
- **Steps**:
  1. Navigate to `/academy/offerings`.
  2. Create "Football U10 Term 1" in Branch A (`Riyadh Main`), Capacity: 20 athletes.
  3. Create "Swimming Juniors" in Branch B (`Jeddah`), Capacity: 15 athletes.
- **Expected Result**: Offerings appear in their respective branch filters with `EnrolledCount: 0` and accurate capacity meters.
- **Status**: `NOT RUN`

---

### Block 2: Athlete Intake, Guardians & Youth Safeguarding (UAT-07 to UAT-11)

#### UAT-07 — Register Child Athlete with Real Canonical Guardian
- **Persona**: Academy Admin
- **Steps**:
  1. Navigate to `/academy/athletes`.
  2. Click **Register Athlete**. Select Minor: Yes.
  3. Input Guardian: "Fahad Al-Mansour", National ID, Phone: `+966500000001`.
  4. Input Child: "Tariq Al-Mansour", DOB: `2016-04-12`.
  5. Select Sport: Football. Submit intake.
- **Expected Result**: PartyKernel creates canonical Party records for guardian and child with family relationship; SportsCore creates `AthleteProfile`.
- **Status**: `NOT RUN`

#### UAT-08 — Sibling Intake Reusing Existing Guardian
- **Persona**: Academy Admin
- **Steps**:
  1. Click **Register Athlete**.
  2. Search for existing guardian "Fahad Al-Mansour" (or enter matching phone).
  3. Select existing guardian and input sibling: "Sara Al-Mansour", DOB: `2018-08-20`.
- **Expected Result**: System reuses existing guardian Party ID; creates distinct child athlete record without duplicating guardian entity.
- **Status**: `NOT RUN`

#### UAT-09 — Register Self-Paying Adult Athlete
- **Persona**: Academy Admin
- **Steps**:
  1. Click **Register Athlete**. Select Minor: No.
  2. Input Adult: "Khaled Omar", DOB: `1998-02-15`, Phone: `+966555555555`.
- **Expected Result**: Athlete created with self-payer semantics; guardian party remains null.
- **Status**: `NOT RUN`

#### UAT-10 — Multi-Sport Participation on Same Sovereign Profile
- **Persona**: Academy Admin
- **Steps**:
  1. Open Tariq Al-Mansour's athlete profile.
  2. In the Sports Participations section, click **Add Sport**.
  3. Select Swimming, Level: Beginner, Joined: Today. Save.
- **Expected Result**: Single `AthleteProfile` now possesses two distinct active participations (Football and Swimming).
- **Status**: `NOT RUN`

#### UAT-11 — Coach Safeguarding Data Redaction
- **Persona**: Coach
- **Steps**:
  1. Log in as Coach.
  2. Search for child athletes and open profile details.
  3. Inspect guardian national ID and sensitive safeguarding alerts.
- **Expected Result**: National ID and unassigned contact details are masked/redacted; safeguarding alerts visible only to designated Safeguarding Officers.
- **Status**: `NOT RUN`

---

### Block 3: Trials, Evaluations & Admissions Decisions (UAT-12 to UAT-14)

#### UAT-12 — Request Tryout / Trial Session for Child
- **Persona**: Academy Admin
- **Steps**:
  1. Navigate to `/academy/trials`.
  2. Click **Schedule Trial**. Select Tariq Al-Mansour and "Football U10 Term 1".
  3. Set Date: Tomorrow 17:00. Submit.
- **Expected Result**: Trial created in `Requested` status; displayed in trials queue.
- **Status**: `NOT RUN`

#### UAT-13 — Coach Technical Evaluation (Two-Key Governance)
- **Persona**: Head Coach
- **Steps**:
  1. Log in as Head Coach.
  2. Open assigned trial for Tariq Al-Mansour.
  3. Enter Technical Score: 85, Recommendation: `Accept`, Notes: "Strong ball control, good stamina".
  4. Submit technical evaluation.
- **Expected Result**: Evaluation is recorded with evaluating coach stamp; trial transitions to `Evaluated`; status is NOT automatically admitted.
- **Status**: `NOT RUN`

#### UAT-14 — Administrator Admissions Decision
- **Persona**: Academy Admin
- **Steps**:
  1. Log in as Academy Admin.
  2. Open evaluated trial.
  3. Review coach feedback and select Decision: **Accept**. Add administrative notes.
- **Expected Result**: Trial transitions to `Accepted`; audit record captures deciding user and timestamp; ready for governed enrollment. Attempting to accept an unevaluated trial fails closed.
- **Status**: `NOT RUN`

---

### Block 4: Governed Enrollment, Pricing & Finance Handoff (UAT-15 to UAT-19)

#### UAT-15 — Governed Enrollment with Server CatalogPricing Authority
- **Persona**: Academy Admin
- **Steps**:
  1. Navigate to `/academy/enrollments`.
  2. Click **New Enrollment**. Select Tariq Al-Mansour, linked trial, and offering.
  3. Verify displayed price matches CatalogPricing definition (e.g. SAR 1,500.00).
  4. Submit enrollment.
- **Expected Result**: Enrollment created in `PendingFinance` status with immutable price snapshot; client cannot tamper with price amount.
- **Status**: `NOT RUN`

#### UAT-16 — Offering Capacity Exhaustion & Concurrency Gate
- **Persona**: Academy Admin
- **Steps**:
  1. Open offering with 1 remaining seat.
  2. Submit enrollment for candidate A in browser window 1.
  3. Concurrently submit enrollment for candidate B in browser window 2.
- **Expected Result**: Exactly one enrollment succeeds; competing enrollment fails with `CapacityConflict`; final `EnrolledCount` equals `MaxCapacity`.
- **Status**: `NOT RUN`

#### UAT-17 — Finance Handoff & Idempotent Invoice Emission
- **Persona**: Finance Operator
- **Steps**:
  1. Open enrollment in `PendingFinance` status.
  2. Click **Handoff to Finance**.
  3. Observe generated invoice reference (e.g. `INV-2026-0001`).
  4. Click handoff again (or simulate network retry).
- **Expected Result**: Finance creates single persistent invoice; status becomes `Invoiced`; retry returns identical invoice reference without creating duplicate receivables.
- **Status**: `NOT RUN`

#### UAT-18 — Negative Gate: Unbilled / Invoiced Activation Prevention
- **Persona**: Academy Admin
- **Steps**:
  1. Attempt to force-activate an enrollment that is `Unbilled` or `Invoiced` without commercial clearance or override permission.
- **Expected Result**: Action denied; error message explains commercial clearance or approved financial override is required.
- **Status**: `NOT RUN`

#### UAT-19 — Enrollment Activation Post-Payment / Governed Override
- **Persona**: Finance Operator / Tenant Admin
- **Steps**:
  1. Record payment clearance (or apply approved commercial waiver).
  2. Transition enrollment status to `Active`.
- **Expected Result**: Enrollment status becomes `Active`; athlete seat is formally cleared for operational training group assignment.
- **Status**: `NOT RUN`

---

### Block 5: Training Groups, Coaches & Governed Transfers (UAT-20 to UAT-25)

#### UAT-20 — Create Training Group under Offering
- **Persona**: Academy Admin
- **Steps**:
  1. Navigate to `/academy/groups`.
  2. Click **New Training Group**.
  3. Select "Football U10 Term 1", Name: "Lions Squad A", Code: "LIONS-A", Capacity: 12.
  4. Submit.
- **Expected Result**: Group created in `Active` status; capacity meter shows `0 / 12`.
- **Status**: `NOT RUN`

#### UAT-21 — Assign Coach & SportsCore Qualification Gate
- **Persona**: Academy Admin
- **Steps**:
  1. Open "Lions Squad A" details and select **Coaches** tab.
  2. Click **Assign Coach**. Select Coach Ziyad (Football certified in SportsCore).
  3. Verify assignment succeeds.
  4. Attempt to assign a Swimming-only coach to this Football group.
- **Expected Result**: Football coach assigned as Head Coach; Swimming coach assignment rejected with SportsCore qualification mismatch error.
- **Status**: `NOT RUN`

#### UAT-22 — Assign Enrolled Athlete to Training Group
- **Persona**: Academy Admin
- **Steps**:
  1. Open "Lions Squad A" roster tab.
  2. Click **Assign Athlete**. Select Tariq Al-Mansour's active enrollment.
  3. Set Start Date: Today. Submit.
- **Expected Result**: Effective-dated `GroupMembership` created; active member count increments to `1 / 12`.
- **Status**: `NOT RUN`

#### UAT-23 — Capacity Limit & Duplicate Assignment Negative Gate
- **Persona**: Academy Admin
- **Steps**:
  1. Attempt to assign the same athlete to "Lions Squad A" again while active.
  2. In a group at maximum capacity, attempt to assign an additional athlete.
- **Expected Result**: Both attempts are rejected with clear conflict errors; squad occupancy count remains accurate.
- **Status**: `NOT RUN`

#### UAT-24 — Governed Group Transfer with Historical Preservation
- **Persona**: Academy Admin
- **Steps**:
  1. Create second group "Tigers Squad B" under the same offering.
  2. On "Lions Squad A" roster, click **Transfer** next to Tariq Al-Mansour.
  3. Select Target: "Tigers Squad B", Reason: "Promoted to advanced cohort based on evaluation".
  4. Submit transfer.
- **Expected Result**: Tariq's membership in Lions Squad A transitions to `Transferred` with end date and audit reason; new active membership created in Tigers Squad B; Lions count decrements, Tigers count increments.
- **Status**: `NOT RUN`

#### UAT-25 — Coach Assigned vs. Unassigned Roster Isolation
- **Persona**: Head Coach
- **Steps**:
  1. Log in as Head Coach assigned to Lions Squad A.
  2. View squad rosters for assigned vs. unassigned groups.
- **Expected Result**: Full operational roster details visible for assigned squad; unassigned squad rosters restricted per PBAC rules.
- **Status**: `NOT RUN`

---

### Block 6: Multi-Branch Containment & System Integrity (UAT-26 to UAT-30)

#### UAT-26 — Branch PBAC Containment & IDOR Prevention
- **Persona**: Academy Admin (scoped strictly to Branch A)
- **Steps**:
  1. Attempt to view or manage offerings and groups belonging to Branch B.
  2. Attempt to craft a transfer command targeting a group in an unauthorized branch.
- **Expected Result**: System responds with `403 Forbidden`; branch containment strictly enforced by `MultiBranchScopeEvaluator`.
- **Status**: `NOT RUN`

#### UAT-27 — End-to-End Family Lifecycle Verification
- **Persona**: Tenant Owner
- **Steps**:
  1. Follow full lifecycle for two siblings (Tariq & Sara) across two different sports (Football & Swimming) and separate offerings, groups, and invoices.
- **Expected Result**: Family relationships intact in PartyKernel, separate sports profiles in SportsCore, independent enrollment records in Academy, discrete invoices in Finance.
- **Status**: `NOT RUN`

#### UAT-28 — Bilingual Localization (EN LTR / AR RTL) & Contrast Quality
- **Persona**: Any Persona
- **Steps**:
  1. Switch language toggle to Arabic (`ar`).
  2. Inspect layout direction, typography, button alignment, and status badges across all Academy screens.
  3. Switch between Light and Dark themes.
- **Expected Result**: Clean RTL alignment, Arabic typography, zero clipping or overlap; high-contrast compliance verified (no unreadable lime text).
- **Status**: `NOT RUN`

#### UAT-29 — Responsive Form Factor & Keyboard Accessibility
- **Persona**: Any Persona
- **Steps**:
  1. Test views across desktop (1400px), tablet (768px), and mobile (375px) viewports.
  2. Navigate forms and modals using keyboard only (`Tab`, `Enter`, `Escape`).
- **Expected Result**: Responsive collapse into clean single-column layouts; accessible focus outlines visible; modal dialogs dismissible via `Escape`.
- **Status**: `NOT RUN`

#### UAT-30 — Resilience, Empty States & Error Feedback
- **Persona**: Any Persona
- **Steps**:
  1. Navigate to empty views (groups without athletes, programs without offerings).
  2. Simulate network disconnection and retry actions.
  3. Trigger form validation errors (e.g. blank required fields).
- **Expected Result**: Empty states render informative guidance; errors show actionable feedback; no broken layouts or silent failures.
- **Status**: `NOT RUN`

---

## 3. Product Owner Acceptance Sign-off Matrix

| Verification Aspect | Pre-UAT Automated Gate | Owner Manual UAT Status | Sign-off Date |
|---|:---:|:---:|:---:|
| S0: Security & Module Boundaries | PASS | `PENDING — NOT RUN` | — |
| S1: Academy Setup & Taxonomy | PASS | `PENDING — NOT RUN` | — |
| S2: Athlete Intake & Safeguarding | PASS | `PENDING — NOT RUN` | — |
| S3: Trials, Enrollment & Finance | PASS | `PENDING — NOT RUN` | — |
| S4: Groups, Coaches & Transfers | PASS | `PENDING — NOT RUN` | — |
| **Overall Release Verdict** | **READY FOR UAT** | **`PENDING OWNER SIGN-OFF`** | — |

**Product Owner Signature**: `_________________________________`  
**Decision**: `[ ] ACCEPTED   [ ] REJECTED   [ ] CONDITIONAL`

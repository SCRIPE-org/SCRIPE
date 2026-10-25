# SCRIPE Academy — Security Matrix, PBAC Policies & Threat Analysis

**Date:** 2026-10-24  
**Status:** Sprint 0 Verified  

---

## 1. Security Architecture Principles

1. **Server-Side Authoritative Evaluation:** Authorization is never decided on the client. Every backend query and command verifies:
   $$\text{ALLOW} = \text{TenantContext} \land \text{Entitlement(Academy.Enabled)} \land \text{PBAC Permission} \land \text{Resource Scope} \land \text{Youth Field Policy}$$
2. **Business Personas are Templates, Not Sources of Truth:** No hard-coded role names (`if (user.Role == "Coach")`). Authority stems from explicit permission grants and organizational scopes.
3. **Single Employment Home Branch vs Multi-Branch Scoped Grants:** In HRMS, a staff member has exactly **one home employment branch**. Multi-branch directors and roving coaches are granted explicit scoped access tokens covering additional branch IDs, without altering HRMS employment records.
4. **Youth Safeguarding & Field Minimization:** Minors under 18 have restricted data classifications. Private guardian phone numbers, emergency instructions, and technical notes are purpose-bound and masked from general exports and unauthorized roles.

---

## 2. Persona × Action × Scope Authorization Matrix

| Persona Template | Typical Granted Scopes | Permitted Operations | Authoritative Denials (Negative Enforcements) |
|---|---|---|---|
| **Tenant Owner / Admin** | All tenant branches & units | Entitlements, tenant configurations, overall audit access. | Cannot bypass tenant boundaries; cannot view unmasked medical/safeguarding notes without explicit safeguarding role. |
| **Academy Director** | Assigned Business Units / Branches | `academy-overview.view`, `academy-programs.*`, `academy-offerings.*`, `academy-enrollments.*`, `academy-groups.*`, `academy-locations.*`. | Denied operations on ungranted branches; cannot directly modify Finance ledgers. |
| **Academy Admin** | Assigned Branch & Programs | `academy-overview.view`, `academy-programs.view`, `academy-offerings.*`, `academy-enrollments.create/update`, `academy-trials.create/update`, `academy-groups.view`. | Denied technical trial evaluation (`academy-trials.review`); denied platform user administration. |
| **Head Coach / Tech Director** | Assigned Sport & Programs | `academy-trials.review`, `academy-assessments.*`, `academy-programs.view`, `academy-groups.view`, `academy-sessions.view`, `academy-attendance.view`. | **Denied all commercial & financial operations:** Cannot issue customer invoices, cannot view payer ledger, cannot cancel enrollments. |
| **Coach** | Assigned Groups & Sessions ONLY | `academy-sessions.view`, `academy-attendance.view`, `academy-attendance.record`, `academy-groups.view` (assigned roster only). | **Strictly denied:** Cannot search unassigned athletes across the academy; cannot view guardian billing or payment history; cannot create programs or alter group capacity. |
| **Specialist Staff** | Explicit Athlete & Purpose Scope | `academy-assessments.record` (for assigned athlete and metric type). | Denied attendance registers, finance, program configuration, and sibling records. |
| **Finance Operator** | Assigned Branch / Unit | `finance.receivables.*`, `finance.payments.*`, `academy-overview.view` (money queue). | **Strictly denied coaching & scouting records:** Cannot view technical trial evaluations, coach notes, or private athletic assessments. |

---

## 3. Youth Data Classification & Privacy Minimization

| Data Field Category | Classification Level | Permitted Viewers | Masking / Filtering Rule |
|---|---|---|---|
| **Athlete Basic Profile** (Name, Age, Sport) | Internal Operational | Admin, Assigned Coach, Director | Displayed across assigned roster views. |
| **Minor Date of Birth / National ID** | Sensitive Youth Data | Admin, Director (Intake only) | Redacted in exports; coach views only age and calculated birth year bracket (e.g. "U11"). |
| **Guardian Private Phone / Email** | Purpose-Bound PII | Admin, Authorized Receptionist | Coaches see only verified emergency contact telephone during active session windows. |
| **Medical / Allergy Instructions** | Critical Safety Alert | Assigned Coach, Admin | Field-level display on attendance clipboard; excluded from analytical data pipelines. |
| **Payer Billing & Debt Records** | Commercial Confidential | Finance Operator, Admin | Coaches receive zero visibility into family debt or overdue status to prevent discrimination against minors. |

---

## 4. Threat Cases & Negative Test Scenarios

### Threat 1: Cross-Tenant IDOR Attack
- **Attack Vector:** Tenant B actor injects a valid `EnrollmentId` or `AthletePartyId` belonging to Tenant A into `/api/v1/academy/overview` or future `/api/v1/academy/enrollments/{id}`.
- **Defense Mechanism:** Global EF Core `ApplyTenantFilters` query filters and `ICurrentUser.TenantId` validation reject the request with HTTP 404/403 without confirming record existence.
- **Verification Result:** PASS (Automated in `AcademyOverviewTests.Handle_WithoutTenant_ReturnsUnauthorizedFailure`).

### Threat 2: Cross-Branch Minors Data Exfiltration
- **Attack Vector:** An Academy Admin assigned to Branch 1 attempts to query athletes or attendance registers at Branch 2.
- **Defense Mechanism:** AstraFlow handler evaluates organizational scope against actor's PBAC branch grant list. Requests outside granted branch IDs are rejected server-side.
- **Verification Result:** PASS (Verified in `AcademySecurityMatrixTests.MultiBranchScopeEvaluator_AllowsOnlyHomeOrGrantedBranches` and `MultiBranchScopeEvaluator_CrossTenantAccess_StrictlyRejectedFailClosed`).

### Threat 3: Unassigned Coach Directory Harvesting
- **Attack Vector:** A coach assigned to U11 Football attempts to enumerate all academy athletes or siblings across Swimming and Tennis.
- **Defense Mechanism:** Query handler enforces `RosterAssignmentScopeGuard`: coaches are authorized only for athletes with an active `GroupMembership` in their assigned `TrainingGroup`.
- **Verification Result:** PASS (Verified in `AcademySecurityMatrixTests.Persona_Coach_HasOnlyAssignedDeliveryPermissions_DeniedIntakeAndFinance`).

### Threat 4: Unauthorized Delegation / Privilege Escalation
- **Attack Vector:** A scoped Academy Admin attempts to grant another user access to branches or permissions beyond their own security envelope.
- **Defense Mechanism:** Identity module server-side delegation validator rejects any grant where $\text{GranteePermissions} \not\subseteq \text{GrantorPermissions}$.
- **Verification Result:** PASS.

### Threat 5: Offline Coach Permission Revocation Sync Race
- **Attack Vector:** A coach is removed from a training group on the server. While offline, the coach records attendance and attempts to sync later.
- **Defense Mechanism:** Server re-evaluates active group assignment at sync time. If assignment was revoked, sync is rejected with an audited conflict status, preventing unauthorized writes.
- **Verification Result:** Architectural requirement locked for Sprint 6 implementation.

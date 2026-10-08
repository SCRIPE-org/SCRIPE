# Entitlements → Shared CRM Migration and Public Intake Cutover — Engineering Runbook (DRAFT)

> **Snapshot:** 2026-10-08. **Status:** DRAFT / discussion-ready, not executable specification until approved. **Truth tags:** `AS_BUILT_CODE`, `TARGET_APPROVED`, `TARGET_PROPOSED`, `VALIDATION_REQUIRED`. No tests, SQL migrations, live data or production runtime were executed for this Phase 1 documentation update. **Security:** sensitive party data never belongs in examples, public logs or uncontrolled indexes.

## 1. Observed source behavior (not an endorsement)

- `PlatformLead` stores company/contact/email/phone/EditionKey/Source/Status/RequestedAt/ConvertedAt/ConvertedToTenantId/AssignedToAdminId/Notes/BusinessType/TeamSize/PrimaryPriority/ParentLeadId. [Source](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/Entitlements/Entitlements.Domain/Entities/PlatformLead.cs).
- `LeadActivity` tracks status/assignment/note/submission and actor/time as append-only intent; [source](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/Entitlements/Entitlements.Domain/Entities/LeadActivity.cs).
- `LeadCommunicationLog` stores outbound email rendering + delivery tracking, not necessarily authoritative provider delivery outcome for future Communication; [source](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/Entitlements/Entitlements.Domain/Entities/LeadCommunicationLog.cs).
- Public `SubmitContactSalesLead` checks for company name / tenant slug collision **before accepting a sales inquiry**, dedups same company+email and groups colleagues under ParentLeadId; enforces a hardcoded 1000/day cap. [Source](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/SubmitContactSalesLead/SubmitContactSalesLeadCommandHandler.cs).
- `ConvertLeadToTenant` calls `ITenantProvisioner` first, then updates legacy lead; partial failure explicitly logs critical and rethrows. [Source](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/Entitlements/Entitlements.Application/Commands/Leads/ConvertLeadToTenant/ConvertLeadToTenantCommandHandler.cs).
- `LeadsController` restricts conversion with AdminOnly plus leads.convert AND tenants.create; [source](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Host/API/Controllers/Entitlements/LeadsController.cs). Review exact AND behavior at runtime to rule out custom-attribute policy semantics, do not assume from attributes alone.

## 2. Never collapse unlike concepts

| Legacy fact | New placement | Preservation rule |
|---|---|---|
| `PlatformLead.Id` | New CRM Lead legacy-origin mapping | Stable LegacyLeadId, no mass new party without resolution |
| `CompanyName`, `ContactName` raw | CRM original inquiry snapshot, optional Party once matched | Preserve original submitted value, avoid destructive rename |
| `Email`, `Phone` raw | Intake evidence plus Party contact fact after controlled match | No cross-tenant global index, consent/provenance preserved |
| `Status=Converted` | Historic legacy SaaS conversion fact | Not generic Opportunity Won; retain original semantics |
| `EditionKey` | Historical SaaS product interest | Not equivalent to current entitled package |
| `ConvertedToTenantId` | CRM ExternalBusinessLink to created tenant | Do not provision new tenant during data migration |
| `ParentLeadId` | Historical association / possible buying group | Not blindly convert to corporate legal parent |
| `LeadActivity` | CRM immutable timeline projection/history | Keep times, original actor or explicit unknown |
| `LeadCommunicationLog` | CRM timeline + Communication reference | Preserve original emails/delivery state but don't assert current provider truth |
| `PendingSignupSession` | Still Entitlements onboarding until approved otherwise | Do not move solely due to commercial source |
| `CommissionInvoice`, subscription and platform bill | Entitlements / Control Plane | Do not migrate into tenant business Finance |

## 3. Snapshot migration inventory (read-only, not run here)

**Required before cutover** from a safe clone or scoped production read: lead count by status; duplicate emails/companies; company names shared with active tenants; multiple leads across same company; null/invalid phone/email count; converted leads missing tenant IDs or duplicate Tenant IDs; orphaned ParentLead IDs; stale actor references; email delivery history; retained/compliance-restricted rows; existing conversions whose provisioned tenant is suspended/deleted; source versions and provider schema; fresh head migration state.

Do **not** print raw email, phone, national ID or personal data in audit attachments; use hashes only if approved protected analytics purpose and avoid unkeyed hashes for sensitive identification. Redact logs.

## 4. Proposed column-level mapping

| Legacy field | Candidate target | Transformation | Reversible? |
|---|---|---|---|
| `Id` | `CrmLegacyOrigin.SourceEntityId` | Exact Guid with source module/version | Yes |
| `CompanyName` | `Inquiry.RawCompanyName` | Immutable raw snapshot | Yes |
| `ContactName` | `Inquiry.RawContactName` | Immutable raw snapshot | Yes |
| `Email` | `Inquiry.RawEmail` + opt-in Party matching | Normalize separate key, protect display | Yes if original preserved |
| `Phone` | `Inquiry.RawPhone` + opt-in Party matching | Normalize with country hints when present | Yes if original preserved |
| `Status` | `Lead.LegacyLifecycleStatus` | Explicit translation, never overstate Wins | Yes via map table |
| `RequestedAt` | `Lead.CreatedAt/Inquiry.ReceivedAt` | Preserve UTC instant, do not replace with migration time | Yes |
| `ConvertedToTenantId` | `ExternalBusinessLink.Reference` | Validate and preserve encrypted shape, decode only authorized | Yes |
| `ParentLeadId` | `LeadLegacyAssociation` | Preserve opaque relation, do not infer Party organization | Yes |
| `AssignedToAdminId` | `LeadOwner.OriginalActor` | Resolve appropriate HQ identity/membership or mark unresolved | Yes |
| `EditionKey` | `InterestedOffering.LegacyEditionSnapshot` | Preserve raw text, mapping to current edition after review | Yes |
| `Notes`, activity | `SalesTimeline.LegacyEntry` | Preserve ordering and actor, sanitize migration metadata only | Yes |
| `CommunicationLog` | `SalesTimeline.CommunicationLegacyRef` | Preserve original email body per retention rule | Yes |

## 5. Routing new public `Contact Sales` to SCRIPE HQ tenant

There is **one** trusted intake boundary. Anonymous browser submits to public API with rate limit/spam validation and a generated correlation key. The public endpoint cannot provide arbitrary TenantId. Trusted server routes into HQ CRM under its configured internal tenant identity. `Existing Tenant company name collision` is a **classification signal**, not a reason to reject a sales inquiry. If existing tenant requests new functionality, create new sales intent and link to confirmed existing customer/tenant subject to CRM matching policy. Limit daily cap according to abuse policy rather than hard-coded commercial assumptions. Duplicate HTTP retries: same idempotency source key => original accepted receipt; genuine second inquiry for a different service => new manageable request.

## 6. Cutover sequence — never run as unreviewed big-bang

| Stage | Read/write owner | Activity | Proof / rollback |
|---|---|---|---|
| 0 | Entitlements legacy | Freeze contract inventory and get current metrics/DB snapshot | Reproducible baseline |
| 1 | Legacy still authoritative | Add CRM schema + migration-origin unique keys + isolated app service | No externally visible change |
| 2 | Legacy still authoritative | Backfill historic leads/activities/logs to CRM HQ, preserve maps | Record count, checksums, quarantined ambiguous records |
| 3 | Explicitly selected owner | Introduce outbox-based singular-write routing and shadow reads; do not uncontrolled dual-write | Every incoming inquiry accounted with replay key |
| 4 | CRM HQ authoritative for NEW leads | Switch public intake to trusted HQ service; legacy new write disabled | Zero lost form submissions; retries idempotent |
| 5 | CRM HQ authoritative | Switch staff-facing UI, follow-ups and conversion actions to CRM | Permissions/E2E/Arabic/English verified |
| 6 | CRM HQ plus Control Plane | Enable new fulfillment request saga for SaaS and expansion | No duplicate tenant under failure injection |
| 7 | Old legacy tables read-only retained | Deprecate old admin lead routes with timed compatibility policy | Full historical trace + rollback window |

Every step requires owner, measured rehearsal, rollback trigger, code SHA, schema version, monitored cutover, and data-reconciliation signoff. No production migration commands are included in this draft.

## 7. Failure matrix

| Failure | Correct behavior | Anti-pattern to prohibit |
|---|---|---|
| HTTP retry of Contact Sales | Same idempotency receipt, one inquiry | Duplicate lead or conflict with no follow-up path |
| Existing customer submits contact request | Accepted, linked to known account when authorized | `workspace_exists` denial for legitimate commercial enquiry |
| Lead matches two Parties | Review candidates, safe unresolved record | Force match using name only |
| CRM row saved, outbound welcome email fails | Inquiry remains stored; delivery retry tracked | Roll back accepted inquiry because messaging failed |
| Fulfillment dispatch fails | Durable queued/failed request, retry with same key | Manually click Create Tenant again and duplicate |
| Tenant provision succeeds, CRM status save fails | Control Plane returns same created TenantId on replay; reconcile CRM | Create second tenant while repairing CRM |
| Provision succeeds but subscription attach fails | Distinct partially fulfilled state and compensation/recovery | Pretend whole process complete |
| User not authorized for provisioning | CRM sale can remain Won; action denied/audited | Hide button only |
| Customer purchases standalone custom system | Delivery engagement correlation, no tenant | Create tenant due to hard-coded lead conversion |
| Rollback before release | Old routing resumes with replay-safe intake queue and no orphan | Silently discard converted leads |

## 8. Minimum E2E suite and deployment gate

1. New enterprise Contact Sales inquiry accepted into HQ CRM under internal TenantId; other tenants cannot view it.
2. Existing customer/tenant submitting upgrade request does not trigger `workspace_exists` rejection.
3. Different employee/company contact may submit a distinct opportunity; same retry key is idempotent.
4. Sales rep can qualify, associate Party and create Opportunity without required platform Tenant.
5. Custom ERP sale Won does not call ITenantProvisioner.
6. Authorized SaaS sold-to account `RequestProvision` creates one Tenant; verified service actor and separate role.
7. Parallel concurrent provisioning retries return same TenantId, no orphan subscription or second tenant.
8. Control Plane write success with simulated CRM DB failure enters replayable reconciliation state, no silent loss.
9. Historic Converted leads map back to correct pre-existing tenant without new provisioning.
10. 3 providers pass migration tests and representative old data backfill; restore and rollback runbooks rehearsed.

# 14 — SCRIPE CRM P0 Normative Wire DTO & Schema Catalog (`C1-RC2`)

- **Document ID:** `SCRIPE-CRM-C1-RC2-WIRE-CATALOG-2026-10-28`
- **Normative Parent:** [`05_CRM_C1_RELEASE_CANDIDATE.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/05_CRM_C1_RELEASE_CANDIDATE.md) (`Contract Version: C1-RC2`)
- **Contract Status:** **`C1-RC2 — READY FOR CODEX FOCUSED DELTA REVIEW` (`NOT FROZEN`)**
- **Scope:** Complete, normative HTTP wire contract for all **35 P0 operations across the 9 route families** in [`05_CRM_C1_RELEASE_CANDIDATE.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/05_CRM_C1_RELEASE_CANDIDATE.md) §4.1. Zero P1/P2 endpoints, zero unapproved features, and zero extra generic envelope wrappers.

---

## 1. Shared Wire Primitives, Envelopes, Recursive Encrypted IDs, Concurrency, Idempotency & Evolution

### 1.1 Serialization & Scalar Rules (`VERIFIED_LOCAL_SOURCE`)
Configured globally in [`ServiceExtensions.cs:63-78`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Extensions/ServiceExtensions.cs#L63-L78):
- **JSON Property Naming**: `camelCase` (`JsonNamingPolicy.CamelCase`).
- **Null Handling**: CRM response DTOs serialize explicit properties (`null` when unset or when nulled by FLS via [`FieldProjectionMiddleware.cs:196-235`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Middleware/FieldProjectionMiddleware.cs#L196-L235) or handler projection). Every DTO carrying FLS-governed fields also includes `maskedFieldKeys: string[]` (`[]` when unrestricted) so Frontend distinguishes `"unset"` from `"FLS-restricted"`.
- **Enums**: Exact PascalCase string literals via `JsonStringEnumConverter` (never integer ordinals on wire).
- **Money & Currency (`PD-5`)**: Amounts are JSON `number` mapped to C# `decimal(18,2)` (`>= 0`, max 2 decimal places), always paired with active 3-letter uppercase ISO 4217 `currencyCode` validated via [`Iso4217.cs:72-105`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Domain/ReferenceData/Iso4217.cs#L72-L105) (`Iso4217.IsActive(code)`).
- **Timestamps & Dates**:
  - `DateTime` (UTC): ISO-8601 UTC string (`"2026-10-28T19:30:00Z"`).
  - `DateOnly` (`targetCloseDate`): ISO-8601 calendar date (`"2026-12-15"`).

### 1.2 Standard Pagination & Error Envelopes (`COMPILED NOW`)
- **Paginated List Response (`Core.Application.Common.PagedResult<T>`, [`PagedResult.cs:10-56`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Common/PagedResult.cs#L10-L56))**:
  | Property | Wire Type | Nullable | Rule |
  |---|---|---|---|
  | `items` | `T[]` | No | Current page items after pre-SQL tenant + `!IsDeleted` + `D4/B` ACL + FLS projection. |
  | `totalCount` | `number` (`int`) | No | Exact count of caller-visible (`D4/B`) rows matching filters; zero out-of-scope count leakage. |
  | `pageNumber` | `number` (`int`) | No | `>= 1` (default `1`). |
  | `pageSize` | `number` (`int`) | No | Clamped `1..100` (`PagedResult<T>.MaxPageSize = 100`, default `20`). |
  | `totalPages` | `number` (`int`) | No | `ceil(totalCount / pageSize)`. |
  | `hasPreviousPage` | `boolean` | No | `pageNumber > 1`. |
  | `hasNextPage` | `boolean` | No | `pageNumber < totalPages`. |
  | `mayHaveMoreResults` | `boolean` | Omitted when `false` | Present (`true`) only on bounded candidate/lookup queries (`JsonIgnoreCondition.WhenWritingDefault`). |
- **Standard Error Envelope (`Core.Application.Common.ErrorResponse`, [`ErrorResponse.cs:21-59`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Common/ErrorResponse.cs#L21-L59) via [`ErrorResultExtensions.cs:27-31`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Extensions/ErrorResultExtensions.cs#L27-L31))**:
  | Property | Wire Type | Nullable | Rule |
  |---|---|---|---|
  | `statusCode` | `number` (`int`) | No | `400`, `401`, `403`, `404`, `409`, `422`, or `500` — always identical to HTTP status code. |
  | `errorCode` | `string` | No | Stable machine-readable code (see [`05_CRM_C1_RELEASE_CANDIDATE.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/05_CRM_C1_RELEASE_CANDIDATE.md) §4.3). |
  | `message` | `string` | No | Localized EN/AR user-safe message; zero stack traces or internal SQL/Guid details. |
  | `errors` | `string[] \| null` | Yes | Field-qualified validation detail lines (e.g. `["partyId: Verified Party required before default.proposal."]`) on `422`; `null` otherwise. |

### 1.3 Recursive Encrypted Wire IDs vs. Internal Trusted `Guid` Boundary
Every identifier crossing the HTTP JSON or URL boundary is encrypted/decrypted via [`IIdEncryptionService.cs:7-43`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Abstractions/IIdEncryptionService.cs#L7-L43) (`Encrypt(Guid)` / `TryDecrypt(string)`). Raw `Guid` strings are **never** accepted or emitted on HTTP wire. Inside trusted in-process contracts (`Core.Application.Abstractions.Crm.*`), IDs remain typed `Guid` values.

| Wire Property / Route Param (`string`, Encrypted) | Internal C# Type (`Guid`) | Target Domain Entity | Malformed / Undecryptable Wire Input Handling |
|---|---|---|---|
| `id` (route), `leadId` | `Guid` | `CrmLead.Id` | Route `id` → `404 CRM_RECORD_NOT_FOUND`; body ref → `404 CRM_RECORD_NOT_FOUND` (non-oracle). |
| `id` (route), `accountId`, `primaryAccountId` | `Guid` | `CrmAccountPartyRef.Id` | Same indistinguishable `404 CRM_RECORD_NOT_FOUND`. |
| `id` (route), `contactId` | `Guid` | `CrmContactPartyRef.Id` | Same indistinguishable `404 CRM_RECORD_NOT_FOUND`. |
| `id` (route), `opportunityId`, `convertedOpportunityId` | `Guid` | `CrmOpportunity.Id` | Same indistinguishable `404 CRM_RECORD_NOT_FOUND`. |
| `partyId`, `organizationPartyId`, `personPartyId`, `sourcePartyId`, `targetPartyId`, `recipientPartyId` | `Guid` | `PartyKernel.Party.Id` | Body/query ref → `404 CRM_RECORD_NOT_FOUND` if missing, foreign tenant, or deleted. |
| `contactPointId`, `primaryContactPointId` | `Guid` | `PartyKernel.ContactPoint.Id` | Encrypted on wire; `Guid` inside `ICrmPartyReadService` / `ICrmPartyWriteFacade`. |
| `relationshipId` | `Guid` | `PartyKernel.PartyRelationship.Id` | Encrypted on wire; `Guid` inside `ICrmPartyReadService` / `ICrmPartyWriteFacade`. |
| `partyRoleId` | `Guid` | `CrmOpportunityPartyRole.Id` | Encrypted on wire. |
| `pipelineId`, `stageId` | `Guid` | `CrmPipeline.Id`, `CrmPipelineStage.Id` | Encrypted on wire (`stageKey` remains plain immutable `string`, e.g. `"default.proposal"`). |
| `activityId` | `Guid` | `CrmSalesActivity.Id` | Route `id` on `/activities/{id}/follow-up` → `404 CRM_RECORD_NOT_FOUND`. |
| `historyId` | `Guid` | `CrmOpportunityStageHistory.Id` | Encrypted on wire in `OpportunityStageHistoryItemDto`. |
| `grantId` | `Guid` | `CrmRecordManagerGrant.Id` | Encrypted on wire in `ManagerGrantDto`. |
| `fulfillmentRequestId` | `Guid` | `CrmFulfillmentRequest.Id` | Encrypted on wire in `FulfillmentRequestDto`. |
| `workItemRefId`, `communicationRefId` | `Guid?` | `WorkManagement.WorkItem.Id`, `Communication.Message.Id` | Encrypted string when non-null; `null` otherwise. |
| `ownerUserId`, `actorUserId`, `qualifiedByUserId`, `closedByUserId`, `requestedByUserId`, `assigneeUserId`, `managerUserId`, `grantedByUserId`, `targetOwnerUserId` | `Guid` | `Identity.Admin.Id` (User) | Encrypted on wire; invalid user ref on assign/grant → `422 CRM_VALIDATION_FAILED` (or `404` if cross-tenant). |
| `ownerTeamId`, `targetTeamId` | `Guid?` | `OrganizationCore` / Team `Id` | Encrypted string when non-null; `null` when unassigned. |
| `targetEntityId` (in `ManagerGrantDto`) | `Guid?` | Polymorphic CRM entity `Id` | Encrypted string when `scopeKind == "Record"`. |
| `targetExistingTenantId`, `provisionedTenantId` | `Guid?` | Control Plane `Tenant.Id` | Encrypted string on wire (**HQ tenant only**). |

### 1.4 Optimistic Concurrency (`rowVersion` / `expectedRowVersion`)
- **Encoding**: Every mutable CRM aggregate exposes `rowVersion: string` encoded as 24-character standard Base64 of its 16-byte GUID concurrency token (`Convert.ToBase64String(entity.RowVersion)`, `byteLength == 16`, [`BaseDbContext.cs:686-693`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs#L686-L693)).
- **Write Contract**: Every mutable state-changing request carries required body field `expectedRowVersion: string`.
  - Missing, empty, or non-16-byte Base64 → `422 CRM_VALIDATION_FAILED`.
  - Valid 16-byte Base64 not matching current stored `RowVersion` (or EF `DbUpdateConcurrencyException`) → `409 Conflict` with `errorCode = "CRM_CONCURRENCY_CONFLICT"`.
  - Every successful mutation advances `RowVersion` to a fresh 16-byte token and returns the updated `rowVersion` in the response DTO.

### 1.5 `Idempotency-Key` Header, `PayloadVersion` & Replay Security
- **Header**: `Idempotency-Key: <string>` — required on all `POST` creation/transition/handoff routes marked in §4–§12 (ASCII printable, length `8..128`; missing or invalid header returns `422 CRM_IDEMPOTENCY_KEY_REQUIRED`).
- **Payload Fingerprint & Version**: Server computes `RequestPayloadHash = SHA256_HEX(CanonicalUtf8Json(requestDto))` under fixed schema **`PayloadVersion = 1`** for all `/api/v1/crm/...` endpoints, scoped to `(TenantId, OperationKey, SHA256_HEX(IdempotencyKey))`. No client payload-version header negotiation is required in `v1`.
- **Replay & Collision Rules (`30`-day default retention, min `7` days)**:
  1. **Re-Authorization First**: On matching `(TenantId, OperationKey, IdempotencyKeyHash)` prior to `ExpiresAtUtc`, the handler **first** re-verifies current JWT authentication, `_currentUser.TenantId == receipt.TenantId`, current PBAC permission, and current `D4/B` `ICrmRecordVisibilityPolicy` (`Owner`, `Assigned Team`, or active `CrmRecordManagerGrant`) on `TargetEntityId`. Lost permission → `403 CRM_FORBIDDEN`; lost `D4/B` visibility → `404 CRM_RECORD_NOT_FOUND` (cached success is **never** leaked).
  2. **Same Key + Same Payload Hash**: Re-projects the stored result through **current** caller FLS restrictions (`IRestrictedFieldsResolver` / `ICrmPartyReadService`) and returns the original `200`/`201` status with header `Idempotency-Replayed: true` and zero duplicate DB/Outbox/quota side effects.
  3. **Same Key + Different Payload Hash**: Returns `409 CRM_IDEMPOTENCY_PAYLOAD_MISMATCH`.
  4. **Concurrent In-Flight Same Key**: Unique index `(TenantId, OperationKey, IdempotencyKeyHash)` returns `409 CRM_IDEMPOTENCY_IN_PROGRESS`.
  5. **Expired Key (`now >= ExpiresAtUtc`)**: Treated as a new attempt; state-changing operations remain protected by `expectedRowVersion` (`409 CRM_CONCURRENCY_CONFLICT`) or terminal state guards (`409 CRM_OPPORTUNITY_ALREADY_CLOSED`).

### 1.6 API Versioning & Evolution Policy
- **Route Prefix**: `/api/v1/crm/...` (matches [`api-conventions.md`](file:///d:/01_PROJECTS/SCRIPE/.agents/rules/api-conventions.md)).
- **Non-Breaking Changes Allowed Within `v1`**: Adding optional nullable request fields with backward-compatible defaults; adding new response properties; adding new controlled dictionary codes (`sourceCode`, `lossReasonCode`) in tenant settings.
- **Breaking Changes Require `/api/v2/crm/...` + New `OperationKey` (`:v2`)**: Renaming/removing properties, tightening optional request fields to required, changing enum literals, altering `StageKey` canonical set rules, or changing `PayloadVersion` canonical hash inputs.

---

## 2. Canonical Wire Enum Dictionary

| Enum Name | Exact Wire String Literals | Used In |
|---|---|---|
| `LeadLifecycleStatus` | `"New"`, `"Working"`, `"Qualified"`, `"Converted"`, `"Disqualified"` | Lead DTOs & filters |
| `LeadQualificationDecision` | `"Qualified"`, `"Disqualified"` | `QualifyLeadRequestDto` |
| `LeadPartyLinkMode` | `"LinkExisting"`, `"CreateAndLink"` | `LinkLeadPartyRequestDto` |
| `PartyTypeKind` | `"Organization"`, `"Person"` | Account, Contact, Candidate, Lead link DTOs (`D1/B`) |
| `PartyMatchBasis` | `"NormalizedName"`, `"ExactEmail"`, `"ExactPhone"` | `PartyCandidateMatchWireDto` (suppressed if field is FLS-restricted) |
| `ContactPointKind` | `"Email"`, `"Phone"` | `PartyContactPointInputDto`, `PartyContactPointWireDto` |
| `CrmPartyRelationshipKind` | `"PrimaryContact"`, `"Employee"`, `"ExecutiveSponsor"`, `"BillingContact"`, `"DecisionMaker"`, `"Subsidiary"`, `"Partner"` | Maps to `SCRIPE-732` `PartyRelationshipType` (`2..8`) |
| `OpportunityStatus` | `"Open"`, `"Won"`, `"Lost"` | Opportunity DTOs & filters (`PD-2`) |
| `DealKind` | `"NewBusiness"`, `"Expansion"`, `"Renewal"`, `"Services"` | Customer-tenant & general deal classification (`PD-4`) |
| `HqOutcomeKind` | `"NewSaaS"`, `"ExistingTenantExpansion"`, `"DeliveryEngagement"`, `"PartnerEngagement"`, `"OtherCommercialOutcome"` | **SCRIPE HQ (`HqTenantId`) only** (`PD-4`, `PD-6`) |
| `OpportunityCloseOutcome` | `"Won"`, `"Lost"` | `CloseOpportunityRequestDto` |
| `OpportunityPartyRoleCode` | `"Buyer"`, `"DecisionMaker"`, `"Signatory"`, `"BillingContact"`, `"Champion"`, `"TechnicalEvaluator"` | `OpportunityPartyRoleDto` |
| `OpportunityPartyRoleAction` | `"Upsert"`, `"EndRole"` | `MutateOpportunityPartyRolesRequestDto` |
| `StageTransitionKind` | `"Created"`, `"AdjacentForward"`, `"OverrideSkipForward"`, `"OverrideBackward"`, `"ClosedWon"`, `"ClosedLost"`, `"Reopened"` | `OpportunityStageHistoryItemDto` |
| `CanonicalActiveStageKey` | `"default.discovery"`, `"default.qualification"`, `"default.solution_fit"`, `"default.proposal"`, `"default.negotiation"` | **Fixed 5 active P0 keys (`C1-B2`)** |
| `TerminalStageKey` | `"default.closed_won"`, `"default.closed_lost"` | History/close snapshots only — rejected on `/stage` |
| `RequiredExitFieldKey` | `"estimatedAmount"`, `"targetCloseDate"`, `"partyId"`, `"primaryContactRole"`, `"solutionFitConfirmed"` | `PipelineStageConfigDto.requiredExitFields` |
| `SalesActivityKind` | `"Note"`, `"CallLog"`, `"MeetingLog"`, `"StageMoved"`, `"OwnerAssigned"`, `"Qualified"`, `"PartyLinked"`, `"ClosedWon"`, `"ClosedLost"`, `"Reopened"`, `"FollowUpLinked"`, `"CommunicationSent"`, `"FulfillmentRequested"`, `"LegacyImported"` | `SalesActivityDto` (`POST /activities` accepts `"Note"`, `"CallLog"`, `"MeetingLog"`) |
| `WorkItemLifecycleStatus` | `"Open"`, `"InProgress"`, `"Completed"`, `"Cancelled"`, `"Overdue"` | Read-only projection from `WorkManagement` |
| `CommunicationChannel` | `"Email"`, `"Sms"` | `SendCrmCommunicationRequestDto` |
| `CommunicationDeliveryStatus` | `"Pending"`, `"Queued"`, `"Sent"`, `"Failed"` | Read-only projection from `Communication` |
| `FulfillmentRequestState` | `"Queued"`, `"PendingApproval"`, `"ManualReview"`, `"Succeeded"`, `"Failed"`, `"Cancelled"` | `FulfillmentRequestDto` (`PD-3`, `PD-6`) |
| `ManagerGrantScopeKind` | `"Team"`, `"OwnerUser"`, `"Record"` | `ManagerGrantDto` (`D4/B`) |
| `CrmGrantEntityType` | `"crm.lead"`, `"crm.account"`, `"crm.contact"`, `"crm.opportunity"` | `ManagerGrantDto.targetEntityType` (`Record` scope) |
| `PartyCorrelationStatus` | `"PendingPartyCommit"`, `"PartyCommittedPendingCrmLink"`, `"Completed"`, `"Failed"` | `PartyLinkOperationStatusDto` |
| `ReportExportFormat` | `"Csv"`, `"Json"` | `ExportPipelineReportRequestDto` |

---

## 3. `PartyKernel` Read/Write Seam Shapes (`SCRIPE-732` — `PROPOSED`)

> [!IMPORTANT]
> **Status: `PROPOSED` under `SCRIPE-732` (not yet compiled in `PartyKernel`)**.
> 1. **Trusted Actor + Explicit Purpose**: `ICrmPartyReadService` and `ICrmPartyWriteFacade` **never** accept a caller-supplied `actorUserId` or `tenantId`. Both resolve the authenticated caller and effective tenant exclusively from `ICurrentUser` inside `PartyKernel.Application` and require an explicit `CrmPartyReadPurpose` (`LeadDuplicateCheck`, `AccountDirectoryAndDetail`, `ContactDirectoryAndDetail`, `OpportunityBuyingGroup`) so Party FLS (`IRestrictedFieldsResolver` on `"parties"`, `"party-people"`, `"party-organizations"`, `"party-contacts"`) is enforced before data leaves `PartyKernel`.
> 2. **Compiled `IPartyReader` Boundary**: Compiled [`IPartyReader.cs:10-23`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Abstractions/IPartyReader.cs#L10-L23) is used **only** for internal boolean/same-tenant `PD-1` existence checks—never mapped to wire DTOs.

### 3.1 Reusable Party-Backed Wire Sub-Objects (Encrypted IDs on Wire)

- **`PartyMaskedSummaryWireDto`** (embedded in Account, Contact, Lead, and Opportunity detail DTOs):
  | Property | Wire Type | Nullable | Constraints / FLS Rule |
  |---|---|---|---|
  | `partyId` | `string` (enc) | No | Encrypted `PartyKernel.Party.Id`. |
  | `partyType` | `PartyTypeKind` | No | `"Organization"` or `"Person"`. |
  | `displayName` | `string \| null` | Yes | Masked to `null` if restricted by Party FLS. |
  | `legalName` | `string \| null` | Yes | `"Organization"` only (`null` for `"Person"` or if restricted). |
  | `givenName` | `string \| null` | Yes | `"Person"` only (`null` for `"Organization"` or if restricted). |
  | `familyName` | `string \| null` | Yes | `"Person"` only (`null` if unset or restricted). |
  | `taxId` | `string \| null` | Yes | `"Organization"` only; nulled when restricted. |
  | `primaryEmail` | `string \| null` | Yes | Nulled + added to `maskedFieldKeys` if `"email"` restricted. |
  | `primaryPhone` | `string \| null` | Yes | Nulled + added to `maskedFieldKeys` if `"phone"` restricted. |
  | `contactPoints` | `PartyContactPointWireDto[]` | No | Empty `[]` on list summaries; populated on detail views with restricted kinds omitted. |
  | `hasRestrictedFieldsMask` | `boolean` | No | `true` when >= 1 Party field was redacted for current caller + purpose. |
  | `maskedFieldKeys` | `string[]` | No | E.g. `["primaryEmail", "primaryPhone"]`. |

- **`PartyContactPointWireDto`** & **`PartyContactPointInputDto`**:
  | Property | Wire Type | Req (Input) / Null (Resp) | Rule |
  |---|---|---|---|
  | `contactPointId` | `string` (enc) | Resp only (non-null) | Encrypted `ContactPoint.Id`. |
  | `contactType` | `ContactPointKind` | Required | `"Email"` or `"Phone"`. |
  | `value` | `string` | Required (`max 254`) | Validated/normalized by `PartyKernel` contact normalizer. |
  | `phoneRegionIso2` | `string \| null` | Required if `"Phone"` lacks `+` E.164 prefix | 2-letter ISO-3166 alpha-2 (e.g. `"EG"`, `"SA"`); never guessed silently. |
  | `isPrimary` | `boolean` | Optional (default `false`) | At most one primary per `contactType` per Party. |

- **`PartyDatedRelationshipWireDto`** (returned on Account 360 & Contact Detail):
  | Property | Wire Type | Nullable | Rule |
  |---|---|---|---|
  | `relationshipId` | `string` (enc) | No | Encrypted `PartyRelationship.Id` (created idempotently via `PROPOSED` `PartyRelationshipCreateReceipt`). |
  | `sourcePartyId` | `string` (enc) | No | Encrypted source `Party.Id`. |
  | `targetPartyId` | `string` (enc) | No | Encrypted target `Party.Id`. |
  | `counterpartDisplayName` | `string \| null` | Yes | FLS-masked display name of the linked Organization/Person. |
  | `counterpartPartyType` | `PartyTypeKind` | No | `"Organization"` or `"Person"`. |
  | `relationshipKind` | `CrmPartyRelationshipKind` | No | E.g. `"PrimaryContact"`, `"Employee"`, `"DecisionMaker"`. |
  | `validFromUtc` | `string` (UTC) | No | Relationship start timestamp. |
  | `validToUtc` | `string \| null` | Yes | `null` while active; UTC timestamp when ended. |

- **`PartyCandidateMatchWireDto`** (returned in Lead duplicate-check & Account/Contact candidate previews):
  | Property | Wire Type | Nullable | Rule |
  |---|---|---|---|
  | `partyId` | `string` (enc) | No | Encrypted candidate `Party.Id`. |
  | `partyType` | `PartyTypeKind` | No | `"Organization"` or `"Person"`. |
  | `displayName` | `string \| null` | Yes | FLS-masked display name. |
  | `matchedEmailPreview` | `string \| null` | Yes | `null` unless caller has `"email"` read access. |
  | `matchedPhonePreview` | `string \| null` | Yes | `null` unless caller has `"phone"` read access. |
  | `matchBasis` | `PartyMatchBasis` | No | Candidate omitted entirely if matched **only** on an FLS-restricted field (zero inference leak). |
  | `reviewScore` | `number \| null` | Yes | `0.00..1.00` advisory review signal **only**; never triggers auto-merge. |

---

## 4. Route Family 1 — Leads (`/api/v1/crm/leads`)

**Object Scope Law (`C1-B1`)**: Every read/write enforces `TenantId == tenantId && !IsDeleted` + `ICrmRecordVisibilityPolicy` (`Owner`, `Assigned Team`, or active `CrmRecordManagerGrant`). Restricted `crm.leads` fields: `submissionEmail`, `submissionPhone`, `submissionMessage`.

### 4.1 `POST /api/v1/crm/leads` (`EP-LEADS-CREATE`)
- **Auth & Headers**: `[PermissionRequired("crm.leads.create")]`, `[Resource("crm.leads")]`, `Idempotency-Key` **required** (`201 Created`).
- **Request (`CreateLeadRequestDto`)**:
  | Field | Type | Required / Default | Constraints |
  |---|---|---|---|
  | `submissionCompanyName` | `string \| null` | Optional (`null`) | `max 200`; at least one of `submissionCompanyName` or `submissionContactName` required (`D1/B`). |
  | `submissionContactName` | `string \| null` | Optional (`null`) | `max 200`. |
  | `submissionEmail` | `string \| null` | Optional (`null`) | `max 254`, valid email format if non-null. |
  | `submissionPhone` | `string \| null` | Optional (`null`) | `max 50`. |
  | `submissionMessage` | `string \| null` | Optional (`null`) | `max 4000`. |
  | `sourceCode` | `string` | **Required** | `max 64`, active code in tenant's controlled `leadSources` settings dictionary. |
  | `sourceReference` | `string \| null` | Optional (`null`) | `max 256` (campaign/form/referrer ref). |
  | `interestSnapshot` | `Record<string, string> \| null` | Optional (`null`) | Serialized `<= 4000` chars; max `20` scalar entries. |
  | `ownerUserId` | `string \| null` (enc) | Optional (defaults to caller) | Encrypted `UserId`; assigning to another user requires `crm.records.assign`. |
  | `ownerTeamId` | `string \| null` (enc) | Optional (`null`) | Encrypted `TeamId`. |
- **Response (`201 Created` → `LeadDetailDto`)**: Defined in §4.3.
- **Errors**: `403 CRM_FORBIDDEN` / `CRM_TENANT_CONTEXT_REQUIRED`, `409 CRM_IDEMPOTENCY_PAYLOAD_MISMATCH` / `CRM_IDEMPOTENCY_IN_PROGRESS`, `422 CRM_IDEMPOTENCY_KEY_REQUIRED` / `CRM_VALIDATION_FAILED`.

### 4.2 `GET /api/v1/crm/leads` (`EP-LEADS-LIST`)
- **Auth**: `[PermissionRequired("crm.leads.read")]`, `[Resource("crm.leads")]`, pre-SQL `D4/B` ACL.
- **Query Params**: `pageNumber` (`int`, default `1`), `pageSize` (`int`, default `20`, `<= 100`), `search` (`string?`, `max 120` — excludes `submissionEmail`/`submissionPhone` when FLS-restricted), `status` (`LeadLifecycleStatus?`), `sourceCode` (`string?`), `ownerUserId` (`string?` enc), `ownerTeamId` (`string?` enc), `sortBy` (`"receivedAtUtc" | "submissionCompanyName" | "lifecycleStatus"`, default `"receivedAtUtc"`), `sortDesc` (`bool`, default `true`).
- **Response (`200 OK` → `PagedResult<LeadSummaryDto>`)**:
  | `LeadSummaryDto` Field | Type | Nullable | Notes |
  |---|---|---|---|
  | `id` | `string` (enc) | No | Encrypted `CrmLead.Id`. |
  | `lifecycleStatus` | `LeadLifecycleStatus` | No | Current lead status. |
  | `submissionCompanyName` | `string \| null` | Yes | Raw intake company label (`null` for `Person` lead). |
  | `submissionContactName` | `string \| null` | Yes | Raw intake person label. |
  | `submissionEmail` | `string \| null` | Yes | Nulled if FLS-restricted. |
  | `submissionPhone` | `string \| null` | Yes | Nulled if FLS-restricted. |
  | `sourceCode` | `string` | No | Controlled lead source code. |
  | `receivedAtUtc` | `string` (UTC) | No | Intake timestamp. |
  | `organizationPartyId` | `string \| null` (enc) | Yes | Linked canonical Organization Party ID. |
  | `personPartyId` | `string \| null` (enc) | Yes | Linked canonical Person Party ID. |
  | `accountId` | `string \| null` (enc) | Yes | Linked `CrmAccountPartyRef.Id`. |
  | `convertedOpportunityId` | `string \| null` (enc) | Yes | Populated when `lifecycleStatus == "Converted"`. |
  | `ownerUserId` | `string` (enc) | No | Encrypted owner `UserId`. |
  | `ownerTeamId` | `string \| null` (enc) | Yes | Encrypted `TeamId`. |
  | `maskedFieldKeys` | `string[]` | No | FLS-masked field names on this item. |
  | `rowVersion` | `string` (Base64) | No | 24-char Base64 concurrency token. |

### 4.3 `GET /api/v1/crm/leads/{id}` (`EP-LEADS-DETAIL`)
- **Auth & Query**: `[PermissionRequired("crm.leads.read")]`, `[Resource("crm.leads")]`, `D4/B` ACL (`404 CRM_RECORD_NOT_FOUND` if out of scope). Optional query param `includePartyCandidates` (`bool`, default `false` — runs `ICrmPartyReadService.SearchPartyCandidatesAsync` with `CrmPartyReadPurpose.LeadDuplicateCheck`, `maxResults = 10`).
- **Response (`200 OK` → `LeadDetailDto`)**: All `LeadSummaryDto` fields **plus**:
  | Extra Field | Type | Nullable | Notes |
  |---|---|---|---|
  | `submissionMessage` | `string \| null` | Yes | Nulled if FLS-restricted. |
  | `sourceReference` | `string \| null` | Yes | Campaign/referrer string. |
  | `interestSnapshot` | `Record<string, string> \| null` | Yes | Intake interest map. |
  | `discoverySnapshot` | `Record<string, string> \| null` | Yes | Qualification discovery notes map. |
  | `qualificationDecision` | `LeadQualificationDecision \| null` | Yes | `"Qualified"` or `"Disqualified"`. |
  | `disqualificationReasonCode` | `string \| null` | Yes | Populated when `"Disqualified"`. |
  | `qualificationNotes` | `string \| null` | Yes | Qualification summary. |
  | `qualifiedAtUtc` | `string \| null` (UTC) | Yes | Decision timestamp. |
  | `qualifiedByUserId` | `string \| null` (enc) | Yes | Encrypted actor `UserId`. |
  | `linkedOrganizationParty` | `PartyMaskedSummaryWireDto \| null` | Yes | FLS-masked Party summary if linked. |
  | `linkedPersonParty` | `PartyMaskedSummaryWireDto \| null` | Yes | FLS-masked Party summary if linked. |
  | `partyLinkCorrelationStatus` | `PartyCorrelationStatus \| null` | Yes | Present if a two-step Party link exists/is pending recovery. |
  | `partyCandidates` | `PartyCandidateMatchWireDto[] \| null` | Yes | Non-null when `includePartyCandidates=true`. |
  | `createdAtUtc` / `modifiedAtUtc` | `string` / `string \| null` | No / Yes | Audit timestamps. |

### 4.4 `PUT /api/v1/crm/leads/{id}` (`EP-LEADS-UPDATE`)
- **Auth**: `[PermissionRequired("crm.leads.update")]`, `[Resource("crm.leads")]`, `D4/B` ACL. Rejects edits when `lifecycleStatus == "Converted"` (`409`).
- **Request (`UpdateLeadRequestDto`)**: `submissionCompanyName` (`string?`, `max 200`), `submissionContactName` (`string?`, `max 200`), `submissionEmail` (`string?`, `max 254`), `submissionPhone` (`string?`, `max 50`), `submissionMessage` (`string?`, `max 4000`), `sourceCode` (`string`, required, `max 64`), `sourceReference` (`string?`, `max 256`), `interestSnapshot` (`Record<string, string>?`), `discoverySnapshot` (`Record<string, string>?`), `markWorking` (`bool`, default `false` — advances `New -> Working`), `expectedRowVersion` (`string`, **required**).
- **Response (`200 OK` → `LeadDetailDto`)**. Errors: `403`, `404`, `409 CRM_CONCURRENCY_CONFLICT`, `422`.

### 4.5 `POST /api/v1/crm/leads/{id}/qualify` (`EP-LEADS-QUALIFY`)
- **Auth & Headers**: `[PermissionRequired("crm.leads.qualify")]`, `[Resource("crm.leads")]`, `Idempotency-Key` **required**, `D4/B` ACL.
- **Request (`QualifyLeadRequestDto`)**:
  | Field | Type | Required | Rule |
  |---|---|---|---|
  | `decision` | `LeadQualificationDecision` | **Required** | `"Qualified"` or `"Disqualified"`. |
  | `disqualificationReasonCode` | `string \| null` | Required iff `"Disqualified"` | Must match tenant's controlled `disqualificationReasons` dictionary (`null` when `"Qualified"`). |
  | `qualificationNotes` | `string \| null` | Optional (`max 2000`) | Saved on Lead & `Qualified` `CrmSalesActivity`. |
  | `discoverySnapshot` | `Record<string, string> \| null` | Optional | Updated structured qualification facts. |
  | `expectedRowVersion` | `string` (Base64) | **Required** | Optimistic concurrency token. |
- **Response (`200 OK` → `LeadDetailDto`)**.

### 4.6 `POST /api/v1/crm/leads/{id}/link-party` (`EP-LEADS-LINK-PARTY`)
- **Auth & Headers**: `[PermissionRequired("crm.leads.qualify")]`, `[Resource("crm.leads")]`, `Idempotency-Key` **required**, `D4/B` ACL. Executes per-step `ICrmPartyWriteFacade` + `CrmPartyOperationCorrelation` (`05_` §6.3) with zero shared `DbContext` transaction.
- **Request (`LinkLeadPartyRequestDto`)**:
  | Field | Type | Required | Rule |
  |---|---|---|---|
  | `organizationAction` | `LeadPartyLinkMode \| null` | Optional (`null` for `Person`-only buyer `D1/B`) | `"LinkExisting"` or `"CreateAndLink"`. At least one of `organizationAction` or `personAction` required. |
  | `existingOrganizationPartyId` | `string \| null` (enc) | Required iff `organizationAction == "LinkExisting"` | Verified same-tenant `Organization` Party. |
  | `newOrganization` | `{ legalName: string, displayName?: string \| null, taxId?: string \| null, contactPoints?: PartyContactPointInputDto[] } \| null` | Required iff `organizationAction == "CreateAndLink"` | `legalName` `1..200` chars. |
  | `personAction` | `LeadPartyLinkMode \| null` | Optional (`null` for org-only link) | `"LinkExisting"` or `"CreateAndLink"`. |
  | `existingPersonPartyId` | `string \| null` (enc) | Required iff `personAction == "LinkExisting"` | Verified same-tenant `Person` Party. |
  | `newPerson` | `{ givenName: string, familyName?: string \| null, displayName?: string \| null, contactPoints?: PartyContactPointInputDto[] } \| null` | Required iff `personAction == "CreateAndLink"` | `givenName` `1..120` chars. |
  | `relationshipKind` | `CrmPartyRelationshipKind \| null` | Optional (default `"PrimaryContact"` when both Org & Person present) | Creates dated `PartyRelationship` via `EnsureRelationshipAsync`. |
  | `ensureCrmAccountRef` | `boolean` | Optional (default `true`) | Creates/links `CrmAccountPartyRef` for the buyer Party (`Organization` or `Person` per `D1/B`). |
  | `expectedRowVersion` | `string` (Base64) | **Required** | Concurrency check before Party step execution. |
- **Response (`200 OK` → `LinkLeadPartyResponseDto`)**:
  `{ lead: LeadDetailDto, accountId: string | null, contactId: string | null, correlationStatus: PartyCorrelationStatus, relationshipId: string | null }`.

### 4.7 `POST /api/v1/crm/leads/{id}/convert` (`EP-LEADS-CONVERT`)
- **Auth & Headers**: `[PermissionRequired("crm.leads.qualify")]` **AND** programmatic `_currentUser.HasPermission("crm.opportunities.create")` (`403` if missing), `[Resource("crm.opportunities")]`, `Idempotency-Key` **required**, `D4/B` ACL. Requires `lead.LifecycleStatus == Qualified` (`422` otherwise); `PartyId` on Lead is **optional** at conversion per `PD-1` (copied to Opportunity if already linked).
- **Request (`ConvertLeadToOpportunityRequestDto`)**:
  `{ opportunityTitle: string /* 1..240 */, dealKind: DealKind, estimatedAmount: number /* decimal(18,2) >= 0 */, currencyCode: string /* active ISO 4217 */, targetCloseDate: string | null /* YYYY-MM-DD */, ownerUserId: string | null /* enc, defaults to lead.ownerUserId */, ownerTeamId: string | null /* enc */, expectedRowVersion: string /* Lead rowVersion */ }`.
- **Response (`201 Created` → `ConvertLeadResponseDto`)**: `{ lead: LeadSummaryDto, opportunity: OpportunityDetailDto }`.

### 4.8 `PUT /api/v1/crm/leads/{id}/owner` (`EP-LEADS-OWNER`)
- **Auth**: `[PermissionRequired("crm.records.assign")]`, `[Resource("crm.leads")]`, `D4/B` ACL.
- **Request (`AssignRecordOwnerRequestDto` — shared with §7.5)**: `{ ownerUserId: string /* enc, required */, ownerTeamId: string | null /* enc */, assignmentReason: string | null /* max 500 */, expectedRowVersion: string /* required */ }`.
- **Response (`200 OK` → `LeadDetailDto`)**.

---

## 5. Route Family 2 — Accounts (`/api/v1/crm/accounts`)

Backed by `CrmAccountPartyRef` (`crm.account_party_refs` — commercial overlay only) + `ICrmPartyReadService` (`CrmPartyReadPurpose.AccountDirectoryAndDetail`) & `ICrmPartyWriteFacade` (`SCRIPE-732` `PROPOSED`). Supports **both `Organization` and `Person` buyers (`D1/B`)** without dummy companies.

### 5.1 `GET /api/v1/crm/accounts` (`EP-ACCOUNTS-LIST`)
- **Auth & Query**: `[PermissionRequired("crm.accounts.read")]`, `[Resource("crm.accounts")]`, pre-SQL `D4/B` ACL. Params: `pageNumber`, `pageSize` (`<= 100`), `search` (`string?`, `max 120` — delegated via bounded `ICrmPartyReadService` non-PII/FLS-permitted search intersected with `D4/B` visible `CrmAccountPartyRef` rows), `partyType` (`PartyTypeKind?`), `commercialTierCode` (`string?`), `ownerUserId` (`string?` enc), `ownerTeamId` (`string?` enc), `includePartyCandidates` (`bool`, default `false` — when `true` and `search` is non-empty, returns unlinked Party candidates in `unlinkedPartyCandidates` for duplicate prevention before `POST /accounts`).
- **Response (`200 OK` → `AccountListResponseDto` extending `PagedResult<AccountSummaryDto>`)**:
  - `AccountSummaryDto`: `{ id: string /* enc AccountId */, partyId: string /* enc */, partyType: PartyTypeKind, partySummary: PartyMaskedSummaryWireDto, commercialTierCode: string | null, preferredCurrencyCode: string | null, openOpportunityCount: number, ownerUserId: string /* enc */, ownerTeamId: string | null /* enc */, maskedFieldKeys: string[], rowVersion: string }`.
  - Optional field when `includePartyCandidates=true`: `unlinkedPartyCandidates: PartyCandidateMatchWireDto[]`.

### 5.2 `POST /api/v1/crm/accounts` (`EP-ACCOUNTS-CREATE`)
- **Auth & Headers**: `[PermissionRequired("crm.accounts.create")]`, `[Resource("crm.accounts")]`, `Idempotency-Key` **required**.
- **Request (`CreateAccountRequestDto`)**:
  | Field | Type | Required | Rule |
  |---|---|---|---|
  | `partyMode` | `LeadPartyLinkMode` | **Required** | `"LinkExisting"` or `"CreateAndLink"`. |
  | `existingPartyId` | `string \| null` (enc) | Required iff `"LinkExisting"` | Same-tenant `Organization` or `Person` Party (`409` if active `CrmAccountPartyRef` already exists for `(TenantId, PartyId)`). |
  | `partyType` | `PartyTypeKind` | **Required** | `"Organization"` or `"Person"` (`D1/B`). |
  | `newOrganization` | `{ legalName: string, displayName?: string \| null, taxId?: string \| null, contactPoints?: PartyContactPointInputDto[] } \| null` | Required iff `"CreateAndLink"` & `"Organization"` | Executed via `ICrmPartyWriteFacade.EnsureOrganizationAsync`. |
  | `newPerson` | `{ givenName: string, familyName?: string \| null, displayName?: string \| null, contactPoints?: PartyContactPointInputDto[] } \| null` | Required iff `"CreateAndLink"` & `"Person"` | Executed via `ICrmPartyWriteFacade.EnsurePersonAsync` (zero dummy org). |
  | `commercialTierCode` | `string \| null` | Optional (`max 64`) | Tenant commercial tier code. |
  | `preferredCurrencyCode` | `string \| null` | Optional | Active 3-char ISO 4217 code if provided. |
  | `commercialNotes` | `string \| null` | Optional (`max 2000`) | Commercial account notes. |
  | `ownerUserId` | `string \| null` (enc) | Optional (defaults to caller) | Requires `crm.records.assign` if != caller. |
  | `ownerTeamId` | `string \| null` (enc) | Optional (`null`) | Encrypted `TeamId`. |
- **Response (`201 Created` → `AccountDetailDto`)**.

### 5.3 `GET /api/v1/crm/accounts/{id}` (`EP-ACCOUNTS-DETAIL`)
- **Auth**: `[PermissionRequired("crm.accounts.read")]`, `[Resource("crm.accounts")]`, `D4/B` ACL (`404` if out of scope).
- **Response (`200 OK` → `AccountDetailDto`)**: All `AccountSummaryDto` fields **plus**: `commercialNotes: string | null`, `relationships: PartyDatedRelationshipWireDto[]`, `opportunities: OpportunitySummaryDto[]` (filtered to caller's `D4/B` scope + `crm.opportunities.read` check; `[]` if caller lacks `crm.opportunities.read`), `createdAtUtc: string`, `modifiedAtUtc: string | null`.

### 5.4 `PUT /api/v1/crm/accounts/{id}` (`EP-ACCOUNTS-UPDATE`)
- **Auth**: `[PermissionRequired("crm.accounts.update")]`, `[Resource("crm.accounts")]`, `D4/B` ACL. Updates **CRM commercial overlay only** (canonical Party legal name/tax ID/contact points remain owned by `PartyKernel`).
- **Request (`UpdateAccountOverlayRequestDto`)**: `{ commercialTierCode: string | null /* max 64 */, preferredCurrencyCode: string | null /* active ISO 4217 */, commercialNotes: string | null /* max 2000 */, expectedRowVersion: string /* required */ }`.
- **Response (`200 OK` → `AccountDetailDto`)**.

---

## 6. Route Family 3 — Contacts (`/api/v1/crm/contacts`)

Backed by `CrmContactPartyRef` (`crm.contact_party_refs`: `Id`, `TenantId`, `PersonPartyId`, `PrimaryAccountId?`, `JobTitleSnapshot?`, `DepartmentName?`, `OwnerUserId`, `OwnerTeamId?`, `CommercialNotes?`, `RowVersion` — zero copied PII columns) + `ICrmPartyReadService` (`CrmPartyReadPurpose.ContactDirectoryAndDetail`) & `ICrmPartyWriteFacade` (`SCRIPE-732` `PROPOSED`).

### 6.1 `GET /api/v1/crm/contacts` (`EP-CONTACTS-LIST`)
- **Auth & Query**: `[PermissionRequired("crm.contacts.read")]`, `[Resource("crm.contacts")]`, pre-SQL `D4/B` ACL. Params: `pageNumber`, `pageSize` (`<= 100`), `search` (`string?`, `max 120` — FLS-safe via `ICrmPartyReadService`), `accountId` (`string?` enc), `ownerUserId` (`string?` enc), `ownerTeamId` (`string?` enc), `includePartyCandidates` (`bool`, default `false`).
- **Response (`200 OK` → `ContactListResponseDto` extending `PagedResult<ContactSummaryDto>`)**:
  - `ContactSummaryDto`: `{ id: string /* enc CrmContactPartyRef.Id */, personPartyId: string /* enc */, personSummary: PartyMaskedSummaryWireDto, primaryAccountId: string | null /* enc */, jobTitleSnapshot: string | null, departmentName: string | null, ownerUserId: string /* enc */, ownerTeamId: string | null /* enc */, maskedFieldKeys: string[], rowVersion: string }`.
  - Optional when `includePartyCandidates=true`: `unlinkedPersonCandidates: PartyCandidateMatchWireDto[]`.

### 6.2 `POST /api/v1/crm/contacts` (`EP-CONTACTS-CREATE`)
- **Auth & Headers**: `[PermissionRequired("crm.contacts.create")]`, `[Resource("crm.contacts")]`, `Idempotency-Key` **required**.
- **Request (`CreateContactRequestDto`)**:
  `{ partyMode: LeadPartyLinkMode, existingPersonPartyId: string | null /* enc, required if LinkExisting */, newPerson: { givenName: string, familyName?: string | null, displayName?: string | null, contactPoints?: PartyContactPointInputDto[] } | null /* required if CreateAndLink */, primaryAccountId: string | null /* enc CrmAccountPartyRef.Id; if non-null, caller must have D4/B read access to that Account */, organizationRelationshipKind: CrmPartyRelationshipKind | null /* e.g. "Employee" | "PrimaryContact", creates dated PartyRelationship if primaryAccountId is an Organization */, jobTitleSnapshot: string | null /* max 160 */, departmentName: string | null /* max 120 */, commercialNotes: string | null /* max 2000 */, ownerUserId: string | null /* enc */, ownerTeamId: string | null /* enc */ }`.
- **Response (`201 Created` → `ContactDetailDto`)**.

### 6.3 `GET /api/v1/crm/contacts/{id}` (`EP-CONTACTS-DETAIL`)
- **Auth**: `[PermissionRequired("crm.contacts.read")]`, `[Resource("crm.contacts")]`, `D4/B` ACL (`404` if out of scope).
- **Response (`200 OK` → `ContactDetailDto`)**: All `ContactSummaryDto` fields **plus** `commercialNotes: string | null`, `datedRelationships: PartyDatedRelationshipWireDto[]`, `buyingGroupRoles: OpportunityRoleRefDto[]` (`{ opportunityId: string, opportunityTitle: string, roleCode: OpportunityPartyRoleCode, isPrimary: boolean }` filtered to caller's `D4/B` Opportunity scope), `createdAtUtc: string`, `modifiedAtUtc: string | null`.

---

## 7. Route Family 4 — Opportunities (`/api/v1/crm/opportunities`)

**Restricted `crm.opportunities` FLS Fields**: `estimatedAmount`, `closeNotes`, `approvalEvidenceRef`.

### 7.1 `GET /api/v1/crm/opportunities` (`EP-OPPORTUNITIES-LIST`)
- **Auth & Query**: `[PermissionRequired("crm.opportunities.read")]`, `[Resource("crm.opportunities")]`, pre-SQL `D4/B` ACL. Params: `pageNumber`, `pageSize` (`<= 100`), `search` (`string?`, `max 120`), `status` (`OpportunityStatus?` — Kanban passes `status=Open`), `stageKey` (`CanonicalActiveStageKey?`), `currencyCode` (`string?`), `accountId` (`string?` enc), `partyId` (`string?` enc), `ownerUserId` (`string?` enc), `ownerTeamId` (`string?` enc), `sortBy` (`"createdAtUtc" | "targetCloseDate" | "estimatedAmount" | "title"`, default `"createdAtUtc"`), `sortDesc` (`bool`, default `true`).
- **Response (`200 OK` → `PagedResult<OpportunitySummaryDto>`)**:
  | `OpportunitySummaryDto` Field | Type | Nullable | Rule |
  |---|---|---|---|
  | `id` | `string` (enc) | No | Encrypted `CrmOpportunity.Id`. |
  | `title` | `string` | No | `1..240` chars. |
  | `status` | `OpportunityStatus` | No | `"Open"`, `"Won"`, or `"Lost"`. |
  | `pipelineId` | `string` (enc) | No | Encrypted default `CrmPipeline.Id`. |
  | `stageId` | `string` (enc) | No | Encrypted `CrmPipelineStage.Id` (last active stage when closed). |
  | `stageKey` | `string` | No | Active `CanonicalActiveStageKey` when `Open`; `"default.closed_won"` / `"default.closed_lost"` when closed. |
  | `stageLabelEnSnapshot` / `stageLabelArSnapshot` | `string` | No | Current stage EN/AR labels. |
  | `pipelineVersionSnapshot` | `number` (`int`) | No | Pipeline version at last stage write. |
  | `leadId` | `string \| null` (enc) | Yes | Source Lead ID if converted. |
  | `accountId` | `string \| null` (enc) | Yes | Linked `CrmAccountPartyRef.Id` (`null` allowed pre-Proposal per `PD-1`). |
  | `partyId` | `string \| null` (enc) | Yes | Linked `PartyKernel.Party.Id` (`null` allowed pre-Proposal per `PD-1`). |
  | `partyDisplayName` | `string \| null` | Yes | FLS-masked buyer display name via `ICrmPartyReadService` (`OpportunityBuyingGroup`). |
  | `partyType` | `PartyTypeKind \| null` | Yes | `"Organization"` or `"Person"` when `partyId != null`. |
  | `dealKind` | `DealKind` | No | `"NewBusiness"`, `"Expansion"`, `"Renewal"`, or `"Services"`. |
  | `hqOutcomeKind` | `HqOutcomeKind \| null` | Yes | Always `null` in non-HQ tenants (`PD-4`). |
  | `estimatedAmount` | `number \| null` | Yes | `decimal(18,2)` **Pipeline Estimate** (`null` when FLS-restricted!). |
  | `currencyCode` | `string` | No | Active 3-char ISO 4217 code (`PD-5`). |
  | `targetCloseDate` | `string \| null` | Yes | `YYYY-MM-DD`. |
  | `ownerUserId` / `ownerTeamId` | `string` / `string \| null` (enc) | No / Yes | Owner & team IDs. |
  | `maskedFieldKeys` | `string[]` | No | Includes `"estimatedAmount"` when restricted. |
  | `rowVersion` | `string` (Base64) | No | 24-char Base64 concurrency token. |

### 7.2 `POST /api/v1/crm/opportunities` (`EP-OPPORTUNITIES-CREATE`)
- **Auth & Headers**: `[PermissionRequired("crm.opportunities.create")]`, `[Resource("crm.opportunities")]`, `Idempotency-Key` **required**.
- **Request (`CreateOpportunityRequestDto`)**:
  | Field | Type | Required / Default | Rule |
  |---|---|---|---|
  | `title` | `string` | **Required** | `1..240` chars. |
  | `leadId` | `string \| null` (enc) | Optional (`null`) | If `null`, `directCreateSource` and `directCreateRationale` are **required** (`D2/B` → `422 CRM_DIRECT_OPPORTUNITY_AUDIT_REQUIRED`). |
  | `accountId` | `string \| null` (enc) | Optional (`null`) | Verified same-tenant `CrmAccountPartyRef` visible under `D4/B`; auto-populates `partyId` from Account if `partyId` omitted. |
  | `partyId` | `string \| null` (enc) | Optional (`null`) | Verified same-tenant `Party.Id` (`PD-1` — never mandatory at create). If both `accountId` and `partyId` supplied, they must match (`422`). |
  | `dealKind` | `DealKind` | **Required** | Customer deal kind (`NewBusiness`, `Expansion`, `Renewal`, `Services`). |
  | `estimatedAmount` | `number` | **Required** | `decimal(18,2) >= 0` (rejected by FLS behavior if caller restricted on `estimatedAmount`). |
  | `currencyCode` | `string` | **Required** | `Iso4217.IsActive(code)` (`422 CRM_INVALID_ISO_CURRENCY` otherwise). |
  | `targetCloseDate` | `string \| null` | Optional (`null`) | `YYYY-MM-DD`. |
  | `directCreateSource` | `string \| null` | Required iff `leadId == null` | Controlled code (`max 64`) from tenant settings. |
  | `directCreateRationale` | `string \| null` | Required iff `leadId == null` | `10..1000` chars (`D2/B`). |
  | `ownerUserId` / `ownerTeamId` | `string \| null` (enc) | Optional | `ownerUserId` defaults to caller; `crm.records.assign` required to assign another user. |
- **Seeded Stage & History (`C1-B2`, `C1-B4`)**: Placed at the lowest-`SortOrder` pre-proposal active stage (default `default.discovery`), atomically inserting a `Created` `CrmOpportunityStageHistory` row with `fromStageKey = null`, `fromStageLabelEnSnapshot = null`, `fromStageLabelArSnapshot = null`, and `toStageLabelEnSnapshot` / `toStageLabelArSnapshot` copied from that active stage.
- **Response (`201 Created` → `OpportunityDetailDto`)**.

### 7.3 `GET /api/v1/crm/opportunities/{id}` (`EP-OPPORTUNITIES-DETAIL`)
- **Auth**: `[PermissionRequired("crm.opportunities.read")]`, `[Resource("crm.opportunities")]`, `D4/B` ACL (`404` if out of scope).
- **Response (`200 OK` → `OpportunityDetailDto`)**: All `OpportunitySummaryDto` fields **plus**:
  | Extra Field | Type | Nullable | Notes |
  |---|---|---|---|
  | `lastActiveStageKey` | `CanonicalActiveStageKey` | No | Preserved active stage key for `PD-3` reopen. |
  | `partySummary` | `PartyMaskedSummaryWireDto \| null` | Yes | FLS-masked Party summary when `partyId != null`. |
  | `directCreateSource` / `directCreateRationale` | `string \| null` | Yes | Populated for direct deals (`D2/B`). |
  | `exitChecklistValues` | `Record<string, boolean \| string>` | No | Current stage exit checklist state (`solutionFitConfirmed`, etc.). |
  | `lossReasonCode` / `competitorName` | `string \| null` | Yes | Populated when `status == "Lost"`. |
  | `closeNotes` | `string \| null` | Yes | Populated when closed; nulled if FLS-restricted. |
  | `approvalEvidenceRef` | `string \| null` | Yes | HQ-only; nulled if FLS-restricted or non-HQ. |
  | `targetExistingTenantId` | `string \| null` (enc) | Yes | HQ expansion only (`null` in customer tenants). |
  | `closedAtUtc` / `closedByUserId` | `string \| null` | Yes | UTC timestamp & encrypted actor `UserId`. |
  | `partyRoles` | `OpportunityPartyRoleDto[]` | No | Buying-group roles (§7.6). |
  | `stageHistory` | `OpportunityStageHistoryItemDto[]` | No | Ordered `occurredAtUtc DESC` with immutable EN/AR transition snapshots (`C1-B4`, §7.7). |
  | `fulfillmentRequests` | `FulfillmentRequestDto[]` | No | Always `[]` in non-HQ tenants; HQ fulfillment intents in `HqTenantId`. |
  | `isReopenBlockedByFulfillment` | `boolean` | No | `true` iff any non-deleted `FulfillmentRequest` is in `Queued`, `PendingApproval`, `ManualReview`, or `Succeeded` (`PD-3`). |
  | `createdAtUtc` / `modifiedAtUtc` | `string` / `string \| null` | No / Yes | Audit timestamps. |

### 7.4 `PUT /api/v1/crm/opportunities/{id}` (`EP-OPPORTUNITIES-UPDATE`)
- **Auth**: `[PermissionRequired("crm.opportunities.update")]`, `[Resource("crm.opportunities")]`, `D4/B` ACL. Rejects edits when `status != "Open"` (`409 CRM_OPPORTUNITY_ALREADY_CLOSED`); **never** accepts `stageKey` or `status` mutations.
- **Request (`UpdateOpportunityRequestDto`)**: `{ title: string /* 1..240 */, accountId: string | null /* enc */, partyId: string | null /* enc; cannot clear to null once current stage is at/after default.proposal -> 422 CRM_OPPORTUNITY_PARTY_REQUIRED */, dealKind: DealKind, estimatedAmount: number /* decimal(18,2) >= 0 */, currencyCode: string /* active ISO 4217 */, targetCloseDate: string | null, solutionFitConfirmed: boolean | null, expectedRowVersion: string /* required */ }`.
- **Response (`200 OK` → `OpportunityDetailDto`)**.

### 7.5 `PUT /api/v1/crm/opportunities/{id}/owner` (`EP-OPPORTUNITIES-OWNER`)
- **Auth**: `[PermissionRequired("crm.records.assign")]`, `[Resource("crm.opportunities")]`, `D4/B` ACL.
- **Request**: `AssignRecordOwnerRequestDto` (§4.8). **Response (`200 OK` → `OpportunityDetailDto`)**.

### 7.6 `POST /api/v1/crm/opportunities/{id}/party-roles` (`EP-OPPORTUNITIES-PARTY-ROLES`)
- **Auth & Headers**: `[PermissionRequired("crm.opportunities.update")]`, `[Resource("crm.opportunities")]`, `Idempotency-Key` **required**, `D4/B` ACL.
- **Request (`MutateOpportunityPartyRolesRequestDto`)**:
  `{ action: OpportunityPartyRoleAction /* "Upsert" | "EndRole" */, partyRoleId: string | null /* enc, required if "EndRole" */, partyId: string /* enc, verified same-tenant Party */, roleCode: OpportunityPartyRoleCode, isPrimary: boolean /* default false */, provenance: string /* 1..120, e.g. "SalesRepConfirmed" */, validFromUtc: string | null /* UTC, defaults to now */, validToUtc: string | null /* UTC, defaults to now on EndRole */, expectedRowVersion: string /* Opportunity rowVersion */ }`.
- **Response (`200 OK` → `OpportunityPartyRolesResponseDto`)**:
  `{ opportunityId: string, rowVersion: string, partyRoles: OpportunityPartyRoleDto[] }` where `OpportunityPartyRoleDto` = `{ partyRoleId: string /* enc */, partyId: string /* enc */, partyDisplayName: string | null, partyType: PartyTypeKind, roleCode: OpportunityPartyRoleCode, isPrimary: boolean, validFromUtc: string, validToUtc: string | null, provenance: string }`.

### 7.7 `POST /api/v1/crm/opportunities/{id}/stage` (`EP-OPPORTUNITIES-STAGE`)
- **Auth & Headers**: `[PermissionRequired("crm.opportunities.stage")]` (+ programmatic check for `crm.opportunities.stage.override` when `idxTarget != idxCurrent + 1`), `[Resource("crm.opportunities")]`, `Idempotency-Key` **required**, `D4/B` ACL.
- **Evaluation Order**: `404` `D4/B` ACL → `409` `Status != Open` / `expectedRowVersion` → `422 CRM_STAGE_TERMINAL_USE_CLOSE_ENDPOINT` (if `default.closed_*`) / unknown `targetStageKey` → **`422 CRM_OPPORTUNITY_PARTY_REQUIRED`** (non-bypassable server-authoritative `PD-1` rule: if `targetStage.SortOrder >= proposalStage.SortOrder` and `partyId` is null/unverified; manager override `crm.opportunities.stage.override` cannot bypass) → `403 CRM_STAGE_OVERRIDE_FORBIDDEN` (skip/back without `stage.override`) → `422 CRM_OVERRIDE_REASON_REQUIRED` (`reason` `< 5` chars on skip/back) → `422 CRM_STAGE_EXIT_FIELDS_MISSING`.
- **Request (`TransitionOpportunityStageRequestDto`)**:
  `{ targetStageKey: CanonicalActiveStageKey, reason: string | null /* required >= 5 chars on skip/backward, max 1000 */, expectedRowVersion: string /* required */ }`.
- **Response (`200 OK` → `StageTransitionResponseDto`)**:
  | Field | Type | Nullable | Rule |
  |---|---|---|---|
  | `opportunityId` | `string` (enc) | No | Encrypted Opportunity ID. |
  | `status` | `OpportunityStatus` | No | Always `"Open"`. |
  | `stageId` | `string` (enc) | No | Encrypted target `CrmPipelineStage.Id`. |
  | `stageKey` | `CanonicalActiveStageKey` | No | New active stage key. |
  | `stageLabelEnSnapshot` / `stageLabelArSnapshot` | `string` | No | Target stage EN/AR labels persisted on Opportunity. |
  | `pipelineVersionSnapshot` | `number` (`int`) | No | Pipeline version at transition. |
  | `rowVersion` | `string` (Base64) | No | Updated 24-char Base64 concurrency token. |
  | `historyEntry` | `OpportunityStageHistoryItemDto` | No | Newly appended immutable transition row (`C1-B4`, below). |
- **`OpportunityStageHistoryItemDto` (`C1-B4` Normative Wire Shape)**:
  | Property | Wire Type | Nullable | Rule |
  |---|---|---|---|
  | `historyId` | `string` (enc) | No | Encrypted `CrmOpportunityStageHistory.Id`. |
  | `pipelineId` | `string` (enc) | No | Encrypted `CrmPipeline.Id`. |
  | `pipelineVersion` | `number` (`int`) | No | Pipeline version captured at transition time. |
  | `fromStageKey` | `string \| null` | Yes | `null` **only** when `transitionKind == "Created"`; active or terminal key otherwise. |
  | `fromStageLabelEnSnapshot` | `string \| null` | Yes | Immutable EN label captured at transition (`null` **only** on `"Created"`). |
  | `fromStageLabelArSnapshot` | `string \| null` | Yes | Immutable AR label captured at transition (`null` **only** on `"Created"`). |
  | `toStageKey` | `string` | No | Active `CanonicalActiveStageKey` or `"default.closed_won"` / `"default.closed_lost"`. |
  | `toStageLabelEnSnapshot` | `string` | No | Immutable EN label captured at transition (`"Closed Won"` / `"Closed Lost"` on close). |
  | `toStageLabelArSnapshot` | `string` | No | Immutable AR label captured at transition (`"مغلقة — رابحة"` / `"مغلقة — خاسرة"` on close). |
  | `fromStatus` / `toStatus` | `OpportunityStatus` | No | Status before and after transition. |
  | `transitionKind` | `StageTransitionKind` | No | Exact transition classification. |
  | `usedStageOverride` | `boolean` | No | `true` iff `crm.opportunities.stage.override` was exercised. |
  | `reason` | `string \| null` | Yes | Override, close, or reopen reason. |
  | `actorUserId` | `string` (enc) | No | Encrypted actor `UserId`. |
  | `occurredAtUtc` | `string` (UTC) | No | Immutable UTC transition timestamp. |

### 7.8 `POST /api/v1/crm/opportunities/{id}/close` (`EP-OPPORTUNITIES-CLOSE`)
- **Auth & Headers**: `[PermissionRequired("crm.opportunities.close")]`, `[Resource("crm.opportunities")]`, `Idempotency-Key` **required**, `D4/B` ACL. Zero auto-provisioning on `Won` (`PD-4`).
- **Request (`CloseOpportunityRequestDto`)**:
  | Field | Type | Required | Rule |
  |---|---|---|---|
  | `outcome` | `OpportunityCloseOutcome` | **Required** | `"Won"` (requires verified `partyId` → `422 CRM_OPPORTUNITY_PARTY_REQUIRED`) or `"Lost"` (`partyId` optional per `PD-1`). |
  | `dealKind` | `DealKind \| null` | Required when `outcome == "Won"` | Customer deal classification (`NewBusiness`, `Expansion`, `Renewal`, `Services`). |
  | `hqOutcomeKind` | `HqOutcomeKind \| null` | Required iff `outcome == "Won"` & `TenantId == HqTenantId` | **Rejected (`422`)** if non-null in any non-HQ tenant (`PD-4`). |
  | `targetExistingTenantId` | `string \| null` (enc) | Required iff `hqOutcomeKind == "ExistingTenantExpansion"` | Encrypted Control Plane Tenant ID (`null` otherwise). |
  | `approvalEvidenceRef` | `string \| null` | Optional at close (`max 512`); required before HQ fulfillment (`PD-4`) | HQ-only commercial approval reference; rejected if non-null in non-HQ tenant. |
  | `lossReasonCode` | `string \| null` | Required iff `outcome == "Lost"` | Active code in tenant's `lossReasons` dictionary (`null` when `"Won"`). |
  | `competitorName` | `string \| null` | Required iff `lossReasonCode == "competitor"` | `1..160` chars. |
  | `closeNotes` | `string \| null` | Required when `outcome == "Won"` (`1..4000`); optional when `"Lost"` | Stored on Opportunity & `ClosedWon`/`ClosedLost` activity. |
  | `expectedRowVersion` | `string` (Base64) | **Required** | Optimistic concurrency token. |
- **Response (`200 OK` → `OpportunityDetailDto`)** (including appended `ClosedWon` / `ClosedLost` `OpportunityStageHistoryItemDto`).

### 7.9 `POST /api/v1/crm/opportunities/{id}/reopen` (`EP-OPPORTUNITIES-REOPEN`)
- **Auth & Headers**: `[PermissionRequired("crm.opportunities.reopen")]`, `[Resource("crm.opportunities")]`, `Idempotency-Key` **required**, `D4/B` ACL.
- **Guards (`PD-3`, `C1-B2`)**: Requires `status` in `{"Won", "Lost"}` (`409` if already `"Open"`). Hard-blocked with `409 CRM_REOPEN_BLOCKED_BY_FULFILLMENT` if any `!IsDeleted` `CrmFulfillmentRequest` has `state` in `{"Queued", "PendingApproval", "ManualReview", "Succeeded"}`. Restores `lastActiveStageKey` from the 5 immutable active keys (or earliest pre-proposal active stage if `partyId == null` and a reorder placed `lastActiveStageKey` at/after `default.proposal`).
- **Request (`ReopenOpportunityRequestDto`)**: `{ reason: string /* required, 10..1000 chars */, expectedRowVersion: string /* required */ }`.
- **Response (`200 OK` → `OpportunityDetailDto`)** (including appended `Reopened` `OpportunityStageHistoryItemDto`).

---

## 8. Route Family 5 — HQ Commercial Fulfillment (`/api/v1/crm/opportunities/{id}/fulfillment-requests`)

### 8.1 `POST /api/v1/crm/opportunities/{id}/fulfillment-requests` (`EP-FULFILLMENT-CREATE`)
- **Auth & Three-Layer Gate (`PD-6`)**: `[PermissionRequired("provider.sales.fulfillment.request")]` (`PlatformOnly = true`), `[Resource("crm.fulfillment")]`, `Idempotency-Key` **required**, `_currentUser.ClaimTenantId == null`, `_currentUser.TenantId == HqTenantId` (`403 CRM_HQ_CONTEXT_REQUIRED` otherwise), `D4/B` ACL, Opportunity `status == "Won"`, verified `partyId != null` for customer-bound `NewSaaS` / `ExistingTenantExpansion` / `DeliveryEngagement` (`422 CRM_OPPORTUNITY_PARTY_REQUIRED`), plus independent destination authority (`tenants.create` for `NewSaaS`; Entitlements subscription permission for `ExistingTenantExpansion`).
- **Request (`CreateFulfillmentRequestDto`)**:
  `{ requestKind: HqOutcomeKind /* must match opportunity.hqOutcomeKind */, approvalEvidenceRef: string /* required, 3..512 chars */, targetExistingTenantId: string | null /* enc, required iff ExistingTenantExpansion */, requestedPlanCode: string | null /* max 64, SaaS/Expansion */, tenantSubdomainSlug: string | null /* max 63, NewSaaS */, deliveryScopeSummary: string | null /* max 2000, required for DeliveryEngagement / PartnerEngagement / OtherCommercialOutcome */, expectedRowVersion: string /* Opportunity rowVersion */ }`.
- **Response (`201 Created` → `FulfillmentRequestDto`)**:
  `{ fulfillmentRequestId: string /* enc */, opportunityId: string /* enc */, partyId: string | null /* enc */, requestKind: HqOutcomeKind, state: FulfillmentRequestState, approvalEvidenceRef: string | null /* FLS */, provisionedOrTargetTenantId: string | null /* enc */, externalCorrelationRef: string | null, lastErrorCode: string | null, lastErrorSummary: string | null, requestedByUserId: string /* enc */, requestedAtUtc: string, completedAtUtc: string | null, rowVersion: string }`.

---

## 9. Route Family 6 & 7 — Activities (`/activities`) & Communications (`/communications`)

### 9.1 `GET /api/v1/crm/activities` (`EP-ACTIVITIES-LIST`)
- **Auth & Query**: `[PermissionRequired("crm.activities.read")]`, `[Resource("crm.activities")]`. Requires **at least one** parent filter (`leadId`, `accountId`, or `opportunityId` — encrypted string; `422` if none supplied) and enforces `D4/B` visibility on that parent CRM record (`404 CRM_RECORD_NOT_FOUND` if parent missing or out of `D4/B` scope). Additional params: `pageNumber`, `pageSize` (`<= 100`), `activityKind` (`SalesActivityKind?`).
- **Response (`200 OK` → `PagedResult<SalesActivityDto>`)**:
  `SalesActivityDto`: `{ activityId: string /* enc */, leadId: string | null /* enc */, accountId: string | null /* enc */, opportunityId: string | null /* enc */, partyId: string | null /* enc */, activityKind: SalesActivityKind, summary: string, bodyText: string | null /* nulled if containsPii && caller restricted */, workItemRefId: string | null /* enc */, workItemStatus: WorkItemLifecycleStatus | null /* live from WorkManagement */, communicationRefId: string | null /* enc */, communicationDeliveryStatus: CommunicationDeliveryStatus | null /* live from Communication */, actorUserId: string | null /* enc */, actorDisplaySnapshot: string, occurredAtUtc: string, maskedFieldKeys: string[] }`.

### 9.2 `POST /api/v1/crm/activities` (`EP-ACTIVITIES-CREATE`)
- **Auth & Headers**: `[PermissionRequired("crm.activities.create")]`, `[Resource("crm.activities")]`, `Idempotency-Key` **required**, `D4/B` check on linked parent(s).
- **Request (`CreateSalesActivityRequestDto`)**:
  `{ activityKind: "Note" | "CallLog" | "MeetingLog", summary: string /* 1..500 */, bodyText: string | null /* max 4000 */, leadId: string | null /* enc */, accountId: string | null /* enc */, opportunityId: string | null /* enc — at least one of leadId/accountId/opportunityId required */, containsPii: boolean /* default false */, occurredAtUtc: string | null /* UTC, defaults to now */ }`.
- **Response (`201 Created` → `SalesActivityDto`)**.

### 9.3 `POST /api/v1/crm/activities/{id}/follow-up` (`EP-ACTIVITIES-FOLLOWUP`)
- **Auth & Headers**: `[PermissionRequired("crm.activities.followup")]`, `[Resource("crm.activities")]`, `Idempotency-Key` **required**, `D4/B` check on activity's parent CRM entity (`D5/B`).
- **Request (`CreateActivityFollowUpRequestDto`)**:
  `{ title: string /* 1..200 */, description: string | null /* max 2000 */, assigneeUserId: string /* enc, required */, dueAtUtc: string | null /* UTC */ }`.
- **Response (`201 Created` → `FollowUpCreatedResponseDto`)**:
  `{ workItemRefId: string /* enc WorkManagement WorkItem.Id */, workItemStatus: WorkItemLifecycleStatus, followUpActivity: SalesActivityDto }`.

### 9.4 `POST /api/v1/crm/communications` (`EP-COMMUNICATIONS-SEND`)
- **Auth & Headers**: `[PermissionRequired("crm.communications.send")]`, `[Resource("crm.communications")]`, `Idempotency-Key` **required**, `D4/B` check on target CRM record + Party FLS check on recipient contact point (`D5/B`).
- **Request (`SendCrmCommunicationRequestDto`)**:
  `{ targetEntityType: CrmGrantEntityType, targetEntityId: string /* enc */, recipientPartyId: string | null /* enc */, contactPointId: string | null /* enc */, recipientAddress: string | null /* max 254; required if contactPointId is null */, channel: CommunicationChannel /* "Email" | "Sms" */, subject: string /* 1..250, required for Email; empty allowed for Sms */, bodyText: string /* 1..8000 */, templateKey: string | null /* max 100 */ }`.
- **Response (`201 Created` → `SendCrmCommunicationResponseDto`)**:
  `{ communicationRefId: string /* enc Communication Message.Id */, deliveryStatus: CommunicationDeliveryStatus /* canonical status from Communication — never faked as Sent on failure */, activityEntry: SalesActivityDto }`.

---

## 10. Route Family 8 — Default Pipeline & Tenant Settings (`/pipelines/default`, `/settings`)

### 10.1 `GET /api/v1/crm/pipelines/default` (`EP-PIPELINES-GET`)
- **Auth**: `[PermissionRequired("crm.pipelines.read")]`, `[Resource("crm.pipelines")]`.
- **Response (`200 OK` → `PipelineDefinitionDto`)**: Returns the tenant's single P0 default pipeline (`D3/B`) with **all five** canonical active stages (`C1-B2`, ordered by `sortOrder` ASC; zero `Won`/`Lost` stages and zero stage retirement):
  `{ pipelineId: string /* enc */, code: "default", nameEn: string, nameAr: string, version: number /* int >= 1 */, rowVersion: string /* Base64 */, stages: PipelineStageConfigDto[] /* length == 5 */ }`
  where `PipelineStageConfigDto` = `{ stageId: string /* enc */, stageKey: CanonicalActiveStageKey, sortOrder: number /* int 1..5 */, labelEn: string /* 1..120 */, labelAr: string /* 1..120 */, probabilityPercent: number | null /* decimal(5,2) 0..100 or null per PD-2 */, requiredExitFields: RequiredExitFieldKey[], requiresVerifiedParty: boolean /* server-computed derived strictly from (stage.sortOrder >= proposalStage.sortOrder) */, rowVersion: string }`.

### 10.2 `PUT /api/v1/crm/pipelines/default` (`EP-PIPELINES-PUT`)
- **Auth**: `[PermissionRequired("crm.pipelines.manage")]`, `[Resource("crm.pipelines")]`.
- **Invariants (`C1-B2`, `C1-B4`)**:
  1. `stages` array **must contain all 5 canonical `CanonicalActiveStageKey` values exactly once with `sortOrder` values forming a contiguous `1..5` permutation (`[1, 2, 3, 4, 5]`)** (no adding, deleting, or retiring keys, or submitting non-contiguous/out-of-range sort orders in P0 → `422 CRM_PIPELINE_STAGE_SET_IMMUTABLE`).
  2. At least one early stage (`default.discovery`, `default.qualification`, or `default.solution_fit`) must have `sortOrder < proposalStage.sortOrder` (`422 CRM_PIPELINE_STAGE_SET_IMMUTABLE`). Any stage ordered at or after `default.proposal` automatically enforces `PD-1` verified `PartyId`.
  3. **Reorder Party Protection**: If any `Open`, `!IsDeleted` Opportunity in the tenant has `partyId == null` and currently sits on a stage whose updated `sortOrder` would be `>= proposalStage.sortOrder`, the reorder is **rejected with `422 CRM_OPPORTUNITY_PARTY_REQUIRED_ON_REORDER`** until those deals link a canonical Party or move to an earlier stage.
  4. Increments `CrmPipeline.Version`; **never** rewrites `crm.opportunity_stage_history` snapshots (`C1-B4`).
- **Request (`UpdateDefaultPipelineRequestDto`)**:
  `{ nameEn: string /* 1..120 */, nameAr: string /* 1..120 */, stages: Array<{ stageKey: CanonicalActiveStageKey, sortOrder: number /* 1..5 */, labelEn: string /* 1..120 */, labelAr: string /* 1..120 */, probabilityPercent: number | null /* 0..100 */, requiredExitFields: RequiredExitFieldKey[] }> /* exact length 5 */, expectedRowVersion: string /* pipeline rowVersion */ }`.
- **Response (`200 OK` → `PipelineDefinitionDto`)**.

### 10.3 `GET /api/v1/crm/settings` (`EP-SETTINGS-GET`)
- **Auth**: `[PermissionRequired("crm.pipelines.read")]`, `[Resource("crm.settings")]`. (`managerGrants` array is populated when caller holds `crm.settings.manage`, or filtered to grants where `managerUserId == callerUserId`; `[]` otherwise.)
- **Response (`200 OK` → `CrmTenantSettingsDto`)**:
  `{ leadSources: ControlledDictionaryItemDto[], directOpportunitySources: ControlledDictionaryItemDto[], disqualificationReasons: ControlledDictionaryItemDto[], lossReasons: ControlledDictionaryItemDto[] /* includes code "competitor" */, commercialTiers: ControlledDictionaryItemDto[], managerGrants: ManagerGrantDto[], rowVersion: string }`
  - `ControlledDictionaryItemDto`: `{ code: string /* immutable slug, 1..64 */, labelEn: string /* 1..120 */, labelAr: string /* 1..120 */, isActive: boolean, sortOrder: number }`.
  - `ManagerGrantDto` (`D4/B`, `C1-B1`): `{ grantId: string /* enc */, managerUserId: string /* enc */, scopeKind: ManagerGrantScopeKind /* "Team" | "OwnerUser" | "Record" */, targetTeamId: string | null /* enc */, targetOwnerUserId: string | null /* enc */, targetEntityType: CrmGrantEntityType | null, targetEntityId: string | null /* enc */, reason: string, grantedByUserId: string /* enc */, grantedAtUtc: string, expiresAtUtc: string | null, revokedAtUtc: string | null }`.

### 10.4 `PUT /api/v1/crm/settings` (`EP-SETTINGS-PUT`)
- **Auth**: `[PermissionRequired("crm.settings.manage")]`, `[Resource("crm.settings")]`.
- **Request (`UpdateCrmTenantSettingsRequestDto`)**:
  `{ leadSources: ControlledDictionaryItemDto[], directOpportunitySources: ControlledDictionaryItemDto[], disqualificationReasons: ControlledDictionaryItemDto[], lossReasons: ControlledDictionaryItemDto[], commercialTiers: ControlledDictionaryItemDto[], upsertManagerGrants: Array<{ managerUserId: string /* enc */, scopeKind: ManagerGrantScopeKind, targetTeamId?: string | null /* enc */, targetOwnerUserId?: string | null /* enc */, targetEntityType?: CrmGrantEntityType | null, targetEntityId?: string | null /* enc */, expiresAtUtc?: string | null, reason: string /* 5..500 */ }>, revokeGrantIds: string[] /* enc grantIds */, expectedRowVersion: string /* settings rowVersion */ }`.
- **Response (`200 OK` → `CrmTenantSettingsDto`)**.

---

## 11. Route Family 9 — Scoped Per-Currency Reports & Audited Export (`/reports`)

### 11.1 `GET /api/v1/crm/reports/pipeline` (`EP-REPORTS-PIPELINE`)
- **Auth & Query**: `[PermissionRequired("crm.reports.read")]`, `[Resource("crm.reports")]`. Applies `TenantId == tenantId && !IsDeleted` + `ICrmRecordVisibilityPolicy` (`D4/B`, `C1-B1` — strictly Owner, Assigned Team, or active `CrmRecordManagerGrant`, zero `read_all`) in SQL **before** `GROUP BY`. Params: `fromUtc` (`string?`), `toUtc` (`string?`), `currencyCode` (`string?` — optional ISO 4217 filter), `ownerTeamId` (`string?` enc), `ownerUserId` (`string?` enc).
- **Response (`200 OK` → `PipelineReportResponseDto`)**:
  | Field | Type | Nullable | Rule |
  |---|---|---|---|
  | `metricSemantics` | `"PipelineEstimate"` | No | Always `"PipelineEstimate"` (`PD-5` — never booked revenue). |
  | `isAmountMasked` | `boolean` | No | `true` when `estimatedAmount` is restricted for caller on `crm.reports` or `crm.opportunities`. |
  | `maskedFieldKeys` | `string[]` | No | `["estimatedAmount"]` when `isAmountMasked == true`; `[]` otherwise. |
  | `openDealCount` | `number` (`int`) | No | `D4/B`-scoped open deals. |
  | `qualifiedLeadCount` | `number` (`int`) | No | `D4/B`-scoped qualified leads. |
  | `currencies` | `CurrencyPipelineSummaryDto[]` | No | Grouped per ISO 4217 `currencyCode` (zero cross-currency `SUM`!). |
  - `CurrencyPipelineSummaryDto`: `{ currencyCode: string, openDealCount: number, openPipelineEstimate: number | null /* null if isAmountMasked */, wonDealCountInPeriod: number, wonEstimateInPeriod: number | null, lostDealCountInPeriod: number, byStage: Array<{ stageKey: CanonicalActiveStageKey, labelEn: string, labelAr: string, dealCount: number, stageEstimate: number | null }> }`.

### 11.2 `POST /api/v1/crm/reports/export` (`EP-REPORTS-EXPORT`)
- **Auth & Synchronous Handler-Enforced FLS Envelope**: `[PermissionRequired("crm.reports.export")]`, `[Resource("crm.reports")]`, `Idempotency-Key` **required**.
  - **Why Synchronous JSON Envelope (`VERIFIED_LOCAL_SOURCE` — [`FieldProjectionMiddleware.cs:282-332`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Middleware/FieldProjectionMiddleware.cs#L282-L332))**: Compiled `FieldProjectionMiddleware.GuardUnenforcedFileResponse` throws `InvalidOperationException` outside Production if a new endpoint returns non-JSON (`text/csv`) to a caller with restricted fields. Returning a synchronous `200 OK` `application/json` `CrmReportExportResponseDto` (hard-capped at `maxRows <= 5000`; **refused with `422 CRM_EXPORT_ROW_CAP_EXCEEDED`, never silently truncated**, matching [`ExportCustomFieldValuesQueryHandler.cs:69-70`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Queries/ExportCustomFieldValuesQueryHandler.cs#L69-L70)) lets the handler strip all restricted fields across `crm.reports` + target CRM resource + `ICrmPartyReadService` **before** building the export AND passes cleanly through `FieldProjectionMiddleware` without touching `Host`/`Core` middleware.
- **Request (`ExportCrmReportRequestDto`)**:
  `{ dataset: "Opportunities" | "Leads", format: ReportExportFormat /* "Csv" | "Json" */, exportPurpose: string /* required, 10..500 chars — recorded in immutable audit event */, status: string | null /* OpportunityStatus or LeadLifecycleStatus */, currencyCode: string | null, fromUtc: string | null, toUtc: string | null, maxRows: number /* default 1000, range 1..5000 */ }`.
- **Response (`200 OK` → `CrmReportExportResponseDto`)**:
  `{ exportAuditId: string /* enc */, dataset: "Opportunities" | "Leads", format: ReportExportFormat, fileName: string /* e.g. "crm-opportunities-2026-10-28.csv" */, mimeType: "text/csv; charset=utf-8" | "application/json", rowCount: number, generatedAtUtc: string, omittedRestrictedColumns: string[] /* columns excluded completely from header & rows */, csvContent: string | null /* populated iff format == "Csv", RFC 4180 formula-injection escaped */, jsonRows: Array<Record<string, string | number | boolean | null>> | null /* populated iff format == "Json" */ }`.
- **Errors**: `403 CRM_FORBIDDEN`, `422 CRM_IDEMPOTENCY_KEY_REQUIRED` / `CRM_VALIDATION_FAILED` (missing/short `exportPurpose`) / `CRM_EXPORT_ROW_CAP_EXCEEDED` (matching `D4/B` rows exceed `maxRows`).

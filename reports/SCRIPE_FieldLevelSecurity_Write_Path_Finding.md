# SCRIPE — Field-Level Security enforces reads only: the write path has no enforcement at all

> **Date:** 2026-08-19
> **Status:** FINDING. Classified **P0 — permission bypass** per `CLAUDE.md` §10. Not yet fixed.
> **Owner:** the shared security layer (`Core` + `Host/API`), not any single feature module.
> **Raised by:** the Custom Fields wave programme, while scoping "custom fields join FLS" (Tier 1).
> **User decision, 2026-08-19:** report it, then **fix it product-wide** at the shared layer.
> **Authority:** `AGENTS.md`, `CLAUDE.md` §10 (P0 stop rule), `reports/SCRIPE_CustomFields_Programme_State_and_Prerequisite_Backlog.md` (P-7).

---

## 1. The finding in one paragraph

The product ships a real field-level security (FLS) mechanism: an admin marks fields as restricted
per (role, permission), and those fields are stripped from API responses and hidden as table
columns. **Every enforcement point is on the read path.** Nothing on the write path consults the
restricted-field set. A caller who is forbidden to *read* a field may still *write* it. Separately,
the read path is itself incomplete: restricted fields are removed from table columns but are still
rendered in create/edit **forms**, where they arrive as `null` and display as empty controls.

---

## 2. What is enforced today, precisely

| Stage | Component | Evidence |
|---|---|---|
| Configure | `RolePermission.RestrictedFieldsJson`, per (role, permission code); plus user-group restrictions | `SetGroupRestrictionsCommandHandler`, `UserGroupsController.cs:319` |
| Carry | server-side permission cache → `ICurrentUser.RestrictedFields` (`resource` → field names) | `ICurrentUser.cs:130`, `CurrentUserService.cs:288-303`, `AdminPermissionCache` |
| Resolve per request | `RestrictedFieldsAuthorizationFilter` → `HttpContext.Items["RestrictedFields"]` | `RestrictedFieldsAuthorizationFilter.cs:41-47` |
| Strip the response | `FieldProjectionMiddleware` parses the 2xx JSON body and sets each matching property to `null` | `FieldProjectionMiddleware.cs:180` |
| Hide the column | `/me` → `useAppStore.restrictedFields` → `useRestrictedFields(resource)` → `GenericCrudView` drops the column | `use-restricted-fields.ts:22-28`, `generic-crud-view.tsx:545,566` |

Two properties of the read enforcement matter downstream and are recorded here because the fix must
preserve or deliberately change them:

- **Bypass for the system-protected admin** — `FieldProjectionMiddleware.cs:29` returns early. That
  is intentional and should stay.
- **Resource identity comes from the URL** — `FieldProjectionMiddleware.cs:215` takes the path
  segment two after `api`, so `/api/v1/admins/123` resolves to `admins`. The authorization filter
  derives it differently, from a `[Resource]` attribute or the controller name
  (`RestrictedFieldsAuthorizationFilter.cs:27-37`). **Two different derivations of the same concept**
  is itself a latent divergence.

---

## 3. What is not enforced

**No write-side enforcement exists anywhere in the backend.** Established by exhaustion, not by
sampling:

1. Every consumer of `IRestrictedFieldsResolver` / `GetRestrictedFieldsAsync` in the solution:
   `IAdminPermissionCache`, `CurrentUserService`, `HttpAdminPermissionCache`,
   `NullAdminPermissionCache`, `AdminPermissionCache`, `PermissionsController` (a read endpoint),
   `ServiceExtensions` (registration), `RestrictedFieldsAuthorizationFilter`. **No command handler,
   no validator, no domain service.**
2. Every MediatR pipeline behavior in the solution: `CachingBehavior`, `FeatureCheckBehavior`,
   `LoggingBehavior`, `StreamLoggingBehavior`, `ValidationBehavior`, `WebhookDispatchBehavior`.
   **None concerns restricted fields.**
3. A search for alternative spellings (`IsFieldRestricted`, `FieldRestricted`, `RestrictedWrite`,
   `CanWriteField`, `AssertNotRestricted`) returns **no hits**.
4. There is no request-side counterpart to `FieldProjectionMiddleware`. The middleware buffers and
   rewrites the **response** body only.

---

## 4. Reachability — three distinct shapes, verified separately

The impact depends on the write handler's update semantics, so it is stated per shape rather than
generically.

### 4a. Patch-semantics handlers — deliberate write reachable, accidental erasure mostly blocked

`UpdateAdminCommandHandler.cs:89-105` applies each field only when non-null:

```csharp
if (request.Email != null)
    admin.Email = request.Email;
```

- **Deliberate overwrite: REACHABLE.** A caller with `admins.update` and `email` restricted can send
  a non-null `email` and it is persisted. They cannot read the field they just overwrote.
- **Accidental erasure from an untouched form: NOT reachable here.** The restricted field arrives as
  `null`, and `null` means "leave unchanged" to this handler.
- **But `""` is not `null`.** An empty string passes the `!= null` guard and is persisted. A form
  control that the user focuses and clears submits `""`, not `null`. So erasure is reachable with
  interaction, without intent.

This mitigation is a **per-handler accident, not a policy.** Any handler that assigns
unconditionally has no such protection. Each write handler must be audited individually; the fix
must not rely on patch semantics.

### 4b. Full-replace handlers — silent erasure, no attacker, no interaction

`SaveCustomFieldValuesRequest` is explicit (`:3-8`):

> "A key present in the request … a key absent from the request **clears** that definition's stored
> value for this record."

and the handler implements exactly that (`SaveEntityCustomFieldValuesCommandHandler.cs:203`,
`hasIncomingValue`). So on any full-replace surface, the sequence is:

1. the caller reads the record; the restricted field is nulled out of the response;
2. the client saves the record, omitting the key it never received;
3. **the stored value is cleared.**

No attacker, no interaction, no warning. **This is latent today only because custom fields are
unreachable by the mechanism** (see §5) — it becomes live the instant read-restriction is extended
to a full-replace surface. **Write-side enforcement is therefore a hard prerequisite of Tier 1, not
an accompanying improvement.**

### 4c. Required + restricted — an unrecoverable save

`SaveEntityCustomFieldValuesCommandHandler.cs:227` rejects a required definition whose incoming
value is empty, deliberately including the omitted case. Combined with read-restriction, a caller
restricted from a **required** field can never save that record at all: the value they must supply is
the one they are not allowed to see. The failure is a 422 naming a field the user cannot even view.

This is the same dead end already identified for hidden-plus-required in the row 5.3 research,
arriving by a different route. The user's row 5.3 ruling — **a required field may not be hidden** —
should extend to restriction for the same reason.

---

## 5. Why Custom Fields is not affected *yet*

Custom fields are outside the mechanism entirely, in both tiers, and one half is documented as
deliberate:

- **Frontend**, `generic-crud-view.tsx:559-563` — custom-field columns are appended after the FLS
  filter and are "never themselves subject to the FLS filter above, which is keyed on the screen's
  own static field names and has no relationship to a dynamic custom field's synthetic key."
- **Backend** — values are served from `/api/v1/custom-fields/values/{entityTypeKey}/…`
  (`CustomFieldValuesController.cs:26`), so `FieldProjectionMiddleware.cs:215` resolves the resource
  to `custom-fields`, never to the host resource (`admins`, `staff-members`). A restriction
  configured against the host permission cannot reach the value, and the custom-fields route is a
  read-around for any host restriction that names the same field.

One encouraging detail for the fix: values serialize as
`valuesByOwnerId[ownerId][fieldKey]` (`BulkEntityCustomFieldValuesResponse.cs:30-33`), so a custom
field's machine key **is** a JSON property name. The existing nulling engine can already null a
custom field value once the resource identity is corrected.

---

## 6. The read path is incomplete too

`restrictedFields` appears three times in `generic-crud-view.tsx`: the import, the hook call
(`:545`), and the column filter (`:566`). **Form fields are never filtered** — neither
`createFields` nor `editFields`. So a restricted field still renders as a control in the edit form,
seeded with the `null` the API returned, and presents as an empty input for a field the user is not
permitted to see. That is how §4a's `""` erasure becomes reachable, and it undercuts the feature's
own promise on screens where editing is the primary interaction.

---

## 7. Classification

`CLAUDE.md` §10 lists **permission bypass** among the P0 examples, with the standing instruction to
fix or contain before dependent work, and never to recommend "continue and fix later."

- **Confidentiality:** unaffected on the read path (the response really is stripped).
- **Integrity:** breached. A caller can write a field they cannot read (§4a), and on a full-replace
  surface can destroy a value they cannot read (§4b).
- **Availability:** a restricted required field makes a record unsavable for that caller (§4c).

**Contained, not safe.** The blast radius today is limited by which resources actually have
restricted fields configured, and by patch semantics where they happen to exist. Neither is a
control.

---

## 8. Proposed fix — shape, not yet a plan

1. **Put enforcement where a test can reach it.** P-7 records that no integration test in any module
   exercises the ASP.NET authorization pipeline, so a middleware-only guard **cannot be proven by
   any test this repo can run**. A request-side mirror of `FieldProjectionMiddleware` would be
   unprovable in exactly the way the programme has already been burned by. Enforce in a **MediatR
   pipeline behavior plus handler-level checks**, which unit tests can drive directly, and treat any
   middleware component as defence in depth rather than as the control.
2. **Make the restricted set available to handlers**, not only at the HTTP boundary. `ICurrentUser`
   already exposes it (`ICurrentUser.cs:130`); the missing piece is a resolved, resource-scoped
   accessor a handler can consult.
3. **Define "absent because restricted" explicitly** for full-replace surfaces: preserve the stored
   value, never clear it, and skip the required check when a stored value already exists.
4. **Reject, do not silently strip, an explicit write to a restricted field.** Silent stripping
   makes a client believe a save succeeded as submitted. A 403 naming the resource (never the field's
   value) is the honest answer.
5. **Forbid the invalid configuration at config time:** a required field may not be restricted, and
   the guard must sit on **both** paths — marking a field required, and adding it to the restricted
   set — or it is bypassed by doing the two operations in the other order.
6. **Unify resource derivation.** The filter and the middleware derive `resource` differently
   (`:27-37` vs `:215`). One derivation, one place.
7. **Filter form fields, not only columns,** on the frontend, and decide deliberately whether a
   restricted field disappears from the form or renders as a disabled "restricted" placeholder. The
   first is consistent with the column behaviour; the second tells the user why a field they may
   have heard about is missing.
8. **Audit every write handler for update semantics.** Patch-semantics handlers are accidentally
   safer; unconditional-assign handlers are not. The audit output belongs in this document.

**Not in scope for this document:** whether `FieldProjectionMiddleware`'s name-matching should stay
blunt. It nulls any property with a matching name anywhere in the response tree
(`FieldProjectionMiddleware.cs:151-190`), so restricting `notes` on one resource also nulls an
unrelated `notes` on a nested object in that response. Recorded for the Tier 1 pre-plan to rule on.

---

## 9. What was not verified

- **Runtime behaviour was not executed.** Every claim here is read from source at
  `SCRIPE-Backend@8ac8f921` and `SCRIPE-Frontend@048f00b8`. No request was issued against a running
  instance, and per P-7 no existing integration test could have demonstrated any of it.
- **The write-handler audit (§8.8) has not been performed.** ~~`UpdateAdminCommandHandler` and
  `SaveEntityCustomFieldValuesCommandHandler` were read in full; the remaining write handlers across
  fourteen modules were not.~~ **Done 2026-08-27 — see §10.**
- **Impersonation and token-issuance paths** (`ImpersonateAdminCommandHandler.cs:105`,
  `StopImpersonationCommandHandler.cs:96`, and the login/refresh handlers that pass
  `tokenData.RestrictedFields`) were located but not traced. Whether impersonation can launder away
  a restriction is an open question this finding does not answer.
- **Whether any resource below actually has a restricted field configured today is still unknown,
  and unlike the code shapes it cannot be answered from this workspace even in principle.**
  `RestrictedFieldsJson` is per-tenant admin-configured runtime data — a local/dev database would
  only show seed data, not a real customer's configuration, so querying one would not answer the
  question and was not attempted. Same honest gap as PD-9 in the agent handoff: reachable by
  construction, not confirmed exploited.

## 10. Write-handler audit (§8.8), completed 2026-08-27

Every module was read for Command handlers that load an existing entity by ID and mutate arbitrary
(non-status) fields — the same method §4 used for `UpdateAdminCommandHandler`. Pure Create/Delete and
single-flag status/lifecycle toggles were excluded (they carry no restrictable field). **70 additional
qualifying handlers found, across the fourteen modules §9 named plus Communication.** Legend: **UA** =
unconditional-assign, no null check anywhere, the most exposed shape; **PS** = patch-safe-ish
(`!= null` / `.HasValue` per field, same accidental protection as `UpdateAdminCommandHandler`); **FR**
= full-replace-with-omission-clears, the `SaveEntityCustomFieldValuesCommandHandler` shape; **MX** =
mixed, different fields in the same handler take different shapes.

**Headline: the overwhelming majority (≈60 of 70) are UA — a more exposed shape than the one example
this finding originally worked through.** `UpdateAdminCommandHandler`'s accidental null-guard turns
out to be the exception in this codebase, not the norm.

| Module | Qualifying handlers | Shape breakdown |
|---|---:|---|
| OrganizationCore | 6 | All UA — Team, Department, BusinessUnit, Branch, Site, LegalEntity |
| WorkManagement | 1 | UA — WorkItem |
| Entitlements | 25 | Mostly UA; several FR (`TenantPlan.Features/Prices`, `SetEditionPrices`, `UpdateAnswerOptionConditions`); MX on `UpdateEdition` and `UpdateEditionPromotion` — both carry the **same `""`-vs-`null` gap as `UpdateAdminCommandHandler`**, and `UpdateEdition` explicitly treats `""` as "clear" on some fields by design |
| FacilityOperations | 3 | All UA — Facility, FacilityResourceProfile, VenueProfile |
| ResourceSchedulingBooking | 1 | UA — SchedulableResource (Capacity/UnitCount) |
| Media | 1 | UA — Medias (category metadata; the uploaded-file entity `MediaFile` has no update-by-id path at all) |
| Communication | 0 in-module | The module's own handlers (`Publish`/`ArchiveMessageTemplate`) are pure status/version transitions. **The real `UpdateMessageTemplateCommandHandler` lives in `Core.Application`, outside every module folder** — a scope gap this finding's original module list didn't anticipate. Not audited; flagged for whoever picks this up. |
| Compliance | 5 | All UA — DataInventoryItem, RegulationProfile, ConsentPurpose, RetentionPolicy, and `ReviewDsrCommandHandler` (Resolution/AssignedToAdminId) |
| Marketplace | 7 | Mostly UA, including `SetAppPricingCommandHandler` (Price/Currency); **one bright spot** — the payout executor's `StripeTransferId` field is patch-safe AND already closes the `""` gap (`!string.IsNullOrWhiteSpace`), proof the safer pattern is known in this codebase, just not applied elsewhere |
| CatalogPricing | 0 | No `Commands/` folder exists yet — module ships entities/migrations only, no write path of any kind |
| PartyKernel | 7 | All UA — ContactPoint, Party, PartyOrganization, PartyPerson (DateOfBirth/IsMinor), PartyRelationship, PartyRole, MergeCandidate |
| Hrms | 7 | All UA — Certification, EmploymentRecord, Qualification, StaffAssignment, StaffAvailability, StaffCompetency, StaffMember (Name/Email/JobTitle — closest analog to the Admin example) |
| Integrations | 2 | `UpdateIntegrationCommandHandler` UA; `UpdateApiKeyCommandHandler` **MX** — Name/Description/Scopes are patch-safe with the same `""` gap, but `IpWhitelist` is unconditional and **silently resets toward "allow all" on any update call that omits it** — a real access-control weakening independent of FLS, worth its own look regardless of this finding's outcome |
| Analytics | 0 | No `Commands/` folder anywhere in the module — queries only |
| Plugins | 5 | All UA — PluginDefinition (16 fields, doc comment calls it "a single atomic operation"), PluginInstallation.SettingsJson, PluginDataStore entries, plugin version FK on upgrade/rollback |

**The two highest-severity named targets, by data sensitivity rather than by shape:**

- **`ConfigureTenantGatewayCommandHandler` (Entitlements/Billing) writes `TenantPaymentGateway.ApiKey`
  / `SecretKey` / `WebhookSecret` unconditionally.** If any of those were ever restricted from a
  support-tier admin role, that admin could still overwrite a tenant's live payment credentials
  without being able to read them first.
- **`SetEditionPrices` deletes every `EditionPrice` row for an edition and reinserts the request set**
  — a full-replace on financial data, same class of risk as §4b's custom-fields example but for
  pricing rather than a single field.

Full per-handler detail (file paths, field-by-field breakdowns) is in the four audit-agent transcripts
from the 2026-08-27 session; this section is the durable summary. Nothing was changed in any of the 70
handlers — audit only, per this document's own §8 fix shape not yet being approved for implementation.

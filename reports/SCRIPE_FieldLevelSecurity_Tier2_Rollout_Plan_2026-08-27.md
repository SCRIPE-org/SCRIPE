# SCRIPE — Field-Level Security write-path Tier 2 rollout plan

> **Date:** 2026-08-27
> **Status:** PLAN. Not approved for implementation. Stop point per `CLAUDE.md` §4/§19 — the user
> asked for a plan, not a build.
> **Builds on:** `SCRIPE_FieldLevelSecurity_Write_Path_Finding.md` (§10, the original audit) and
> `SCRIPE_FieldLevelSecurity_Write_Path_Implementation_Plan_2026-08-27.md` (Tier 1, already shipped
> in backend commit `761720b8`).
> **Method:** a 7-agent read-only re-verification pass (`fls-tier2-manifest` workflow,
> `wf_70c02836-0ea`) re-read every handler in the original audit against current source rather than
> trusting the 2026-08-19/27 audit's counts. It found the true count is **68 qualifying handlers**
> (not 70 minus 2 — several originally-counted items don't hold up under closer reading, several
> more were found that the original audit missed entirely), and refined several UA/PS/FR
> classifications to the field level.

---

## 1. What changed since the Tier 1 plan

Tier 1 shipped two marker interfaces and a rule for choosing between them: *"coarse guard... for the
unconditional-assign majority"* (`IBlanketRestrictedWrite`) versus a precise per-property check
(`IHasRestrictableFields`) for handlers already using `!= null`/`.HasValue` patch semantics. That
rule turns out to be the wrong axis, and this pass caught it because the seven parallel agents split
roughly down the middle on it:

- **`IHasRestrictableFields`'s own check is per-property**, not per-handler. It reflects on the
  *command's* properties and rejects on the first one that both matches a restricted field name and
  carries a non-default value. Whether the *handler* null-checks before assigning is irrelevant to
  whether the check works.
- **The already-shipped `ConfigureTenantGatewayCommand` proves this**: it is itself
  unconditional-assign (`ApiKey`/`SecretKey` have no null-check option at all) and still correctly
  shipped with `IHasRestrictableFields`, not `IBlanketRestrictedWrite`.
- **`IBlanketRestrictedWrite` is only structurally necessary** in two situations, and "the handler is
  UA" is not one of them:
  1. The write surface is a genuine dynamic/keyed collection with no named property per field at all
     — a `Dictionary<string,string>`, or a child collection replaced wholesale
     (`SetEditionPricesCommand`'s `List<EditionPriceEntry>` is the shipped example). Reflection
     cannot see individual field names here; there is nothing for `IHasRestrictableFields` to check.
  2. A field's own **default value is also a legitimate, deliberately-sent value** — a commission
     `Rate` where both "never configured" and "the caller means to set it to zero" are real states —
     so "non-default means sent" cannot distinguish intent regardless of nullability.

**The corrected rule, superseding Tier 1's §4 heuristic:**

> Default to `IHasRestrictableFields` for any command whose write surface is named scalar/object
> properties, regardless of whether the handler is UA, PS, or MX at the field level. Use
> `IBlanketRestrictedWrite` only for genuine dynamic-collection shapes or default-value-collision
> fields.

**One accepted limitation carries forward unchanged from Tier 1, and is not a new problem this
rule creates:** `IHasRestrictableFields` cannot distinguish "the caller omitted a restricted field"
from "the caller explicitly cleared it to null/default" — a restricted caller can still *erase* (not
overwrite with new data) a field they can't read, on any handler where that field is nullable and
unconditionally assigned. `UpdateAdminCommandHandler` already ships with this exact, documented
trade-off. Tier 2 stays consistent with it rather than re-solving it per handler — re-solving it
would mean converting every affected handler to genuine patch semantics, which Tier 1 §2 already
ruled out as disproportionate.

**Practical effect on the manifest below:** several agents (PartyKernel/Hrms, Marketplace/Plugins,
Compliance, Integrations/Communication) defaulted to `IBlanketRestrictedWrite` for every
unconditional-assign handler, following the old heuristic in good faith — that was this plan's own
brief, not their error. Two other agents (OrganizationCore/WorkManagement, FacilityOperations) read
the actual behavior-doc-comment reasoning and pushed back to `IHasRestrictableFields` even for UA
shapes. **The table in §4 marks the corrected recommendation, not the raw agent output**, but flags
every handler where the correction matters so the wave that implements it re-derives the field-level
mandatory/nullable split before wiring the marker — that split is what actually decides whether
`IHasRestrictableFields` is strictly better (no nullable fields, or nullable fields with no
plausible restriction candidate) or merely equivalent-with-more-blast-radius avoided (nullable
restriction candidate exists, accepted-limitation trade-off applies either way).

---

## 2. Cross-cutting finding: every resource key in this product is a controller-name fallback

Confirmed independently by all seven agents: **`[Resource("...")]` has zero uses anywhere in
`src/`.** Every resource key — on the read path today and the write path once Tier 2 ships — is
derived by `RestrictedFieldsAuthorizationFilter`'s fallback (lowercased controller class name minus
`"Controller"`), which means every command dispatched from the same controller shares one resource
key. This surfaces real collisions the manifest below calls out per-entry, e.g.:

- `AppCatalogController` fronts `UpdateAppListingCommand`, `SetAppPricingCommand`, and several
  status-toggle actions — one resource key, `appcatalog`, for all of them.
- `EditionsController` fronts `UpdateEditionCommand`, `SetEditionPricesCommand` (shipped),
  `SetEditionFeatureCommand`, and `DirectApplyEditionFeaturesCommand` — one key, `editions`.
- `PluginCatalogController`, `OnboardingQuestionsController`, `SignupContentController`,
  `SubscriptionsController`, `ComplianceRegulationsController` (Regulations + ConsentPurpose CRUD on
  one class), and the `Integrations`/`ApiKeys` controller pair all show the same pattern.

**This is not a new limitation Tier 2 introduces** — it is exactly how the read path already scopes
restricted fields today, so a restriction configured against, say, `editions` already affects every
read of every edition-shaped response regardless of which action served it. Tier 2 simply inherits
the existing granularity. Flagged here so it reads as a known, accepted property of the mechanism
and not an oversight discovered mid-rollout — and so whoever configures a restricted-field set for
one of these shared-key resources knows it reaches every sibling command, not just the one they had
in mind.

---

## 3. Cross-cutting prerequisite: config-time validation (do once, not per-handler)

Carried over from Tier 1 §4, still not done: a required field must not be restrictable. Add the
check where restrictions are configured (`SetGroupRestrictionsCommandHandler`, and wherever
`RolePermission.RestrictedFieldsJson` is written) — reject configuring a restriction against a field
the resource's own validation treats as required. This protects every resource in this rollout at
once and should land before or alongside Wave 1, not per-handler. Needs the required-field set to be
discoverable per resource; confirm whether validators or DTO annotations already expose this before
building a new registry for it.

---

## 4. The manifest — 68 handlers, seven waves

Staged by the same severity read the original audit used: PII first, financial second, everything
else after, by module cohesion (so one implementing agent owns one coherent test-project surface per
wave, mirroring how the test-fallout fix was executed).

Legend: **UA** = unconditional-assign; **PS** = patch-safe; **FR** = full-replace/collection; **MX**
= mixed at the field level. Marker column shows the *corrected* recommendation (§1); "⚠" marks an
entry where the correction, or a real product judgment call, needs resolving before implementation.

### Wave 1 — PartyKernel + Hrms (14 handlers, highest PII sensitivity) — **SHIPPED, backend `d821daf5`**

| Handler | Shape | Resource key | Marker | Restrictable fields | Flag |
|---|---|---|---|---|---|
| UpdateContactPointCommandHandler | UA | `contactpoints` | `IHasRestrictableFields` | Value | — |
| UpdatePartyCommandHandler | UA | `parties` | `IHasRestrictableFields` | DisplayName | — |
| UpdatePartyOrganizationCommandHandler | UA | `partyorganizations` | `IHasRestrictableFields` | LegalName, TaxId | — |
| UpdatePartyPersonCommandHandler | UA | `partypeople` | `IHasRestrictableFields` | FirstName, LastName, DateOfBirth, IsMinor | Youth-data category (`CLAUDE.md` §10) — verify no nullable field among these before wiring; if all are mandatory, precision is free |
| UpdatePartyRelationshipCommandHandler | UA | `partyrelationships` | `IHasRestrictableFields` | RelationshipType | — |
| UpdatePartyRoleCommandHandler | UA | `partyroles` | `IHasRestrictableFields` | (none identified) | Wire the marker for consistency; no live restriction candidate today |
| UpdateMergeCandidateCommandHandler | UA | `mergecandidates` | `IHasRestrictableFields` | Reason | — |
| UpdateCertificationCommandHandler | UA | `certifications` | `IHasRestrictableFields` | Name, Issuer, IssuedOn, ExpiresOn | — |
| UpdateEmploymentRecordCommandHandler | UA | `employmentrecords` | `IHasRestrictableFields` | EmploymentType, StartDate, EndDate | — |
| UpdateQualificationCommandHandler | UA | `qualifications` | `IHasRestrictableFields` | Title, Institution, AwardedOn | — |
| UpdateStaffAssignmentCommandHandler | UA | `staffassignments` | `IHasRestrictableFields` | AssignmentType | — |
| UpdateStaffAvailabilityCommandHandler | UA | `staffavailabilities` | `IHasRestrictableFields` | (none identified) | Wire for consistency only |
| UpdateStaffCompetencyCommandHandler | UA | `staffcompetencies` | `IHasRestrictableFields` | CompetencyName | — |
| UpdateStaffMemberCommandHandler | UA | `staffmembers` | `IHasRestrictableFields` | FirstName, LastName, Email, JobTitle | `IdentityUserId` cross-checked against both `IAdminReader`/`IUserReader` — unrelated to FLS, don't touch |

All 14 were returned `IBlanketRestrictedWrite` by the dispatched agent under the old heuristic;
corrected to `IHasRestrictableFields` per §1 since every one is a plain named-property command with
no dynamic-collection or default-collision field. Re-confirm the mandatory/nullable split per field
when wiring — where a restriction candidate is nullable, the accepted omission-erasure limitation
(§1) applies and should be noted in that handler's own doc comment, matching `UpdateAdminCommandHandler`'s.

### Wave 2 — Entitlements (22 handlers, financial + onboarding/config content)

| Handler | Shape | Resource key | Marker | Restrictable fields | Flag |
|---|---|---|---|---|---|
| UpdateTenantPlanCommandHandler | FR | `tenantplans` | `IBlanketRestrictedWrite` | Description, DisplayNameEn/Ar, **Prices** | This is the `TenantPlan.Features/Prices` full-replace surface named in the original finding — genuine collection shape, Blanket is correct, not just accepted |
| UpdateAnswerOptionConditionsCommandHandler | FR | `onboardingquestions` | `IBlanketRestrictedWrite` | (none) | Collection-replace, no named properties — structurally forced |
| DirectApplyEditionFeaturesCommandHandler | FR | `editions` | `IBlanketRestrictedWrite` | (none) | `Dictionary<string,string>` — structurally forced |
| UpdateGlobalCommissionRateCommandHandler | UA | `commissions` | `IBlanketRestrictedWrite` | Rate | Default-value collision (0m is a real rate) — structurally forced, not a heuristic default |
| UpdateTenantCommissionRateCommandHandler | UA | `stripeconnect` | `IBlanketRestrictedWrite` | Rate | null is a real "clear to default" state on this field, not just "omitted" — structurally forced |
| UpdateEditionCommandHandler | MX | `editions` | ⚠ needs-classification | Name, DisplayNameEn/Ar, Description, Tagline, ConnectCommissionRate | 5 naming fields have **no null-check path at all** (worse than the accepted omission gap — there is no "leave unchanged" option). Fix the handler to null-check those 5 first, or accept `IBlanketRestrictedWrite` until fixed |
| UpdateEditionCategoryCommandHandler | UA | `editioncategories` | `IHasRestrictableFields` | Name, DisplayNameEn/Ar, Description | — |
| UpdateAnswerOptionCommandHandler | FR-ish/UA | `onboardingquestions` | `IHasRestrictableFields` | LabelEn/Ar, SublabelEn/Ar | Shares resource key with the two `onboardingquestions` entries above — see §2 |
| UpdateOnboardingQuestionCommandHandler | FR-ish/UA | `onboardingquestions` | `IHasRestrictableFields` | LabelEn/Ar, HintEn/Ar | Nested `Options` child-collection rewrite is a separate, unprotected sub-surface — same nested-collection caveat as FacilityResourceProfile's `UsageTypes` (Wave 3); flag, don't block on it |
| UpdateRecommendationRuleCommandHandler | UA | `onboardingrules` | `IHasRestrictableFields` | Name, ReasonEn/Ar | — |
| UpdateFeatureCommandHandler | UA | `features` | `IHasRestrictableFields` | Description, DisplayNameEn/Ar | — |
| UpdateEditionPromotionCommandHandler | PS | `promotions` | `IHasRestrictableFields` | Name, Description | Already fully patch-safe against current source — the original audit's "MX, same gap as UpdateAdmin" note is stale, no gap exists |
| UpdateSignupCustomerLogoCommandHandler | UA | `signupcontent` | `IHasRestrictableFields` | Name | — |
| UpdateSignupTrustMarkCommandHandler | UA | `signupcontent` | `IHasRestrictableFields` | LabelEn/Ar | — |
| UpdateSignupWelcomeContentCommandHandler | UA | `signupcontent` | `IHasRestrictableFields` | (none) | Marketing copy singleton, no live candidate |
| UpdateTenantFeatureDefinitionCommandHandler | FR-ish/UA | `tenantfeaturedefinitions` | `IHasRestrictableFields` | DisplayNameEn/Ar, Description | — |
| UpdateTenantPlanPromotionCommandHandler | FR-ish/UA | `tenantplanpromotions` | `IHasRestrictableFields` | Description, DiscountValue, MinimumAmount | Financial figures with no patch signal — re-check mandatory/nullable split before wiring; if `DiscountValue`/`MinimumAmount` are non-nullable, precision is free, otherwise the accepted omission-erasure limitation applies |
| SetFeatureOverrideCommandHandler | UA (upsert) | `tenantfeatures` | `IHasRestrictableFields` | Value, Reason | — |
| SetOverrideCostCommandHandler | UA (upsert) | `tenantfeatures` | `IHasRestrictableFields` | AmountUsd, Reason | Financial figure, same re-check as above |
| SetEditionFeatureCommandHandler | MX | `editions` | ⚠ needs-classification | (none yet) | Delegates to `IEditionRepository.UpsertFeatureValueAsync` — must read that method's null-handling before any marker can be picked |
| CancelSubscriptionCommandHandler | MX | `subscriptions` | ⚠ needs-classification | CustomRefundAmount | Product judgment call, not an engineering one: should a field-restricted admin be able to cancel a subscription but not attach a custom refund override? `UseFallback=true`'s alternate path through `IFallbackDowngradeService` was not traced — check it before wiring |
| SuspendSubscriptionCommandHandler | MX | `subscriptions` | ⚠ needs-classification | CustomRefundAmount | Same call and same untraced fallback path as CancelSubscription — resolve both together |

### Wave 3 — FacilityOperations + ResourceSchedulingBooking + Media + OrganizationCore + WorkManagement (17 handlers)

| Handler | Shape | Resource key | Marker | Restrictable fields | Flag |
|---|---|---|---|---|---|
| UpdateFacilityCommandHandler | UA | `facilities` | `IHasRestrictableFields` | Description | — |
| UpdateFacilityResourceProfileCommandHandler | UA | `facilityresourceprofiles` | `IHasRestrictableFields` | Description | `UsageTypes` is a structured-object collection property; reflection sees only the top-level name, not fields inside each entry — not a candidate today, flag if that changes |
| UpdateVenueProfileCommandHandler | UA | `venueprofiles` | `IHasRestrictableFields` | Description | — |
| UpdateSchedulableResourceCommandHandler | UA | `schedulableresources` | `IHasRestrictableFields` | UnitCount, MaxConcurrentUsage, Description, NamedUnitLabel | `UnitCount` is force-zeroed when `IsComposite=true` — a restricted-but-zero-sent value is indistinguishable from "not sent," same accepted-limitation shape as elsewhere |
| UpdateMediasCommandHandler | UA | `medias` | `IHasRestrictableFields` | Description | `MediaFile` itself confirmed to have no update-by-id path at all — nothing else to cover in this module |
| UpdateTeamCommandHandler | UA | `teams` | `IHasRestrictableFields` | Name | Pure UA, no nullable field at all — precision is free here, textbook case for the corrected rule |
| UpdateDepartmentCommandHandler | MX | `departments` | `IHasRestrictableFields` | Name | `ParentDepartmentId` (nullable, omission-clears) excluded from the candidate list as a structural FK, not because of the marker choice |
| UpdateBusinessUnitCommandHandler | MX | `businessunits` | `IHasRestrictableFields` | Name | Same `ParentBusinessUnitId` FK exclusion as Department |
| UpdateBranchCommandHandler | MX | `branches` | `IHasRestrictableFields` | Name | `TimeZone` (nullable, omission-clears) excluded as config/locale, not a marker concern |
| UpdateSiteCommandHandler | MX | `sites` | `IHasRestrictableFields` | Name, **Address** | Address IS the omission-clears field — accepted-limitation trade-off applies for real here, document it on the handler same as `UpdateAdminCommandHandler` |
| UpdateLegalEntityCommandHandler | MX | `legalentities` | `IHasRestrictableFields` | Name, **RegistrationNumber** | Same as Site/Address — RegistrationNumber is the omission-clears field, document the accepted trade-off |
| UpdateWorkItemCommandHandler | MX | `workitems` | `IHasRestrictableFields` | Title, **Description** | Same pattern — Description is one of three omission-clears fields on this command, document the trade-off |
| UpdateDataInventoryCommandHandler | UA | `compliancedatainventory` | `IHasRestrictableFields` | Description | Distinct from this session's earlier IsSuperAdmin tenant-ownership fix on the same handler — unrelated mechanism, don't conflate |
| UpdateRegulationCommandHandler | UA | `complianceregulations` | `IHasRestrictableFields` | (none) | Shares resource key with ConsentPurpose below — see §2 |
| UpdateConsentPurposeCommandHandler | UA | `complianceregulations` | `IHasRestrictableFields` | Description | — |
| UpdateRetentionPolicyCommandHandler | UA | `complianceretention` | ⚠ needs-classification | (none) | Weak candidate fields only (`RetentionDays`, `ExpiryAction`) — confirm with product/compliance whether this resource needs an FLS gate at all before wiring |
| ReviewDsrCommandHandler | UA | `compliancedsr` | `IHasRestrictableFields` | Resolution | `AssignedToAdminId` explicitly excluded — it's always the caller's own id server-side, never client-supplied, so marking it restricted would block the endpoint outright for any role with that field restricted with no legitimate bypass |

### Wave 4 — Marketplace + Plugins + Integrations (14 handlers)

| Handler | Shape | Resource key | Marker | Restrictable fields | Flag |
|---|---|---|---|---|---|
| UpdateDeveloperProfileCommandHandler | UA | `developerprofile` | `IHasRestrictableFields` | DeveloperName, SupportEmail, Bio | — |
| UpdateAppListingCommandHandler | UA | `appcatalog` | `IHasRestrictableFields` | Description | Shares key with SetAppPricing — see §2 |
| SetAppPricingCommandHandler | UA | `appcatalog` | `IBlanketRestrictedWrite` | Price, Currency | `Price`/`Currency`/`TrialDays` are non-nullable on the command — structurally no presence signal, forced |
| UpdateAppCategoryCommandHandler | UA | `appcategory` | `IHasRestrictableFields` | Description | Low-sensitivity taxonomy row, wired for consistency |
| ProcessPayoutCommandHandler | PS | `appfinancials` | `IHasRestrictableFields` | StripeTransferId | **Preserve verbatim** the existing `!string.IsNullOrWhiteSpace` guard — do not simplify to `!= null`, it already closes the `""` gap |
| RetryFailedPayoutCommandHandler | PS | `appfinancials` | `IHasRestrictableFields` | StripeTransferId | Same executor, same guard to preserve; needs its own `RestrictableResource` implementation, don't fork the guard logic |
| UpdateMarketplaceCommissionRateCommandHandler | UA | `appfinancials` | `IBlanketRestrictedWrite` | GlobalCommissionRate | Default-value collision (0m is a real rate), structurally forced, same reasoning as UpdateGlobalCommissionRate in Wave 2 |
| UpdatePluginDefinitionCommandHandler | UA | `plugincatalog` | `IHasRestrictableFields` | Description, DescriptionAr, ManifestJson | 16-field "single atomic operation" per its own doc comment — still plain named properties, precision applies |
| UpdatePluginSettingsCommandHandler | UA | `plugincatalog` | `IHasRestrictableFields` | SettingsJson | Commonly holds tenant-admin's own third-party API keys — high-value target despite being a single opaque field |
| SetPluginDataCommandHandler | UA | `plugindatastore` | `IHasRestrictableFields` | ValueJson | — |
| UpgradePluginCommandHandler | UA | `plugincatalog` | `IHasRestrictableFields` | PluginVersionId | Weak candidate (version pointer, not personal/financial); wired for structural consistency |
| RollbackPluginInstallationCommandHandler | UA | `plugincatalog` (unconfirmed) | ⚠ needs-classification | PluginVersionId | **Dead code** — has a full handler but zero call sites from any controller today. Confirm with the team whether it's intentionally unwired before assigning a real resource key |
| UpdateIntegrationCommandHandler | UA | `integrations` | `IHasRestrictableFields` | Name, Description | Shares `integrations` resource key with UpdateApiKeyCommand below — see §2, and note this pair shares the key because BOTH controllers fall back to the identical `IntegrationsController` name, not because of a deliberate design choice |
| UpdateApiKeyCommandHandler | PS | `integrations` | `IHasRestrictableFields` | Name, Description, Scopes, IpWhitelist | Fully patch-safe as of this session's IpWhitelist fix — confirmed ready for all four fields, no further handler change needed beyond wiring the marker |

### Wave 5 — Communication (1 handler, needs its own classification confirmed)

| Handler | Shape | Resource key | Marker | Restrictable fields | Flag |
|---|---|---|---|---|---|
| UpdateMessageTemplateCommandHandler | UA | `messagetemplates` | `IBlanketRestrictedWrite` | Subject, Body, Description | Lives in `src/Core/Core.Application/Features/MessageTemplates/`, **not** under any module's own `Commands/` folder — the original finding's module list never covered it. `PlaceholderSchema`/`DesignVariables`/`Category`/`Tags` all assigned unconditionally too but excluded as structural config, not FLS-shaped content. **Resource-key gotcha**: the controller's route is kebab-case (`message-templates`) but the fallback derivation reads the ASP.NET route-data controller value (`MessageTemplates`, from the class name), not the route template — use `messagetemplates`, no hyphen, confirmed against the `tenantpaymentgateways` proof-target precedent |

---

## 5. Open items to resolve before implementation starts

1. **`UpdateEditionCommandHandler`'s 5 unconditional naming fields** (Wave 2) have no null-check path
   at all, which is *worse* than the accepted omission-erasure limitation — there is no "leave
   unchanged" option regardless of marker. Fix the handler to null-check those 5 first (small,
   isolated), or ship Wave 2 with `IBlanketRestrictedWrite` on `editions` and revisit.
2. **`SetEditionFeatureCommandHandler`** delegates to `IEditionRepository.UpsertFeatureValueAsync`,
   whose own null-handling for `DisplayLabelEn`/`IsHighlight`/`HighlightOrder` was not traced from
   the handler alone. Read that repository method before assigning a marker.
3. **`CancelSubscriptionCommandHandler` / `SuspendSubscriptionCommandHandler`** bundle a lifecycle
   action with one financial field (`CustomRefundAmount`). Whether a field-restricted admin should be
   able to perform the lifecycle action at all is a product call, not an engineering one — resolve
   with whoever owns subscription policy before wiring. Their `UseFallback=true` path through
   `IFallbackDowngradeService` needs tracing either way.
4. **`RollbackPluginInstallationCommandHandler`** is dead code (a real handler, zero live call
   sites). Confirm with the team whether it's intentionally parked before spending effort wiring a
   resource key that doesn't exist yet.
5. **`UpdateRetentionPolicyCommandHandler`** has only weak restriction-candidate fields
   (`RetentionDays`, `ExpiryAction`). Confirm with compliance whether this resource needs an FLS gate
   at all before wiring it for a candidate that may never be configured.
6. **Config-time validation** (§3) — confirm whether a required-field registry already exists
   (validators, DTO annotations) before building a new one to support the "required field may not be
   restricted" check.

None of these block starting Wave 1 or most of Wave 3/4 — they're scoped to specific handlers within
Wave 2 and one entry each in Wave 3/4.

---

## 6. Test and verification approach (mirrors the three shipped Tier 1 proof targets exactly)

Per handler: one new test file in *that handler's own module test project* (not
`AuthorizationGates.Tests` — that project's completeness gate is about `IsSuperAdmin`/
`IsSystemProtectedAdmin` authority checks, a different mechanism from field restriction, and does not
scan for `IHasRestrictableFields`/`IBlanketRestrictedWrite`). Matches
`ConfigureTenantGatewayFieldRestrictionTests.cs` / `SetEditionPricesCommandHandlerTests.cs` /
`UpdateAdminFieldRestrictionTests.cs`:

- One test proving the write is rejected when the caller's `RestrictedFields` names a field the
  command is trying to set (or, for Blanket markers, any field on the resource at all).
- One test proving an unrestricted caller's identical write still succeeds.
- One test proving a caller restricted from an *unrelated* resource is unaffected (guards against a
  resource-key typo silently gating the wrong handler).
- **Mutation-test every guard** before counting it done: temporarily make the marker a no-op (comment
  out the `RestrictableResource` implementation or the interface declaration), confirm the rejection
  test goes red, restore, confirm green again — the same red-then-green discipline the test-fallout
  fix used on the null-tenant guards this session.

## 7. Exit criteria

- Every handler in §4 has its marker wired, or is explicitly parked with a reason in §5 that stays
  current.
- Every new guard is mutation-tested per §6.
- Config-time validation (§3) rejects a required+restricted combination, checked once, covering every
  resource in this rollout and the three already-shipped Tier 1 resources alike.
- `scripe build backend` and `scripe test backend` both green.
- This document's open items (§5) are each closed with a recorded decision, not silently dropped.

---

**Stop point.** This is a plan, not a build. No handler listed above has been touched. Per the user's
request this session, the next action is implementation — starting with Wave 1 — only once explicitly
authorized.

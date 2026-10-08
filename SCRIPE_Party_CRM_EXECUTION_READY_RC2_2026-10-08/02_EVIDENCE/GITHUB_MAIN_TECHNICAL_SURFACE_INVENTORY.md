# GitHub Source-Level Inventory — 2026-10-08
**Truth:** REPOSITORY TREE ONLY. These are file counts and named surfaces at fixed commits; not feature-completion assessments, runtime test results or proof every file was read.
**Backend:** `SCRIPE-org/SCRIPE-Backend` `main` `d5fc2468b3393ff35d67cb2724342eb49dd89943` (5,422 repository files).
**Frontend:** `SCRIPE-org/SCRIPE-Frontend` `main` `102d521acf3946f2dbaf614d010449b7e387b613` (4,177 repository files).
**Important:** An actively developed local `QA/Refactor-Venue` branch was identified by the previous Codex report. Main snapshots must not be substituted for that working tree when certifying recent Venue changes.

## Backend module-level structural coverage

| Module | Files under `src/Modules/` | Domain entity/enum files in Entities | Host controllers | Test `.cs` files under named test project (rough) | Source depth |
|---|---:|---:|---:|---:|---|
| Analytics | 51 | 2 | 1 | 0 | Tree/selected source, not complete |
| CatalogPricing | 172 | 27 | 3 | 35 | Tree/selected source, not complete |
| Communication | 79 | 4 | 3 | 6 | Tree/selected source, not complete |
| Compliance | 181 | 11 | 7 | 0 | Tree/selected source, not complete |
| CustomFields | 450 | 17 | 10 | 122 | Tree/selected source, not complete |
| Entitlements | 999 | 67 | 34 | 61 | Tree/selected source, not complete |
| Finance | 79 | 11 | 2 | 4 | Tree/selected source, not complete |
| Hrms | 167 | 7 | 7 | 39 | Tree/selected source, not complete |
| Identity | 777 | 41 | 8 | 62 | Tree/selected source, not complete |
| Integrations | 104 | 5 | 2 | 0 | Tree/selected source, not complete |
| Marketplace | 131 | 14 | 6 | 0 | Tree/selected source, not complete |
| Media | 84 | 4 | 3 | 0 | Tree/selected source, not complete |
| OrganizationCore | 144 | 6 | 6 | 35 | Tree/selected source, not complete |
| PartyKernel | 166 | 7 | 7 | 39 | Tree/selected source, not complete |
| Plugins | 116 | 8 | 6 | 0 | Tree/selected source, not complete |
| Venue | 287 | 30 | 14 | 84 | Tree/selected source, not complete |
| WorkManagement | 52 | 1 | 1 | 0 | Tree/selected source, not complete |

> The Domain Entities directory may contain enums and support types. Counts represent filenames, **not** active business aggregates.

## Frontend module-level structural coverage

| `src/modules/` directory | Files | `.tsx` files | `.test.*` files | Review depth |
|---|---:|---:|---:|---|
| `admin` | 746 | 252 | 16 | File inventory; Party and Venue CustomerPicker code inspected |
| `analytics` | 118 | 26 | 1 | File inventory; Party and Venue CustomerPicker code inspected |
| `billing` | 476 | 187 | 13 | File inventory; Party and Venue CustomerPicker code inspected |
| `custom-fields` | 397 | 150 | 119 | File inventory; Party and Venue CustomerPicker code inspected |
| `hrms` | 94 | 7 | 0 | File inventory; Party and Venue CustomerPicker code inspected |
| `marketplace` | 95 | 13 | 0 | File inventory; Party and Venue CustomerPicker code inspected |
| `media` | 7 | 1 | 0 | File inventory; Party and Venue CustomerPicker code inspected |
| `party-kernel` | 88 | 7 | 0 | File inventory; Party and Venue CustomerPicker code inspected |
| `plugins` | 86 | 20 | 2 | File inventory; Party and Venue CustomerPicker code inspected |
| `shared` | 1056 | 272 | 14 | File inventory; Party and Venue CustomerPicker code inspected |
| `venue` | 280 | 97 | 43 | File inventory; Party and Venue CustomerPicker code inspected |
| `work-management` | 17 | 1 | 0 | File inventory; Party and Venue CustomerPicker code inspected |

## Observed structural constraints
- `CRM` is not a standalone directory under `src/Modules` or `src/modules` at these main commits. The current `PlatformLead` and its histories remain in Entitlements.
- Only a directory inventory was read for all modules. No build, Testcontainers, provider runtime verification or UX screenshot review was performed as part of this snapshot.
- Test file counts do not indicate passing tests, quality, business coverage or provider parity.
- `/Host/API/Controllers/...` lives outside `src/Modules/` and must be inventoried independently when mapping endpoints.
- Frontend module folders do **not** have a one-to-one correspondence with backend bounded contexts. For example, `billing` is not proof of a tenant Finance product and `shared` contains documentation/UI capabilities.

## Backend enumerated module components (sampled from GitHub tree; NOT behavior-verified)

### Analytics
- [Backend module source](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/Analytics/) · [Host controllers](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Host/API/Controllers/Analytics/) when present.
- **Named entity and support files:** AnalyticsEvent, AnalyticsDailyMetric.
- **Controller families (summarized):** Analytics.
- **Interpretation:** Basic events and daily metric representations; BI, metric governance, event availability and runtime proof require audit.
- **Status:** `SOURCE_EXISTS`, with `FUNCTIONAL_BEHAVIOR_NOT_FULLY_AUDITED` unless a separate evidence card proves it.

### CatalogPricing
- [Backend module source](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/CatalogPricing/) · [Host controllers](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Host/API/Controllers/CatalogPricing/) when present.
- **Named entity and support files:** CatalogItem, Offering, PriceBook, PriceBookVersion, PriceEntry, PriceQuote, PriceQuoteOverride, PriceSnapshot, ResourceRentalOffering, DiscountRule, CustomerAgreementRate, TaxCategory.
- **Controller families (summarized):** PriceQuotes, ResourceRentalPricing, TaxCategories.
- **Interpretation:** Price/quote and commercial definition surfaces; do not claim all sales product pricing or provider parity.
- **Status:** `SOURCE_EXISTS`, with `FUNCTIONAL_BEHAVIOR_NOT_FULLY_AUDITED` unless a separate evidence card proves it.

### Communication
- [Backend module source](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/Communication/) · [Host controllers](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Host/API/Controllers/Communication/) when present.
- **Named entity and support files:** ChannelConfiguration, DeliveryAttempt, MessageTemplateVersion, SentSmsLog.
- **Controller families (summarized):** Emails, MessageTemplates, Notifications.
- **Interpretation:** Delivery contracts, opt-in/consent, channels and per-tenant messaging context require precise audit.
- **Status:** `SOURCE_EXISTS`, with `FUNCTIONAL_BEHAVIOR_NOT_FULLY_AUDITED` unless a separate evidence card proves it.

### Compliance
- [Backend module source](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/Compliance/) · [Host controllers](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Host/API/Controllers/Compliance/) when present.
- **Named entity and support files:** ConsentPurpose, ConsentRecord, ConsentSnapshot, DataSubjectRequest, RetentionPolicy, RetentionExecution, DataInventoryItem, ComplianceReport.
- **Controller families (summarized):** 7 controllers.
- **Interpretation:** Sensitive data and youth-data obligations need applied tests, not mere presence of tables.
- **Status:** `SOURCE_EXISTS`, with `FUNCTIONAL_BEHAVIOR_NOT_FULLY_AUDITED` unless a separate evidence card proves it.

### CustomFields
- [Backend module source](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/CustomFields/) · [Host controllers](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Host/API/Controllers/CustomFields/) when present.
- **Named entity and support files:** CustomField, FieldDefinition, FieldVersion, FieldGroup, FieldOption, OptionSet, EntityFieldValue, CustomFieldValue, FieldVisibilityRule, FieldValueSnapshot.
- **Controller families (summarized):** 10 controllers.
- **Interpretation:** Rich extension surfaces exist; avoid using custom fields instead of canonical identity/Party identifiers.
- **Status:** `SOURCE_EXISTS`, with `FUNCTIONAL_BEHAVIOR_NOT_FULLY_AUDITED` unless a separate evidence card proves it.

### Entitlements
- [Backend module source](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/Entitlements/) · [Host controllers](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Host/API/Controllers/Entitlements/) when present.
- **Named entity and support files:** Edition, EditionPrice, Feature, TenantSubscription, TenantPlan, TenantPlanPrice, Invoice, CommissionInvoice, PlatformLead, LeadActivity, LeadCommunicationLog, PendingSignupSession.
- **Controller families (summarized):** 34 controllers, including Leads, SignupCheckout, Subscriptions, Editions, Onboarding.
- **Interpretation:** Platform licensing and commercial control; legacy sales and tenant-created price semantics require extraction classification.
- **Status:** `SOURCE_EXISTS`, with `FUNCTIONAL_BEHAVIOR_NOT_FULLY_AUDITED` unless a separate evidence card proves it.

### Finance
- [Backend module source](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/Finance/) · [Host controllers](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Host/API/Controllers/Finance/) when present.
- **Named entity and support files:** CustomerInvoice, CustomerInvoiceLine, CustomerInvoiceAdjustment, RecordedPayment, PaymentAllocation, PaymentReceipt, PaymentRefund.
- **Controller families (summarized):** CustomerInvoices, RecordedPayments.
- **Interpretation:** Operational receivables and recorded payments exist; general ledger/COA claim in docs.zip not evidenced by entity inventory.
- **Status:** `SOURCE_EXISTS`, with `FUNCTIONAL_BEHAVIOR_NOT_FULLY_AUDITED` unless a separate evidence card proves it.

### Hrms
- [Backend module source](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/Hrms/) · [Host controllers](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Host/API/Controllers/Hrms/) when present.
- **Named entity and support files:** StaffMember, EmploymentRecord, StaffAssignment, StaffAvailability, Certification, Qualification, StaffCompetency.
- **Controller families (summarized):** StaffMembers, EmploymentRecords, StaffAssignments, StaffAvailabilities, Certifications, Qualifications, StaffCompetencies.
- **Interpretation:** Workforce profile and assignments present; PartyId linkage missing in inspected StaffMember.
- **Status:** `SOURCE_EXISTS`, with `FUNCTIONAL_BEHAVIOR_NOT_FULLY_AUDITED` unless a separate evidence card proves it.

### Identity
- [Backend module source](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/Identity/) · [Host controllers](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Host/API/Controllers/Identity/) when present.
- **Named entity and support files:** Admin, User, Tenant, TenantMembership, Role, Permission, IdentityProvider, OAuthApplication, OperationalScopeGrant, Workspace, MenuItem.
- **Controller families (summarized):** Admins, IdentityContext, IdentityProviders, OAuthApplications, Permissions, Roles, UserGroups, Users.
- **Interpretation:** Auth and tenant membership/system workspaces; exact privileged platform-to-tenant access must be reviewed.
- **Status:** `SOURCE_EXISTS`, with `FUNCTIONAL_BEHAVIOR_NOT_FULLY_AUDITED` unless a separate evidence card proves it.

### Integrations
- [Backend module source](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/Integrations/) · [Host controllers](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Host/API/Controllers/Integrations/) when present.
- **Named entity and support files:** ApiKey, ApiKeyDailyStats, ApiKeyScopeChangeLog, ApiKeyUsageLog, Integration.
- **Controller families (summarized):** 2 controllers.
- **Interpretation:** API keys and machine integration; provisioning and CRM public intake adapters need contracts.
- **Status:** `SOURCE_EXISTS`, with `FUNCTIONAL_BEHAVIOR_NOT_FULLY_AUDITED` unless a separate evidence card proves it.

### Marketplace
- [Backend module source](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/Marketplace/) · [Host controllers](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Host/API/Controllers/Marketplace/) when present.
- **Named entity and support files:** AppListing, AppPurchase, AppCategory, AppReview, DeveloperProfile, DeveloperPayout.
- **Controller families (summarized):** 6 controllers.
- **Interpretation:** Existing extensions marketplace code does not prove commercial readiness.
- **Status:** `SOURCE_EXISTS`, with `FUNCTIONAL_BEHAVIOR_NOT_FULLY_AUDITED` unless a separate evidence card proves it.

### Media
- [Backend module source](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/Media/) · [Host controllers](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Host/API/Controllers/Media/) when present.
- **Named entity and support files:** MediaFile, MediaFolder, MediaAccessGrant, Medias.
- **Controller families (summarized):** Media controllers.
- **Interpretation:** Binary assets and access; business document lifecycles remain separately owned.
- **Status:** `SOURCE_EXISTS`, with `FUNCTIONAL_BEHAVIOR_NOT_FULLY_AUDITED` unless a separate evidence card proves it.

### OrganizationCore
- [Backend module source](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/OrganizationCore/) · [Host controllers](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Host/API/Controllers/OrganizationCore/) when present.
- **Named entity and support files:** LegalEntity, BusinessUnit, Branch, Department, Team, Site.
- **Controller families (summarized):** LegalEntities, BusinessUnits, Branches, Departments, Teams, Sites.
- **Interpretation:** Tenant-internal hierarchy; Party organizations are external/interacting real-world legal or business entities.
- **Status:** `SOURCE_EXISTS`, with `FUNCTIONAL_BEHAVIOR_NOT_FULLY_AUDITED` unless a separate evidence card proves it.

### PartyKernel
- [Backend module source](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/PartyKernel/) · [Host controllers](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Host/API/Controllers/PartyKernel/) when present.
- **Named entity and support files:** Party, PartyPerson, PartyOrganization, ContactPoint, PartyRole, PartyRelationship, MergeCandidate.
- **Controller families (summarized):** Parties, PartyPeople, PartyOrganizations, ContactPoints, PartyRoles, PartyRelationships, MergeCandidates.
- **Interpretation:** Foundation incomplete for atomic typed creation, search, identifiers, merge and CRM integration.
- **Status:** `SOURCE_EXISTS`, with `FUNCTIONAL_BEHAVIOR_NOT_FULLY_AUDITED` unless a separate evidence card proves it.

### Plugins
- [Backend module source](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/Plugins/) · [Host controllers](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Host/API/Controllers/Plugins/) when present.
- **Named entity and support files:** PluginDefinition, PluginInstallation, PluginExecutionLog, PluginPermissionGrant, PluginVersion.
- **Controller families (summarized):** 6 controllers.
- **Interpretation:** Plugin operational availability and security boundaries require live proof.
- **Status:** `SOURCE_EXISTS`, with `FUNCTIONAL_BEHAVIOR_NOT_FULLY_AUDITED` unless a separate evidence card proves it.

### Venue
- [Backend module source](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/Venue/) · [Host controllers](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Host/API/Controllers/Venue/) when present.
- **Named entity and support files:** VenueProfile, Facility, FacilityResourceProfile, SchedulableResource, ResourceCapacityBucket, Reservation, BookingHold, BookingRequest, BookingStatusHistory, MaintenanceBlock.
- **Controller families (summarized):** 14 controllers incl Availability, BookingHolds, Reservations, OperationsCalendar.
- **Interpretation:** Strong workstream; current branch may differ from main and a parallel refactor exists.
- **Status:** `SOURCE_EXISTS`, with `FUNCTIONAL_BEHAVIOR_NOT_FULLY_AUDITED` unless a separate evidence card proves it.

### WorkManagement
- [Backend module source](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/WorkManagement/) · [Host controllers](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Host/API/Controllers/WorkManagement/) when present.
- **Named entity and support files:** WorkItem.
- **Controller families (summarized):** 1 controller.
- **Interpretation:** Generic tasks; do not silently fold CRM activities or complex service-project fulfillment into WorkItem.
- **Status:** `SOURCE_EXISTS`, with `FUNCTIONAL_BEHAVIOR_NOT_FULLY_AUDITED` unless a separate evidence card proves it.

# STAGE 305 — Audit Redaction Coverage, Second Pass

**State:** COMPLETE for the bounded second-pass inventory of high-confidence sensitive string fields. Stage 4 remains PARTIAL.

## Actual stage scope

A bounded static scan of owning module `Domain/Entities` files looked for auditable entities and unmarked string-property names associated with identifiers, tokens, credentials, addresses, free text, payloads, and diagnostics. Each candidate was checked against its owning model documentation and current source. PartyKernel was excluded from modification. The scan is a heuristic inventory, not a formal parser or proof that all PII fields have been found.

## Decisions and ownership

Reused Core's existing `AuditRedactedAttribute`; `AuditableEntityInterceptor` replaces marked mapped property values with `[REDACTED]` in entity-change payloads. Metadata stays on the owning domain property. No new cross-module service or persistence layer was added.

## Files and real code changes

Sensitive properties were marked in these 19 domain files:

- Analytics: `src/Modules/Analytics/Analytics.Domain/Entities/AnalyticsEvent.cs` — arbitrary event payload.
- Communication: `src/Modules/Communication/Communication.Domain/Entities/MessageTemplateVersion.cs` — editable subject/body template text.
- Compliance: `src/Modules/Compliance/Compliance.Domain/Entities/ComplianceReport.cs`, `DsrModuleExecution.cs`, `RetentionExecution.cs` — signed report URL and diagnostic error text.
- Entitlements: `src/Modules/Entitlements/Entitlements.Domain/Entities/PaymobEventLog.cs`, `StripeEventLog.cs`, `PendingSignupSession.cs`, `OperationalAlert.cs`, `EditionVersion.cs`, `TenantPlanVersion.cs` — sanitized event errors, checkout/session/contact identifiers, alert payload/details, and free-text plan notes.
- Finance: `src/Modules/Finance/Finance.Domain/Entities/PaymentReceipt.cs` — raw idempotency key and arbitrary acknowledgement note.
- Identity: `src/Modules/Identity/Identity.Domain/Entities/IdentityProvider.cs`, `OAuthApplication.cs` — SAML certificate material.
- Marketplace: `src/Modules/Marketplace/Marketplace.Domain/Entities/AppReview.cs`, `AppReviewReply.cs` — user-authored review text.
- Plugins: `src/Modules/Plugins/Plugins.Domain/Entities/PluginApiKey.cs`, `PluginExecutionLog.cs` — credential hash/prefix and error detail.
- Venue: `src/Modules/Venue/Venue.Domain/Entities/BookingIdempotencyRecord.cs` — raw key, stored response JSON, and error detail.

Added owner assertions to Analytics, Finance, and Plugins tests and extended the existing Communication, Compliance, Entitlements, Marketplace, Venue, and Identity metadata tests. No schema, API, migration, database, or Party-owned source changed.

**Before → after:** these model fields could be copied in plaintext into entity-change audit diffs; now the existing interceptor emits its redaction marker for them. Business reads/writes retain their original values.

## Verification

Stable .NET SDK **10.0.400**, Release / `net10.0`, `--no-restore`; no database contacted. Exact invocation form:

```powershell
dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test <project.csproj> -c Release --no-restore --filter FullyQualifiedName~<TestClass> --logger 'console;verbosity=minimal'
```

Current-source focused owner test results:

| Project / test filter | Result | Exit |
|---|---:|---:|
| Analytics.Application.Tests / AnalyticsAuditRedactionMetadataTests | 1 passed | 0 |
| Communication.Application.Tests / CommunicationAuditRedactionMetadataTests | 1 passed | 0 |
| Compliance.Application.Tests / ComplianceAuditRedactionMetadataTests | 1 passed | 0 |
| CustomFields.Application.Tests / CustomFieldsAuditRedactionMetadataTests | 1 passed | 0 |
| Entitlements.Application.Tests / EntitlementsAuditRedactionMetadataTests | 1 passed | 0 |
| Finance.Application.Tests / FinanceAuditRedactionMetadataTests | 1 passed | 0 |
| Hrms.Application.Tests / StaffMemberAuditRedactionMetadataTests | 1 passed | 0 |
| Identity.Application.Tests / IdentityAuditRedactionMetadataTests | 3 passed | 0 |
| Integrations.Application.Tests / IntegrationsAuditRedactionMetadataTests | 1 passed | 0 |
| Marketplace.Application.Tests / MarketplaceAuditRedactionMetadataTests | 1 passed | 0 |
| OrganizationCore.Application.Tests / OrganizationCoreAuditRedactionMetadataTests | 1 passed | 0 |
| Plugins.Application.Tests / PluginsAuditRedactionMetadataTests | 1 passed | 0 |
| Venue.Application.Tests / VenueAuditRedactionMetadataTests | 1 passed | 0 |
| PartyKernel.Application.Tests / PartyKernelAuditRedactionRelationalTests (existing, unmodified) | 2 passed | 0 |
| **Total** | **17 passed, 0 failed, 0 skipped** | **0 for every command** |

The filters built the relevant owning test projects and dependency graphs. The PartyKernel SQLite test exercises shared interceptor payload behavior; Party source/tests were not changed. NU1900 package vulnerability-feed timeout warnings and existing EF1002/CS8981 warnings appeared in unrelated or untouched code. This evidence does not equal a full backend build, module-wide regression, or PostgreSQL audit transaction test.

## Residual candidate review

The same bounded name-based scan leaves `SignupContentSettings.ContentMode`, `IdentityProvider.TokenEndpoint`, `MediaFile.ContentType`, and `PluginVersion.ReleaseNotes` / `ReleaseNotesAr`. Source descriptions identify these as a signup mode, configuration URL, MIME type, and release notes—not direct PII or credentials—so they were not blanket-redacted. The scan is not exhaustive; other property names or non-string data shapes may still carry sensitive data.

## Compatibility and obsolescence

No `[Obsolete]` compatibility API was removed here. Stage 301 already removed proven-unused Venue catalogs and deprecated UoW aliases after checking active registrations/callers. Remaining obsolete export/image APIs, a billing DTO, and an Identity endpoint were outside this slice; no complete external consumer inventory justifying a breaking deletion is established.

## Acceptance status and next work

No historical gate closes; strict DoD remains **2/37**. PostgreSQL is NOT_RUN for this metadata-only slice, and SQL Server/Oracle are NOT_RUN. Stage 4 still requires the remaining anti-replay, audit commit semantics, outbox/inbox delivery, feature/quota/host-composition, and observability checks to be reconciled against their actual evidence. See the rolling acceptance ledger for current gate status.

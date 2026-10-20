# STAGE 304 — Owning-Module Audit Redaction Metadata

**State:** COMPLETE for the bounded sensitive-field audit classification. Full repository audit-payload privacy certification remains open.

## Verified defect and behavior

`src/Core/Core.Infrastructure/Persistence/AuditableEntityInterceptor.cs:348-349` emits `[REDACTED]` only when a mapped CLR property carries Core's existing `AuditRedactedAttribute`. There is no implicit PII/secret detection. Existing PartyKernel relational coverage demonstrates that the shared interceptor redacts marked values on create, update, and delete.

This stage marked sensitive values in the owning domain models and added owner-project reflection regression tests. It did not change the interceptor, data-access behavior, schema, API, migrations, or Party-owned source.

## Implemented inventory

**Identity domain:** `User.cs`, `Admin.cs`, `RefreshToken.cs`, `OtpCode.cs`, `QrLoginSession.cs`, `DeviceRegistration.cs`, `ExternalLogin.cs`, `IdentityProvider.cs`, `OAuthApplication.cs`, `TenantDomain.cs`, `AdminPasskey.cs`, `WebAuthnChallenge.cs`, and `Tenant.cs`. Marked personal identifiers, credentials, login/session tokens, provider credentials, device identifiers/push tokens, WebAuthn material, verification tokens, and tenant address.

**Other owning modules:**

- Communication: `SentSmsLog.cs`, `DeliveryAttempt.cs` — phone, message content, failure/result diagnostics.
- Compliance: `ConsentRecord.cs`, `DataSubjectRequest.cs`, `DsrStatusHistory.cs` — IP/user-agent, subject email, notes/resolution, export link and export payload.
- CustomFields: `CustomFieldEncryptionAuditLog.cs`, `CustomFieldTenantEncryptionKey.cs`, `CustomFieldMigrationSession.cs` — IP/user-agent, encrypted tenant secret, migration error diagnostics.
- Entitlements: `AnalyticsReportPreference.cs`, `PlatformLead.cs`, `DunningNotification.cs`, `TrialNotification.cs`, `LeadCommunicationLog.cs`, `TenantPaymentGateway.cs` — contact data, email bodies/recipients, diagnostics, encrypted gateway secrets.
- Integrations: `ApiKey.cs` — credential prefix/hash and IP allowlist.
- Marketplace: `DeveloperProfile.cs` — support email and Stripe Connect account identifier.
- OrganizationCore: `Site.cs` — address.
- Venue: `GuestReservationAccess.cs` — bearer-token hash and revocation reason.

**Regression tests:** added one owner-project test class each under Identity, HRMS, Communication, Compliance, CustomFields, Entitlements, Integrations, Marketplace, OrganizationCore, and Venue. Tests assert the sensitive properties have the Core marker; no test makes a database connection.

Overall, this slice changes 32 domain source files and adds 10 focused test files. PartyKernel source was not changed.

## Verification

Environment: local Windows process execution, stable .NET SDK **10.0.400**, Release / `net10.0`, `--no-restore`; no database was contacted. The exact invocation form was:

```powershell
dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test <project.csproj> -c Release --no-restore --filter FullyQualifiedName~<TestClass> --logger 'console;verbosity=minimal'
```

| Project / filter | Result | Exit |
|---|---:|---:|
| Identity.Application.Tests / IdentityAuditRedactionMetadataTests | 3 passed, 0 failed, 0 skipped | 0 |
| Hrms.Application.Tests / StaffMemberAuditRedactionMetadataTests | 1 passed, 0 failed, 0 skipped | 0 |
| Communication.Application.Tests / CommunicationAuditRedactionMetadataTests | 1 passed, 0 failed, 0 skipped | 0 |
| Compliance.Application.Tests / ComplianceAuditRedactionMetadataTests | 1 passed, 0 failed, 0 skipped | 0 |
| CustomFields.Application.Tests / CustomFieldsAuditRedactionMetadataTests | 1 passed, 0 failed, 0 skipped | 0 |
| Entitlements.Application.Tests / EntitlementsAuditRedactionMetadataTests | 1 passed, 0 failed, 0 skipped | 0 |
| Integrations.Application.Tests / IntegrationsAuditRedactionMetadataTests | 1 passed, 0 failed, 0 skipped | 0 |
| Marketplace.Application.Tests / MarketplaceAuditRedactionMetadataTests | 1 passed, 0 failed, 0 skipped | 0 |
| OrganizationCore.Application.Tests / OrganizationCoreAuditRedactionMetadataTests | 1 passed, 0 failed, 0 skipped | 0 |
| Venue.Application.Tests / VenueAuditRedactionMetadataTests | 1 passed, 0 failed, 0 skipped | 0 |
| PartyKernel.Application.Tests / PartyKernelAuditRedactionRelationalTests (existing suite) | 2 passed, 0 failed, 0 skipped | 0 |
| **Total** | **14 passed, 0 failed, 0 skipped** | **0 for every command** |

The 10 owner-project test commands compiled their respective projects and dependencies. The existing PartyKernel relational test uses SQLite to exercise the shared interceptor's actual audit payload behavior; it was run read-only with respect to Party-owned source. Build output included NU1900 vulnerability-feed timeout warnings and pre-existing EF1002/CS8981 warnings in untouched code. This is targeted build-and-test evidence, not a full solution build, PostgreSQL integration test, or provider certification.

## Scope and remaining limits

This closes only the identified property-classification gaps. The marker test proves metadata presence; the shared PartyKernel relational test proves interceptor behavior for marked properties, not each module's full persistence mapping. Additional auditable fields outside the reviewed entity inventory may still need classification. No goal-wide acceptance gate is closed, and historical strict DoD remains **2/37**.

## Obsolete-code review

The current source retains `[Obsolete]` markings on legacy export/image APIs, a billing DTO, and an Identity endpoint. These are compatibility/deprecation contracts outside Stage 304. Stage 301 already removed the verified unused, unregistered Venue catalogs and migrated in-repository callers from deprecated UoW aliases to `IVenueUnitOfWork`. The remaining markers were not removed: this checkpoint did not establish that all external consumers had migrated, and removing compatibility endpoints/types without that evidence would risk breaking callers. No unrelated compatibility API was deleted.

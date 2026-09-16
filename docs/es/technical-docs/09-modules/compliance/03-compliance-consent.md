# [modules.compliance.consent.title]

[modules.compliance.consent.intro]

> [!NOTE]
> **[modules.compliance.consent.infoTitle]**
> 
> [modules.compliance.consent.infoContent]

## [modules.compliance.consent.flowTitle]

[modules.compliance.consent.flowIntro]

```mermaid
graph TD
    submit(["[modules.compliance.consent.nodeSubmit]"])
    %% submit: [modules.compliance.consent.descSubmit]
    validate{{"[modules.compliance.consent.nodeValidate]"}}
    %% validate: [modules.compliance.consent.descValidate]
    ledger(["[modules.compliance.consent.nodeLedger]"])
    %% ledger: [modules.compliance.consent.descLedger]
    upsert(["[modules.compliance.consent.nodeUpsert]"])
    %% upsert: [modules.compliance.consent.descUpsert]
    events["[modules.compliance.consent.nodeEvents]"]
    %% events: [modules.compliance.consent.descEvents]
    expiry["[modules.compliance.consent.nodeExpiry]"]
    %% expiry: [modules.compliance.consent.descExpiry]
    submit -->|"[modules.compliance.consent.connSubmitValidate]"| validate
    validate -->|"[modules.compliance.consent.connValidateLedger]"| ledger
    ledger -->|"[modules.compliance.consent.connLedgerUpsert]"| upsert
    upsert -->|"[modules.compliance.consent.connUpsertEvents]"| events
    expiry -->|"[modules.compliance.consent.connExpiryUpsert]"| upsert
```

## [modules.compliance.consent.purposesTitle]

[modules.compliance.consent.purposesIntro]

| [modules.compliance.consent.purposesKey] | [modules.compliance.consent.purposesBasis] | [modules.compliance.consent.purposesRequired] | [modules.compliance.consent.purposesSort] | [modules.compliance.consent.purposesActive] |
| --- | --- | --- | --- | --- |
| essential | [modules.compliance.consent.basisContract] | True | 1 | True |
| marketing | [modules.compliance.consent.basisConsent] | False | 2 | True |
| analytics | [modules.compliance.consent.basisConsent] | False | 3 | True |

<!-- AddConsentPurposeCommandValidator.cs -->
```csharp
RuleFor(x => x.RegulationProfileId).NotEmpty().WithMessage("Regulation profile ID is required.");
RuleFor(x => x.Key)
    .NotEmpty().WithMessage("Purpose key is required.")
    .MaximumLength(100).WithMessage("Purpose key must not exceed 100 characters.")
    .Matches(@"^[a-z0-9_\.\-]+$").WithMessage("Purpose key must use lowercase letters, digits, underscores, dots or hyphens.");
RuleFor(x => x.Name)
    .NotEmpty().WithMessage("Purpose name is required.")
    .MaximumLength(200).WithMessage("Purpose name must not exceed 200 characters.");
RuleFor(x => x.LegalBasis)
    .NotEmpty().WithMessage("Legal basis is required.")
    .MaximumLength(100).WithMessage("Legal basis must not exceed 100 characters.");
RuleFor(x => x.SortOrder)
    .GreaterThanOrEqualTo(0).WithMessage("Sort order cannot be negative.");
```

## [modules.compliance.consent.immutabilityTitle]

[modules.compliance.consent.immutabilityIntro]

<!-- ConsentSnapshotRepository.cs -->
```csharp
public async Task UpsertAsync(ConsentSnapshot snapshot, CancellationToken ct = default)
{
    var existing = await context.Set<ConsentSnapshot>()
        .FirstOrDefaultAsync(s => s.SubjectId == snapshot.SubjectId
                               && s.PurposeId == snapshot.PurposeId
                               && s.TenantId == snapshot.TenantId, ct);
    if (existing is null)
        await context.Set<ConsentSnapshot>().AddAsync(snapshot, ct);
    else
    {
        existing.CurrentAction = snapshot.CurrentAction;
        existing.ConsentVersion = snapshot.ConsentVersion;
        existing.RequiresReConsent = snapshot.RequiresReConsent;
        existing.LastUpdatedAt = snapshot.LastUpdatedAt;
    }
}
```

## [modules.compliance.consent.entitiesTitle]

[modules.compliance.consent.entitiesIntro]

### [modules.compliance.consent.entitiesLedgerTitle]

| [modules.compliance.consent.field] | [modules.compliance.consent.type] | [modules.compliance.consent.description] |
| --- | --- | --- |
| Id | Guid | [modules.compliance.consent.fId] |
| TenantId | Guid | [modules.compliance.consent.fTenantId] |
| SubjectId | Guid | [modules.compliance.consent.fSubjectId] |
| PurposeId | Guid | [modules.compliance.consent.fPurposeId] |
| Action | Enum (Granted/Withdrawn) | [modules.compliance.consent.fAction] |
| RecordedAt | DateTime | [modules.compliance.consent.fRecordedAt] |
| ConsentVersion | String | [modules.compliance.consent.fConsentVersion] |
| IpAddress | String | [modules.compliance.consent.fIpAddress] |
| UserAgent | String | [modules.compliance.consent.fUserAgent] |
| RegulationBasis | String | [modules.compliance.consent.fRegulationBasis] |
| CollectionMethod | String | [modules.compliance.consent.fCollectionMethod] |

### [modules.compliance.consent.entitiesSnapshotTitle]

| [modules.compliance.consent.field] | [modules.compliance.consent.type] | [modules.compliance.consent.description] |
| --- | --- | --- |
| Id | Guid | [modules.compliance.consent.fId] |
| TenantId | Guid | [modules.compliance.consent.fTenantId] |
| SubjectId | Guid | [modules.compliance.consent.fSubjectId] |
| PurposeId | Guid | [modules.compliance.consent.fPurposeId] |
| CurrentAction | Enum (Granted/Withdrawn) | [modules.compliance.consent.fCurrentAction] |
| LastUpdatedAt | DateTime | [modules.compliance.consent.fLastUpdatedAt] |
| RequiresReConsent | Boolean | [modules.compliance.consent.fRequiresReConsent] |
| ConsentVersion | String | [modules.compliance.consent.fConsentVersion] |

## [modules.compliance.consent.bestPracticesTitle]

| [modules.compliance.consent.doTitle] | [modules.compliance.consent.dontTitle] |
| --- | --- |
| ✅ [modules.compliance.consent.do1] | ❌ [modules.compliance.consent.dont1] |
| ✅ [modules.compliance.consent.do2] | ❌ [modules.compliance.consent.dont2] |
| ✅ [modules.compliance.consent.do3] | ❌ [modules.compliance.consent.dont3] |

## [modules.compliance.consent.endpointsTitle]

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/consent` | [modules.compliance.consent.epRecord] | AdminOrUser | `compliance_consent.manage` |
| `POST` | `/api/v1/compliance/consent/withdraw` | [modules.compliance.consent.epWithdraw] | AdminOrUser | `compliance_consent.manage` |
| `GET` | `/api/v1/compliance/consent/me` | [modules.compliance.consent.epGetMy] | UserOnly | `compliance_consent.view_self` |
| `GET` | `/api/v1/compliance/consent` | [modules.compliance.consent.epList] | AdminOnly | `compliance_consent.view` |
| `GET` | `/api/v1/compliance/consent/analytics` | [modules.compliance.consent.epAnalytics] | AdminOnly | `compliance_consent.view_analytics` |

---

## See Also

- [[modules.compliance.overview.title]](../../technical-docs/09-modules/compliance)
- [Trabajos en Segundo Plano (Background Jobs)](../../technical-docs/07-infrastructure)


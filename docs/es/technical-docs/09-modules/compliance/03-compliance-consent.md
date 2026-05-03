# [ES] Consent Management

[ES] Consent Management records every time a user grants or withdraws consent for a specific purpose (e.g. marketing emails, analytics tracking). NEXORA stores the full consent audit trail including timestamp, IP address, user agent, and the exact consent version shown.

> [!NOTE]
> **[modules.compliance.consent.infoTitle]**
> 
> [modules.compliance.consent.infoContent]

## [ES] Consent State Flow

[modules.compliance.consent.flowIntro]

```mermaid
graph TD
    purpose(["[ES] Consent Purpose"])
    %% purpose: [ES] Defines what is being consented to (e.g. Marketing)
    record(["[ES] Consent Record"])
    %% record: [ES] User's current state (Granted/Revoked) per purpose
    snapshot{{"[ES] Consent Snapshot"}}
    %% snapshot: [ES] Immutable point-in-time capture of consent grant/revoke
    job["[ES] Consent Expiry Job"]
    %% job: [ES] Daily job revokes expired consents
    purpose -->|"[ES] templates"| record
    record -->|"[ES] generates on change"| snapshot
    job -->|"[ES] auto-revokes if expired"| record
```

## [ES] Consent Purposes

[ES] Each consent record is tied to a specific purpose. Common purposes include:

| [modules.compliance.consent.purposesCode] | [modules.compliance.consent.purposesDesc] | [modules.compliance.consent.purposesBasis] |
| --- | --- | --- |
| Marketing | [modules.compliance.consent.purposesMarketingDesc] | [modules.compliance.consent.basisConsent] |
| Analytics | [modules.compliance.consent.purposesAnalyticsDesc] | [modules.compliance.consent.basisConsent] |
| ThirdParty | [modules.compliance.consent.purposesThirdPartyDesc] | [modules.compliance.consent.basisConsent] |
| Essential | [modules.compliance.consent.purposesEssentialDesc] | [modules.compliance.consent.basisLegitimate] |

## [ES] Immutability

[ES] Consent records are immutable and track integrity.

<!-- ConsentSnapshot.cs -->
```csharp
public class ConsentSnapshot : BaseEntity<Guid>
{
    public Guid ConsentRecordId { get; set; }
    public ConsentState State { get; set; } // Granted/Revoked
    public DateTime Timestamp { get; set; }
    
    // Hash of (RecordId + State + Timestamp + PreviousHash) for tampering detection
    [MaxLength(256)]
    public string IntegrityHash { get; set; } = null!;
}
```

## [modules.compliance.consent.entitiesTitle]

[modules.compliance.consent.entitiesIntro]

| [modules.compliance.consent.field] | [modules.compliance.consent.type] | [ES] Record, track, and audit user consent grants and withdrawals for GDPR Article 6 and CCPA compliance. |
| --- | --- | --- |
| Id | Guid | [modules.compliance.consent.fId] |
| TenantId | Guid | [modules.compliance.consent.fTenantId] |
| SubjectId | String | [modules.compliance.consent.fSubjectId] |
| PurposeCode | String | [modules.compliance.consent.fPurposeCode] |
| State | Enum | [modules.compliance.consent.fState] |
| IpAddress | String | [modules.compliance.consent.fIpAddress] |
| UserAgent | String | [modules.compliance.consent.fUserAgent] |
| PolicyVersion | String | [modules.compliance.consent.fPolicyVersion] |

## [modules.compliance.consent.bestPracticesTitle]

| [modules.compliance.consent.doTitle] | [modules.compliance.consent.dontTitle] |
| --- | --- |
| ✅ [modules.compliance.consent.do1] | ❌ [modules.compliance.consent.dont1] |
| ✅ [modules.compliance.consent.do2] | ❌ [modules.compliance.consent.dont2] |
| ✅ [modules.compliance.consent.do3] | ❌ [modules.compliance.consent.dont3] |

## [ES] API Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/consent` | [modules.compliance.consent.epRecord] | AdminOnly | `compliance_consent.manage` |
| `GET` | `/api/v1/compliance/consent` | [modules.compliance.consent.epList] | AdminOnly | `compliance_consent.view` |
| `GET` | `/api/v1/compliance/consent/analytics` | [modules.compliance.consent.epAnalytics] | AdminOnly | `compliance_consent.view_analytics` |

---

## See Also

- [[ES] Compliance Module](../../technical-docs/09-modules/compliance)
- [Trabajos en Segundo Plano (Background Jobs)](../../technical-docs/07-infrastructure)


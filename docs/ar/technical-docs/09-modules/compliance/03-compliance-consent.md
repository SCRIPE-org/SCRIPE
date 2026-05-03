# إدارة الموافقة

تسجيل وتتبع وتدقيق منح موافقة المستخدمين وسحبها للامتثال للمادة 6 من GDPR وCCPA.

تسجل إدارة الموافقة في كل مرة يمنح فيها المستخدم موافقته أو يسحبها لغرض محدد (مثل رسائل البريد الإلكتروني التسويقية، تتبع التحليلات). تخزن NEXORA مسار تدقيق الموافقة الكامل بما في ذلك الطابع الزمني وعنوان IP ووكيل المستخدم والنسخة الدقيقة من نص الموافقة المعروضة.

> [!NOTE]
> **[modules.compliance.consent.infoTitle]**
> 
> [modules.compliance.consent.infoContent]

## [AR] Consent State Flow

[modules.compliance.consent.flowIntro]

```mermaid
graph TD
    purpose(["[AR] Consent Purpose"])
    %% purpose: [AR] Defines what is being consented to (e.g. Marketing)
    record(["[AR] Consent Record"])
    %% record: [AR] User's current state (Granted/Revoked) per purpose
    snapshot{{"[AR] Consent Snapshot"}}
    %% snapshot: [AR] Immutable point-in-time capture of consent grant/revoke
    job["[AR] Consent Expiry Job"]
    %% job: [AR] Daily job revokes expired consents
    purpose -->|"[AR] templates"| record
    record -->|"[AR] generates on change"| snapshot
    job -->|"[AR] auto-revokes if expired"| record
```

## أغراض الموافقة

كل سجل موافقة مرتبط بغرض محدد. تشمل الأغراض الشائعة:

| [modules.compliance.consent.purposesCode] | [modules.compliance.consent.purposesDesc] | [modules.compliance.consent.purposesBasis] |
| --- | --- | --- |
| Marketing | [modules.compliance.consent.purposesMarketingDesc] | [modules.compliance.consent.basisConsent] |
| Analytics | [modules.compliance.consent.purposesAnalyticsDesc] | [modules.compliance.consent.basisConsent] |
| ThirdParty | [modules.compliance.consent.purposesThirdPartyDesc] | [modules.compliance.consent.basisConsent] |
| Essential | [modules.compliance.consent.purposesEssentialDesc] | [modules.compliance.consent.basisLegitimate] |

## [AR] Immutability

[AR] Consent records are immutable and track integrity.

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

| [modules.compliance.consent.field] | [modules.compliance.consent.type] | تسجيل وتتبع وتدقيق منح موافقة المستخدمين وسحبها للامتثال للمادة 6 من GDPR وCCPA. |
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

## نقاط نهاية API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/consent` | [modules.compliance.consent.epRecord] | AdminOnly | `compliance_consent.manage` |
| `GET` | `/api/v1/compliance/consent` | [modules.compliance.consent.epList] | AdminOnly | `compliance_consent.view` |
| `GET` | `/api/v1/compliance/consent/analytics` | [modules.compliance.consent.epAnalytics] | AdminOnly | `compliance_consent.view_analytics` |

---

## See Also

- [وحدة الامتثال](../../technical-docs/09-modules/compliance)
- [وظائف الخلفية (Background Jobs)](../../technical-docs/07-infrastructure)


# Управление согласием

Запись, отслеживание и аудит предоставления и отзыва согласия пользователя для соблюдения статьи 6 GDPR и CCPA.

Управление согласием записывает каждый раз, когда пользователь предоставляет или отзывает согласие для определенной цели (например, маркетинговые электронные письма). NEXORA хранит полный журнал аудита, включая метку времени, IP, user-agent и точную показанную версию согласия.

> [!NOTE]
> **[modules.compliance.consent.infoTitle]**
> 
> [modules.compliance.consent.infoContent]

## Поток состояния согласия

[modules.compliance.consent.flowIntro]

```mermaid
graph TD
    purpose(["Цель согласия"])
    %% purpose: Определяет, на что дается согласие (например, Маркетинг)
    record(["Запись согласия"])
    %% record: Текущее состояние пользователя (предоставлено/отозвано) по цели
    snapshot{{"Снимок согласия"}}
    %% snapshot: Неизменяемая фиксация согласия/отзыва в момент времени
    job["Задание на истечение срока"]
    %% job: Ежедневное задание отзывает просроченные согласия
    purpose -->|"шаблоны"| record
    record -->|"генерирует при изменении"| snapshot
    job -->|"авто-отзыв при истечении"| record
```

## Цели согласия

Каждая запись согласия привязана к определенной цели. Общие цели включают:

| [modules.compliance.consent.purposesCode] | [modules.compliance.consent.purposesDesc] | [modules.compliance.consent.purposesBasis] |
| --- | --- | --- |
| Marketing | [modules.compliance.consent.purposesMarketingDesc] | [modules.compliance.consent.basisConsent] |
| Analytics | [modules.compliance.consent.purposesAnalyticsDesc] | [modules.compliance.consent.basisConsent] |
| ThirdParty | [modules.compliance.consent.purposesThirdPartyDesc] | [modules.compliance.consent.basisConsent] |
| Essential | [modules.compliance.consent.purposesEssentialDesc] | [modules.compliance.consent.basisLegitimate] |

## Неизменяемость

Записи согласия неизменяемы и отслеживают целостность.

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

| [modules.compliance.consent.field] | [modules.compliance.consent.type] | Запись, отслеживание и аудит предоставления и отзыва согласия пользователя для соблюдения статьи 6 GDPR и CCPA. |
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

## API Endpoint

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/consent` | [modules.compliance.consent.epRecord] | AdminOnly | `compliance_consent.manage` |
| `GET` | `/api/v1/compliance/consent` | [modules.compliance.consent.epList] | AdminOnly | `compliance_consent.view` |
| `GET` | `/api/v1/compliance/consent/analytics` | [modules.compliance.consent.epAnalytics] | AdminOnly | `compliance_consent.view_analytics` |

---

## See Also

- [Модуль соответствия (Compliance)](../../technical-docs/09-modules/compliance)
- [Фоновые задачи (Background Jobs)](../../technical-docs/07-infrastructure)


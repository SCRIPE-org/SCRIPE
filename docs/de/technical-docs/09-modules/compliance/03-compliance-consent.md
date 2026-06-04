# Einwilligungsmanagement

Einwilligungen aufzeichnen, verfolgen und prüfen für GDPR-Artikel 6 und CCPA.

Das Einwilligungsmanagement protokolliert jedes Mal, wenn ein Benutzer eine Einwilligung erteilt oder widerruft. SCRIPE speichert den vollständigen Audit-Trail.

> [!NOTE]
> **[modules.compliance.consent.infoTitle]**
> 
> [modules.compliance.consent.infoContent]

## Einwilligungs-Status-Flow

[modules.compliance.consent.flowIntro]

```mermaid
graph TD
    purpose(["Zweck der Einwilligung"])
    %% purpose: Definiert, worin eingewilligt wird (z. B. Marketing)
    record(["Einwilligungsdatensatz"])
    %% record: Aktueller Status des Benutzers (Erteilt/Widerrufen) pro Zweck
    snapshot{{"Einwilligungs-Snapshot"}}
    %% snapshot: Unveränderliche Momentaufnahme der Erteilung/Widerrufung
    job["Ablauf-Job für Einwilligung"]
    %% job: Täglicher Job widerruft abgelaufene Einwilligungen
    purpose -->|"Vorlagen"| record
    record -->|"generiert bei Änderung"| snapshot
    job -->|"automatischer Widerruf bei Ablauf"| record
```

## Zwecke der Einwilligung

Jeder Einwilligungsdatensatz ist an einen bestimmten Zweck gebunden:

| [modules.compliance.consent.purposesCode] | [modules.compliance.consent.purposesDesc] | [modules.compliance.consent.purposesBasis] |
| --- | --- | --- |
| Marketing | [modules.compliance.consent.purposesMarketingDesc] | [modules.compliance.consent.basisConsent] |
| Analytics | [modules.compliance.consent.purposesAnalyticsDesc] | [modules.compliance.consent.basisConsent] |
| ThirdParty | [modules.compliance.consent.purposesThirdPartyDesc] | [modules.compliance.consent.basisConsent] |
| Essential | [modules.compliance.consent.purposesEssentialDesc] | [modules.compliance.consent.basisLegitimate] |

## Unveränderlichkeit

Einwilligungsdatensätze sind unveränderlich.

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

| [modules.compliance.consent.field] | [modules.compliance.consent.type] | Einwilligungen aufzeichnen, verfolgen und prüfen für GDPR-Artikel 6 und CCPA. |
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

## API Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/consent` | [modules.compliance.consent.epRecord] | AdminOnly | `compliance_consent.manage` |
| `GET` | `/api/v1/compliance/consent` | [modules.compliance.consent.epList] | AdminOnly | `compliance_consent.view` |
| `GET` | `/api/v1/compliance/consent/analytics` | [modules.compliance.consent.epAnalytics] | AdminOnly | `compliance_consent.view_analytics` |

---

## See Also

- [Compliance-Modul](../../technical-docs/09-modules/compliance)
- [Hintergrundjobs (Background Jobs)](../../technical-docs/07-infrastructure)


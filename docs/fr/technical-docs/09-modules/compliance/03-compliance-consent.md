# Gestion du consentement

Enregistrer, suivre et auditer les consentements pour la conformité à l'Article 6 du RGPD et au CCPA.

La gestion du consentement enregistre chaque fois qu'un utilisateur accorde ou révoque son consentement pour un objectif spécifique. SCRIPE stocke la piste d'audit complète.

> [!NOTE]
> **[modules.compliance.consent.infoTitle]**
> 
> [modules.compliance.consent.infoContent]

## Flux de l'état du consentement

[modules.compliance.consent.flowIntro]

```mermaid
graph TD
    purpose(["Objectif de consentement"])
    %% purpose: Définit à quoi on consent (ex: Marketing)
    record(["Registre de consentement"])
    %% record: État actuel (Accordé/Révoqué) par objectif
    snapshot{{"Snapshot de consentement"}}
    %% snapshot: Capture immuable à l'instant T de l'accord/révocation
    job["Tâche d'expiration du consentement"]
    %% job: Tâche quotidienne révoquant les consentements expirés
    purpose -->|"modèles"| record
    record -->|"génère au changement"| snapshot
    job -->|"auto-révoque si expiré"| record
```

## Objectifs du consentement

Chaque consentement est lié à un objectif spécifique :

| [modules.compliance.consent.purposesCode] | [modules.compliance.consent.purposesDesc] | [modules.compliance.consent.purposesBasis] |
| --- | --- | --- |
| Marketing | [modules.compliance.consent.purposesMarketingDesc] | [modules.compliance.consent.basisConsent] |
| Analytics | [modules.compliance.consent.purposesAnalyticsDesc] | [modules.compliance.consent.basisConsent] |
| ThirdParty | [modules.compliance.consent.purposesThirdPartyDesc] | [modules.compliance.consent.basisConsent] |
| Essential | [modules.compliance.consent.purposesEssentialDesc] | [modules.compliance.consent.basisLegitimate] |

## Immuabilité

Les enregistrements de consentement sont immuables.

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

| [modules.compliance.consent.field] | [modules.compliance.consent.type] | Enregistrer, suivre et auditer les consentements pour la conformité à l'Article 6 du RGPD et au CCPA. |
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

## Endpoints API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/consent` | [modules.compliance.consent.epRecord] | AdminOnly | `compliance_consent.manage` |
| `GET` | `/api/v1/compliance/consent` | [modules.compliance.consent.epList] | AdminOnly | `compliance_consent.view` |
| `GET` | `/api/v1/compliance/consent/analytics` | [modules.compliance.consent.epAnalytics] | AdminOnly | `compliance_consent.view_analytics` |

---

## See Also

- [Module de conformité](../../technical-docs/09-modules/compliance)
- [Tâches en Arrière-plan (Background Jobs)](../../technical-docs/07-infrastructure)


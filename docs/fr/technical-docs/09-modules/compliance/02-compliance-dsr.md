# Demandes des sujets de données (DSR)

Gérer les demandes de droits RGPD/CCPA (export, effacement, rectification, restriction) avec suivi du cycle de vie.

Les DSR sont des demandes formelles des individus exerçant leurs droits. Le module fournit un flux de travail DSR complet : soumission, assignation, traitement et clôture.

> [!NOTE]
> **[modules.compliance.dsr.infoTitle]**
> 
> [modules.compliance.dsr.infoContent]

## Types de demandes

Le système prend en charge quatre types de DSR définis par l'Article 17 du RGPD et le CCPA :

| [modules.compliance.dsr.typesType] | [modules.compliance.dsr.typesDesc] | [modules.compliance.dsr.typesGdpr] |
| --- | --- | --- |
| Access | [modules.compliance.dsr.typesAccessDesc] | Article 15 |
| Export | [modules.compliance.dsr.typesExportDesc] | Article 20 |
| Erasure | [modules.compliance.dsr.typesErasureDesc] | Article 17 |
| Rectification | [modules.compliance.dsr.typesRectificationDesc] | Article 16 |
| Restriction | [modules.compliance.dsr.typesRestrictionDesc] | Article 18 |

## Cycle de vie de la demande

Les DSR passent par un ensemble défini de statuts :

```mermaid
graph TD
    create(["Soumettre la demande"])
    %% create: Demande d'Export, d'Effacement ou de Rectification
    pending(["Statut : En attente"])
    %% pending: Demande enregistrée, délai SLA calculé
    processing{{"Statut : En cours"}}
    %% processing: DsrExecutionJob commence le traitement via ISuspendableModule
    approval["Attente de l'Admin"]
    %% approval: L'effacement nécessite une confirmation manuelle de l'administrateur
    completed(["Statut : Terminé"])
    %% completed: Export généré ou données effacées ; SLA respecté
    rejected["Statut : Rejeté"]
    %% rejected: Demande refusée par l'administrateur avec notes de résolution
    create -->|"initie"| pending
    pending -->|"la tâche en arrière-plan prend le relais"| processing
    processing -->|"si auto-traité (Export)"| completed
    processing -->|"si radical (Effacement)"| approval
    approval -->|"admin confirme"| completed
    approval -->|"admin rejette"| rejected
```

## [modules.compliance.dsr.slaTitle]

[modules.compliance.dsr.slaIntro]

> [!WARNING]
> **[modules.compliance.dsr.slaWarningTitle]**
> 
> [modules.compliance.dsr.slaWarningContent]

## Entités

[modules.compliance.dsr.entitiesIntro]

| [modules.compliance.dsr.field] | [modules.compliance.dsr.type] | Gérer les demandes de droits RGPD/CCPA (export, effacement, rectification, restriction) avec suivi du cycle de vie. |
| --- | --- | --- |
| Id | Guid | [modules.compliance.dsr.fId] |
| TenantId | Guid | [modules.compliance.dsr.fTenantId] |
| SubjectEmail | String | [modules.compliance.dsr.fSubjectEmail] |
| RequestType | Enum | [modules.compliance.dsr.fRequestType] |
| Status | Enum | [modules.compliance.dsr.fStatus] |
| Deadline | DateTime | [modules.compliance.dsr.fDeadline] |
| ErasureConfirmed | Boolean | [modules.compliance.dsr.fErasureConfirmed] |
| ExportFileUrl | String | [modules.compliance.dsr.fExportFileUrl] |
| AssignedTo | Guid? | [modules.compliance.dsr.fAssignedTo] |

## [modules.compliance.dsr.handlersTitle]

[modules.compliance.dsr.handlersIntro]

<!-- SubmitDsrCommandHandler.cs -->
<!-- highlight lines: 9, 13, 20 -->
```csharp
public class SubmitDsrCommandHandler : ICommandHandler<SubmitDsrCommand, Guid>
{
    public async Task<Result<Guid>> Handle(SubmitDsrCommand request, CancellationToken ct)
    {
        // 1. Calculate SLA deadline based on regulation profile
        var regulation = await _regulationRepo.GetByCodeAsync(request.RegulationCode, ct);
        var deadline = DateTime.UtcNow.AddDays(regulation.ResponseSlaDays);
        
        // 2. Create the entity
        var dsr = new DataSubjectRequest
        {
            TenantId = _tenantContext.TenantId,
            SubjectEmail = request.SubjectEmail,
            RequestType = request.RequestType,
            RegulationCode = request.RegulationCode,
            Status = DsrStatus.Pending,
            Deadline = deadline
        };
        
        await _repository.AddAsync(dsr, ct);
        await _unitOfWork.SaveChangesAsync(ct);
        
        // 3. Domain event triggers webhook
        dsr.AddDomainEvent(new DsrSubmittedEvent(dsr.Id));
        
        return Result<Guid>.Success(dsr.Id);
    }
}
```

## [modules.compliance.dsr.webhooksTitle]

[modules.compliance.dsr.webhooksIntro]

> [!TIP]
> **[modules.compliance.dsr.webhooksSuccessTitle]**
> 
> [modules.compliance.dsr.webhooksSuccessContent]

## Endpoints API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/dsr` | [modules.compliance.dsr.epSubmit] | AdminOnly | `compliance_dsr.create` |
| `GET` | `/api/v1/compliance/dsr` | [modules.compliance.dsr.epList] | AdminOnly | `compliance_dsr.view` |
| `GET` | `/api/v1/compliance/dsr/{id}` | [modules.compliance.dsr.epGet] | AdminOnly | `compliance_dsr.view` |
| `POST` | `/api/v1/compliance/dsr/{id}/review` | [modules.compliance.dsr.epReview] | AdminOnly | `compliance_dsr.review` |
| `POST` | `/api/v1/compliance/dsr/{id}/assign` | [modules.compliance.dsr.epAssign] | AdminOnly | `compliance_dsr.manage` |

## [modules.compliance.dsr.quickStartTitle]

### Step 1: [modules.compliance.dsr.step1Title]

[modules.compliance.dsr.step1Content]

### Step 2: [modules.compliance.dsr.step2Title]

[modules.compliance.dsr.step2Content]

```json
POST /api/v1/compliance/dsr
{
  "requestType": "Export",
  "regulationCode": "GDPR",
  "subjectEmail": "user@example.com"
}
```

### Step 3: [modules.compliance.dsr.step3Title]

[modules.compliance.dsr.step3Content]

---

## See Also

- [Module de conformité](../../technical-docs/09-modules/compliance)
- [Tâches en Arrière-plan (Background Jobs)](../../technical-docs/07-infrastructure)


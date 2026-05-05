# Solicitudes de Sujetos de Datos (DSR)

Gestión de solicitudes de derechos GDPR/CCPA — exportación, borrado, rectificación y restricción — con seguimiento del ciclo de vida.

Las Solicitudes de Sujetos de Datos (DSR) son peticiones formales de individuos que ejercen sus derechos. El módulo proporciona un flujo de trabajo DSR completo: envío, asignación, procesamiento y cierre.

> [!NOTE]
> **[modules.compliance.dsr.infoTitle]**
> 
> [modules.compliance.dsr.infoContent]

## Tipos de Solicitud

El sistema soporta cuatro tipos de DSR como se define en el Artículo 17 de GDPR y CCPA:

| [modules.compliance.dsr.typesType] | [modules.compliance.dsr.typesDesc] | [modules.compliance.dsr.typesGdpr] |
| --- | --- | --- |
| Access | [modules.compliance.dsr.typesAccessDesc] | Article 15 |
| Export | [modules.compliance.dsr.typesExportDesc] | Article 20 |
| Erasure | [modules.compliance.dsr.typesErasureDesc] | Article 17 |
| Rectification | [modules.compliance.dsr.typesRectificationDesc] | Article 16 |
| Restriction | [modules.compliance.dsr.typesRestrictionDesc] | Article 18 |

## Ciclo de vida de la solicitud

Las DSR pasan por un conjunto definido de estados:

```mermaid
graph TD
    create(["Enviar solicitud"])
    %% create: El sujeto solicita Exportación, Borrado o Rectificación
    pending(["Estado: Pendiente"])
    %% pending: Solicitud registrada, plazo de SLA calculado
    processing{{"Estado: En Progreso"}}
    %% processing: DsrExecutionJob procesa los módulos vía ISuspendableModule
    approval["Esperar a Admin"]
    %% approval: Acciones nucleares (Borrado) requieren confirmación manual del administrador
    completed(["Estado: Completada"])
    %% completed: Exportación generada o datos borrados; SLA cumplido
    rejected["Estado: Rechazada"]
    %% rejected: Solicitud denegada por el admin con notas de resolución
    create -->|"inicia"| pending
    pending -->|"tarea en segundo plano recoge"| processing
    processing -->|"si es auto-procesada (Exportación)"| completed
    processing -->|"si es nuclear (Borrado)"| approval
    approval -->|"admin confirma"| completed
    approval -->|"admin rechaza"| rejected
```

## [modules.compliance.dsr.slaTitle]

[modules.compliance.dsr.slaIntro]

> [!WARNING]
> **[modules.compliance.dsr.slaWarningTitle]**
> 
> [modules.compliance.dsr.slaWarningContent]

## Entidades

[modules.compliance.dsr.entitiesIntro]

| [modules.compliance.dsr.field] | [modules.compliance.dsr.type] | Gestión de solicitudes de derechos GDPR/CCPA — exportación, borrado, rectificación y restricción — con seguimiento del ciclo de vida. |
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

- [Módulo de Cumplimiento](../../technical-docs/09-modules/compliance)
- [Trabajos en Segundo Plano (Background Jobs)](../../technical-docs/07-infrastructure)


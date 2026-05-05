# Запросы субъектов данных (DSR)

Управление запросами прав GDPR/CCPA — экспорт, удаление, исправление и ограничение — с полным отслеживанием жизненного цикла.

Запросы субъектов данных (DSR) — это официальные запросы от лиц, реализующих свои права в соответствии с законами о защите данных. Модуль предоставляет полный рабочий процесс DSR: отправка, назначение, обработка и закрытие — с полным журналом аудита и отслеживанием SLA.

> [!NOTE]
> **[modules.compliance.dsr.infoTitle]**
> 
> [modules.compliance.dsr.infoContent]

## Типы запросов

Система поддерживает четыре типа DSR, как определено в статье 17 GDPR и CCPA:

| [modules.compliance.dsr.typesType] | [modules.compliance.dsr.typesDesc] | [modules.compliance.dsr.typesGdpr] |
| --- | --- | --- |
| Access | [modules.compliance.dsr.typesAccessDesc] | Article 15 |
| Export | [modules.compliance.dsr.typesExportDesc] | Article 20 |
| Erasure | [modules.compliance.dsr.typesErasureDesc] | Article 17 |
| Rectification | [modules.compliance.dsr.typesRectificationDesc] | Article 16 |
| Restriction | [modules.compliance.dsr.typesRestrictionDesc] | Article 18 |

## Жизненный цикл запроса

DSR проходят через определенный набор статусов от отправки до закрытия:

```mermaid
graph TD
    create(["Отправить запрос"])
    %% create: Субъект запрашивает экспорт, удаление или исправление
    pending(["Статус: В ожидании"])
    %% pending: Запрос зарегистрирован, срок SLA рассчитан
    processing{{"Статус: В процессе"}}
    %% processing: DsrExecutionJob начинает обработку модулей через ISuspendableModule
    approval["Ожидание администратора"]
    %% approval: Радикальные действия (удаление) требуют ручного подтверждения
    completed(["Статус: Завершено"])
    %% completed: Экспорт сгенерирован или данные удалены; SLA выполнено
    rejected["Статус: Отклонено"]
    %% rejected: Запрос отклонен администратором с примечаниями
    create -->|"инициирует"| pending
    pending -->|"фоновое задание берет в работу"| processing
    processing -->|"если авто-обработка (экспорт)"| completed
    processing -->|"если радикальное (удаление)"| approval
    approval -->|"админ подтверждает"| completed
    approval -->|"админ отклоняет"| rejected
```

## [modules.compliance.dsr.slaTitle]

[modules.compliance.dsr.slaIntro]

> [!WARNING]
> **[modules.compliance.dsr.slaWarningTitle]**
> 
> [modules.compliance.dsr.slaWarningContent]

## Сущности

[modules.compliance.dsr.entitiesIntro]

| [modules.compliance.dsr.field] | [modules.compliance.dsr.type] | Управление запросами прав GDPR/CCPA — экспорт, удаление, исправление и ограничение — с полным отслеживанием жизненного цикла. |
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

## API Endpoint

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

- [Модуль соответствия (Compliance)](../../technical-docs/09-modules/compliance)
- [Фоновые задачи (Background Jobs)](../../technical-docs/07-infrastructure)


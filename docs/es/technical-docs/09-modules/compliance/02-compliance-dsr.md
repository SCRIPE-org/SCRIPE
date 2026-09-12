# [modules.compliance.dsr.title]

[modules.compliance.dsr.intro]

> [!NOTE]
> **[modules.compliance.dsr.infoTitle]**
> 
> [modules.compliance.dsr.infoContent]

## [modules.compliance.dsr.typesTitle]

[modules.compliance.dsr.typesIntro]

| [modules.compliance.dsr.typesType] | [modules.compliance.dsr.typesDesc] | [modules.compliance.dsr.typesGdpr] |
| --- | --- | --- |
| Access | [modules.compliance.dsr.typesAccessDesc] | Article 15 |
| Export | [modules.compliance.dsr.typesExportDesc] | Article 20 |
| Erasure | [modules.compliance.dsr.typesErasureDesc] | Article 17 |
| Rectification | [modules.compliance.dsr.typesRectificationDesc] | Article 16 |
| Restriction | [modules.compliance.dsr.typesRestrictionDesc] | Article 18 |

## [modules.compliance.dsr.lifecycleTitle]

[modules.compliance.dsr.lifecycleIntro]

```mermaid
graph TD
    submit(["[modules.compliance.dsr.nodeSubmit]"])
    %% submit: [modules.compliance.dsr.descSubmit]
    review(["[modules.compliance.dsr.nodeReview]"])
    %% review: [modules.compliance.dsr.descReview]
    confirm{{"[modules.compliance.dsr.nodeConfirm]"}}
    %% confirm: [modules.compliance.dsr.descConfirm]
    executing{{"[modules.compliance.dsr.nodeProcessing]"}}
    %% executing: [modules.compliance.dsr.descProcessing]
    completed(["[modules.compliance.dsr.nodeCompleted]"])
    %% completed: [modules.compliance.dsr.descCompleted]
    rejected["[modules.compliance.dsr.nodeRejected]"]
    %% rejected: [modules.compliance.dsr.descRejected]
    cancelled["[modules.compliance.dsr.nodeCancelled]"]
    %% cancelled: [modules.compliance.dsr.descCancelled]
    partial["[modules.compliance.dsr.nodePartial]"]
    %% partial: [modules.compliance.dsr.descPartial]
    submit -->|"[modules.compliance.dsr.connSubmitReview]"| review
    review -->|"[modules.compliance.dsr.connApproveConfirm]"| confirm
    review -->|"[modules.compliance.dsr.connReviewReject]"| rejected
    confirm -->|"[modules.compliance.dsr.connConfirmExec]"| executing
    executing -->|"[modules.compliance.dsr.connExecComplete]"| completed
    executing -->|"[modules.compliance.dsr.connExecPartial]"| partial
    partial -->|"[modules.compliance.dsr.connPartialRetry]"| executing
    submit -->|"[modules.compliance.dsr.connCancel]"| cancelled
    review -->|"[modules.compliance.dsr.connCancel]"| cancelled
```

## [modules.compliance.dsr.executionFlowTitle]

[modules.compliance.dsr.executionFlowIntro]

```mermaid
graph TD
    job(["[modules.compliance.dsr.nodeExecJob]"])
    %% job: [modules.compliance.dsr.descExecJob]
    check{{"[modules.compliance.dsr.nodeCheckSafety]"}}
    %% check: [modules.compliance.dsr.descCheckSafety]
    token(["[modules.compliance.dsr.nodeGenToken]"])
    %% token: [modules.compliance.dsr.descGenToken]
    fanout(["[modules.compliance.dsr.nodeFanOut]"])
    %% fanout: [modules.compliance.dsr.descFanOut]
    exec{{"[modules.compliance.dsr.nodeModuleExec]"}}
    %% exec: [modules.compliance.dsr.descModuleExec]
    eval["[modules.compliance.dsr.nodeEvalStatus]"]
    %% eval: [modules.compliance.dsr.descEvalStatus]
    comp(["[modules.compliance.dsr.nodeComplete]"])
    %% comp: [modules.compliance.dsr.descComplete]
    part["[modules.compliance.dsr.nodePartialLimit]"]
    %% part: [modules.compliance.dsr.descPartialLimit]
    job -->|"[modules.compliance.dsr.connJobCheck]"| check
    check -->|"[modules.compliance.dsr.connCheckGen]"| token
    token -->|"[modules.compliance.dsr.connGenFan]"| fanout
    fanout -->|"[modules.compliance.dsr.connFanMod]"| exec
    exec -->|"[modules.compliance.dsr.connModEval]"| eval
    eval -->|"[modules.compliance.dsr.connEvalComplete]"| comp
    eval -->|"[modules.compliance.dsr.connEvalPartial]"| part
```

## [modules.compliance.dsr.slaTitle]

[modules.compliance.dsr.slaIntro]

> [!WARNING]
> **[modules.compliance.dsr.slaWarningTitle]**
> 
> [modules.compliance.dsr.slaWarningContent]

### [modules.compliance.dsr.escalationTitle]

[modules.compliance.dsr.escalationIntro]

## [modules.compliance.dsr.providerTitle]

[modules.compliance.dsr.providerIntro]

> [!NOTE]
> **[modules.compliance.dsr.providerIdentityTitle]**
> 
> [modules.compliance.dsr.providerIdentityContent]

> [!NOTE]
> **[modules.compliance.dsr.providerComplianceTitle]**
> 
> [modules.compliance.dsr.providerComplianceContent]

## [modules.compliance.dsr.entitiesTitle]

[modules.compliance.dsr.entitiesIntro]

| [modules.compliance.dsr.field] | [modules.compliance.dsr.type] | [modules.compliance.dsr.description] |
| --- | --- | --- |
| Id | Guid | [modules.compliance.dsr.fId] |
| TenantId | Guid | [modules.compliance.dsr.fTenantId] |
| SubjectEmail | String | [modules.compliance.dsr.fSubjectEmail] |
| RequestType | Enum | [modules.compliance.dsr.fRequestType] |
| Status | Enum | [modules.compliance.dsr.fStatus] |
| Deadline | DateTime | [modules.compliance.dsr.fDeadline] |
| ErasureConfirmed | Boolean | [modules.compliance.dsr.fErasureConfirmed] |
| ErasureExecuteAfter | DateTime? | [modules.compliance.dsr.fErasureExecuteAfter] |
| ExportFileUrl | String | [modules.compliance.dsr.fExportFileUrl] |
| AssignedTo | Guid? | [modules.compliance.dsr.fAssignedTo] |
| RetryCount | Integer | [modules.compliance.dsr.fRetryCount] |
| CompletedAt | DateTime? | [modules.compliance.dsr.fCompletedAt] |

## [modules.compliance.dsr.handlersTitle]

[modules.compliance.dsr.handlersIntro]

<!-- SubmitDsrCommandHandler.cs -->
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

## [modules.compliance.dsr.endpointsTitle]

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/dsr` | [modules.compliance.dsr.epSubmit] | AdminOnly | `compliance_dsr.create` |
| `GET` | `/api/v1/compliance/dsr` | [modules.compliance.dsr.epList] | AdminOnly | `compliance_dsr.view` |
| `GET` | `/api/v1/compliance/dsr/{id}` | [modules.compliance.dsr.epGet] | AdminOnly | `compliance_dsr.view` |
| `POST` | `/api/v1/compliance/dsr/{id}/review` | [modules.compliance.dsr.epReview] | AdminOnly | `compliance_dsr.review` |
| `POST` | `/api/v1/compliance/dsr/{id}/confirm` | [modules.compliance.dsr.epConfirm] | AdminOnly | `compliance_dsr.review` |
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

- [[modules.compliance.overview.title]](../../technical-docs/09-modules/compliance)
- [Trabajos en Segundo Plano (Background Jobs)](../../technical-docs/07-infrastructure)


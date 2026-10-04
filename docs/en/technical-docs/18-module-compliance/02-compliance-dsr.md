# Data Subject Rights (DSR)

Description

Data Subject Requests (DSRs) are formal requests from individuals exercising their rights under data protection laws. The Compliance module provides a complete, structured DSR workflow: submission, assignment, review, processing, and closure — with a full append-only audit trail and SLA tracking.

> [!NOTE]
> **DSR Enforcement Policy**
> 
> Every Data Subject Request is tracked immutably with cryptographic verification, automated SLA deadlines, and multi-stage approval before permanent data erasure.

## Request Types

The system supports five DSR types as defined by GDPR and CCPA regulations:

| Request Type | Description | GDPR Reference |
| --- | --- | --- |
| Access | Right of Access (Article 15). Subject requests a list of processing purposes, categories of personal data, and recipients. | Article 15 |
| Export | Right to Data Portability (Article 20). Subject requests a machine-readable copy of their personal data. | Article 20 |
| Erasure | Right to Erasure / Right to be Forgotten (Article 17). Subject requests permanent deletion or anonymization of their PII. | Article 17 |
| Rectification | Right to Rectification (Article 16). Subject requests correction of inaccurate or incomplete personal data. | Article 16 |
| Restriction | Right to Restriction of Processing (Article 18). Subject requests suspension of data processing while maintaining data storage. | Article 18 |

## Request Lifecycle

DSR tickets are modeled as state transitions with a review cycle and safety confirmation gates to prevent accidental and irreversible deletions:

```mermaid
graph TD
    submit(["1. Submit Request"])
    %% submit: Subject submits DSR via SubmitDsrCommand. Status is set to Pending and SLA deadline is calculated.
    review(["2. Admin Review"])
    %% review: Admin reviews request via ReviewDsrCommand, transitioning state to Approved or Rejected.
    confirm{{"3. Confirm Erasure"}}
    %% confirm: Erasure requests require manual confirmation via ConfirmErasureCommand, setting ErasureConfirmed = true.
    executing{{"4. DSR Execution Job"}}
    %% executing: DsrExecutionJob running every 5 min picks up confirmed/approved requests in batches of 50.
    completed(["5. Status: Completed"])
    %% completed: Successfully executed across all modules, storing completion timestamp.
    rejected["Status: Rejected"]
    %% rejected: Request is rejected by admin during review. Resolution notes are saved.
    cancelled["Status: Cancelled"]
    %% cancelled: Pending, InReview, or Approved requests can be manually cancelled at any time.
    partial["6. Partially Completed"]
    %% partial: If any module provider fails, DSR transitions to PartiallyCompleted and increments RetryCount (max 3).
    submit -->|"Assigns and moves to InReview"| review
    review -->|"Required for Erasure"| confirm
    review -->|"Rejects request"| rejected
    confirm -->|"Picks up for processing"| executing
    executing -->|"All modules succeed"| completed
    executing -->|"Any module fails"| partial
    partial -->|"Retries failed modules"| executing
    submit -->|"Cancels request"| cancelled
    review -->|"Cancels request"| cancelled
```

## DSR Anonymization Execution Flow

Erasure request execution anonymizes personal data asynchronously across modules via fanned-out provider implementations:

```mermaid
graph TD
    job(["DsrExecutionJob Trigger"])
    %% job: Runs every 5 minutes and retrieves approved requests ready for erasure.
    check{{"Safety Check Gate"}}
    %% check: Verifies that ErasureConfirmed = true and ErasureExecuteAfter grace period has passed.
    token(["Generate Anonymization Token"])
    %% token: Generates secure SHA-256 anonymization token based on Subject ID.
    fanout(["Module Fan-Out"])
    %% fanout: Iterates through all registered compliance providers implementing IUserDataAnonymizer.
    exec{{"Zero-Allocation Execution"}}
    %% exec: Executes database updates via EF Core's ExecuteUpdateAsync to wipe PII fields.
    eval["Evaluate Results"]
    %% eval: Checks module execution records for successful completions.
    comp(["Set Status: Completed"])
    %% comp: DSR ticket is marked Completed and CompletedAt timestamp is stored.
    part["Set Status: PartiallyCompleted"]
    %% part: Logs error, increments RetryCount, and queues failed modules for retry (max 3).
    job -->|"fetches batch"| check
    check -->|"if safety gates passed"| token
    token -->|"builds token"| fanout
    fanout -->|"invokes anonymizers"| exec
    exec -->|"gathers statuses"| eval
    eval -->|"if all succeeded"| comp
    eval -->|"if any failed"| part
```

## SLA Tracking & Deadline Calculations

Compliance regulations dictate strict response timelines. SCRIPE automatically calculates and tracks SLA metrics on the admin dashboard:

> [!WARNING]
> **SLA Deadline Logic**
> 
> Deadlines are computed upon submission by reading the active RegulationProfile (GDPR: 30 days, CCPA: 45 days). SLA progress is calculated dynamically as a percentage: (Current Time - CreatedAt) / (Deadline - CreatedAt) * 100.

### Escalation Engine & Alerts

The DsrEscalationJob runs daily at 08:00 UTC to evaluate SLA consumption and escalate overdue tickets:

## Extensible Provider Architecture

To maintain loose coupling, the Compliance module communicates with other modules using the IUserDataProvider and IUserDataAnonymizer abstractions:

> [!NOTE]
> **Identity Module Integration**
> 
> The IdentityUserDataProvider exports profile metadata, active login sessions, and linked external logins. The IdentityUserDataAnonymizer uses high-performance zero-allocation database updates to replace names with the anonymization token, format emails as {token}@anonymized.invalid, set phone numbers to null, and mark active session IPs as 'ANONYMIZED'.

> [!NOTE]
> **Compliance Module Integration**
> 
> The ComplianceUserDataProvider exports request logs and consent ledger entries. The ComplianceUserDataAnonymizer clears personal information from past DSRs (SubjectEmail and RequesterNotes) and consent logs (IpAddress and UserAgent).

## Entity Reference

The core DSR domain aggregate stores request metadata, current status, verified subject identifiers, and execution timestamps.

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Unique identifier for the DSR request. |
| TenantId | Guid | Foreign key referencing the tenant context. |
| SubjectEmail | String | Data subject email address (anonymized upon erasure). |
| RequestType | Enum | Type of DSR (Access, Export, Erasure, Rectification, Restriction). |
| Status | Enum | Current lifecycle status of the request. |
| Deadline | DateTime | Calculated SLA response deadline. |
| ErasureConfirmed | Boolean | Boolean flag unlocking Erasure requests for background jobs. |
| ErasureExecuteAfter | DateTime? | Execution threshold enforcing the adaptive grace period. |
| ExportFileUrl | String | URL to download fanned-out exported data zip. |
| AssignedTo | Guid? | Foreign key referencing the assigned admin user. |
| RetryCount | Integer | Current retry attempt count for failed module executions. |
| CompletedAt | DateTime? | Timestamp indicating when the DSR was completed. |

## CQRS Handlers & Domain Events

DSR processing leverages CQRS commands and queries, emitting domain events across module boundaries to invoke registered data anonymizers.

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

## API Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/dsr` | Submit a new Data Subject Request ticket (Access, Rectification, Erasure). | AdminOnly | `compliance_dsr.create` |
| `GET` | `/api/v1/compliance/dsr` | List submitted Data Subject Requests with status and SLA indicators. | AdminOnly | `compliance_dsr.view` |
| `GET` | `/api/v1/compliance/dsr/{id}` | Retrieve complete lifecycle status, discovery logs, and artifacts for a DSR ticket. | AdminOnly | `compliance_dsr.view` |
| `POST` | `/api/v1/compliance/dsr/{id}/review` | Transition a DSR ticket to in-review and record compliance officer notes. | AdminOnly | `compliance_dsr.review` |
| `POST` | `/api/v1/compliance/dsr/{id}/confirm` | Execute automated fulfillment actions and confirm DSR ticket completion. | AdminOnly | `compliance_dsr.review` |
| `POST` | `/api/v1/compliance/dsr/{id}/assign` | Assign a DSR ticket to a designated compliance handler or DPO. | AdminOnly | `compliance_dsr.manage` |

## Quick Start Guide

### Step 1: Seed Compliance Profiles

Run the development seeder to populate GDPR and CCPA regulation profiles with SLA days.

### Step 2: Submit a Data Subject Request

Use the POST endpoint to log a new request. The system validates input constraints and calculates the response deadline.

```json
POST /api/v1/compliance/dsr
{
  "requestType": "Export",
  "regulationCode": "GDPR",
  "subjectEmail": "user@example.com"
}
```

### Step 3: Review and Approve

The assigned compliance officer reviews the ticket. Approving an Erasure DSR sets the grace period and awaits final nuclear confirmation.

---

## See Also

- [Compliance Module](../../technical-docs/18-module-compliance)
- [Background Jobs](../../technical-docs/23-infrastructure)


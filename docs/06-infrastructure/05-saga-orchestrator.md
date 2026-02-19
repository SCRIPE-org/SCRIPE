# Saga Orchestrator

> **Source**: `Core.Infrastructure/Sagas/SagaOrchestrator.cs`
> **Depth**: Multi-step transaction coordination, compensating actions, real-world NEXORA usage.

---

## What Are Sagas?

Sagas manage multi-step operations where each step has a compensating action that undoes it if a later step fails. Unlike database transactions, sagas work across different services and operations that can't share a single DB transaction.

```mermaid
graph LR
    S1[Step 1: Create Admin] --> S2[Step 2: Assign Role]
    S2 --> S3[Step 3: Send Welcome Email]
    
    S3 -->|Failure!| C2[Compensate: Remove Role]
    C2 --> C1[Compensate: Delete Admin]
    
    style S3 fill:#f55,color:#fff
    style C2 fill:#fa0
    style C1 fill:#fa0
```

## SagaOrchestrator Implementation

```csharp
public class SagaOrchestrator
{
    private readonly List<SagaStep> _steps = new();
    private readonly List<Func<Task>> _compensations = new();

    // Fluent builder pattern
    public SagaOrchestrator AddStep(
        Func<Task> execute, 
        Func<Task> compensate)
    {
        _steps.Add(new SagaStep(execute, compensate));
        return this;
    }

    public async Task<Result> ExecuteAsync()
    {
        foreach (var step in _steps)
        {
            try
            {
                await step.Execute();
                _compensations.Add(step.Compensate); // Track for rollback
            }
            catch (Exception ex)
            {
                _logger.LogWarning("Saga step failed: {Error}. Compensating...", ex.Message);
                
                // Compensate in REVERSE order (LIFO)
                foreach (var compensation in _compensations.AsEnumerable().Reverse())
                {
                    try { await compensation(); }
                    catch (Exception compEx) 
                    { 
                        _logger.LogError(compEx, "Compensation failed!"); 
                        // Log but continue compensating remaining steps
                    }
                }
                return Result.Failure($"Saga failed at step: {ex.Message}");
            }
        }
        return Result.Success();
    }
}
```

## Key Design Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Compensation order | Reverse (LIFO) | Undo last action first, like stack unwinding |
| Compensation failure | Log + continue | Best effort — don't leave partial compensations |
| Return type | `Result` | Consistent with NEXORA's error handling pattern |
| Step tracking | List of `Func<Task>` | Simple, composable, no serialization needed |

## Real-World Usage in NEXORA

### Admin Creation Saga

```csharp
var saga = new SagaOrchestrator()
    .AddStep(
        execute: () => _adminRepo.AddAsync(admin),
        compensate: () => _adminRepo.HardDeleteAsync(admin.Id))
    .AddStep(
        execute: () => _roleRepo.AssignRoleAsync(admin.Id, roleId),
        compensate: () => _roleRepo.RemoveRoleAsync(admin.Id, roleId))
    .AddStep(
        execute: () => _emailService.SendWelcomeAsync(admin.Email),
        compensate: () => Task.CompletedTask);  // Can't unsend email

var result = await saga.ExecuteAsync();
```

### Tenant Deletion Saga

```csharp
var saga = new SagaOrchestrator()
    .AddStep(
        execute: () => _tenantRepo.SoftDeleteAsync(tenantId),
        compensate: () => _tenantRepo.RestoreAsync(tenantId))
    .AddStep(
        execute: () => _adminRepo.DeactivateAllForTenantAsync(tenantId),
        compensate: () => _adminRepo.ReactivateAllForTenantAsync(tenantId))
    .AddStep(
        execute: () => _webhookService.NotifyAsync("tenant.deleted", tenantId),
        compensate: () => Task.CompletedTask);  // Webhook delivery is fire-and-forget
```

## When to Use Sagas vs Database Transactions

| Scenario | Use |
|----------|-----|
| Multiple DB writes in same DbContext | `UnitOfWork` transaction |
| Writes across different bounded contexts | **Saga** |
| External service calls (email, webhook) | **Saga** |
| Single entity CRUD | Neither — just `SaveChangesAsync` |

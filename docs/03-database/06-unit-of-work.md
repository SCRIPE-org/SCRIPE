# Unit of Work

> **Source**: `Core.Infrastructure/Persistence/UnitOfWork.cs`
> **Depth**: ValueTask pattern, SaveChangesAsync orchestration.

---

## Interface

```csharp
public interface IUnitOfWork
{
    ValueTask<int> SaveChangesAsync(CancellationToken ct = default);
}
```

### Why ValueTask\<int\>?

`ValueTask<int>` instead of `Task<int>` provides **zero-allocation** on the synchronous completion path:

| Scenario | Task | ValueTask |
|----------|------|-----------|
| Synchronous completion | Allocates Task object on heap | Returns struct on stack — **zero allocation** |
| Asynchronous completion | Same cost | Same cost |
| Typical CRUD operation | ~1 allocation | **0 allocations** |

In typical CRUD operations where `SaveChangesAsync` resolves synchronously (e.g., in-memory database tests), `ValueTask` eliminates unnecessary heap allocations.

---

## Implementation

```csharp
public class UnitOfWork : IUnitOfWork
{
    private readonly BaseDbContext _context;

    public UnitOfWork(BaseDbContext context)
    {
        _context = context;
    }

    public async ValueTask<int> SaveChangesAsync(CancellationToken ct = default)
    {
        return await _context.SaveChangesAsync(ct);
    }
}
```

### Execution Chain

```
Command Handler calls IUnitOfWork.SaveChangesAsync()
    ↓
UnitOfWork delegates to BaseDbContext.SaveChangesAsync()
    ↓
BaseDbContext.HandleAuditableEntities()
    ↓ ← Soft-delete interception happens here
    ↓ ← Audit timestamps set here
AuditableEntityInterceptor.SavingChangesAsync()
    ↓ ← Additional audit trail creation
OutboxInterceptor.SavingChangesAsync()
    ↓ ← Domain events captured here
base.SaveChangesAsync()
    ↓ ← EF Core generates and executes SQL
Database commit
```

---

## Usage Pattern

```csharp
public class CreateAdminCommandHandler : IRequestHandler<CreateAdminCommand, Result<Guid>>
{
    private readonly IAdminRepository _adminRepo;
    private readonly IUnitOfWork _unitOfWork;

    public async Task<Result<Guid>> Handle(CreateAdminCommand request, CancellationToken ct)
    {
        var admin = new Admin(request.Email, request.PasswordHash, ...);
        
        await _adminRepo.AddAsync(admin, ct);
        await _unitOfWork.SaveChangesAsync(ct);  // <-- Single commit point
        
        return Result<Guid>.Success(admin.Id);
    }
}
```

### Key Design Rule
Only the **command handler** calls `SaveChangesAsync()`. Repositories NEVER call it — they only stage changes in the change tracker.

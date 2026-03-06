# NEXORA Overview

> **Source**: `Core.Application/Features/` | MediatR handlers
> **Depth**: Command vs Query separation, handler structure, naming conventions.

---

## NEXORA Architecture

```mermaid
graph TB
    subgraph "Commands (Write)"
        CMD[IRequest~Result~Guid~~] --> CMDH[IRequestHandler]
        CMDH --> REPO[Repository.AddAsync]
        REPO --> UOW[UnitOfWork.SaveChangesAsync]
    end
    
    subgraph "Queries (Read)"
        QRY[IRequest~Result~TResponse~~] --> QRYH[IRequestHandler]
        QRYH --> RREPO[Repository.GetAsync]
    end
    
    subgraph "Pipeline Behaviors"
        VAL[ValidationBehavior<br/>Validates request]
        LOG[LoggingBehavior<br/>Logs req/res]
        CACHE[CachingBehavior<br/>Caches queries]
    end
    
    CMD --> VAL --> LOG --> CMDH
    QRY --> VAL --> LOG --> CACHE --> QRYH
```

---

## Command vs Query Rules

| Aspect | Command | Query |
|--------|---------|-------|
| **Purpose** | Change state | Read state |
| **Returns** | `Result<Guid>` (created ID) or `Result` (success/fail) | `Result<TDto>` or `Result<PagedResult<TDto>>` |
| **Calls SaveChanges** | ✅ Yes (via IUnitOfWork) | ❌ Never |
| **Cacheable** | ❌ Never | ✅ When implementing `ICacheableQuery` |
| **Invalidates cache** | ✅ Yes | ❌ Never |
| **Naming** | `Create{Entity}Command`, `Update{Entity}Command`, `Delete{Entity}Command` | `Get{Entity}Query`, `Get{Entities}Query` |

---

## Handler Structure

### Command Handler
```csharp
public record CreateAdminCommand(
    string Email, 
    string FullName, 
    string Password, 
    Guid TenantId, 
    List<Guid> RoleIds
) : IRequest<Result<Guid>>;

public class CreateAdminCommandHandler : IRequestHandler<CreateAdminCommand, Result<Guid>>
{
    private readonly IAdminRepository _adminRepo;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IPasswordHasher _hasher;

    public async Task<Result<Guid>> Handle(CreateAdminCommand request, CancellationToken ct)
    {
        // 1. Business validation
        var exists = await _adminRepo.ExistsByEmailAsync(request.Email, request.TenantId, ct);
        if (exists) return Result<Guid>.Failure("Email already exists");

        // 2. Create entity
        var admin = new Admin(
            request.Email,
            _hasher.Hash(request.Password),
            request.FullName,
            request.TenantId);

        // 3. Persist
        await _adminRepo.AddAsync(admin, ct);
        await _unitOfWork.SaveChangesAsync(ct);

        // 4. Return result
        return Result<Guid>.Success(admin.Id);
    }
}
```

### Query Handler
```csharp
public record GetAdminsQuery(
    int Page, 
    int PageSize, 
    string? Search
) : IRequest<Result<PagedResult<AdminDto>>>;

public class GetAdminsQueryHandler : IRequestHandler<GetAdminsQuery, Result<PagedResult<AdminDto>>>
{
    private readonly IAdminRepository _adminRepo;

    public async Task<Result<PagedResult<AdminDto>>> Handle(GetAdminsQuery request, CancellationToken ct)
    {
        var result = await _adminRepo.GetPagedAsync(
            request.Page, 
            request.PageSize, 
            request.Search, 
            ct);
        
        return Result<PagedResult<AdminDto>>.Success(result);
    }
}
```

---

## Controller Integration

```csharp
[HttpPost]
[PermissionRequired("admins.create")]
public async Task<IActionResult> Create([FromBody] CreateAdminCommand command)
{
    var result = await _mediator.Send(command);
    return result.IsSuccess
        ? CreatedAtAction(nameof(GetById), new { id = result.Value }, result.Value)
        : BadRequest(result.Error);
}
```

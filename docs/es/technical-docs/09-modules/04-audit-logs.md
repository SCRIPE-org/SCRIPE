# Registros de AuditorÃ­a

Seguimiento exhaustivo de operaciones con IP de usuario, tipos de acciones y almacenamiento inviolable.

Persistencia de registros transaccionales inviolable que captura el estado del cliente y el contexto completo de solicitud-respuesta.

## [modules.auditLogs.architectureTitle]

[modules.auditLogs.architectureContent]

<!-- Core.Application/Behaviors/AuditBehavior.cs -->
```csharp
// Pipeline position 6 — runs for commands only (not queries)
public class AuditBehavior<TRequest, TResponse>
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : ICommand
{
    public async Task<TResponse> Handle(
        TRequest request,
        RequestHandlerDelegate<TResponse> next,
        CancellationToken ct)
    {
        // Serialize BEFORE calling handler (payload is the request state)
        var payload = JsonSerializer.Serialize(request);

        var auditLog = new AuditLog
        {
            CommandName = typeof(TRequest).Name,
            Payload = payload,
            UserId = _currentUser.Id,
            TenantId = _currentUser.TenantId,
            IpAddress = _httpContextAccessor.HttpContext?.Connection.RemoteIpAddress?.ToString(),
            UserAgent = _httpContextAccessor.HttpContext?.Request.Headers.UserAgent,
        };

        await _auditLogRepository.AddAsync(auditLog, ct);
        // Saved in same transaction as the entity mutation
        var response = await next();
        return response;
    }
}
```

## [modules.auditLogs.entityTitle]

[modules.auditLogs.entityContent]

<!-- Identity.Domain/Entities/AuditLog.cs -->
```csharp
// Inherits BaseEntity only — NOT AuditableEntity (prevents recursive audit loops)
public class AuditLog : BaseEntity
{
    public string CommandName { get; set; } = string.Empty;  // e.g. "CreateAdminCommand"
    public string Payload { get; set; } = string.Empty;      // Serialized command JSON
    public Guid? UserId { get; set; }                        // Null for system operations
    public Guid? TenantId { get; set; }                      // Null for super-admin ops
    public Guid? EntityId { get; set; }                      // Entity affected (if applicable)
    public string? IpAddress { get; set; }
    public string? UserAgent { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
```

<!-- Identity.Infrastructure/Persistence/EntityConfigurations/AuditLogConfiguration.cs -->
```csharp
public class AuditLogConfiguration : IEntityTypeConfiguration<AuditLog>
{
    public void Configure(EntityTypeBuilder<AuditLog> builder)
    {
        builder.ToTable("AuditLogs");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.CommandName).HasMaxLength(256).IsRequired();
        builder.Property(x => x.Payload).HasColumnType("nvarchar(max)");  // SQL Server
        builder.Property(x => x.IpAddress).HasMaxLength(64);
        builder.Property(x => x.UserAgent).HasMaxLength(512);

        // Composite index for the most common query pattern
        builder.HasIndex(x => new { x.TenantId, x.CreatedAt });
        // Partial index for EntityId lookups
        builder.HasIndex(x => x.EntityId);
    }
}
```

## [modules.auditLogs.searchTitle]

[modules.auditLogs.searchContent]

| Filter Parameter | Type | Description |
| --- | --- | --- |
| entityId | string (encrypted) | Filter by entity affected |
| commandName | string | Filter by CQRS command class name |
| userId | string (encrypted) | Filter by acting user |
| tenantId | string (encrypted) | Filter by tenant (super-admin only) |
| from | ISO 8601 date | CreatedAt >= from |
| to | ISO 8601 date | CreatedAt <= to |
| page | int (default: 1) | Pagination page number |
| pageSize | int (max: 100) | Results per page |

## [modules.auditLogs.retentionTitle]

[modules.auditLogs.retentionContent]

> [!NOTE]
> [modules.auditLogs.retentionWarning]

---

## See Also

- [Monitoreo de Seguridad](../../technical-docs/09-modules)
- [Papelera de Reciclaje](../../technical-docs/09-modules)
- [Pipeline CQRS](../../technical-docs/02-architecture)


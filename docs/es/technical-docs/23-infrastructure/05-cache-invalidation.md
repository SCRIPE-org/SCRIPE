# Invalidación de Caché

Caché por capas de ICacheService, patrón IInvalidatesCache, convenciones de claves de caché, arquitectura Redis con respaldo en memoria y caché HTTP basado en ETag.

El sistema de caché de SCRIPE es una arquitectura de dos capas: Redis como caché distribuida para implementaciones multi-instancia, con respaldo en memoria para desarrollo y escenarios sin conexión.

## Arquitectura de Caché de Dos Capas

ICacheService es el único punto de entrada para todas las operaciones de caché. En producción delega en RedisCache con IMemoryCache como respaldo. En desarrollo se utiliza InMemoryOnlyCache sin dependencias externas.

<!-- ICacheService.cs — The Single Entry Point for All Caching -->
```csharp
public interface ICacheService
{
    Task<T?> GetAsync<T>(string key, CancellationToken ct = default);
    Task SetAsync<T>(string key, T value, TimeSpan? expiry = null, CancellationToken ct = default);
    Task RemoveAsync(string key, CancellationToken ct = default);
    Task RemoveByPrefixAsync(string prefix, CancellationToken ct = default);  // O(N) SCAN+DEL
    Task<T> GetOrSetAsync<T>(string key, Func<Task<T>> factory, TimeSpan? expiry = null, CancellationToken ct = default);
}
```

## Convenciones de Claves de Caché

Las claves siguen un formato jerárquico estricto: {EntityType}:{TenantId}:{Qualifier}. El aislamiento por TenantId previene fugas de datos entre inquilinos.

| Pattern | Example Key | Use Case |
| --- | --- | --- |
| {EntityType}:{TenantId}:{Id} | Admin:ten_abc123:adm_xyz789 | Single entity GET by ID |
| {EntityType}:{TenantId}:list:{PageHash} | Admin:ten_abc123:list:p1s20 | Paginated list query |
| {EntityType}: | Admin: | Broad invalidation prefix — all Admin cache for all tenants |
| {EntityType}:{TenantId}: | Admin:ten_abc123: | Tenant-scoped invalidation — one tenant's Admin cache |

## IInvalidatesCache — Invalidación Declarativa

Los comandos que modifican datos declaran sus efectos de invalidación implementando IInvalidatesCache. CachingBehavior ejecuta RemoveByPrefixAsync para cada prefijo tras el éxito del comando.

<!-- UpdateAdminCommand.cs — Declarative Invalidation -->
```csharp
public record UpdateAdminCommand(
    Guid Id,
    string Name,
    byte[] RowVersion
) : ICommand, IInvalidatesCache
{
    // The CachingBehavior reads this after the handler succeeds.
    // It calls ICacheService.RemoveByPrefixAsync("Admin:") to flush all Admin cache.
    // Pattern: use the entity type prefix to flush all related cache entries atomically.
    public string[] CachePrefixesToInvalidate => ["Admin:"];
}
```

## Caché HTTP Basado en ETag

Las respuestas GET incluyen un encabezado ETag. Los clientes pueden enviar If-None-Match; si la respuesta no cambió, el servidor devuelve 304 Not Modified sin cuerpo.

> [!TIP]
> Los ETags funcionan independientemente de Redis. Combinar ambos optimiza el cálculo del backend y reduce la transferencia de red.

> [!WARNING]
> La invalidación de prefijos usa SCAN + DEL en Redis. Evite prefijos genéricos en escenarios de alto tráfico.

---

## See Also

- [Trabajos en Segundo Plano (Background Jobs)](../../technical-docs/23-infrastructure)
- [Pipeline CQRS](../../technical-docs/02-architecture)
- [Eventos de Dominio (Domain Events)](../../technical-docs/02-architecture)


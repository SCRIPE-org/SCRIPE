# Cache-Invalidierung

ICacheService mehrstufiger Cache, IInvalidatesCache-Muster, Cache-Schlüsselkonventionen, Redis-Fallback-Architektur und ETag-basierter HTTP-Cache.

Das Caching-System von SCRIPE basiert auf einer zweistufigen Architektur: Redis als verteilter Cache für Multi-Instanz-Bereitstellungen mit einem In-Memory-Fallback für Entwicklungs- und Offline-Szenarien. Das gesamte Caching wird über ICacheService koordiniert.

## Zweistufige Cache-Architektur

ICacheService ist der zentrale Einstiegspunkt für alle Caching-Vorgänge. In der Produktion delegiert er an RedisCache mit IMemoryCache als Fallback. In der Entwicklung wird ausschließlich InMemoryOnlyCache ohne externe Abhängigkeiten verwendet.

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

## Cache-Schlüsselkonventionen

Cache-Schlüssel folgen einem streng hierarchischen Format: {EntityType}:{TenantId}:{Qualifier}. Die Mandanten-Isolation verhindert Cache-Lecks zwischen Mandanten zuverlässig.

| Pattern | Example Key | Use Case |
| --- | --- | --- |
| {EntityType}:{TenantId}:{Id} | Admin:ten_abc123:adm_xyz789 | Single entity GET by ID |
| {EntityType}:{TenantId}:list:{PageHash} | Admin:ten_abc123:list:p1s20 | Paginated list query |
| {EntityType}: | Admin: | Broad invalidation prefix — all Admin cache for all tenants |
| {EntityType}:{TenantId}: | Admin:ten_abc123: | Tenant-scoped invalidation — one tenant's Admin cache |

## IInvalidatesCache — Deklarative Invalidierung

Befehle, die Daten modifizieren, deklarieren ihre Cache-Invalidierungs-Nebeneffekte durch Implementierung von IInvalidatesCache. Das CachingBehavior ruft nach erfolgreichem Handler ICacheService.RemoveByPrefixAsync für jeden Präfix auf.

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

## ETag-basierter HTTP-Cache

GET-API-Antworten enthalten einen ETag-Header. Clients können If-None-Match senden; hat sich der Inhalt nicht geändert, antwortet der Server mit 304 Not Modified ohne Nutzdaten.

> [!TIP]
> ETags arbeiten unabhängig vom Redis-Caching. Die Kombination beider Verfahren minimiert sowohl Server-Rechenlast als auch Netzwerkbandbreite.

> [!WARNING]
> Die Invalidierung nach Präfix nutzt SCAN + DEL in Redis. Verwenden Sie spezifische Entitätspräfixe, um Durchsatzengpässe zu vermeiden.

---

## See Also

- [Hintergrundjobs (Background Jobs)](../../technical-docs/23-infrastructure)
- [CQRS-Pipeline](../../technical-docs/02-architecture)
- [Domain Events](../../technical-docs/02-architecture)


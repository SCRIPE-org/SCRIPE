# Invalidation du Cache

Cache multiniveau ICacheService, patron IInvalidatesCache, conventions de clés, architecture Redis avec repli mémoire et cache HTTP ETag.

Le système de cache de SCRIPE utilise une architecture à deux niveaux : Redis en cache distribué multi-instances avec repli en mémoire vive pour le développement.

## Architecture de Cache à Deux Niveaux

ICacheService est le point d'entrée unique. En production, il délègue à RedisCache avec repli sur IMemoryCache. En développement, seul InMemoryOnlyCache est requis.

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

## Conventions des Clés de Cache

Les clés suivent un schéma hiérarchique : {EntityType}:{TenantId}:{Qualifier}, assurant l'étanchéité stricte entre locataires.

| Pattern | Example Key | Use Case |
| --- | --- | --- |
| {EntityType}:{TenantId}:{Id} | Admin:ten_abc123:adm_xyz789 | Single entity GET by ID |
| {EntityType}:{TenantId}:list:{PageHash} | Admin:ten_abc123:list:p1s20 | Paginated list query |
| {EntityType}: | Admin: | Broad invalidation prefix — all Admin cache for all tenants |
| {EntityType}:{TenantId}: | Admin:ten_abc123: | Tenant-scoped invalidation — one tenant's Admin cache |

## IInvalidatesCache — Invalidation Déclarative

Les commandes modifiant des données implémentent IInvalidatesCache. CachingBehavior purge automatiquement les préfixes déclarés après validation.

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

## Cache HTTP Basé sur ETag

Les réponses GET intègrent un ETag. Les requêtes conditionnelles avec If-None-Match retournent 304 Not Modified si les données sont inchangées.

> [!TIP]
> La combinaison de Redis et des ETags maximise les performances de calcul et réduit la bande passante réseau.

> [!WARNING]
> L'invalidation par préfixe exécute SCAN + DEL dans Redis. Privilégiez des préfixes ciblés pour préserver le débit.

---

## See Also

- [Tâches en Arrière-plan (Background Jobs)](../../technical-docs/23-infrastructure)
- [Pipeline CQRS](../../technical-docs/02-architecture)
- [Événements de Domaine (Domain Events)](../../technical-docs/02-architecture)


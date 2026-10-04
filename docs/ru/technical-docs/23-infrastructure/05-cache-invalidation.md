# Инвалидация Кэша

Многоуровневый кэш ICacheService, паттерн IInvalidatesCache, соглашения об именовании ключей, архитектура Redis с in-memory отказоустойчивостью и ETag HTTP-кэш.

Система кэширования SCRIPE построена на двухуровневой архитектуре: Redis как распределенный кэш для мультиинстансных развертываний с in-memory fallback для локальной разработки.

## Двухуровневая Архитектура Кэша

ICacheService является единой точкой входа. В продакшене запросы направляются в RedisCache с резервом на IMemoryCache. В dev-режиме работает автономный InMemoryOnlyCache.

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

## Соглашения об Именовании Ключей

Ключи следуют строгому формату: {EntityType}:{TenantId}:{Qualifier}, что полностью исключает утечку данных между тенантами.

| Pattern | Example Key | Use Case |
| --- | --- | --- |
| {EntityType}:{TenantId}:{Id} | Admin:ten_abc123:adm_xyz789 | Single entity GET by ID |
| {EntityType}:{TenantId}:list:{PageHash} | Admin:ten_abc123:list:p1s20 | Paginated list query |
| {EntityType}: | Admin: | Broad invalidation prefix — all Admin cache for all tenants |
| {EntityType}:{TenantId}: | Admin:ten_abc123: | Tenant-scoped invalidation — one tenant's Admin cache |

## IInvalidatesCache — Декларативная Инвалидация

Команды изменения данных декларируют префиксы сброса через IInvalidatesCache. Конвейер CachingBehavior автоматически очищает их после коммита.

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

## HTTP-кэширование на Основе ETag

GET-ответы содержат заголовок ETag. Клиенты передают If-None-Match, получая статус 304 Not Modified без тела при неизменных данных.

> [!TIP]
> Совместное использование Redis и ETag минимизирует как нагрузку на CPU бэкенда, так и трафик сети.

> [!WARNING]
> Инвалидация по префиксу выполняет SCAN + DEL в Redis. Рекомендуется использовать узкие префиксы для сохранения высокой скорости.

---

## See Also

- [Фоновые задачи (Background Jobs)](../../technical-docs/23-infrastructure)
- [Пайплайн CQRS](../../technical-docs/02-architecture)
- [События домена (Domain Events)](../../technical-docs/02-architecture)


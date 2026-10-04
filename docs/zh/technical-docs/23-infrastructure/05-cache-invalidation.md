# 多级缓存失效机制

ICacheService 分层缓存架构、IInvalidatesCache 声明式失效、键命名规范、Redis 与内存降级机制及 ETag HTTP 缓存。

SCRIPE 缓存系统采用双层架构：Redis 作为多实例分布式缓存，内存缓存作为开发与离线降级。全部缓存由 ICacheService 统一调度。

## 双层缓存架构体系

ICacheService 是全局唯一入口。生产环境优先使用 RedisCache，异常时降级至 IMemoryCache；开发环境则使用免外部依赖的 InMemoryOnlyCache。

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

## 缓存键命名规范

缓存键采用层次化结构：{EntityType}:{TenantId}:{Qualifier}，实现严格的租户间数据隔离，杜绝缓存穿透泄露。

| Pattern | Example Key | Use Case |
| --- | --- | --- |
| {EntityType}:{TenantId}:{Id} | Admin:ten_abc123:adm_xyz789 | Single entity GET by ID |
| {EntityType}:{TenantId}:list:{PageHash} | Admin:ten_abc123:list:p1s20 | Paginated list query |
| {EntityType}: | Admin: | Broad invalidation prefix — all Admin cache for all tenants |
| {EntityType}:{TenantId}: | Admin:ten_abc123: | Tenant-scoped invalidation — one tenant's Admin cache |

## IInvalidatesCache — 声明式失效

修改数据的命令实现 IInvalidatesCache 接口。CachingBehavior 在处理器执行成功后，调用 RemoveByPrefixAsync 批量清除匹配前缀。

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

## 基于 ETag 的 HTTP 缓存

GET 接口返回 ETag 响应头。客户端携带 If-None-Match 请求，若内容未发生变化，服务端直接返回 304 Not Modified 节省带宽。

> [!TIP]
> 结合使用 Redis 缓存与 ETag 协商缓存，能够同时最大化后端计算效率并降低网络流量。

> [!WARNING]
> 前缀失效在 Redis 中使用 SCAN + DEL。高并发场景下应保持失效范围精准，避免全量大前缀扫描。

---

## See Also

- [后台任务 (Background Jobs)](../../technical-docs/23-infrastructure)
- [CQRS 管道](../../technical-docs/02-architecture)
- [领域事件 (Domain Events)](../../technical-docs/02-architecture)


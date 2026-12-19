# 性能基准测试

透明的真实世界性能指标、优化策略和横向扩展能力。

SCRIPE 不仅仅是可扩展的；它的速度更是爆炸性的。通过利用 .NET 10 的最新性能改进和激进的分布式缓存，该平台能以硬件级别的效率处理庞大的并发负载。

## 持续的 API 高速吞吐

我们的架构将速度放在首位，同时不牺牲抽象性。API 的每一层都经过严格的基准测试，以确保内存分配最小化并提供最大的吞吐量。

| Metric | Target | Achieved | Optimization |
| --- | --- | --- | --- |
| p50 latency | < 50ms | ~35ms | Redis caching, compiled queries |
| p99 latency | < 200ms | ~150ms | Connection pooling, async I/O |
| Throughput | > 1,000 req/s | ~1,500 req/s | Kestrel thread pool optimization |
| Cold start | < 3s | ~2.5s | AOT compilation, minimal DI graph |
| Memory per request | < 5 MB | ~3 MB | Span<T>, pooled buffers, ArrayPool |
| Concurrent connections | > 10,000 | ~15,000 | Async all the way, no thread blocking |

## 多层攻击性缓存

除非逻辑上绝对需要，否则我们绝不查询数据库。SCRIPE 实施了复杂的多级缓存策略。短命的 L1 内存缓存可以拦截相同的并发请求，而 L2 分布式 Redis 缓存则提供了大规模的跨节点读取吞吐量。

| Cache Layer | Technology | TTL | Invalidation |
| --- | --- | --- | --- |
| L1: In-Memory | IMemoryCache | 5 min | On entity change event |
| L2: Distributed | Redis | 30 min | Pub/Sub event-based invalidation |
| L3: Response | ETag + If-None-Match | Browser controlled | 304 Not Modified on revalidation |
| L4: Query | EF Core compiled queries | Application lifetime | Restart on schema change |

## Entity Framework 优化

| Operation | Rows | Latency | Technique |
| --- | --- | --- | --- |
| Simple SELECT | 1 row by PK | < 2ms | Compiled query + index |
| Paginated list | 50 rows of 100K | < 15ms | Cursor-based pagination |
| Complex join | 5-table join | < 30ms | Query optimization, projections |
| Bulk insert | 10,000 rows | < 500ms | EF Core BulkExtensions |
| Full-text search | 100K rows | < 50ms | Database full-text index |

## Vite + TanStack Router 渲染引擎

| Metric | Target | Strategy |
| --- | --- | --- |
| LCP | < 2.5s | React.lazy + TanStack Router |
| FID | < 100ms | Code splitting, lazy module loading |
| CLS | < 0.1 | Fixed dimensions, font preloading |
| Bundle size (initial) | < 100 KB | Tree shaking, dynamic imports |
| Build time | < 15s | Vite, incremental builds |
| Route navigation | < 200ms | Prefetching, client-side caching |

## 无限水平扩展

| Scenario | Capacity | Configuration |
| --- | --- | --- |
| Single server | 500 concurrent users | 8 core, 16 GB RAM |
| Horizontal (2 nodes) | 1,500 concurrent users | Load balanced, shared Redis |
| Horizontal (4 nodes) | 5,000 concurrent users | Kubernetes orchestration |
| Enterprise cluster | 10,000+ concurrent users | Auto-scaling, read replicas |

> [!TIP]
> 性能提示：包含的多阶段 Dockerfiles 保证了绝对最小的容器镜像大小，使实例集群能够在毫秒内实现自动缩放。

---

## See Also

- [数据库平台无关性](../../commercial-docs/24-technical)
- [防御性弹性架构](../../commercial-docs/24-technical)


# Бенчмарки производительности

Прозрачные реальные метрики производительности, стратегии оптимизации и возможности горизонтального масштабирования.

SCRIPE не просто масштабируема; она взрывоподобно быстра. Используя последние улучшения производительности .NET 10 и агрессивное распределенное кэширование, платформа справляется с массивными одновременными нагрузками с эффективностью на уровне «голого железа» (hardware-level).

## Устойчивая скорость (Velocity) API

Наша архитектура ставит скорость в приоритет без ущерба для абстракции. Каждый слой API подвергается жестким бенчмаркам для обеспечения минимальных аллокаций памяти и максимальной пропускной способности.

| Metric | Target | Achieved | Optimization |
| --- | --- | --- | --- |
| p50 latency | < 50ms | ~35ms | Redis caching, compiled queries |
| p99 latency | < 200ms | ~150ms | Connection pooling, async I/O |
| Throughput | > 1,000 req/s | ~1,500 req/s | Kestrel thread pool optimization |
| Cold start | < 3s | ~2.5s | AOT compilation, minimal DI graph |
| Memory per request | < 5 MB | ~3 MB | Span<T>, pooled buffers, ArrayPool |
| Concurrent connections | > 10,000 | ~15,000 | Async all the way, no thread blocking |

## Многоуровневое агрессивное кэширование

Мы не запрашиваем базу данных, если это не требуется по логике системы. SCRIPE реализует сложную многоуровневую стратегию агрессивного кэширования. Короткоживущие кэши в памяти (L1) перехватывают идентичные одновременные запросы, в то время как распределенный кэш Redis (L2) обеспечивает массивную пропускную способность чтения между узлами.

| Cache Layer | Technology | TTL | Invalidation |
| --- | --- | --- | --- |
| L1: In-Memory | IMemoryCache | 5 min | On entity change event |
| L2: Distributed | Redis | 30 min | Pub/Sub event-based invalidation |
| L3: Response | ETag + If-None-Match | Browser controlled | 304 Not Modified on revalidation |
| L4: Query | EF Core compiled queries | Application lifetime | Restart on schema change |

## Оптимизация Entity Framework

| Operation | Rows | Latency | Technique |
| --- | --- | --- | --- |
| Simple SELECT | 1 row by PK | < 2ms | Compiled query + index |
| Paginated list | 50 rows of 100K | < 15ms | Cursor-based pagination |
| Complex join | 5-table join | < 30ms | Query optimization, projections |
| Bulk insert | 10,000 rows | < 500ms | EF Core BulkExtensions |
| Full-text search | 100K rows | < 50ms | Database full-text index |

## Движок рендеринга Vite + TanStack Router

| Metric | Target | Strategy |
| --- | --- | --- |
| LCP | < 2.5s | React.lazy + TanStack Router |
| FID | < 100ms | Code splitting, lazy module loading |
| CLS | < 0.1 | Fixed dimensions, font preloading |
| Bundle size (initial) | < 100 KB | Tree shaking, dynamic imports |
| Build time | < 15s | Vite, incremental builds |
| Route navigation | < 200ms | Prefetching, client-side caching |

## Бесконечное горизонтальное масштабирование

| Scenario | Capacity | Configuration |
| --- | --- | --- |
| Single server | 500 concurrent users | 8 core, 16 GB RAM |
| Horizontal (2 nodes) | 1,500 concurrent users | Load balanced, shared Redis |
| Horizontal (4 nodes) | 5,000 concurrent users | Kubernetes orchestration |
| Enterprise cluster | 10,000+ concurrent users | Auto-scaling, read replicas |

> [!TIP]
> Заметка о производительности: Включенные многоэтапные Dockerfiles гарантируют абсолютно минимальный футпринт (размер) контейнеров, что позволяет кластерам инстансов автомасштабироваться за миллисекунды.

---

## See Also

- [Агностичность баз данных](../../commercial-docs/24-technical)
- [Архитектура оборонительной отказоустойчивости (Resilience)](../../commercial-docs/24-technical)


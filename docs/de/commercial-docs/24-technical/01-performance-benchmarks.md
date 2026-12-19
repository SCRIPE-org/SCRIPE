# Performance Benchmarks

Transparente, reale Leistungsmetriken, Optimierungsstrategien und Fähigkeiten zur horizontalen Skalierung.

SCRIPE ist nicht nur skalierbar, es ist explosiv schnell. Durch die Nutzung der neuesten Leistungsverbesserungen von .NET 10 und aggressives verteiltes Caching bewältigt die Plattform massive gleichzeitige Lasten mit Effizienz auf Hardware-Niveau.

## Anhaltende API-Geschwindigkeit

Unsere Architektur priorisiert Geschwindigkeit, ohne Abstraktion zu opfern. Jede Schicht der API wird strengen Benchmarks unterzogen, um minimale Allokationen und maximalen Durchsatz zu gewährleisten.

| Metric | Target | Achieved | Optimization |
| --- | --- | --- | --- |
| p50 latency | < 50ms | ~35ms | Redis caching, compiled queries |
| p99 latency | < 200ms | ~150ms | Connection pooling, async I/O |
| Throughput | > 1,000 req/s | ~1,500 req/s | Kestrel thread pool optimization |
| Cold start | < 3s | ~2.5s | AOT compilation, minimal DI graph |
| Memory per request | < 5 MB | ~3 MB | Span<T>, pooled buffers, ArrayPool |
| Concurrent connections | > 10,000 | ~15,000 | Async all the way, no thread blocking |

## Mehrstufiges aggressives Caching

Wir fragen die Datenbank nicht ab, es sei denn, es ist zwingend erforderlich. SCRIPE implementiert eine ausgeklügelte, mehrstufige Caching-Strategie. Kurzlebige L1-Memory-Caches fangen identische gleichzeitige Anfragen ab, während der verteilte L2-Redis-Cache massiven knotenübergreifenden Lesedurchsatz bietet.

| Cache Layer | Technology | TTL | Invalidation |
| --- | --- | --- | --- |
| L1: In-Memory | IMemoryCache | 5 min | On entity change event |
| L2: Distributed | Redis | 30 min | Pub/Sub event-based invalidation |
| L3: Response | ETag + If-None-Match | Browser controlled | 304 Not Modified on revalidation |
| L4: Query | EF Core compiled queries | Application lifetime | Restart on schema change |

## Entity Framework Optimierung

| Operation | Rows | Latency | Technique |
| --- | --- | --- | --- |
| Simple SELECT | 1 row by PK | < 2ms | Compiled query + index |
| Paginated list | 50 rows of 100K | < 15ms | Cursor-based pagination |
| Complex join | 5-table join | < 30ms | Query optimization, projections |
| Bulk insert | 10,000 rows | < 500ms | EF Core BulkExtensions |
| Full-text search | 100K rows | < 50ms | Database full-text index |

## Vite + TanStack Router Rendering-Engine

| Metric | Target | Strategy |
| --- | --- | --- |
| LCP | < 2.5s | React.lazy + TanStack Router |
| FID | < 100ms | Code splitting, lazy module loading |
| CLS | < 0.1 | Fixed dimensions, font preloading |
| Bundle size (initial) | < 100 KB | Tree shaking, dynamic imports |
| Build time | < 15s | Vite, incremental builds |
| Route navigation | < 200ms | Prefetching, client-side caching |

## Unendliche horizontale Skalierung

| Scenario | Capacity | Configuration |
| --- | --- | --- |
| Single server | 500 concurrent users | 8 core, 16 GB RAM |
| Horizontal (2 nodes) | 1,500 concurrent users | Load balanced, shared Redis |
| Horizontal (4 nodes) | 5,000 concurrent users | Kubernetes orchestration |
| Enterprise cluster | 10,000+ concurrent users | Auto-scaling, read replicas |

> [!TIP]
> Performance-Hinweis: Die enthaltenen mehrstufigen Dockerfiles garantieren die absolut kleinsten Container-Footprints, wodurch Instanz-Cluster in Millisekunden automatisch skalieren können.

---

## See Also

- [Datenbank-Agnostizismus](../../commercial-docs/24-technical)
- [Defensive Resilience-Architektur](../../commercial-docs/24-technical)


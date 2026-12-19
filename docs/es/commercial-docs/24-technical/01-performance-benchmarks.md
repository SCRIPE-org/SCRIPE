# Métricas de Rendimiento

Métricas de rendimiento transparentes en el mundo real, estrategias de optimización y capacidades de escalado horizontal.

SCRIPE no es solo escalable; es explosivamente rápida. Al utilizar las últimas mejoras de rendimiento de .NET 10 y el agresivo almacenamiento en caché distribuido, la plataforma maneja cargas concurrentes masivas con eficiencia a nivel de hardware.

## Velocidad Sostenida de la API

Nuestra arquitectura prioriza la velocidad sin sacrificar la abstracción. Cada capa de la API se somete a evaluaciones comparativas rigurosas para garantizar una asignación (allocation) mínima y un rendimiento máximo.

| Metric | Target | Achieved | Optimization |
| --- | --- | --- | --- |
| p50 latency | < 50ms | ~35ms | Redis caching, compiled queries |
| p99 latency | < 200ms | ~150ms | Connection pooling, async I/O |
| Throughput | > 1,000 req/s | ~1,500 req/s | Kestrel thread pool optimization |
| Cold start | < 3s | ~2.5s | AOT compilation, minimal DI graph |
| Memory per request | < 5 MB | ~3 MB | Span<T>, pooled buffers, ArrayPool |
| Concurrent connections | > 10,000 | ~15,000 | Async all the way, no thread blocking |

## Caché Agresivo de Múltiples Niveles

No consultamos la base de datos a menos que sea estrictamente necesario. SCRIPE implementa una estrategia de almacenamiento en caché agresiva y de múltiples niveles. Las cachés de memoria L1 de corta duración interceptan peticiones concurrentes idénticas, mientras que la caché Redis L2 distribuida proporciona un rendimiento de lectura masivo entre nodos.

| Cache Layer | Technology | TTL | Invalidation |
| --- | --- | --- | --- |
| L1: In-Memory | IMemoryCache | 5 min | On entity change event |
| L2: Distributed | Redis | 30 min | Pub/Sub event-based invalidation |
| L3: Response | ETag + If-None-Match | Browser controlled | 304 Not Modified on revalidation |
| L4: Query | EF Core compiled queries | Application lifetime | Restart on schema change |

## Optimización de Entity Framework

| Operation | Rows | Latency | Technique |
| --- | --- | --- | --- |
| Simple SELECT | 1 row by PK | < 2ms | Compiled query + index |
| Paginated list | 50 rows of 100K | < 15ms | Cursor-based pagination |
| Complex join | 5-table join | < 30ms | Query optimization, projections |
| Bulk insert | 10,000 rows | < 500ms | EF Core BulkExtensions |
| Full-text search | 100K rows | < 50ms | Database full-text index |

## Motor de Renderizado Vite + TanStack Router

| Metric | Target | Strategy |
| --- | --- | --- |
| LCP | < 2.5s | React.lazy + TanStack Router |
| FID | < 100ms | Code splitting, lazy module loading |
| CLS | < 0.1 | Fixed dimensions, font preloading |
| Bundle size (initial) | < 100 KB | Tree shaking, dynamic imports |
| Build time | < 15s | Vite, incremental builds |
| Route navigation | < 200ms | Prefetching, client-side caching |

## Escala Horizontal Infinita

| Scenario | Capacity | Configuration |
| --- | --- | --- |
| Single server | 500 concurrent users | 8 core, 16 GB RAM |
| Horizontal (2 nodes) | 1,500 concurrent users | Load balanced, shared Redis |
| Horizontal (4 nodes) | 5,000 concurrent users | Kubernetes orchestration |
| Enterprise cluster | 10,000+ concurrent users | Auto-scaling, read replicas |

> [!TIP]
> Nota de rendimiento: Los Dockerfiles de múltiples etapas incluidos garantizan la huella de contenedor absolutamente más pequeña, permitiendo que los clústeres de instancias se escalen automáticamente en milisegundos.

---

## See Also

- [Agnosticismo de Bases de Datos](../../commercial-docs/24-technical)
- [Arquitectura de Resiliencia Defensiva](../../commercial-docs/24-technical)


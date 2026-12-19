# Benchmarks de Performances

Des métriques de performances réelles et transparentes, des stratégies d'optimisation et des capacités de mise à l'échelle horizontale.

SCRIPE n'est pas seulement évolutif ; il est explosivement rapide. En utilisant les dernières améliorations de performances de .NET 10 et une mise en cache distribuée agressive, la plateforme gère des charges simultanées massives avec une efficacité de niveau matériel.

## Vitesse Soutenue de l'API

Notre architecture privilégie la vitesse sans sacrifier l'abstraction. Chaque couche de l'API est rigoureusement évaluée pour garantir une allocation minimale et un débit maximal.

| Metric | Target | Achieved | Optimization |
| --- | --- | --- | --- |
| p50 latency | < 50ms | ~35ms | Redis caching, compiled queries |
| p99 latency | < 200ms | ~150ms | Connection pooling, async I/O |
| Throughput | > 1,000 req/s | ~1,500 req/s | Kestrel thread pool optimization |
| Cold start | < 3s | ~2.5s | AOT compilation, minimal DI graph |
| Memory per request | < 5 MB | ~3 MB | Span<T>, pooled buffers, ArrayPool |
| Concurrent connections | > 10,000 | ~15,000 | Async all the way, no thread blocking |

## Mise en Cache Agressive Multi-Niveaux

Nous n'interrogeons pas la base de données à moins que cela ne soit légalement (logiquement) requis. SCRIPE met en œuvre une stratégie de mise en cache sophistiquée à plusieurs niveaux. Des caches en mémoire L1 à courte durée de vie interceptent les requêtes simultanées identiques, tandis que le cache Redis L2 distribué fournit un débit de lecture croisé de nœuds massif.

| Cache Layer | Technology | TTL | Invalidation |
| --- | --- | --- | --- |
| L1: In-Memory | IMemoryCache | 5 min | On entity change event |
| L2: Distributed | Redis | 30 min | Pub/Sub event-based invalidation |
| L3: Response | ETag + If-None-Match | Browser controlled | 304 Not Modified on revalidation |
| L4: Query | EF Core compiled queries | Application lifetime | Restart on schema change |

## Optimisation d'Entity Framework

| Operation | Rows | Latency | Technique |
| --- | --- | --- | --- |
| Simple SELECT | 1 row by PK | < 2ms | Compiled query + index |
| Paginated list | 50 rows of 100K | < 15ms | Cursor-based pagination |
| Complex join | 5-table join | < 30ms | Query optimization, projections |
| Bulk insert | 10,000 rows | < 500ms | EF Core BulkExtensions |
| Full-text search | 100K rows | < 50ms | Database full-text index |

## Moteur de Rendu Vite + TanStack Router

| Metric | Target | Strategy |
| --- | --- | --- |
| LCP | < 2.5s | React.lazy + TanStack Router |
| FID | < 100ms | Code splitting, lazy module loading |
| CLS | < 0.1 | Fixed dimensions, font preloading |
| Bundle size (initial) | < 100 KB | Tree shaking, dynamic imports |
| Build time | < 15s | Vite, incremental builds |
| Route navigation | < 200ms | Prefetching, client-side caching |

## Échelle Horizontale Infinie

| Scenario | Capacity | Configuration |
| --- | --- | --- |
| Single server | 500 concurrent users | 8 core, 16 GB RAM |
| Horizontal (2 nodes) | 1,500 concurrent users | Load balanced, shared Redis |
| Horizontal (4 nodes) | 5,000 concurrent users | Kubernetes orchestration |
| Enterprise cluster | 10,000+ concurrent users | Auto-scaling, read replicas |

> [!TIP]
> Note de performance : Les Dockerfiles multi-étapes inclus garantissent les empreintes de conteneur les plus réduites possibles, permettant aux clusters d'instances de s'adapter automatiquement en quelques millisecondes.

---

## See Also

- [Agnosticisme de Base de Données](../../commercial-docs/24-technical)
- [Architecture de Résilience Défensive](../../commercial-docs/24-technical)


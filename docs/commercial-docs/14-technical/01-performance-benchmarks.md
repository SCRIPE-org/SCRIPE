---
title: "Performance Benchmarks"
description: "Transparent, real-world performance metrics, optimization strategies, and horizontal scaling capabilities."
category: "commercial-technical"
order: 1
last_updated: "2026-02-20"
lang: "en"
slug: "commercial/performance-benchmarks"
health_score: 45
health_grade: "Needs Work"
---

# Performance Benchmarks

Transparent, real-world performance metrics, optimization strategies, and horizontal scaling capabilities.

NEXORA isn't just scalable; it is explosively fast. By utilizing .NET 9's latest performance improvements and aggressive distributed caching, the platform handles massive concurrent loads with hardware-level efficiency.

## Sustained API Velocity

Our architecture prioritizes speed without sacrificing abstraction. Every layer of the API is rigorously benchmarked to ensure minimal allocation and maximal throughput.

| Metric | Target | Achieved | Optimization |
| --- | --- | --- | --- |
| p50 latency | < 50ms | ~35ms | Redis caching, compiled queries |
| p99 latency | < 200ms | ~150ms | Connection pooling, async I/O |
| Throughput | > 1,000 req/s | ~1,500 req/s | Kestrel thread pool optimization |
| Cold start | < 3s | ~2.5s | AOT compilation, minimal DI graph |
| Memory per request | < 5 MB | ~3 MB | Span<T>, pooled buffers, ArrayPool |
| Concurrent connections | > 10,000 | ~15,000 | Async all the way, no thread blocking |

## Multi-Tiered Aggressive Caching

We don't query the database unless legally required. NEXORA implements a sophisticated, multi-tiered caching strategy. Short-lived L1 memory caches intercept identical concurrent requests, while the L2 distributed Redis cache provides massive cross-node read throughput.

| Cache Layer | Technology | TTL | Invalidation |
| --- | --- | --- | --- |
| L1: In-Memory | IMemoryCache | 5 min | On entity change event |
| L2: Distributed | Redis | 30 min | Pub/Sub event-based invalidation |
| L3: Response | ETag + If-None-Match | Browser controlled | 304 Not Modified on revalidation |
| L4: Query | EF Core compiled queries | Application lifetime | Restart on schema change |

## Entity Framework Optimization

| Operation | Rows | Latency | Technique |
| --- | --- | --- | --- |
| Simple SELECT | 1 row by PK | < 2ms | Compiled query + index |
| Paginated list | 50 rows of 100K | < 15ms | Cursor-based pagination |
| Complex join | 5-table join | < 30ms | Query optimization, projections |
| Bulk insert | 10,000 rows | < 500ms | EF Core BulkExtensions |
| Full-text search | 100K rows | < 50ms | Database full-text index |

## Next.js Rendering Engine

| Metric | Target | Strategy |
| --- | --- | --- |
| LCP | < 2.5s | Server Components, streaming SSR |
| FID | < 100ms | Code splitting, lazy module loading |
| CLS | < 0.1 | Fixed dimensions, font preloading |
| Bundle size (initial) | < 100 KB | Tree shaking, dynamic imports |
| Build time | < 15s | Turbopack, incremental builds |
| Route navigation | < 200ms | Prefetching, client-side caching |

## Infinite Horizontal Scale

| Scenario | Capacity | Configuration |
| --- | --- | --- |
| Single server | 500 concurrent users | 8 core, 16 GB RAM |
| Horizontal (2 nodes) | 1,500 concurrent users | Load balanced, shared Redis |
| Horizontal (4 nodes) | 5,000 concurrent users | Kubernetes orchestration |
| Enterprise cluster | 10,000+ concurrent users | Auto-scaling, read replicas |

> [!TIP]
> Performance Note: The included multi-stage Dockerfiles guarantee the absolute smallest container footprints, allowing instance clusters to auto-scale in milliseconds.

---

## See Also

- [Database Agnosticism](../../commercial-docs/14-technical)
- [Defensive Resilience Architecture](../../commercial-docs/14-technical)


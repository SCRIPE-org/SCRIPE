---
name: scripe-observability-performance
description: Zero-allocation read queries (AsNoTracking), Redis cache partition tuning, OpenTelemetry metrics, and slow query profiling.
---

# SCRIPE Performance & Observability

> **CLI-FIRST. ARCHITECTURE-ALWAYS. EVIDENCE-REQUIRED.**  
> Governs query optimization, Redis caching strategies, OpenTelemetry distributed tracing, and runtime observability.

---

## 1. High-Performance Engineering Principles

1. **Zero-Allocation Read Queries:**
   - All read-only queries in AstraFlow handlers MUST use `.AsNoTracking()`.
   - Never load entire entities for display; project directly to DTOs with provider-translatable `.Select()` expressions or `AstraFlow.Mapper.EntityFrameworkCore` projections.
   - Guard pagination parameters: enforce `pageSize <= 100` on all paginated queries.
2. **Redis Caching Architecture:**
   - Use partitioned cache keys with tenant prefixes: `tenant:{tenantId}:{module}:{entity}:{id}`.
   - Always set explicit expiration (TTL) on cached entries.
   - Implement cache invalidation hooks in CQRS command handlers via domain events.
3. **Structured Observability:**
   - Serilog structured JSON logs with correlation IDs (`TraceId`, `SpanId`, `TenantId`, `UserId`).
   - OpenTelemetry instrumentation for HTTP requests, EF Core commands, and AstraFlow handlers.

---

## 2. CLI Performance & Observability Commands

Inspect and manage cache and logs via CLI:

```bash
# Inspect Redis cache metrics, hit rates, and partition memory usage
scripe cache stats

# Flush cache partitions safely (non-destructive)
scripe cache clear

# Stream unified application logs with live filtering
scripe logs backend
scripe logs frontend

# Run Vite frontend bundle visualizer
scripe analyze frontend
```

---

## 3. Query Performance Review Checklist

When writing or reviewing database queries:
- [ ] Query specifies `.AsNoTracking()` on read queries.
- [ ] No unconstrained `.ToListAsync()` without pagination or `.Take()`.
- [ ] No Cartesian explosions: avoid multiple `.Include()` calls without projection or `.AsSplitQuery()`.
- [ ] Indexed columns are utilized in `.Where()` predicates.
- [ ] Sensitive fields (PII) are not pulled into unencrypted cache partitions.

## Browser delivery

Compare the same production mode, profile, browser and cache state. Measure initial requests, encoded bytes and time until the login input appears in EN and AR. Separate worker downloads and lazy route traffic from startup. Record compression time and compare decoded Brotli and gzip responses with the original bytes. A lower largest-chunk size can still increase the number of requests. Check for regressions before accepting a split. Keep warning thresholds intact.

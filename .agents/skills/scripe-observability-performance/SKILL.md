---
name: scripe-observability-performance
description: SCRIPE Performance Optimization, Zero-Alloc Querying, Redis Caching, Telemetry, and OpenTelemetry Metrics. Ensures sub-50ms API responses, partitioned caching, and trace propagation.
---

# SCRIPE Performance & Observability (`scripe-observability-performance`)

> **ZERO-ALLOCATION READS. PARTITIONED CACHING. DISTRIBUTED TRACING.**  
> Authoritative guidance for optimizing throughput, memory allocations, database queries, and distributed observability across SCRIPE.

---

## 1. Zero-Allocation Query Discipline

All read queries in `Scripe.Module.*.Application/Queries/` must adhere to:
1. **Mandatory `AsNoTracking()`:** Read queries must NEVER track EF Core entities.
2. **Projected DTOs (`Select`):** Never query full entities and map in memory. Project directly into DTOs via `.Select()` or AutoMapper `.ProjectTo<T>()`.
3. **Hard Pagination Cap:**
   - Every list query must require `PageNumber` and `PageSize`.
   - `PageSize` MUST be capped at $\le 100$ in FluentValidation. Unconstrained queries (`.ToListAsync()`) are strictly prohibited.
4. **Composite Indices:** Filtered columns (`TenantId`, `CreatedAt`, foreign keys) must be indexed in `IEntityTypeConfiguration<T>`.

---

## 2. Distributed Redis Cache Partitioning

SCRIPE implements tenant-isolated cache keys to prevent cross-tenant data leakage:
```
Key Format: scripe:{tenantId}:{module}:{entity}:{identifier}
Example:    scripe:tenant-102:venue:court:550e8400-e29b-41d4-a716-446655440000
```

### Cache Operational Commands
```bash
# View cache metrics and hit rates
scripe cache stats

# Flush cache partitions (use with care)
scripe cache clear
```

---

## 3. Observability & Logging Invariants

1. **Structured Logging (Serilog):**
   - Never use string interpolation in log statements (`$"User {userId}"`).
   - Use message templates with semantic properties: `_logger.LogInformation("Processing booking {BookingId} for {TenantId}", bookingId, tenantId)`.
2. **OpenTelemetry Activity Tracing:**
   - Trace context (`traceparent`, `tracestate`) must propagate across Outbox messages and HTTP API requests.
3. **Health Probes:**
   - Probe liveness: `scripe health` (`/health`)
   - Probe readiness: `scripe health --ready` (`/health/ready`)

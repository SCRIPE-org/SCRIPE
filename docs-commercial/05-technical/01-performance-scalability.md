# Performance & Scalability

## Performance Characteristics

### Backend
- **CQRS architecture** — Read and write paths optimized independently
- **Query caching** — Automatic caching of read queries with configurable TTL
- **Bulk operations** — EF Core `ExecuteUpdateAsync` for mass updates
- **Streaming exports** — Large data exports streamed without memory buildup
- **Response compression** — Brotli (primary) + Gzip fallback

### Frontend
- **Next.js Server Components** — Reduced client JavaScript bundle
- **TanStack Query caching** — Intelligent data caching, background refresh
- **Code splitting** — Per-page bundles loaded on demand
- **Optimistic UI** — Mutations reflected immediately without waiting for server

## Scalability Tiers

| Tier | Users | Architecture | Infrastructure |
|------|-------|-------------|----------------|
| Small | 1–50 | Monolith | Single server, 2 CPU, 4GB RAM |
| Medium | 50–500 | Monolith | Dual server, load balanced |
| Large | 500–5K | Microservice | Kubernetes (3+ nodes) |
| Enterprise | 5K+ | Microservice | Multi-region Kubernetes |

## Horizontal Scaling

In microservice mode, each module scales independently:
- **High auth load?** Scale Identity module to 5 replicas
- **Heavy reporting?** Scale Analytics module independently
- **Module-level databases** prevent cross-module contention

## Caching Strategy

| Layer | Technology | Scope |
|-------|-----------|-------|
| Application queries | Redis / In-Memory | Per-query with TTL |
| Database results | EF Core query cache | Session-scoped |
| Static assets | CDN / Browser cache | Long-lived |
| API responses | Response compression | Per-response |

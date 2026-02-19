# Performance & Scalability

> Built for production workloads with configurable performance optimizations at every layer.

---

## Performance Architecture

```mermaid
graph TB
    subgraph "Client"
        BROWSER[Browser<br/>SPA with client cache]
    end
    
    subgraph "Edge"
        CDN[CDN / Reverse Proxy<br/>Static asset caching]
    end
    
    subgraph "Application"
        RATE[Rate Limiter<br/>100 req/min/IP]
        CACHE[Response Caching<br/>Redis / In-Memory]
        COMPRESS[Response Compression<br/>Brotli / gzip]
        PIPELINE[MediatR Pipeline<br/>Cache behavior]
    end
    
    subgraph "Database"
        POOL[Connection Pooling<br/>EF Core managed]
        FILTER[Global Query Filters<br/>Tenant + Soft Delete]
        INDEX[Optimized Indexes<br/>Composite, covering]
    end
    
    BROWSER --> CDN
    CDN --> RATE
    RATE --> CACHE
    CACHE --> COMPRESS
    COMPRESS --> PIPELINE
    PIPELINE --> POOL
    POOL --> FILTER
    FILTER --> INDEX
```

## Caching Strategy

| Cache Layer | Technology | TTL | What's Cached |
|-------------|-----------|-----|---------------|
| **Response cache** | MediatR pipeline behavior | 5 minutes | Read-only query results |
| **Distributed cache** | Redis / In-Memory | Variable | Session data, nonces, tokens |
| **Client cache** | TanStack Query | 5 minutes | API responses in browser |
| **Static cache** | CDN / Nginx | 1 year | JS, CSS, images with fingerprints |
| **EF cache** | First-level cache | Request scope | Loaded entities within request |

## Response Compression

| Algorithm | Compression Ratio | Browser Support | Priority |
|-----------|-------------------|----------------|----------|
| **Brotli** | ~20% smaller than gzip | Chrome, Firefox, Edge | 1 (preferred) |
| **gzip** | Good baseline | All browsers | 2 (fallback) |

Configured via `ResponseCompressionMiddleware` — automatically compresses JSON responses.

## Database Performance

| Optimization | Implementation |
|-------------|---------------|
| **Connection pooling** | EF Core default, configurable `MaxPoolSize` |
| **Global query filters** | Tenant + soft-delete applied at SQL level |
| **Compiled queries** | Frequently-used queries compiled once |
| **No-tracking queries** | Read-only operations use `AsNoTracking()` |
| **Bulk operations** | `ExecuteUpdateAsync` / `ExecuteDeleteAsync` for batch |
| **Pagination** | `Skip/Take` with `ORDER BY` for deterministic results |
| **Projections** | `.Select()` to fetch only needed columns |

## Kestrel Configuration

```json
{
  "Kestrel": {
    "Limits": {
      "MaxConcurrentConnections": 100,
      "MaxRequestBodySize": 30000000,
      "MaxRequestHeaderCount": 100,
      "KeepAliveTimeout": "00:02:00",
      "RequestHeadersTimeout": "00:01:00"
    }
  }
}
```

## Scaling Strategies

| Deployment Mode | Scaling Approach | Bottleneck Resolution |
|----------------|------------------|----------------------|
| **Monolith** | Vertical (bigger server) | Upgrade CPU/RAM |
| **Gateway** | Horizontal per-module | Scale bottleneck service independently |
| **Microservice** | Independent per-service | Auto-scale with K8s HPA |

## Health Check Endpoints

| Endpoint | Purpose | Checks |
|----------|---------|--------|
| `/health/live` | Liveness probe | App process running |
| `/health/ready` | Readiness probe | Database connected, Redis reachable |
| `/health/startup` | Startup probe | All services initialized |

Used by Kubernetes for pod lifecycle management and load balancer health checks.

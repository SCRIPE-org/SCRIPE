# Technology Stack

## Backend

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Runtime | .NET 8.0 LTS | Long-term support until 2026 |
| Web Framework | ASP.NET Core 8.0 | High-performance web API |
| ORM | Entity Framework Core 8.0 | Database abstraction |
| CQRS | MediatR 12 | Command/Query separation |
| Real-time | SignalR | WebSocket push notifications |
| Background Jobs | Hangfire | Scheduled tasks, email queue |
| Validation | FluentValidation | Request validation pipeline |
| Resilience | Polly | Retry, circuit breaker |
| Observability | OpenTelemetry | Distributed tracing |
| Template Engine | Scriban | Email/message templates |

## Frontend

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Framework | Next.js 14 | Server-side rendering, routing |
| UI Library | React 18 | Component framework |
| UI Components | Shadcn/ui + Radix | Accessible, customizable components |
| Data Fetching | TanStack Query v5 | Server state management |
| Client State | Zustand v4 | Lightweight global state |
| Forms | React Hook Form + Zod | Form management + schema validation |
| Charts | Recharts | Dashboard visualizations |
| Styling | CSS Variables + cn() | Theming and dark mode |

## Database Support

| Database | Minimum Version | Status |
|----------|----------------|--------|
| Microsoft SQL Server | 2019 | ✅ Production Ready |
| Oracle Database | 19c | ✅ Production Ready |
| PostgreSQL | 14 | ✅ Production Ready |

## Infrastructure

| Component | Options |
|-----------|---------|
| Caching | In-Memory (development) / Redis (production) |
| File Storage | Local / Azure Blob / AWS S3 / MinIO |
| Distributed Locking | In-Memory / Redis |
| Email | SMTP / Hangfire Queue |
| Containerization | Docker + Docker Compose |
| Orchestration | Kubernetes (optional) |
| CI/CD | GitHub Actions (or any CI system) |

---
title: "Data Flow"
description: "End-to-end data flow diagrams  query, mutation, backend pipeline, error handling, and caching strategy."
category: "architecture"
order: 8
last_updated: "2026-02-19"
lang: "en"
slug: "architecture/data-flow"
health_score: 60
health_grade: "Good"
---

# Data Flow

End-to-end data flow diagrams  query, mutation, backend pipeline, error handling, and caching strategy.

Understanding how data flows through NEXORA is essential for debugging and extending the system. This page traces data from a button click in the UI all the way to the database and back.

## Query Flow (Read)

When a user views data (e.g., opening the Users page), the flow starts at the View, goes through the ViewModel, TanStack Query, Repository, API Service, and finally the backend API.

**Full Query Flow — Frontend to Database**

```mermaid
graph LR
    view(["View (UI)"])
    vm(["ViewModel"])
    tq(["TanStack Query"])
    repo{{"Repository"}}
    api["API Service"]
    backend["Backend API"]
    view -->|"uses hook"| vm
    vm -->|"useQuery"| tq
    tq -->|"queryFn"| repo
    repo -->|"GET"| api
    api -->|"HTTP"| backend
```

## Mutation Flow (Write)

**Full Mutation Flow — User Action to Cache Invalidation**

```mermaid
graph LR
    action["User Action"]
    vm2(["ViewModel"])
    mutation(["useMutation"])
    repo2{{"Repository"}}
    api2["POST/PUT/DELETE"]
    invalidate(["Invalidate Queries"])
    action -->|"onClick"| vm2
    vm2 -->|"mutate()"| mutation
    mutation -->|"mutationFn"| repo2
    repo2 -->|"HTTP"| api2
    api2 -->|"onSuccess"| invalidate
```

## Backend Request Pipeline

Every backend request passes through 10 middleware components and 4 MediatR pipeline behaviors before reaching the handler. This ensures consistent logging, authentication, authorization, validation, feature gating, and auditing.

**Backend Request Lifecycle**

```mermaid
graph TD
    http["HTTP Request"]
    cors2(["CORS Middleware"])
    rate{{"Rate Limiter"}}
    reqlog(["Request Logger"])
    auth2(["JWT Authentication"])
    authz2(["Authorization"])
    ctrl(["Controller → MediatR.Send()"])
    val{{"ValidationBehavior"}}
    audit(["AuditBehavior"])
    handler2(["Handler → Repository → DbContext"])
    resp(["Result<T> → JSON Response"])
    http --> cors2
    cors2 --> rate
    rate --> reqlog
    reqlog --> auth2
    auth2 --> authz2
    authz2 --> ctrl
    ctrl --> val
    val --> audit
    audit --> handler2
    handler2 --> resp
```

## Error Handling

Errors are handled at multiple levels. Each error source has a specific handler, response code, and frontend handling strategy.

| Error Source | Handler | Response Code | Frontend Handling |
| --- | --- | --- | --- |
| Validation failure | ValidationBehavior throws ValidationException | 400 Bad Request | Form field errors via Result.errors[] |
| Auth failure (no token) | JWT Middleware rejects | 401 Unauthorized | Redirect to /login |
| Auth failure (forbidden) | Authorization policy rejects | 403 Forbidden | Show permission error |
| Entity not found | Handler returns Result.Failure() | 404 Not Found | Show 404 page |
| Rate limit exceeded | Rate Limiter middleware | 429 Too Many Requests | Show retry message |
| Unhandled exception | Global exception handler | 500 Internal Server Error | Show generic error |
| Concurrency conflict | EF Core throws DbUpdateConcurrencyException | 409 Conflict | Retry with refresh |

## Caching Strategy

The backend uses a two-level caching strategy: L1 (in-process IMemoryCache) and L2 (distributed Redis). The frontend uses TanStack Query's built-in cache with configurable staleTime.

**Two-Level Caching Strategy**

```mermaid
graph TD
    req2["Query Request"]
    l1(["L1: IMemoryCache (in-process)"])
    l2(["L2: Redis (distributed)"])
    db["Database Query"]
    store(["Store in L1 + L2"])
    req2 -->|"Check L1"| l1
    l1 -->|"Miss → Check L2"| l2
    l2 -->|"Miss → Query DB"| db
    db -->|"Cache result"| store
```

> [!TIP]
> Set staleTime to 5 minutes for data that changes infrequently (roles, permissions). Use 0 for data that changes often (audit logs, notifications). Always invalidate related queries after successful mutations.

---

## See Also

- [CQRS Pattern](../../technical-docs/02-architecture)
- [Backend Architecture](../../technical-docs/02-architecture)


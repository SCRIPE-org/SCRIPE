---
title: "Data Flow"
description: "End-to-end data flow diagrams  query, mutation, backend pipeline, error handling, and caching strategy."
category: "architecture"
order: 8
last_updated: "2026-02-19"
---

# Data Flow

End-to-end data flow diagrams  query, mutation, backend pipeline, error handling, and caching strategy.

Understanding how data flows through NEXORA is essential for debugging and extending the system. This page traces data from a button click in the UI all the way to the database and back.

## Query Flow (Read)

When a user views data (e.g., opening the Users page), the flow starts at the View, goes through the ViewModel, TanStack Query, Repository, API Service, and finally the backend API.

**Flow Description:**

- View (UI) ➔ ViewModel
- ViewModel ➔ TanStack Query
- TanStack Query ➔ Repository
- Repository ➔ API Service
- API Service ➔ Backend API

```mermaid
graph LR
    view["View (UI)"]
    vm["ViewModel"]
    tq["TanStack Query"]
    repo["Repository"]
    api["API Service"]
    backend["Backend API"]
    view --> vm
    vm --> tq
    tq --> repo
    repo --> api
    api --> backend
```

## Mutation Flow (Write)

**Flow Description:**

- User Action ➔ ViewModel
- ViewModel ➔ useMutation
- useMutation ➔ Repository
- Repository ➔ POST/PUT/DELETE
- POST/PUT/DELETE ➔ Invalidate Queries

```mermaid
graph LR
    action["User Action"]
    vm2["ViewModel"]
    mutation["useMutation"]
    repo2["Repository"]
    api2["POST/PUT/DELETE"]
    invalidate["Invalidate Queries"]
    action --> vm2
    vm2 --> mutation
    mutation --> repo2
    repo2 --> api2
    api2 --> invalidate
```

## Backend Request Pipeline

Every backend request passes through 10 middleware components and 4 MediatR pipeline behaviors before reaching the handler. This ensures consistent logging, authentication, authorization, validation, feature gating, and auditing.

**Flow Description:**

- HTTP Request ➔ CORS Middleware
- CORS Middleware ➔ Rate Limiter
- Rate Limiter ➔ Request Logger
- Request Logger ➔ JWT Authentication
- JWT Authentication ➔ Authorization
- Authorization ➔ Controller → MediatR.Send()
- Controller → MediatR.Send() ➔ ValidationBehavior
- ValidationBehavior ➔ AuditBehavior
- AuditBehavior ➔ Handler → Repository → DbContext
- Handler → Repository → DbContext ➔ Result<T> → JSON Response

```mermaid
graph TD
    http["HTTP Request"]
    cors2["CORS Middleware"]
    rate["Rate Limiter"]
    reqlog["Request Logger"]
    auth2["JWT Authentication"]
    authz2["Authorization"]
    ctrl["Controller → MediatR.Send()"]
    val["ValidationBehavior"]
    audit["AuditBehavior"]
    handler2["Handler → Repository → DbContext"]
    resp["Result<T> → JSON Response"]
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

**Flow Description:**

- Query Request ➔ L1: IMemoryCache (in-process)
- L1: IMemoryCache (in-process) ➔ L2: Redis (distributed)
- L2: Redis (distributed) ➔ Database Query
- Database Query ➔ Store in L1 + L2

```mermaid
graph TD
    req2["Query Request"]
    l1["L1: IMemoryCache (in-process)"]
    l2["L2: Redis (distributed)"]
    db["Database Query"]
    store["Store in L1 + L2"]
    req2 --> l1
    l1 --> l2
    l2 --> db
    db --> store
```

> [!TIP]
> Set staleTime to 5 minutes for data that changes infrequently (roles, permissions). Use 0 for data that changes often (audit logs, notifications). Always invalidate related queries after successful mutations.


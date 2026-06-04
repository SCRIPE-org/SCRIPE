# Datenfluss

End-to-End Datenflussdiagramme: Abfrage, Mutation, Backend-Pipeline, Fehlerbehandlung und Caching-Strategie.

Das Verständnis des Datenflusses durch SCRIPE ist entscheidend für das Debugging und die Erweiterung des Systems. Diese Seite verfolgt die Daten von einem Klick in der Benutzeroberfläche bis zur Datenbank und zurück.

## Abfrage-Fluss (Lesen)

Wenn ein Benutzer Daten betrachtet (z. B. das Öffnen der Benutzerseite), beginnt der Fluss bei der View, geht durch das ViewModel, TanStack Query, das Repository, den API-Service und schließlich die Backend-API.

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

## Mutations-Fluss (Schreiben)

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

## Backend-Request-Pipeline

Jede Backend-Anfrage durchläuft 10 Middleware-Komponenten und 3 AstraFlow mediator-Pipeline-Behaviors, bevor sie den Handler erreicht. Dies gewährleistet konsistente Protokollierung, Authentifizierung, Autorisierung, Validierung und Auditierung.

**Backend Request Lifecycle**

```mermaid
graph TD
    http["HTTP Request"]
    cors2(["CORS Middleware"])
    rate{{"Rate Limiter"}}
    auth2(["JWT Authentication"])
    authz2(["Authorization"])
    reqlog(["Request Logger"])
    ctrl(["Controller → AstraFlow mediator.Send()"])
    val{{"ValidationBehavior"}}
    featcheck["FeatureCheckBehavior"]
    cache(["CachingBehavior"])
    handler2(["Handler → Repository → DbContext"])
    resp(["Result<T> → JSON Response"])
    http --> cors2
    cors2 --> rate
    rate --> auth2
    auth2 --> authz2
    authz2 --> reqlog
    reqlog --> ctrl
    ctrl --> val
    val --> featcheck
    featcheck --> cache
    cache --> handler2
    handler2 --> resp
```

## Fehlerbehandlung

Fehler werden auf mehreren Ebenen behandelt. Jede Fehlerquelle hat einen spezifischen Handler, Antwortcode und eine Frontend-Behandlungsstrategie.

| Error Source | Handler | Response Code | Frontend Handling |
| --- | --- | --- | --- |
| Validation failure | ValidationBehavior throws ValidationException | 400 Bad Request | Form field errors via Result.errors[] |
| Auth failure (no token) | JWT Middleware rejects | 401 Unauthorized | Redirect to /login |
| Auth failure (forbidden) | Authorization policy rejects | 403 Forbidden | Show permission error |
| Entity not found | Handler returns Result.Failure() | 404 Not Found | Show 404 page |
| Rate limit exceeded | Rate Limiter middleware | 429 Too Many Requests | Show retry message |
| Unhandled exception | Global exception handler | 500 Internal Server Error | Show generic error |
| Concurrency conflict | EF Core throws DbUpdateConcurrencyException | 409 Conflict | Retry with refresh |

## Caching-Strategie

Das Backend verwendet eine zweistufige Caching-Strategie: L1 (in-process IMemoryCache) und L2 (verteiltes Redis). Das Frontend nutzt den integrierten Cache von TanStack Query mit konfigurierbarer staleTime.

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
> Setzen Sie die staleTime auf 5 Minuten für Daten, die sich selten ändern (Rollen, Berechtigungen). Verwenden Sie 0 für Daten, die sich häufig ändern (Audit-Logs, Benachrichtigungen). Invalidieren Sie immer verwandte Abfragen nach erfolgreichen Mutationen.

---

## See Also

- [CQRS-Muster](../../technical-docs/02-architecture)
- [Backend-Architektur](../../technical-docs/02-architecture)


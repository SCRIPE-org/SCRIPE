# Flux de Données

Diagrammes de flux de données de bout en bout : requête, mutation, pipeline backend, gestion des erreurs et stratégie de cache.

Comprendre comment les données circulent dans SCRIPE est essentiel pour déboguer et étendre le système. Cette page trace les données depuis un clic dans l'interface utilisateur jusqu'à la base de données et retour.

## Flux de Requête (Lecture)

Lorsqu'un utilisateur consulte des données, le flux commence à la Vue, traverse le ViewModel, TanStack Query, le Référentiel (Repository), le Service API et enfin l'API backend.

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

## Flux de Mutation (Écriture)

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

## Pipeline de Requêtes Backend

Chaque requête backend passe par les middlewares puis les comportements du médiateur SCRIPE avant d'atteindre le gestionnaire. Cela garantit une journalisation, une authentification, une autorisation, une validation, un contrôle de fonctionnalités et une diffusion Webhook cohérents.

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

## Gestion des Erreurs

Les erreurs sont gérées à plusieurs niveaux. Chaque source d'erreur possède un gestionnaire spécifique, un code de réponse et une stratégie de gestion front-end.

| Error Source | Handler | Response Code | Frontend Handling |
| --- | --- | --- | --- |
| Validation failure | ValidationBehavior throws ValidationException | 400 Bad Request | Form field errors via Result.errors[] |
| Auth failure (no token) | JWT Middleware rejects | 401 Unauthorized | Redirect to /login |
| Auth failure (forbidden) | Authorization policy rejects | 403 Forbidden | Show permission error |
| Entity not found | Handler returns Result.Failure() | 404 Not Found | Show 404 page |
| Rate limit exceeded | Rate Limiter middleware | 429 Too Many Requests | Show retry message |
| Unhandled exception | Global exception handler | 500 Internal Server Error | Show generic error |
| Concurrency conflict | EF Core throws DbUpdateConcurrencyException | 409 Conflict | Retry with refresh |

## Stratégie de Mise en Cache

Le backend utilise une stratégie de cache à deux niveaux : L1 (IMemoryCache en cours de processus) et L2 (Redis distribué). Le frontend utilise le cache intégré de TanStack Query avec un staleTime configurable.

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
> Définissez staleTime à 5 minutes pour les données qui changent rarement (rôles, permissions). Utilisez 0 pour les données qui changent souvent. Invalidez toujours les requêtes liées après des mutations réussies.

---

## See Also

- [Modèle CQRS](../../technical-docs/02-architecture)
- [Architecture du Backend](../../technical-docs/02-architecture)


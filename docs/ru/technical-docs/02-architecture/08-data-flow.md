# Поток данных (Data Flow)

Сквозные диаграммы потока данных: запрос, мутация, конвейер бэкенда, обработка ошибок и стратегия кэширования.

Понимание того, как данные проходят через SCRIPE, необходимо для отладки и расширения системы. На этой странице прослеживается путь данных от клика по кнопке в UI до базы данных и обратно.

## Поток запроса (Чтение)

Когда пользователь просматривает данные (например, открывает страницу пользователей), поток начинается в View, проходит через ViewModel, TanStack Query, Repository, API Service и, наконец, API бэкенда.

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

## Поток мутации (Запись)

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

## Конвейер запросов бэкенда

Каждый backend-запрос проходит через middleware и behaviors медиатора SCRIPE перед обработчиком. Это гарантирует согласованные аудит, аутентификацию, авторизацию, валидацию, feature-gating и Webhook-dispatch после успеха.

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

## Обработка ошибок

Ошибки обрабатываются на нескольких уровнях. Каждый источник ошибки имеет конкретный обработчик, код ответа и стратегию обработки во фронтенде.

| Error Source | Handler | Response Code | Frontend Handling |
| --- | --- | --- | --- |
| Validation failure | ValidationBehavior throws ValidationException | 400 Bad Request | Form field errors via Result.errors[] |
| Auth failure (no token) | JWT Middleware rejects | 401 Unauthorized | Redirect to /login |
| Auth failure (forbidden) | Authorization policy rejects | 403 Forbidden | Show permission error |
| Entity not found | Handler returns Result.Failure() | 404 Not Found | Show 404 page |
| Rate limit exceeded | Rate Limiter middleware | 429 Too Many Requests | Show retry message |
| Unhandled exception | Global exception handler | 500 Internal Server Error | Show generic error |
| Concurrency conflict | EF Core throws DbUpdateConcurrencyException | 409 Conflict | Retry with refresh |

## Стратегия кэширования

В бэкенде используется двухуровневая стратегия кэширования: L1 (in-process IMemoryCache) и L2 (распределенный Redis). Фронтенд использует встроенный кэш TanStack Query с настраиваемым параметром staleTime.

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
> Установите staleTime на 5 минут для данных, которые меняются редко (роли, права). Используйте 0 для данных, которые часто меняются (журналы аудита, уведомления). Всегда инвалидируйте связанные запросы после успешных мутаций.

---

## See Also

- [Паттерн CQRS](../../technical-docs/02-architecture)
- [Архитектура бэкенда](../../technical-docs/02-architecture)


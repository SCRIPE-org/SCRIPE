# 数据流

端到端数据流图：查询、变更、后端管道、错误处理和缓存策略。

了解数据如何流经 SCRIPE 对于调试和扩展系统至关重要。本页面追踪了从 UI 中的按钮点击一直到数据库并返回的完整数据流动。

## 查询流 (读取)

当用户查看数据（例如打开用户页面）时，流程从 View 开始，经过 ViewModel、TanStack Query、仓储 (Repository)、API 服务，最后到达后端 API。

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

## 变更流 (写入)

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

## 后端请求管道

每个后端请求在到达处理程序之前，都会经过 10 个中间件组件和 3 个 AstraFlow mediator 管道行为。这确保了一致的日志记录、身份验证、授权、验证和审计。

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

## 错误处理

错误在多个层面进行处理。每个错误源都有特定的处理程序、响应代码和前端处理策略。

| Error Source | Handler | Response Code | Frontend Handling |
| --- | --- | --- | --- |
| Validation failure | ValidationBehavior throws ValidationException | 400 Bad Request | Form field errors via Result.errors[] |
| Auth failure (no token) | JWT Middleware rejects | 401 Unauthorized | Redirect to /login |
| Auth failure (forbidden) | Authorization policy rejects | 403 Forbidden | Show permission error |
| Entity not found | Handler returns Result.Failure() | 404 Not Found | Show 404 page |
| Rate limit exceeded | Rate Limiter middleware | 429 Too Many Requests | Show retry message |
| Unhandled exception | Global exception handler | 500 Internal Server Error | Show generic error |
| Concurrency conflict | EF Core throws DbUpdateConcurrencyException | 409 Conflict | Retry with refresh |

## 缓存策略

后端使用两级缓存策略：L1（进程内 IMemoryCache）和 L2（分布式 Redis）。前端使用带有可配置 staleTime 的 TanStack Query 内置缓存。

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
> 对于不常改变的数据（如角色、权限），请将 staleTime 设置为 5 分钟。对于频繁改变的数据（如审计日志、通知），请使用 0。成功执行写操作 (Mutation) 后始终使相关查询失效。

---

## See Also

- [CQRS 模式](../../technical-docs/02-architecture)
- [后端架构](../../technical-docs/02-architecture)


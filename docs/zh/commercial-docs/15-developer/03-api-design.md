# API 设计与架构

探索驱动 SCRIPE 的严格 RESTful API 设计原则、强制版本控制和可预测的命名约定。

SCRIPE 的 API 接口专为规模化和可预测性而设计。从一致的命名约定到标准化的分页，再到用于错误处理的 RFC 7807 问题详细信息，我们的无状态 RESTful 架构确保了下游消费者的无缝集成。

## 企业级约定

| Convention | Pattern | Example |
| --- | --- | --- |
| Resource naming | Plural nouns | /api/employees, /api/tenants |
| HTTP methods | Standard CRUD mapping | GET=Read, POST=Create, PUT=Update, DELETE=Remove |
| Pagination | page + pageSize query params | /api/employees?page=1&pageSize=20 |
| Filtering | Query parameters | /api/employees?department=eng&status=active |
| Sorting | orderBy query param | /api/employees?orderBy=name:asc |
| Search | search query param | /api/employees?search=john |
| Versioning | URL prefix (future) | /api/v1/employees |
| Nesting | Sub-resources | /api/tenants/{id}/users |

## 可预测的 Result 模式

SCRIPE 通过统一的 Result 模式消除了 try-catch 嵌套地狱。每个 API 响应都有严格的类型约束并在数学上可预测，确保无论访问哪个模块，消费者都能收到包装了相同 JSON 响应结构的标准 HTTP 状态码。

<!-- Result Pattern — No Exceptions for Business Errors -->
```csharp
// Every handler returns Result<T>
public async Task<Result<EmployeeDto>> Handle(CreateEmployeeCommand cmd)
{
    // Validation happens in pipeline behavior (FluentValidation)
    
    var employee = Employee.Create(cmd.Name, cmd.Email);
    await _repository.AddAsync(employee);
    await _unitOfWork.SaveChangesAsync();
    
    return Result<EmployeeDto>.Success(_mapper.Map(employee));
}

// Controller auto-maps Result to HTTP response
// Result.Success → 200 OK
// Result.Failure → 400 Bad Request  
// Result.NotFound → 404 Not Found
// Result.Forbidden → 403 Forbidden
```

## 语义化状态码

| Status Code | Meaning | When Used |
| --- | --- | --- |
| 200 OK | Success | GET, PUT, PATCH operations |
| 201 Created | Resource created | POST operations |
| 204 No Content | Success, no body | DELETE operations |
| 400 Bad Request | Validation error | Invalid input data |
| 401 Unauthorized | Not authenticated | Missing or invalid JWT |
| 403 Forbidden | Not authorized | Insufficient permissions |
| 404 Not Found | Resource missing | Non-existent entity |
| 409 Conflict | Duplicate resource | Unique constraint violation |
| 429 Too Many Requests | Rate limited | Exceeds rate limit |
| 500 Internal Error | Server error | Unhandled exceptions |

## 标准化的错误处理

<!-- Consistent Error Response Format -->
```json
{
  "isSuccess": false,
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Email is already in use" },
    { "field": "name", "message": "Name must be at least 2 characters" }
  ],
  "traceId": "abc-123-def"
}
```

## 强大的请求管道

API 管道利用了高度优化的 AstraFlow mediator 请求生命周期。每个端点在执行任何业务逻辑之前，都会自动继承验证、性能跟踪、缓存和审计日志记录功能。

1. Request received → Controller forwards to AstraFlow mediator via .Send()
2. LoggingBehavior → In-process request logging & timing start
3. ValidationBehavior → FluentValidation runs before handler
4. FeatureCheckBehavior → Tenant edition feature/quota checks
5. CachingBehavior → Redis query caching lookup
6. Handler execution → Business logic runs
7. Response mapped → Result<T> → HTTP status code

## 交互式 Swagger UI

探索实时 Swagger/OpenAPI 3.0 文档，即刻与 400 个以上的预配置端点进行交互。我们生成严格的 OpenAPI 规范，从而为前端和移动平台实现无缝的 SDK 生成。

---

## See Also

- [整洁架构 (Clean Architecture)](../../commercial-docs/15-developer)
- [RESTful API 表面](../../commercial-docs/16-integration)


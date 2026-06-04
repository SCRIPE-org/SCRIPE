# Дизайн и архитектура API

Ознакомьтесь с безупречными принципами проектирования RESTful API, строгим версионированием и предсказуемыми соглашениями, на которых работает SCRIPE.

API SCRIPE спроектировано для масштабирования и предсказуемости. От согласованных правил именования до стандартизированной пагинации и формата ошибок RFC 7807 — наша RESTful-архитектура без состояния (stateless) гарантирует бесшовную интеграцию для конечных потребителей.

## Корпоративные стандарты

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

## Предсказуемый паттерн Result

SCRIPE устраняет «ад» блоков try-catch благодаря единому паттерну Result. Каждый ответ API строго типизирован и математически предсказуем, гарантируя, что потребители получают стандартные HTTP-коды состояния, оборачивающие идентичную JSON-структуру ответа независимо от используемого модуля.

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

## Семантические коды состояния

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

## Стандартизированная обработка ошибок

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

## Надежный пайплайн запросов

Пайплайн API использует высокооптимизированный жизненный цикл запросов AstraFlow mediator. Каждый эндпоинт автоматически наследует валидацию, отслеживание производительности, кэширование и аудит-логирование еще до выполнения первой строки бизнес-логики.

1. Request received → Controller forwards to AstraFlow mediator via .Send()
2. LoggingBehavior → In-process request logging & timing start
3. ValidationBehavior → FluentValidation runs before handler
4. FeatureCheckBehavior → Tenant edition feature/quota checks
5. CachingBehavior → Redis query caching lookup
6. Handler execution → Business logic runs
7. Response mapped → Result<T> → HTTP status code

## Интерактивный Swagger UI

Изучите живую документацию Swagger/OpenAPI 3.0, чтобы мгновенно взаимодействовать с более чем 400 преднастроенными эндпоинтами. Мы генерируем строгие спецификации OpenAPI, что позволяет бесшовно создавать SDK для фронтенда и мобильных платформ.

---

## See Also

- [Чистая Архитектура (Clean Architecture)](../../commercial-docs/15-developer)
- [Поверхность RESTful API](../../commercial-docs/16-integration)


# API-Design & Architektur

Entdecken Sie die strengen RESTful API-Designprinzipien, die strikt durchgesetzte Versionierung und die vorhersehbaren Konventionen, die SCRIPE antreiben.

Die API-Oberfläche von SCRIPE ist auf Skalierbarkeit und Vorhersehbarkeit ausgelegt. Von einheitlichen Namenskonventionen bis hin zu standardisierter Paginierung und RFC 7807 Problem Details zur Fehlerbehandlung – unsere zustandslose (stateless) RESTful-Architektur gewährleistet eine reibungslose Integration für nachgelagerte Verbraucher.

## Enterprise-Konventionen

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

## Vorhersehbares Result-Pattern

SCRIPE eliminiert die try-catch-Hölle durch ein einheitliches Result-Pattern. Jede API-Antwort ist streng typisiert und mathematisch vorhersehbar, sodass Verbraucher standardisierte HTTP-Statuscodes erhalten, die eine identische JSON-Antwortstruktur umschließen, unabhängig davon, auf welches Modul zugegriffen wird.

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

## Semantische Statuscodes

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

## Standardisierte Fehlerbehandlung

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

## Robuste Request-Pipeline

Die API-Pipeline nutzt einen hochoptimierten AstraFlow mediator-Request-Lebenszyklus. Jeder Endpunkt erbt automatisch Validierung, Leistungsverfolgung, Caching und Audit-Protokollierung, bevor auch nur eine einzige Zeile Geschäftslogik ausgeführt wird.

1. Request received → Controller forwards to AstraFlow mediator via .Send()
2. LoggingBehavior → In-process request logging & timing start
3. ValidationBehavior → FluentValidation runs before handler
4. FeatureCheckBehavior → Tenant edition feature/quota checks
5. CachingBehavior → Redis query caching lookup
6. Handler execution → Business logic runs
7. Response mapped → Result<T> → HTTP status code

## Interaktive Swagger-UI

Erkunden Sie die Live-Swagger/OpenAPI 3.0-Dokumentation, um sofort mit über 400 vorkonfigurierten Endpunkten zu interagieren. Wir generieren strenge OpenAPI-Spezifikationen, die eine nahtlose SDK-Generierung für Frontend- und Mobile-Plattformen ermöglichen.

---

## See Also

- [Clean Architecture](../../commercial-docs/15-developer)
- [Die RESTful Oberfläche](../../commercial-docs/16-integration)


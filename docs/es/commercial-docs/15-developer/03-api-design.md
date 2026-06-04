# Diseño y Arquitectura de la API

Descubra los rigurosos principios de diseño de API RESTful, el versionado estrictamente aplicado y las convenciones predecibles que impulsan a SCRIPE.

La superficie de la API de SCRIPE está diseñada para la escala y la previsibilidad. Desde convenciones de nomenclatura consistentes hasta paginación estandarizada y detalles de problemas RFC 7807 para el manejo de errores, nuestra arquitectura RESTful sin estado (stateless) garantiza una integración sin fricciones para los consumidores finales.

## Convenciones Empresariales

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

## Patrón de Resultados Predecible

SCRIPE elimina el infierno de los try-catch a través de un patrón Result unificado. Cada respuesta de la API está estrictamente tipada y es matemáticamente predecible, asegurando que los consumidores reciban códigos de estado HTTP estándar que envuelven una estructura de respuesta JSON idéntica sin importar el módulo al que se acceda.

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

## Códigos de Estado Semánticos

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

## Manejo de Errores Estandarizado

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

## Canalización de Peticiones Robusta

La canalización (pipeline) de la API utiliza un ciclo de vida de peticiones AstraFlow mediator altamente optimizado. Cada endpoint hereda automáticamente la validación, el seguimiento del rendimiento, el almacenamiento en caché y el registro de auditoría antes de que se ejecute una sola línea de lógica de negocio.

1. Request received → Controller forwards to AstraFlow mediator via .Send()
2. LoggingBehavior → In-process request logging & timing start
3. ValidationBehavior → FluentValidation runs before handler
4. FeatureCheckBehavior → Tenant edition feature/quota checks
5. CachingBehavior → Redis query caching lookup
6. Handler execution → Business logic runs
7. Response mapped → Result<T> → HTTP status code

## Interfaz Interactiva Swagger UI

Explore la documentación en vivo de Swagger/OpenAPI 3.0 para interactuar instantáneamente con más de 400 endpoints preconfigurados. Generamos especificaciones OpenAPI estrictas, lo que permite la generación perfecta de SDKs para plataformas frontend y móviles.

---

## See Also

- [Arquitectura Limpia](../../commercial-docs/15-developer)
- [La Superficie RESTful](../../commercial-docs/16-integration)


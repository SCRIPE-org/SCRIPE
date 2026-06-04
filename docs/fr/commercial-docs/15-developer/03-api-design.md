# Conception & Architecture de l'API

Découvrez les principes rigoureux de conception d'API RESTful, le versionnage strictement appliqué et les conventions prévisibles qui propulsent SCRIPE.

La surface de l'API de SCRIPE est conçue pour l'évolutivité et la prévisibilité. Des conventions de nommage cohérentes à la pagination standardisée et aux détails de problèmes RFC 7807 pour la gestion des erreurs, notre architecture RESTful sans état (stateless) garantit une intégration sans friction pour les consommateurs en aval.

## Conventions d'Entreprise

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

## Modèle de Résultat Prévisible

SCRIPE élimine l'enfer des try-catch grce à un modèle de Résultat (Result pattern) unifié. Chaque réponse de l'API est strictement typée et mathématiquement prévisible, garantissant que les consommateurs reçoivent des codes d'état HTTP standards enveloppant une structure de réponse JSON identique, quel que soit le module accédé.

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

## Codes d'État Sémantiques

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

## Gestion Standardisée des Erreurs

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

## Pipeline de Requêtes Robuste

Le pipeline de l'API utilise un cycle de vie de requête AstraFlow mediator hautement optimisé. Chaque point de terminaison (endpoint) hérite automatiquement de la validation, du suivi des performances, de la mise en cache et de la journalisation d'audit avant même qu'une seule ligne de logique métier ne s'exécute.

1. Request received → Controller forwards to AstraFlow mediator via .Send()
2. LoggingBehavior → In-process request logging & timing start
3. ValidationBehavior → FluentValidation runs before handler
4. FeatureCheckBehavior → Tenant edition feature/quota checks
5. CachingBehavior → Redis query caching lookup
6. Handler execution → Business logic runs
7. Response mapped → Result<T> → HTTP status code

## Interface Swagger Interactive

Explorez la documentation Swagger/OpenAPI 3.0 en direct pour interagir instantanément avec plus de 400 points de terminaison préconfigurés. Nous générons des spécifications OpenAPI strictes, permettant une génération de SDK fluide pour les plateformes frontend et mobiles.

---

## See Also

- [Architecture Propre (Clean Architecture)](../../commercial-docs/15-developer)
- [La Surface RESTful](../../commercial-docs/16-integration)


# تصميم وبنية واجهة برمجة التطبيقات

اكتشف مبادئ تصميم واجهات برمجة التطبيقات (RESTful) الصارمة، وإدارة الإصدارات الدقيقة، والاصطلاحات المتوقعة التي تشغل منصة SCRIPE.

تم تصميم واجهة برمجة تطبيقات SCRIPE من أجل التوسع والموثوقية. بدءاً من اصطلاحات التسمية المتسقة إلى التقسيم الموحد للصفحات وتفاصيل مشكلات RFC 7807 لمعالجة الأخطاء، تضمن بنيتنا عديمة الحالة (Stateless) تكاملاً سلساً للمستهلكين النهائيين.

## الاصطلاحات المؤسسية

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

## نمط النتائج المتوقع

تقضي منصة SCRIPE على فوضى (try-catch) من خلال نمط نتائج موحد (Result Pattern). كل استجابة من واجهة برمجة التطبيقات مكتوبة بدقة ويمكن التنبؤ بها برمجياً، مما يضمن تلقي المستهلكين لرموز حالة HTTP القياسية التي تغلف بنية استجابة JSON متطابقة بغض النظر عن الوحدة التي يتم الوصول إليها.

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

## رموز الحالة الدلالية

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

## معالجة الأخطاء الموحدة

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

## مسار طلبات قوي

تستخدم دورة حياة طلبات واجهة برمجة التطبيقات مكتبة AstraFlow mediator المحسنة بالكامل. ترث كل نقطة نهاية (Endpoint) تلقائياً عمليات التحقق من الصحة، وتتبع الأداء، والتخزين المؤقت، وتسجيل التدقيق قبل تنفيذ سطر واحد من منطق الأعمال.

1. Request received → Controller forwards to AstraFlow mediator via .Send()
2. LoggingBehavior → In-process request logging & timing start
3. ValidationBehavior → FluentValidation runs before handler
4. FeatureCheckBehavior → Tenant edition feature/quota checks
5. CachingBehavior → Redis query caching lookup
6. Handler execution → Business logic runs
7. Response mapped → Result<T> → HTTP status code

## واجهة Swagger التفاعلية

استكشف وثائق Swagger/OpenAPI 3.0 الحية للتفاعل الفوري مع أكثر من 400 نقطة نهاية مُعدة مسبقاً. نقوم بإنشاء مواصفات OpenAPI دقيقة، مما يتيح إنشاء حزم SDK بسلاسة لمنصات الويب والأجهزة المحمولة.

---

## See Also

- [البنية النظيفة (Clean Architecture)](../../commercial-docs/15-developer)
- [سطح واجهة برمجة التطبيقات (RESTful Surface)](../../commercial-docs/16-integration)


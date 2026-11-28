# توثيق Code App

مرجع معماري ودليل تشغيلي شامل لـ codeApp ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ codeApp، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

```mermaid
graph TD
    ctrl(["عقدة Ctrl"])
    handler(["عقدة Handler"])
    repo{{"عقدة Repo"}}
    db(["عقدة Db"])
    ctrl -->|"انتقال Send"| handler
    handler -->|"انتقال Query"| repo
    repo -->|"انتقال Persist"| db
```

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### Request/Response DTO

```bash
$ scripe new-dto Billing Invoice -p "Title:string,Total:decimal,Status:string"
محرك SCRIPE: تم التنفيذ بنجاح لـ [Dto]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Repository Slice

```bash
$ scripe new-repository Billing Invoice
محرك SCRIPE: تم التنفيذ بنجاح لـ [Repo]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### API Controller

```bash
$ scripe new-controller Billing Invoice
محرك SCRIPE: تم التنفيذ بنجاح لـ [Ctrl]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Background Worker

```bash
$ scripe new-job Billing InvoiceCleanup -s "0 2 * * *"
محرك SCRIPE: تم التنفيذ بنجاح لـ [Job]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

## توثيق Code App

### أمر NewDto

يولد سجلات DTO للطلب والاستجابة مع سمات System.Text.Json وضمانات عدم القابلية للتغيير.

<!-- Syntax & Example -->
```bash
$ scripe new-dto <module> <entity> -p "<properties>" [--dry-run]

# Real-world usage:
$ scripe new-dto Billing Invoice -p "Title:string,Amount:decimal,DueDate:datetime"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Entity name |
| -p, --properties <props> | string (DSL) | - | Comma-separated Name:Type pairs |
| --dry-run | boolean | false | Preview DTO files |

### أمر NewMapper

يولد دوال تحويل منعدمة التخصيص تحول كائنات DTO إلى كيانات نطاق غنية والعكس صحيح.

<!-- Syntax & Example -->
```bash
$ scripe new-mapper <module> <entity> [--dry-run]

# Real-world usage:
$ scripe new-mapper Billing Invoice
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Entity to map between DTO and Domain Entity |
| --dry-run | boolean | false | Preview mapping rules |

### أمر NewRepo

ينفذ واجهة المستودع باستخدام DbSet في EF Core مع التخزين المؤقت للاستعلامات المجمعة وفلاتر الحذف المرن.

<!-- Syntax & Example -->
```bash
$ scripe new-repository <module> <entity> [--dry-run]

# Real-world usage:
$ scripe new-repository Billing Invoice
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Entity name for repository interface and EF implementation |
| --dry-run | boolean | false | Preview repository files |

### أمر NewService

يولد خدمة تطبيق النطاق التي تنفذ التنسيق التجاري النظيف بين الكيانات وصندوق الصادر.

<!-- Syntax & Example -->
```bash
$ scripe new-service <module> <name> [--dry-run]

# Real-world usage:
$ scripe new-service Billing TaxCalculatorService
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <name> | string (required) | - | Application service class name |
| --dry-run | boolean | false | Preview service implementation |

### أمر NewCtrl

ينشئ متحكم ASP.NET Core API مع أفعال REST CRUD وسمات ترخيص PBAC وتوجيه AstraFlow.

<!-- Syntax & Example -->
```bash
$ scripe new-controller <module> <entity> [--dry-run]

# Real-world usage:
$ scripe new-controller Billing Invoice
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Entity name for RESTful CRUD controller |
| --dry-run | boolean | false | Preview controller code |

### أمر NewJob

يصدر عاملا خلفيا متكررا بنمط IAutoRegisteredJob مع جدول زمني cron قابل للتكوين ودعم لرمز الإلغاء.

<!-- Syntax & Example -->
```bash
$ scripe new-job <module> <name> -s "<cron>" [--dry-run]

# Real-world usage:
$ scripe new-job Billing InactiveInvoicePruner -s "0 3 * * *"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <name> | string (required) | - | Job name implementing IAutoRegisteredJob |
| -s, --schedule <cron> | string (cron) | 0 3 * * * | Standard 5-part cron expression for execution timing |
| --dry-run | boolean | false | Preview job class and DI registration |

### أمر NewSeeder

ينشئ بذور قواعد البيانات للبيانات المرجعية للإنتاج، أو بيانات العينة للتطوير، أو أدوات الاختبار.

<!-- Syntax & Example -->
```bash
$ scripe new-seeder <module> <name> [--dry-run]

# Real-world usage:
$ scripe new-seeder Billing DefaultTaxRatesSeeder
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <name> | string (required) | - | Database seeder class name implementing ICustomSeeder |
| --dry-run | boolean | false | Preview seeder class |

### أمر NewMiddleware

ينشئ برمجية وسيطة لخط أنابيب ASP.NET Core مع تسجيل تلقائي في حاوية حقن التبعيات في Program.cs.

<!-- Syntax & Example -->
```bash
$ scripe new-middleware <name> [--wire] [--stage <stage>] [--dry-run]

# Real-world usage:
$ scripe new-middleware RateLimitEnforcer --wire --stage security
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <name> | string (required) | - | Middleware class name (e.g., RateLimitEnforcer) |
| --wire | boolean | false | Automatically inject middleware into ASP.NET Core MiddlewarePipeline.cs |
| --stage <stage> | early | security | tenant | ratelimiting | routing | routing | Pipeline execution order stage |
| --dry-run | boolean | false | Preview middleware and pipeline modifications |

> [!NOTE]
> **توثيق Code App**
> 
> مرجع معماري ودليل تشغيلي شامل لـ codeApp ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)


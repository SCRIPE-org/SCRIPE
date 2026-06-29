# حيادية قاعدة البيانات

قم بنشر SCRIPE بسلاسة على SQL Server، أو PostgreSQL، أو Oracle، أو SQLite دون إعادة كتابة استعلام واحد.

تستخدم SCRIPE تقنية Entity Framework Core لتجريد تفاعلات قاعدة البيانات تماماً. اختر المحرك العلائقي الذي يناسب ميزانية الترخيص الخاصة بك، أو متطلبات التوافر العالي، أو تفويضات شركتك. يتحكم إعداد Database.Mode ('Single' أو 'Multi') فيما إذا كانت جميع الوحدات تشترك في قاعدة بيانات واحدة أو تحصل كل منها على قاعدة بياناتها الخاصة — قابل للتكوين دون أي تغييرات في الكود.

## محركات نشر محايدة

تتعامل SCRIPE مع قاعدة البيانات كطبقة استمرار قابلة للتبديل (Interchangeable). يعزل نمط المستودع (Repository Pattern) الخاص بنا المنطق الخاص بالمزود بشكل نظيف.

| Database | Use Case | License | Switch Effort |
| --- | --- | --- | --- |
| SQL Server 2022 | Enterprise Windows, Azure | Commercial | Config only |
| PostgreSQL 16 | Open-source, Linux, cost-sensitive | Free (MIT) | Config only |
| Oracle 21c | Banking, government, legacy | Commercial | Config only |
| SQLite | Dev/test, edge, embedded | Public domain | Config only |

## تبديل المزود بدون احتكاك

قم بتبديل مزودي قواعد البيانات عبر سطر واحد في appsettings.json. بدّل بين وضع قاعدة البيانات الموحدة (جميع الوحدات تشترك في قاعدة بيانات واحدة) ووضع قواعد البيانات المتعددة (كل وحدة لها قاعدة بياناتها الخاصة) باستخدام إعداد Database.Mode. انتقل من نسخة PostgreSQL واحدة في التطوير إلى قواعد بيانات Oracle RAC معزولة لكل وحدة في الإنتاج — بسلاسة تامة.

<!-- Switch Database — Single Config Change -->
```json
// appsettings.json — just change these two values
{
  "DatabaseSettings": {
    "DBProvider": "postgresql",        // or "mssql", "oracle", "sqlite"
    "ConnectionString": "Host=localhost;Database=scripe;Username=admin;Password=..."
  }
}

// That's it. No code changes. No migration rewrites. No data layer rebuild.
```

## قدرات مستقلة عن المزود

| Feature | SQL Server | PostgreSQL | Oracle | SQLite |
| --- | --- | --- | --- | --- |
| Global query filters | ✓ | ✓ | ✓ | ✓ |
| Soft delete filtering | ✓ | ✓ | ✓ | ✓ |
| Multi-tenant isolation | ✓ | ✓ | ✓ | ✓ |
| JSON columns | ✓ | ✓ | ✓ | ✗ |
| Full-text search | ✓ | ✓ | ✓ | ✗ |
| Bulk operations | ✓ | ✓ | ✓ | ✓ |
| Migrations | ✓ | ✓ | ✓ | ✓ |
| Connection pooling | ✓ | ✓ | ✓ | N/A |
| Distributed transactions | ✓ | ✓ | ✓ | ✗ |
| Compiled queries | ✓ | ✓ | ✓ | ✓ |

## تطورات المخطط في معاملات (Transacted)

يقيّم محرك النشر حالة قاعدة البيانات الحالية ويطبق العمليات المعلقة تلقائياً عند التمهيد. يتم إجراء كل ترحيل في معاملة (Transaction) — إما أن تتم ترقية المخطط بالكامل بشكل مثالي، أو يتراجع النظام بأمان.

### Step 1: توليد تلقائي متعدد المخططات

انسَ نصوص SQL اليدوية. تستخدم SCRIPE ترحيلات (Code-First Migrations) في EF Core، وتقوم تلقائياً بإنشاء بناء جملة محدد للمزود الذي اخترته.

### Step 2: عمليات نشر حتمية

انشر تغييرات المخطط بثقة عبر بيئات التطوير، والتجهيز (Staging)، والإنتاج باستخدام حزم الترحيل المعزولة حتمياً الخاصة بنا.

### Step 3: ترقيات متزامنة آمنة

تتبع عمليات الترحيل المطبقة في جدول سجل مخصص، مما يضمن عدم محاولة المجموعات الموزعة تعديل المخطط بشكل متزامن.

### Step 4: تحويلات بدون فترات توقف

بالنسبة لإعادة هيكلة المخططات المعقدة، توفر SCRIPE خطافات (Hooks) ما قبل وما بعد الترحيل مما يسمح بتحويل البيانات دون أي فترة توقف (Zero-Downtime).

## تجميع الاستعلام المحسّن

| Database | Latency (p50) | Throughput | Best Scenario |
| --- | --- | --- | --- |
| SQL Server | ~30ms | ~1,800 req/s | Windows, Azure SQL |
| PostgreSQL | ~35ms | ~1,500 req/s | Linux, containers |
| Oracle | ~40ms | ~1,200 req/s | Enterprise, high-concurrency |
| SQLite | ~5ms | ~500 req/s | Single-user, testing |

> [!TIP]
> نصيحة: لعمليات نشر الخدمات المصغرة، فكر في استخدام مزودي قواعد بيانات مختلفين لسياقات محددة (Bounded Contexts) مختلفة بناءً على ملفات تعريف الأداء الفريدة الخاصة بها.

---

## See Also

- [معايير الأداء (Performance Benchmarks)](../../commercial-docs/14-technical)
- [بنية تحتية مجردة للتخزين (Abstracted Storage)](../../commercial-docs/14-technical)


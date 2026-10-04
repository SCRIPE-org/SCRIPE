# إعداد المطور إلى تهيئة المؤسسة

دليل كامل وشامل بدءًا من تشغيل أداة المطور SCRIPE CLI والأدوات التقنية وصولاً إلى إعداد المستأجر الأول والهوية المؤسسية.

مرحبًا بك في رحلة SCRIPE من التطوير إلى الإنتاج. يرشدك هذا الدليل خلال إعداد بيئتك المحلية، فحص واجهات OpenAPI، تشغيل المنصة، وتهيئة المستأجر الأول.

> [!TIP]
> **حزمة المطور للمؤسسات**
> 
> تلتزم جميع خدمات SCRIPE بتعدد المستأجرين الصارم، الصلاحيات القائمة على انعدام الثقة، وسجلات التدقيق غير القابلة للتعديل.

## الخطوة 1: أداة المطور CLI وتشغيل المنصة محلياً

تهيئة البنية التحتية المحلية باستخدام Docker، بذر بيانات المستأجر الابتدائية، وبدء خدمات الواجهة الأمامية والخلفية.

<!-- Terminal -->
```bash
# 1. Clone the repository and initialize environment configurations
git clone https://github.com/scripe/scripe.git && cd scripe

# 2. Run developer bootstrap to spin up PostgreSQL, Redis, MinIO & RabbitMQ
scripe dev init --with-infrastructure

# 3. Apply baseline database schema migrations across all modular monolith layers
scripe dev db migrate

# 4. Start frontend and backend concurrently with hot reloading
scripe dev start
```

## الخطوة 2: استكشاف Swagger وأدوات الـ API و CLI

الاستفادة من أدوات المطور بما في ذلك وثائق Swagger التفاعلية، مخططات OpenAPI، ونقاط فحص جاهزية النظام.

### Terminal واجهة سطر الأوامر للمطور

أداة سطر أوامر غنية لعمليات الترحيل، البذر، وفحص المستأجرين.

### Code واجهة Swagger التفاعلية

توثيق OpenAPI 3.0 تفاعلي لكافة نقاط النهاية REST.

### Activity فحوصات الجاهزية والسلامة

فحوصات حية وعميقة لقواعد بيانات PostgreSQL، Redis، و RabbitMQ.

<!-- Health Verification Probe -->
```bash
# Inspect cluster readiness and individual component health
curl -X GET http://localhost:5000/health/ready

# Response:
# {
#   "status": "Healthy",
#   "totalDuration": "00:00:00.0124",
#   "entries": {
#     "postgres": { "status": "Healthy", "duration": "00:00:00.003" },
#     "redis": { "status": "Healthy", "duration": "00:00:00.001" },
#     "rabbitmq": { "status": "Healthy", "duration": "00:00:00.002" },
#     "minio": { "status": "Healthy", "duration": "00:00:00.004" }
#   }
# }
```

## الخطوة 3: تسجيل الدخول الأول للمسؤول الفائق وإعداد MFA

تسجيل الدخول بالبيانات الافتراضية وإعداد المصادقة متعددة العوامل الإلزامية.

> [!WARNING]
> **متطلب أمني صارم**
> 
> تتطلب حسابات المسؤول الفائق تسجيل مفتاح أمان أو تطبيق مصادقة TOTP قبل الوصول إلى إعدادات المستأجر.

<!-- SuperAdmin Initial Setup CLI -->
```bash
# Create or verify the root SuperAdmin identity with mandatory MFA
scripe admin create \
  --email="superadmin@scripe.internal" \
  --role="PlatformSuperAdmin" \
  --require-mfa=true
```

## المتطلب الأساسي: إنشاء الإصدارات التجارية ومصفوفة الميزات

قبل تزويد أي مستأجر، تتطلب وحدة الاستحقاقات تعريف إصدار واحد على الأقل. يحدد الإصدار علامات الميزات التعاقدية وحدود الحصص وأسعار الفوترة التي تحكم قدرات المستأجر. لا يمكن لمستأجر أن يوجد بدون مرجع إصدار.

<!-- Create Commercial Edition (POST /api/v1/entitlements/editions) -->
```json
{
  "name": "Enterprise Athletics Tier",
  "slug": "enterprise-athletics",
  "description": "Full access to multi-campus venue operations, dynamic surge pricing, double-entry ledger, and workforce HRMS.",
  "monthlyPrice": 599.00,
  "annualPrice": 5990.00,
  "currency": "USD",
  "features": [
    { "key": "venue.operations", "isEnabled": true },
    { "key": "catalog.pricing", "isEnabled": true },
    { "key": "finance.ledger", "isEnabled": true },
    { "key": "hrms.workforce", "isEnabled": true },
    { "key": "customfields.encrypted", "isEnabled": true },
    { "key": "compliance.dsr", "isEnabled": true }
  ],
  "quotas": {
    "maxVenues": 50,
    "maxCoaches": 500,
    "maxMonthlyBookings": 50000,
    "storageGb": 500
  }
}
```

<!-- Edition Response Output (Copy editionId for Step 4) -->
```json
{
  "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "name": "Enterprise Athletics Tier",
  "slug": "enterprise-athletics",
  "status": "Active",
  "createdAt": "2026-10-03T12:00:00Z"
}
```

## الخطوة 4: تزويد مؤسستك والمستأجر الأول

إنشاء المستأجر الجذري، تهيئة مسارات العناوين (slug)، تعيين النطاقات المخصصة، وتثبيت حدود العزل.

<!-- Tenant Provisioning Payload (POST /api/v1/tenancy/tenants) -->
```json
{
  "name": "Acme Athletics Worldwide",
  "identifier": "acme-athletics",
  "customDomain": "portal.acmeathletics.com",
  "editionId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "adminEmail": "director@acmeathletics.com",
  "timeZone": "America/New_York",
  "currency": "USD",
  "isolationMode": "SharedDatabaseTenantSchema"
}
```

## الخطوة 5: تأسيس الهيكل التنظيمي خماسي المستويات

تنظيم الحوكمة التشغيلية للمستأجر إلى منظمة، ووحدات أعمال، وأقسام، ومراكز تكلفة، وفرق باستخدام وحدة قلب المنظمة.

<!-- Organization Core Topology (POST /api/v1/organization-core/topology) -->
```json
{
  "organization": {
    "name": "Acme Global Sports Corporation",
    "businessUnits": [
      {
        "name": "North American Athletics",
        "code": "BU-NA",
        "departments": [
          {
            "name": "East Coast Facilities",
            "costCenters": [
              {
                "code": "CC-NY-ARENA",
                "budgetAmount": 1500000.00,
                "teams": [
                  { "name": "Facility Maintenance Team", "leadEmail": "ops.lead@acmeathletics.com" },
                  { "name": "Coaching & Training Staff", "leadEmail": "coaching.head@acmeathletics.com" }
                ]
              }
            ]
          }
        ]
      }
    ]
  }
}
```

## الخطوة 6: الهوية البصرية وتخصيص تسجيل الدخول عبر الاستوديو

تطبيق شعارات المؤسسة، ورموز الألوان المخصصة، ونشر تخطيطات صفحة تسجيل الدخول المخصصة عبر منشئ سمات الاستوديو المدمج.

<!-- Tenant Studio Branding (PUT /api/v1/tenancy/branding) -->
```json
{
  "primaryColorHex": "#0ea5e9",
  "accentColorHex": "#f59e0b",
  "logoLightUrl": "https://assets.acmeathletics.com/brand/logo-light.svg",
  "logoDarkUrl": "https://assets.acmeathletics.com/brand/logo-dark.svg",
  "fontFamily": "Inter, system-ui, sans-serif",
  "borderRadius": "0.5rem",
  "loginLayout": "SplitPanelWithHeroImage",
  "customCssTokens": {
    "--brand-gradient": "linear-gradient(135deg, #0ea5e9 0%, #3b82f6 100%)"
  }
}
```

---

## See Also

- [البدء السريع](../../technical-docs/01-get-started)
- [المصادقة (Authentication)](../../technical-docs/03-module-identity)
- [تعدد الوحدات (Multi-Tenancy)](../../technical-docs/03-module-identity)
- [تكوين المنصة للمؤسسات الكبرى (appsettings.json)](../../technical-docs/23-infrastructure)


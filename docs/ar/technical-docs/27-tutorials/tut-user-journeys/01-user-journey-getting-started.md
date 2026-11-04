# رحلة البدء السريع

رحلة شاملة من استنساخ المستودع الأولي إلى تشغيل البنية التحتية متعددة المستأجرين وتسجيل الدخول إلى SCRIPE Studio.

استمتع بإرشادات شاملة لتهيئة نظام SCRIPE البيئي بالكامل والتحقق من فحوصات الصحة وتجهيز أول مستأجر لك.

> [!TIP]
> **ملاحظة البدء السريع**
> 
> تأكد من تشغيل Docker Desktop قبل تشغيل خدمات البنية التحتية للمطورين.

## الخطوة 1: أدوات سطر أوامر المطور وتشغيل المنصة محلياً

استنسخ المستودع وشغل PostgreSQL و Redis و MinIO و RabbitMQ وابدأ خوادم التطوير.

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

## الخطوة 2: استكشاف Swagger وبيئة اختبار API وأدوات CLI

ادخل إلى وثائق Swagger وتحقق من جاهزية المجموعة وتفاعل مع حزمة أدوات CLI.

### Terminal سطر أوامر SCRIPE CLI

أدوات قوية لسطر الأوامر لتوليد الوحدات والترحيلات وسير عمل المطورين.

### Code Swagger و OpenAPI

مستكشف REST API تفاعلي يوضح نقاط النهاية والمصادقة ومخططات الطلبات.

### Activity فحوصات الجاهزية

فحص مباشر للصحة يراقب توفر PostgreSQL و Redis و RabbitMQ و MinIO.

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

## الخطوة 3: تسجيل الدخول الأول للمسؤول العام وإعداد الأمان

أنشئ أو وثق حساب المسؤول العام الرئيسي للمنصة مع المصادقة الثنائية الإلزامية.

> [!WARNING]
> **متطلب أمان المصادقة الثنائية MFA**
> 
> تتطلب أدوار المسؤول العام للمنصة بشكل صارم التحقق من كلمة المرور لمرة واحدة (TOTP) لجميع إجراءات الكتابة.

<!-- SuperAdmin Initial Setup CLI -->
```bash
# Create or verify the root SuperAdmin identity with mandatory MFA
scripe admin create \
  --email="superadmin@scripe.internal" \
  --role="PlatformSuperAdmin" \
  --require-mfa=true
```

## المتطلب المسبق: تحديد الإصدارات والاستحقاقات

حدد الإصدارات التجارية وبوابات الميزات وقيود حصص الموارد عبر وحدة الاستحقاقات.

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

## الخطوة 4: تجهيز المستأجر المتعدد وربط النطاق

جهز منظمات المستأجرين وخصص المستويات التجارية وقم بتهيئة النطاقات الفرعية المخصصة واعزل مخططات البيانات.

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

## الخطوة 5: الهيكل الهرمي التنظيمي المكون من 5 مستويات

نمذج وحدات الأعمال والفروع الإقليمية والأقسام ومراكز التكلفة والفرق في وحدة Organization Core.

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

## الخطوة 6: الهوية البصرية وتخصيص تسجيل الدخول في Studio

خصص لوحات الألوان والخطوط وشعارات المنظمة وتخطيطات لوحة المصادقة المقسمة.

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


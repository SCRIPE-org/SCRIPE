# البدء السريع

قم بتشغيل SCRIPE محلياً في أقل من 5 دقائق مع خطوات الواجهة الخلفية والأمامية والتحقق.

يرشدك هذا الدليل خلال تشغيل كل من خادم API للواجهة الخلفية وخادم التطوير للواجهة الأمامية، ثم التحقق من أن كل شيء يعمل بسلاسة.

## تشغيل الواجهة الخلفية

### Step 1: استعادة التبعيات

استعد جميع حزم NuGet للحل البرمجي.

```bash
cd SCRIPE-Backend
dotnet restore
```

### Step 2: تطبيق الترحيلات (Migrations)

قم بتشغيل ترحيلات Entity Framework لإنشاء أو تحديث مخطط قاعدة البيانات.

<!-- Apply migrations -->
```bash
dotnet ef database update \
  -p src/Modules/Identity/Identity.Infrastructure \
  -s src/Host/API
```

### Step 3: تشغيل خادم API

قم بتشغيل خادم الواجهة الخلفية على https://localhost:5035.

```bash
dotnet run --project src/Host/API
```

> [!TIP]
> سيبدأ خادم API على https://localhost:5035 افتراضياً. واجهة Swagger متاحة على /swagger في وضع التطوير.

## تشغيل الواجهة الأمامية

### Step 1: تثبيت التبعيات

ثبّت جميع تبعيات npm باستخدام pnpm لعملية تثبيت أسرع وأكثر كفاءة للمساحة.

```bash
cd SCRIPE-Frontend
pnpm install
```

### Step 2: تكوين البيئة

أنشئ ملف .env.local يحتوي على رابط API واسم التطبيق.

<!-- .env.local -->
```bash
# .env.local
VITE_API_URL=http://localhost:5035/api
VITE_APP_NAME=SCRIPE
```

### Step 3: تشغيل خادم التطوير

قم بتشغيل خادم التطوير لـ Vite + TanStack Router على http://localhost:3000.

```bash
pnpm dev
```

## بيانات الاعتماد الافتراضية

| Role | Email | Password | Permissions |
| --- | --- | --- | --- |
| Super Admin | admin@scripe.com | Admin@123 | Full system access, all modules |
| Tenant Admin | tenant@scripe.com | Tenant@123 | Scoped to tenant, manage users |
| Regular User | user@scripe.com | User@123 | Read-only, limited actions |

> [!CAUTION]
> قم بتغيير هذه الكلمات المرورية فوراً في بيئة الإنتاج! يتم زرع بيانات الاعتماد الافتراضية عبر ترحيل قاعدة البيانات ويجب استخدامها فقط للتطوير المحلي.

## التحقق من التثبيت

بمجرد تشغيل كلا الخادمين، تحقق من التثبيت باستخدام هذه الفحوصات.

#### Health Check

```bash
curl https://localhost:5035/health
# Expected: {"status":"Healthy","results":{...}}
```

#### Swagger

```bash
# Open in browser:
# https://localhost:5035/swagger

# All 18 controllers should appear with documented endpoints
```

#### Login Test

```bash
curl -X POST https://localhost:5035/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@scripe.com","password":"Admin@123"}'

# Expected: { "accessToken": "...", "refreshToken": "..." }
```

## أداة سطر الأوامر (SCRIPE CLI)

توفر أداة سطر الأوامر (scripe-cli) أوامر لإنشاء الهياكل مثل الوحدات، الكيانات، الأوامر، والاستعلامات والمزيد. وتتبع معايير بنية المشروع تلقائياً.

<!-- SCRIPE CLI Commands -->
```bash
# Automatically create a 3-project backend module and frontend route
scripe new-module Inventory

# Scaffold 26 full-stack files (Controllers, Handlers, ViewModels, Zod schemas, Views)
scripe new-feature Inventory Product -p "Name:string:required:max(100),Price:decimal:required,CategoryId:FK:Category:required"

# Generate EF migrations across 3 Databases (SqlServer, Oracle, PostgreSql) simultaneously
scripe db add-migration Initial -m Inventory

# Auto-detect your configured Database provider and update it
scripe db update -m Inventory

# Auto-generate TypeScript models and API clients from Swagger
scripe sync-api https://localhost:5035/swagger/v1/swagger.json -m inventory

# Build the entire platform
scripe build all
```

---

## See Also

- [المتطلبات الأساسية](../../technical-docs/01-get-started)
- [هيكل المشروع](../../technical-docs/01-get-started)


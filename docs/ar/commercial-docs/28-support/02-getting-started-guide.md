# دليل نشر المؤسسات

من نسخ الكود (Clone) إلى بيئة الإنتاج. دليل الماستركلاس الشامل والمُفصّل لنشر البنية التأسيسية لمنصة SCRIPE.

الوقت حتى تحقيق القيمة (Time to value) هو المقياس الوحيد الذي يهم. يعمل هذا الدليل الشامل على تسريع فريقك الهندسي من سحب المستودع إلى التنفيذ الناجح لأول استدعاء لواجهة برمجة تطبيقات مصادق عليه ضد قاعدة بيانات محملة بالبيانات (Seeded) في أقل من 15 دقيقة.

## متطلبات النظام

| الأداة | الإصدار | الغرض |
| --- | --- | --- |
| .NET SDK | 10.0+ | تطوير الواجهة الخلفية |
| Node.js | 20 LTS+ | تطوير الواجهة الأمامية |
| Git | 2.40+ | التحكم في الإصدارات + الوحدات الفرعية |
| بيئة التطوير (IDE) | VS Code / Rider / VS 2022 | تحرير الكود وتصحيح الأخطاء |
| Docker (اختياري) | 24+ | التطوير والنشر عبر الحاويات |
| قاعدة البيانات | SQL Server / PostgreSQL / Oracle | استمرار البيانات (SQLite للتطوير) |

## البدء السريع في 15 دقيقة

### Step 1: 1. التحقق من سلسلة الأدوات (Toolchain)

تأكد من تثبيت وتوفر .NET 10 SDK، و Node.js 20+، ومحرك Docker المفضل لديك بشكل عام على جهاز التطوير الخاص بك.

### Step 2: 2. التمهيد الآلي (Automated Bootstrapping)

قم بتشغيل نص التهيئة الخاص بـ SCRIPE. سيقوم تلقائياً بتوفير شهادات تطوير محلية (Certificates)، وتنفيذ عمليات ترحيل (Migrations) أولية لـ EF Core، وبذر (Seed) وحدة (SuperAdmin) الجذري.

### Step 3: 3. إطلاق الخدمات المتزامن

قم بتشغيل واجهة برمجة تطبيقات الواجهة الخلفية (Backend) وواجهة Vite + TanStack Router الأمامية بشكل متزامن باستخدام طبولوجيا Docker Compose المتوفرة أو ملفات الإطلاق الخاصة ببيئة التطوير (IDE).

### Step 4: 4. مصادقة التشفير (Cryptographic Authentication)

قم بالمصادقة (Authenticate) ضد واجهة Swagger UI أو مجموعة Postman باستخدام بيانات اعتماد SuperAdmin التي تم إنشاؤها للحصول على أول رمز JWT خاص بك.

### Step 5: 5. إنشاء الوحدة النمطية

استخدم أداة SCRIPE CLI لإنشاء أول وحدة أعمال مخصصة لك على الفور، مما يوسع البنية المعمارية الأساسية بسلاسة.

## البناء الهيكلي لأول سياق محدد لك (Bounded Context)

<!-- Create Your First Module -->
```bash
# 1. Use SCRIPE CLI to scaffold
scripe new-module --name "MyFirstModule"

# 2. Run both backend and frontend
scripe dev

# 3. Navigate to http://localhost:3000/my-first-module
# Your new module is ready with full CRUD!
```

## طبولوجيا الحل (Solution Topography)

<!-- Repository Structure -->
```text
SCRIPE/
├── SCRIPE-Backend/          # .NET 10 backend
│   ├── src/
│   │   ├── Core/            # Domain + Application layers
│   │   ├── Infrastructure/  # EF Core, external services
│   │   └── Presentation/    # Controllers, middleware
│   └── appsettings.json     # Configuration
│
├── SCRIPE-Frontend/         # Vite + TanStack Router frontend
│   ├── src/
│   │   ├── core/            # Shared UI, providers, stores
│   │   ├── modules/         # Feature modules
│   │   └── app/             # TanStack Router
│   └── package.json
│
└── tools/scripe-cli/        # CLI scaffolding tool
```

## تهيئة بيئة العمل

| الحقل | القيمة |
| --- | --- |
| البريد الإلكتروني للمسؤول | admin@scripe.com |
| كلمة المرور | Admin@123 |
| الوحدة الافتراضي | وحدة الجذر (Root Tenant) |
| رابط API | http://localhost:5000 |
| رابط الواجهة الأمامية | http://localhost:3000 |
| Swagger | http://localhost:5000/swagger |

> [!WARNING]
> مهم: لا تقم أبداً بإيداع (Commit) سلاسل الاتصال (Connection strings) الحساسة أو أسرار JWT في نظام التحكم في الإصدارات (Source control). استخدم دائماً Azure Key Vault، أو AWS Secrets Manager، أو HashiCorp Vault لعمليات نشر الإنتاج.

## الخطوات المعمارية التالية

1. قم بتكوين مزود قاعدة البيانات الخاص بك في appsettings.json
2. إعداد إعدادات البريد الإلكتروني لتسليم الإشعارات
3. قم بإنشاء الوحدة (Tenant) الأول الخاص بك عبر لوحة الإدارة
4. إضافة أدوار وصلاحيات مخصصة
5. قم ببناء وحدة أعمالك الأولى باستخدام CLI
6. استكشف الوثائق التقنية الكاملة للتعمق

---

## See Also

- [التوثيق والتدريب التقني](../../commercial-docs/28-support)
- [الأسئلة الشائعة (FAQ)](../../commercial-docs/28-support)


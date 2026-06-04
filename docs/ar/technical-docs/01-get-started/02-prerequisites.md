# المتطلبات الأساسية

الأدوات المطلوبة، إعداد قاعدة البيانات، وتهيئة البيئة للتطوير.

قبل البدء بالتطوير باستخدام SCRIPE، تأكد من تثبيت الأدوات المطلوبة على جهازك. تغطي هذه الصفحة المتطلبات الدقيقة للإصدارات، دعم قواعد البيانات، الإعداد خطوة بخطوة، والبدء السريع باستخدام Docker.

## الأدوات المطلوبة

| Tool | Minimum Version | Recommended | Purpose |
| --- | --- | --- | --- |
| .NET SDK | 10.0 | 10.0.x (latest) | Backend compilation and runtime |
| Node.js | 20 LTS | 22 LTS | Frontend build tooling |
| pnpm | 9.0 | 9.x (latest) | Fast, disk-efficient package manager |
| Git | 2.40 | 2.45+ | Version control |
| Docker | 24.0 | 27.x | Containerized development (optional) |
| Visual Studio / Rider | 2025 | Latest | Backend IDE |
| VS Code | 1.90+ | Latest | Frontend IDE |

## دعم قواعد البيانات

تدعم SCRIPE ثلاث مزودات لقواعد البيانات بشكل افتراضي: SQL Server و PostgreSQL و Oracle. يتم تكوين المزود عبر إعداد Database.Provider في ملف appsettings.json. بالإضافة إلى ذلك، يتحكم إعداد Database.Mode في عزل قاعدة البيانات: القيمة 'Single' تضع جميع جداول الوحدات في قاعدة بيانات مشتركة واحدة، بينما القيمة 'Multi' (الافتراضية) تسمح لكل وحدة بامتلاك قاعدة بياناتها الخاصة مع سلاسل اتصال منفصلة.

| Database | Version | Connection String Key | EF Provider |
| --- | --- | --- | --- |
| SQL Server | 2019+ | DefaultConnection | [Microsoft.EntityFrameworkCore.SqlServer] |
| PostgreSQL | 14+ | DefaultConnection | [Npgsql.EntityFrameworkCore.PostgreSQL] |
| Oracle | 19c+ | DefaultConnection | Oracle.EntityFrameworkCore |
| SQLite | 3.x | DefaultConnection | [Microsoft.EntityFrameworkCore.Sqlite] |

> [!TIP]
> للتطوير المحلي، استخدام SQL Server مع Docker هو الإعداد الأسرع. استخدم ملف Docker Compose أدناه لتشغيل SQL Server و Redis في ثوانٍ.

## إعداد البيئة

### Step 1: التحقق من إصدارات الأدوات

تأكد من تثبيت جميع الأدوات المطلوبة وتلبيتها للحد الأدنى من المتطلبات.

<!-- Verify installations -->
```bash
dotnet --version
node --version
pnpm --version
```

### Step 2: استنساخ المستودع

قم باستنساخ المستودع الموحد مع وحدات Git الفرعية لكل من الواجهة الخلفية والأمامية.

<!-- Clone with submodules -->
```bash
git clone https://github.com/seifmoustafa/SCRIPE.git
cd SCRIPE
git submodule update --init --recursive
```

### Step 3: تكوين سلسلة الاتصال

قم بتحديث سلسلة الاتصال بقاعدة البيانات لربطها بنسختك المحلية.

<!-- appsettings.Development.json -->
```json
// appsettings.Development.json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=SCRIPE;Trusted_Connection=true;TrustServerCertificate=true;"
  },
  "DatabaseProvider": "SqlServer"
}
```

### Step 4: إعداد الواجهة الخلفية

استعد حزم NuGet وقم بتطبيق عمليات ترحيل Entity Framework (Migrations) لإنشاء مخطط قاعدة البيانات.

<!-- Backend setup -->
```bash
cd SCRIPE-Backend
dotnet restore
dotnet ef database update -p src/Modules/Identity/Identity.Infrastructure -s src/Host/API
```

### Step 5: إعداد الواجهة الأمامية

ثبّت تبعيات npm وقم بإنشاء ملف تكوين البيئة المحلي الخاص بك.

<!-- Frontend setup -->
```bash
cd SCRIPE-Frontend
pnpm install
cp .env.example .env.local
```

## البدء السريع مع Docker

<!-- docker-compose.yml (development) -->
```yaml
version: '3.8'
services:
  scripe-db:
    image: mcr.microsoft.com/mssql/server:2022-latest
    environment:
      ACCEPT_EULA: "Y"
      SA_PASSWORD: "YourStrong@Passw0rd"
    ports:
      - "1433:1433"
    volumes:
      - scripe-data:/var/opt/mssql

  scripe-redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  scripe-api:
    build:
      context: ./SCRIPE-Backend
      dockerfile: Dockerfile
    environment:
      ConnectionStrings__DefaultConnection: "Server=scripe-db;Database=SCRIPE;User=sa;Password=YourStrong@Passw0rd;TrustServerCertificate=true"
      DatabaseProvider: "SqlServer"
    ports:
      - "5000:5000"
    depends_on:
      - scripe-db
      - scripe-redis

volumes:
  scripe-data:
```

> [!NOTE]
> يقوم ملف Docker Compose أعلاه بإعداد SQL Server 2022 و Redis 7 للتطوير المحلي. تبنى خدمة scripe-api من ملف Dockerfile للواجهة الخلفية وتتصل بكلتا الخدمتين تلقائياً.

---

## See Also

- [نظرة عامة](../../technical-docs/01-get-started)
- [البدء السريع](../../technical-docs/01-get-started)


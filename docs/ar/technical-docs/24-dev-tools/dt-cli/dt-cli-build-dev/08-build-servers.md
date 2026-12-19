# توثيق Build Servers

مرجع معماري ودليل تشغيلي شامل لـ buildServers ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ buildServers، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

**توثيق Build Servers**

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### Dev All Concurrent

```bash
$ scripe dev all
محرك SCRIPE: تم التنفيذ بنجاح لـ [DevAll]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Backend Roslyn Build

```bash
$ scripe build backend --release
محرك SCRIPE: تم التنفيذ بنجاح لـ [BuildBe]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Frontend Vite

```bash
$ scripe build frontend
محرك SCRIPE: تم التنفيذ بنجاح لـ [BuildFe]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Production Boot

```bash
$ scripe start all --published
محرك SCRIPE: تم التنفيذ بنجاح لـ [Start]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

## توثيق Build Servers

### أمر Build

يبني أهداف المشروع الشامل (الواجهة الخلفية .NET 10، الواجهة الأمامية Vite + TanStack Router، أو بوابة التوثيق) مع تفعيل معالجة التحذيرات كأخطاء.

<!-- Syntax & Example -->
```bash
$ scripe build <backend | frontend | docs | all | cli> [options]

# Real-world usage:
$ scripe build all --release
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <target> | backend | frontend | docs | all | cli | - | Monorepo subsystem to compile |
| --release | boolean | false | Compile backend in Release configuration with optimizations |
| --no-restore | boolean | false | Skip implicit NuGet restoration during build |

### أمر Dev

يشغل خوادم التطوير المتزامنة مع التحديث الساخن (dotnet watch للواجهة الخلفية على 5001، وVite لـ Vite + TanStack Router على 3000، والتوثيق على 3002).

<!-- Syntax & Example -->
```bash
$ scripe dev <backend | frontend | docs | all> [options]

# Real-world usage:
$ scripe dev all --no-browser
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <target> | backend | frontend | docs | all | - | Development server target |
| --no-browser | boolean | false | Prevent automatic browser launch on startup |
| -e, --env <env> | string | development | Target environment variables configuration |

### أمر Start

يشغل إصدارات الإنتاج لخدمات الواجهة الخلفية وتطبيقات الواجهة الأمامية في وضع مستقل ومحسن للحاويات.

<!-- Syntax & Example -->
```bash
$ scripe start <frontend | backend | docs | all> [options]

# Real-world usage:
$ scripe start all --published
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <target> | frontend | backend | docs | all | - | Production runtime target |
| --published | boolean | false | Start backend directly from pre-compiled published DLLs |
| -p, --port <port> | integer | 3000 | Custom HTTP listening port for frontend |
| -e, --env <env> | string | production | Production environment profile |

> [!NOTE]
> **توثيق Build Servers**
> 
> مرجع معماري ودليل تشغيلي شامل لـ buildServers ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)


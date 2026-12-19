# توثيق Code Ui

مرجع معماري ودليل تشغيلي شامل لـ codeUi ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ codeUi، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

```mermaid
graph TD
    swagger(["عقدة Swagger"])
    zod{{"عقدة Zod"}}
    hook(["عقدة Hook"])
    view(["عقدة View"])
    swagger -->|"انتقال Generate"| zod
    zod -->|"انتقال Validate"| hook
    hook -->|"انتقال Render"| view
```

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### TanStack Query Hook

```bash
$ scripe new-hook Billing useInvoiceStats
محرك SCRIPE: تم التنفيذ بنجاح لـ [Hook]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### shadcn/ui Component

```bash
$ scripe new-component Billing InvoiceStatusBadge --type view
محرك SCRIPE: تم التنفيذ بنجاح لـ [Comp]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Vite + TanStack Router Route Page

```bash
$ scripe new-page invoices/manage --permission "Billing.Invoices.Manage"
محرك SCRIPE: تم التنفيذ بنجاح لـ [Page]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Swagger API Sync

```bash
$ scripe sync-api https://localhost:5035/swagger/v1/swagger.json -m Billing --check
محرك SCRIPE: تم التنفيذ بنجاح لـ [Sync]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

## توثيق Code Ui

### أمر NewHook

ينشئ خطاف TanStack React Query (useQuery / useMutation) مع إبطال تلقائي للتخزين المؤقت وحقن التبعيات.

<!-- Syntax & Example -->
```bash
$ scripe new-hook <module> <name> [--dry-run]

# Real-world usage:
$ scripe new-hook Billing useInvoices
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target sub-module directory |
| <name> | string (required) | - | Hook function name (e.g., useInvoices) |
| --dry-run | boolean | false | Preview hook file |

### أمر NewComponent

ينشئ مكون React UI يلتزم بشكل صارم بالبدائيات المشتركة لنظام التصميم في @core/ui/*.

<!-- Syntax & Example -->
```bash
$ scripe new-component <module> <name> [-t <type>] [--dry-run]

# Real-world usage:
$ scripe new-component Billing InvoiceTable -t view
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <name> | string (required) | - | React component name |
| -t, --type <type> | ui | view | form | card | list | dialog | ui | Component archetype and style preset |
| --dry-run | boolean | false | Preview component file |

### أمر NewPage

ينشئ صفحة مسار Vite + TanStack Router مع حراسة أذونات PBAC، وفتات الخبز، وتخطيط حاوية لوحة التحكم المستجيب.

<!-- Syntax & Example -->
```bash
$ scripe new-page <route> [--permission <perm>] [--dry-run]

# Real-world usage:
$ scripe new-page billing/invoices/[id] --permission "Invoicing.View"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <route> | string (required) | - | TanStack Router path (e.g. billing/invoices/[id]) |
| --permission <perm> | string | - | PBAC permission to register manually in PAGE_PERMISSIONS |
| --dry-run | boolean | false | Preview the route file |

### أمر NewZod

تنفيذ الأمر المؤسسي NewZod مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe new-zod-schema <module> <entity> -p "<properties>" [--dry-run]

# Real-world usage:
$ scripe new-zod-schema Billing Invoice -p "Title:string:required,Amount:decimal:min(0)"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Entity name for Zod schema |
| -p, --properties <props> | string (DSL) | - | Property definitions DSL |
| --dry-run | boolean | false | Preview Zod schema |

### أمر NewZustand

تنفيذ الأمر المؤسسي NewZustand مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe new-zustand-store <module> <name> [--dry-run]

# Real-world usage:
$ scripe new-zustand-store Billing InvoiceSelection
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <name> | string (required) | - | Store name (e.g., InvoiceSelection) |
| --dry-run | boolean | false | Preview store file |

### أمر NewStorybook

تنفيذ الأمر المؤسسي NewStorybook مع معاملات آمنة الأنواع، وحواجز أمان، ودعم المعاينة قبل التطبيق.

<!-- Syntax & Example -->
```bash
$ scripe new-storybook <module> <component> [--dry-run]

# Real-world usage:
$ scripe new-storybook Billing InvoiceCard
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <component> | string (required) | - | Target component name |
| --dry-run | boolean | false | Preview CSF3 story file |

### أمر NewE2e

يولد اختبارات رحلة المتصفح الشاملة عبر Playwright للتحقق من تدفقات المستخدم الحرجة عبر Chromium وFirefox وWebKit.

<!-- Syntax & Example -->
```bash
$ scripe new-e2e-spec <module> <entity> [--route <route>] [--dry-run]

# Real-world usage:
$ scripe new-e2e-spec Billing Invoice --route billing/invoices
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Entity name |
| --route <route> | string | {module}/{entity-kebab} | Frontend page route to target |
| --dry-run | boolean | false | Preview Playwright test spec |

### أمر SyncApi

يعيد توليد أنواع TypeScript وخدمات عميل API ومخططات Zod مباشرة من نقطة نهاية OpenAPI الخلفية.

<!-- Syntax & Example -->
```bash
$ scripe sync-api <url> -m <module> [options]

# Real-world usage:
scripe sync-api https://localhost:5035/swagger/v1/swagger.json -m Billing --check
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <url> | string (URL, required) | - | Swagger/OpenAPI JSON endpoint URL |
| -m, --module <module> | string (required) | - | Target frontend module name |
| --check | boolean | false | Drift gate: exit 1 if generated files differ from spec (CI) |
| --tag <tags> | string (comma-separated) | - | Only generate clients for specified OpenAPI tags |
| --prune | boolean | false | Delete generated clients whose tag no longer exists in spec |
| --json | boolean | false | Machine-readable change report |
| --dry-run | boolean | false | Preview generated clients without disk mutation |

### مولدات Flutter BLoC والشاشات (new-bloc, new-screen)

توليد حزم SafeBloc لإدارة الحالة وشاشات Flutter داخل تطبيق المدرب SCRIPE-Coach-App.

<!-- Flutter BLoC & Screen (SCRIPE-Coach-App) -->
```bash
$ scripe new-bloc <feature> [blocName] [--dry-run]
$ scripe new-screen <feature> [screenName] [--with-bloc] [--with-repository] [--dry-run]

# Real-world usage:
$ scripe new-screen training SessionPlanner --with-bloc --with-repository
```

> [!NOTE]
> **توثيق Code Ui**
> 
> مرجع معماري ودليل تشغيلي شامل لـ codeUi ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)


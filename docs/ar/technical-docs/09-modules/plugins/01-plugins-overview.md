# نظرة عامة على نظام المكونات الإضافية

منصة مكونات إضافية مؤسسية ثنائية الفئات مع مكونات إضافية معتمدة تعمل داخل العمليات ومكونات سوق معزولة.

نظام المكونات الإضافية هو محرك التوسيع في SCRIPE. يسمح لمشغلي المنصة بتثبيت المكونات الإضافية المعتمدة من الفئة 1 التي تعمل داخل العمليات مع وصول كامل للبنية التحتية، ومكونات الطرف الثالث من الفئة 2 التي تعمل في بوابة REST معزولة مع مخزن بيانات مفتاح-قيمة مستقل.

> [!NOTE]
> **المرحلة 15 — منصة المكونات الإضافية للمؤسسات**
> 
> تم تقديم نظام المكونات الإضافية في المرحلة 15. وهو يغطي دورة حياة المكون الإضافي الكاملة: التعريف، التثبيت، التنشيط، الترقية، مراقبة الصحة، تسجيل التنفيذ، اشتراكات الويب هوك، ومجموعة أدوات تطوير واجهة أمامية كاملة للاتصال بين المضيف والإطار.

| Claim | Current Code Reality | Documentation Rule |
| --- | --- | --- |
| Tier 2 plugin sandbox | Gateway, scoped auth, rate limiting, execution logs, iframe bridge, and key-value data boundaries | Do not describe as process or container isolation |
| Tier 1 plugins | Trusted in-process extensions | Only install trusted or certified code |
| Marketplace plugins | Infrastructure exists but production safety depends on review, isolation, billing, and payout hardening | Mark as partial or postponed for production commerce |

## ما هو نظام المكونات الإضافية؟

يوفر نظام المكونات الإضافية بنية ثنائية الفئات لتوسيع SCRIPE بقدرات إضافية. المكونات الإضافية من الفئة 1 هي وحدات موثوقة ومعتمدة تتكامل مباشرة في وقت تشغيل .NET عبر IPluginStartup. المكونات الإضافية من الفئة 2 هي تطبيقات طرف ثالث تتكامل عبر بوابة REST آمنة وتتصل بالمضيف باستخدام SDK يعتمد على postMessage.

### Puzzle الفئة 1 — المكونات الإضافية المعتمدة

مكونات إضافية تعمل داخل العمليات مع وصول كامل لـ DI، وواجهة أمامية باتحاد الوحدات، وعقد IPluginStartup.

### Shield الفئة 2 — المكونات الإضافية المعزولة

مكونات إضافية للطرف الثالث معزولة عبر بوابة REST مع تحديد معدل الطلبات، ورموز مصادقة محددة النطاق، ومخزن مفتاح-قيمة معزول.

### Monitor SDK للمكونات الإضافية

بروتوكول اتصال يعتمد على postMessage مع فئات جسر محددة للنسق، المصادقة، التنقل، والتنبيهات.

### Key بوابة واجهة برمجة التطبيقات (API Gateway)

بوابة معتمدة لواجهة برمجة التطبيقات للمكونات مع تحديد معدل الطلبات لكل مستأجر، وتسجيل التنفيذ، وإدارة مفاتيح API.

### Activity سجلات التنفيذ

سجل تنفيذ للإضافة فقط لكل تثبيت. يسجل نقطة النهاية، المدة، رمز الحالة، والنجاح/الفشل.

### Bell أحداث الويب هوك

7 أحداث للمنصة (تم التثبيت، تم إلغاء التثبيت، تم التنشيط، تم إلغاء التنشيط، تمت الترقية، فشل الفحص الصحي، تم تجاوز حد المعدل).

## مقارنة ثنائية الفئات

يفصل النموذج ثنائي الفئات بين المكونات الإضافية الداخلية الموثوقة ومكونات السوق التابعة لجهات خارجية مع حدود أمان واضحة.

| الجانب | الفئة 1 (معتمدة) | الفئة 2 (سوق المكونات) |
| --- | --- | --- |
| الجهة | مكونات داخلية / معتمدة | مكونات سوق جهات خارجية |
| وقت التشغيل | داخل العمليات (وقت تشغيل .NET مشترك) | بوابة REST معزولة |
| الواجهة الأمامية | اتحاد الوحدات (Module Federation) (React مشترك) | إطار iframe + SDK لـ postMessage |
| الوصول للبيانات | وصول كامل لـ DI | مخزن مفتاح-قيمة معزول فقط |
| المصادقة | رمز JWT للمضيف | رمز مكون إضافي محدد النطاق |
| الحصة | بلا حدود (موثوقة) | 60 مكالمة API في الدقيقة |

## بنية النظام

ينسق نظام المكونات الإضافية العمليات بدءًا من تسجيل الكتالوج مرورًا بإدارة دورة الحياة، ومراقبة الصحة، وتسجيل التنفيذ.

```mermaid
graph TD
    catalog["كتالوج المكونات الإضافية"]
    %% catalog: سجل لجميع تعريفات المكونات الإضافية المتاحة مع الفئة، الحالة، والبيان.
    install["التثبيت"]
    %% install: سجل تثبيت محدد النطاق للمستأجر مع إعدادات JSON وحالة الصحة.
    tier1host["مضيف الفئة 1"]
    %% tier1host: IPluginHost — يكتشف IPluginStartup وينشط داخل العمليات.
    tier2gateway["بوابة الفئة 2"]
    %% tier2gateway: IPluginGateway — يوجه HTTP إلى BaseUrl للمكون الإضافي مع المصادقة.
    sandbox["محدد المعدل"]
    %% sandbox: PluginSandbox — نافذة منزلقة لـ 60 طلب/دقيقة لكل مستأجر وتثبيت.
    logs["سجلات التنفيذ"]
    %% logs: سجلات PluginExecutionLog للإضافة فقط لكل مكالمة بوابة.
    catalog -->|"تثبيت"| install
    install -->|"الفئة 1"| tier1host
    install -->|"الفئة 2"| tier2gateway
    tier2gateway -->|"فحص المعدل"| sandbox
    tier2gateway -->|"تسجيل النتيجة"| logs
```

## تسجيل المكون الإضافي ودورة الحياة

تتحكم دورة حياة المكون الإضافي في كيفية تسجيل التعريفات في الكتالوج العالمي، ونشرها لاكتشاف المشغل، وتثبيتها بواسطة المستأجرين، وترقيتها إلى إصدارات جديدة، أو إلغاء تثبيتها لتطهير البيانات.

```mermaid
graph TD
    register["تسجيل التعريف"]
    %% register: يقوم المشغل بتسجيل التعريف في الكتالوج كمسودة. يتحقق من تفرد المفتاح وهيكل بيان JSON.
    publish(["نشر التعريف"])
    %% publish: يتم نشر التعريف، مما يجعله مرئيًا ومتاحًا للمستأجرين.
    version(["إطلاق الإصدار"])
    %% version: يتم إطلاق إصدارات جديدة وتحميلها إلى الكتالوج مع تفاصيل الإصدار.
    install(["تثبيت المستأجر"])
    %% install: يثبت المستأجر أحدث إصدار. يضبط الحالة إلى نشط، ويوصل إعدادات JSON الأولية، ويثير حدث PluginInstalledEvent.
    upgrade{{"الترقية / التراجع"}}
    %% upgrade: يقوم المشغل بترقية التثبيت إلى إصدار أحدث، أو يتراجع في حالة حدوث فشل في التوافق.
    uninstall["إلغاء التثبيت / التطهير"]
    %% uninstall: يحذف سجل التثبيت حذفا ناعما، ويحدث الحالة إلى إلغاء التثبيت، ويطلق مهام التطهير لحذف سجلات قاعدة البيانات.
    register -->|"نشر"| publish
    publish -->|"إطلاق الإصدار"| version
    version -->|"تثبيت"| install
    install -->|"إدارة الحالة"| upgrade
    install -->|"إزالة"| uninstall
```

## بنية الخلفية

تتبع الخلفية تخطيط وحدة الهندسة النظيفة القياسي المكون من 3 مشاريع في SCRIPE: Plugins.Domain ← Plugins.Application ← Plugins.Infrastructure.

<!-- PluginsDbContext.cs -->
<!-- highlight lines: 3, 5, 7, 10 -->
```csharp
public abstract class PluginsDbContext : DbContext
{
    public DbSet<PluginDefinition>         PluginDefinitions         { get; set; }
    public DbSet<PluginVersion>            PluginVersions            { get; set; }
    public DbSet<PluginInstallation>       PluginInstallations       { get; set; }
    public DbSet<PluginPermissionGrant>    PluginPermissionGrants    { get; set; }
    public DbSet<PluginDataStore>          PluginDataStores          { get; set; }
    public DbSet<PluginApiKey>             PluginApiKeys             { get; set; }
    public DbSet<PluginWebhookSubscription>PluginWebhookSubscriptions{ get; set; }
    public DbSet<PluginExecutionLog>       PluginExecutionLogs       { get; set; }
}
```

### أوامر واستعلامات CQRS

تسجل وحدة المكونات الإضافية 15 معالج طلبات عبر AstraFlow.Mediator. جميع الأوامر تحتوي على التحقق من الصحة المقابل لها عبر FluentValidation.

| النوع | المعالج | الوصف |
| --- | --- | --- |
| Command | InstallPluginCommand | تثبيت تعريف المكون الإضافي لمستأجر |
| Command | UninstallPluginCommand | إزالة تثبيت المكون الإضافي وتطهير البيانات |
| Command | ActivatePluginCommand | ضبط حالة التثبيت إلى نشط |
| Command | DeactivatePluginCommand | ضبط حالة التثبيت إلى معطل |
| Command | UpgradePluginCommand | الترقية إلى إصدار جديد للمكون الإضافي |
| Command | UpdatePluginSettingsCommand | تحديث إعدادات JSON للتثبيت |
| Command | RegisterPluginDefinitionCommand | تسجيل تعريف مكون إضافي جديد في الكتالوج |
| Command | SetPluginDataCommand | إدراج/تحديث إدخال مفتاح-قيمة في مخزن بيانات المكون الإضافي |
| Command | GrantPluginPermissionCommand | منح إذن لتثبيت المكون الإضافي |
| Command | SubscribePluginWebhookCommand | الاشتراك في حدث ويب هوك للمنصة |
| Query | GetPluginCatalogQuery | قائمة بجميع المكونات الإضافية المنشورة في الكتالوج |
| Query | GetInstalledPluginsQuery | قائمة بجميع التثبيتات لمستأجر |
| Query | GetPluginDetailsQuery | الحصول على التفاصيل الكاملة لتعريف المكون الإضافي |
| Query | GetPluginDataQuery | قراءة إدخالات مخزن البيانات لنطاق تسمية |
| Query | GetPluginExecutionLogsQuery | الحصول على سجلات التنفيذ المقسمة لصفحات لتثبيت معين |

## كيانات النطاق

يحدد نطاق المكونات الإضافية 8 كيانات. سجل PluginExecutionLog هو للإضافة فقط (Entity<Guid>)؛ وجميع الكيانات الأخرى هي AuditableEntity<Guid> مع دعم الحذف الناعم.

| الكيان | الفئة الأساسية | الغرض |
| --- | --- | --- |
| PluginDefinition | AuditableEntity<Guid> | إدخال كتالوج المكونات الإضافية — عالمي، وليس محدد النطاق للمستأجر |
| PluginVersion | AuditableEntity<Guid> | سجل تاريخ الإصدارات لكل تعريف مكون إضافي |
| PluginInstallation | AuditableEntity<Guid> | سجل تثبيت لكل مستأجر مع إعدادات JSON |
| PluginPermissionGrant | AuditableEntity<Guid> | سجل الموافقة على إذن ممنوح لمكون إضافي |
| PluginDataStore | AuditableEntity<Guid> | صندوق حماية مفتاح-قيمة للفئة 2 (نطاق التسمية + المفتاح + القيمة JSON) |
| PluginApiKey | AuditableEntity<Guid> | مفتاح API مشفر بـ SHA-256 لمصادقة البوابة |
| PluginWebhookSubscription | AuditableEntity<Guid> | اشتراك ويب هوك في أحداث المنصة |
| PluginExecutionLog | Entity<Guid> | سجل استدعاء بوابة للإضافة فقط (لا حذف ناعم) |

## بنية الواجهة الأمامية

تتبع الواجهة الأمامية نمط MVVM الخاص بـ SCRIPE مع فصل صارم للطبقات. العروض هي واجهة مستخدم غبية؛ وتتعامل نماذج العروض مع جميع الحالات والتحولات عبر TanStack Query.

<!-- Module Structure -->
```text
src/modules/plugins/
├── di.ts                              # DI container (PluginService → PluginRepository)
├── index.ts                           # Public exports (views, components, viewmodels)
└── src/
    ├── domain/
    │   ├── entities/                  # PluginCatalogItem, PluginInstallation,
    │   │                              #   PluginDefinition, PluginManifest
    │   └── interfaces/                # IPluginRepository, IPluginService
    ├── data/
    │   ├── models/PluginModels.ts     # API DTOs + PagedResult<T>
    │   ├── mappers/PluginMapper.ts    # DTO ↔ Entity conversion
    │   ├── repositories/              # PluginRepository (implements IPluginRepository)
    │   └── services/                  # PluginService (Axios via IApiService)
    └── presentation/
        ├── viewmodels/                # usePluginCatalogViewModel
        │                              # useInstalledPluginsViewModel
        │                              # usePluginSettingsViewModel
        │                              # usePluginLogsViewModel
        ├── views/                     # PluginCatalogView, InstalledPluginsView
        │                              # PluginSettingsView, PluginLogsView
        └── components/                # PluginCard, PluginInstallDialog
                                       # PluginHealthBadge
```

## SDK للمكونات الإضافية

يعيش SDK للمكونات الإضافية في src/core/plugins/ ويوفر جميع البنية التحتية للاتصال بين المضيف والمكون الإضافي عبر postMessage للإطار في الفئة 2، واتحاد الوحدات (Module Federation) للفئة 1.

<!-- SDK Structure -->
```text
src/core/plugins/
├── plugin-sdk/
│   ├── types.ts               # HostToPluginMessage | PluginToHostMessage
│   ├── PluginBridge.ts        # postMessage channel (origin-validated)
│   ├── PluginFrame.tsx        # iframe host component
│   ├── PluginThemeSync.ts     # dark/light/accent/RTL push to iframe
│   ├── PluginAuthRelay.ts     # scoped token delivery on request
│   ├── PluginNavigationBridge.ts  # iframe → host router.push()
│   ├── PluginToastBridge.ts   # iframe → host toast notifications
│   └── PluginEventBus.ts      # in-process plugin event dispatcher
├── plugin-host/
│   ├── usePluginHost.ts       # manages active plugin bridge map
│   └── PluginHostProvider.tsx # React context wiring all bridges
└── tier1/
    ├── federation-config.ts   # Module Federation shared deps manifest
    └── ModuleFederationLoader.tsx  # runtime loader for Tier 1 remotes
```

## نقاط نهاية API

جميع نقاط نهاية المكونات الإضافية تقع تحت /api/v1/plugins/ للعمليات الإدارية وتحت /api/v1/plugin-api/v1/ لبوابة الفئة 2 المعزولة.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/plugins/catalog` | تصفح المكونات الإضافية المنشورة في الكتالوج | AdminOnly | `plugins_catalog.view` |
| `GET` | `/api/v1/plugins/catalog/{id}` | الحصول على التفاصيل الكاملة لتعريف مكون إضافي معين | AdminOnly | `plugins_catalog.view` |
| `GET` | `/api/v1/plugins/installed` | قائمة بجميع المكونات الإضافية المثبتة لمستأجر | AdminOnly | `plugins_installed.view` |
| `POST` | `/api/v1/plugins/install` | تثبيت مكون إضافي لمستأجر | AdminOnly | `plugins_catalog.install` |
| `DELETE` | `/api/v1/plugins/installed/{id}` | إلغاء تثبيت مكون إضافي وتنشيط تطهير البيانات | AdminOnly | `plugins_catalog.uninstall` |
| `POST` | `/api/v1/plugins/installed/{id}/activate` | تنشيط تثبيت مكون إضافي معطل | AdminOnly | `plugins_installed.manage` |
| `POST` | `/api/v1/plugins/installed/{id}/deactivate` | إلغاء تنشيط تثبيت مكون إضافي نشط | AdminOnly | `plugins_installed.manage` |
| `POST` | `/api/v1/plugins/installed/{id}/upgrade` | ترقية تثبيت إلى إصدار جديد | AdminOnly | `plugins_installed.manage` |
| `PUT` | `/api/v1/plugins/installed/{id}/settings` | تحديث إعدادات JSON لتثبيت معين | AdminOnly | `plugins_installed.manage` |
| `GET` | `/api/v1/plugins/installed/{id}/logs` | الحصول على سجلات التنفيذ المقسمة لصفحات (الصفحة + حجم الصفحة) | AdminOnly | `plugins_execution_logs.view` |
| `POST` | `/api/v1/plugins/definitions` | تسجيل تعريف مكون إضافي جديد (مسؤول المنصة فقط) | AdminOnly | `plugins_definition.create` |
| `GET` | `/api/v1/plugins/context/tenant` | الحصول على ملف تعريف المستأجر والميزات الممكنة لسياق المكون الإضافي | AdminOnly | -- |
| `POST` | `/api/v1/plugins/webhooks/subscribe` | اشتراك تثبيت في حدث ويب هوك للمنصة | AdminOnly | `plugins_webhooks.manage` |
| `DELETE` | `/api/v1/plugins/webhooks/{id}` | إلغاء الاشتراك في حدث ويب هوك | AdminOnly | `plugins_webhooks.manage` |
| `POST` | `/api/v1/plugin-api/v1/auth/tokens/exchange` | تبادل مفتاح API للحصول على رمز وصول قصير الأجل ومحدد النطاق | ApiKey | -- |
| `GET` | `/api/v1/plugin-api/v1/data/{installId}/{ns}` | قائمة بجميع إدخالات المفتاح والقيمة في نطاق تسمية مخزن البيانات | ApiKey | -- |
| `PUT` | `/api/v1/plugin-api/v1/data/{installId}/{ns}/{key}` | إدراج/تحديث قيمة في مخزن البيانات (الحد الأقصى 64 كيلوبايت) | ApiKey | -- |
| `DELETE` | `/api/v1/plugin-api/v1/data/{installId}/{ns}/{key}` | حذف إدخال مفتاح-قيمة من مخزن البيانات | ApiKey | -- |

## أحداث الويب هوك

ينشر نظام المكونات الإضافية 7 أحداث ويب هوك يمكن للأنظمة الخارجية الاشتراك فيها عبر واجهة برمجة تطبيقات اشتراك الويب هوك.

| الحدث | المشغل | الوصف |
| --- | --- | --- |
| plugin.installed | نجاح معالج InstallPluginCommand | يتم إطلاقه بعد تثبيت المكون الإضافي بنجاح لمستأجر |
| plugin.uninstalled | معالج UninstallPluginCommand + تطهير | يتم إطلاقه بعد اكتمال إلغاء التثبيت وتطهير مخزن البيانات |
| plugin.activated | نجاح أمر ActivatePlugin | يتم إطلاقه عندما تتغير حالة التثبيت إلى نشط |
| plugin.deactivated | نجاح أمر DeactivatePlugin | يتم إطلاقه عندما تتغير حالة التثبيت إلى معطل |
| plugin.upgraded | نجاح أمر UpgradePlugin | يتم إطلاقه عندما يتم ترقية التثبيت إلى إصدار جديد |
| plugin.health_failed | مهمة PluginHealthCheckJob | يتم إطلاقه عندما يرجع الفحص الصحي نتيجة غير ناجحة لمكون نشط |
| plugin.rate_limit_exceeded | فشل PluginSandbox.IsAllowed() | يتم إطلاقه عندما يتجاوز مكون الفئة 2 حصته البالغة 60 طلبًا في الدقيقة |

## وظائف الخلفية

تدير ثلاث وظائف خلفية صحة المكون الإضافي، وتطهير البيانات، وتنظيف الكيانات المحذوفة ناعمًا.

| معرف الوظيفة | الجدول الزمني | الوصف |
| --- | --- | --- |
| plugins-soft-delete-cleanup | يوميًا الساعة 03:00 | يحذف نهائيًا كيانات المكونات المحذوفة ناعمًا والأقدم من 30 يومًا |
| plugins-health-check | كل 5 دقائق | يستدعي GET {baseUrl}/health لكل تثبيت نشط من الفئة 2 |
| plugins-data-cleanup | يوميًا الساعة 02:00 | يزيل إدخالات مخزن البيانات اليتيمة للمكونات الإضافية الملغاة التثبيت |

## مرجع الأذونات

جميع نقاط نهاية المكون الإضافي محمية بموجب ترخيص يعتمد على الأذونات. يتم بذر الأذونات عند بدء التشغيل بواسطة PluginsPermissionProvider.

| مفتاح الإذن | يمنح الوصول إلى |
| --- | --- |
| plugins_catalog.view | تصفح كتالوج المكونات الإضافية المنشورة |
| plugins_catalog.install | تثبيت المكونات الإضافية لمستأجر |
| plugins_catalog.uninstall | إلغاء تثبيت المكونات الإضافية من مستأجر |
| plugins_installed.view | عرض قائمة المكونات الإضافية المثبتة |
| plugins_installed.manage | التنشيط، إلغاء التنشيط، الترقية، تحديث الإعدادات |
| plugins_execution_logs.view | عرض سجلات التنفيذ لتثبيت معين |
| plugins_definition.create | تسجيل تعريفات مكونات إضافية جديدة (مسؤول المنصة) |
| plugins_permissions.manage | منح وإلغاء أذونات المكون الإضافي |
| plugins_webhooks.manage | الاشتراك وإلغاء الاشتراك في أحداث الويب هوك |

## دليل البداية السريعة

### Step 1: تشغيل هجرة قاعدة البيانات

أنشئ قاعدة بيانات وحدة المكونات الإضافية وطبق الهجرات باستخدام SCRIPE CLI.

```bash
scripe db add-migration Initial -m Plugins
scripe db update -m Plugins
```

### Step 2: تسجيل تعريف المكون الإضافي

سجل مكونك الإضافي في الكتالوج عن طريق استدعاء نقطة نهاية التعريفات كمسؤول فائق.

```json
POST /api/v1/plugins/definitions
{
  "key": "my-plugin",
  "name": "My Plugin",
  "nameAr": "مكوني",
  "description": "A test plugin",
  "descriptionAr": "وصف",
  "tier": 2,
  "scope": 1,
  "baseUrl": "https://plugin.example.com",
  "frontendUrl": "https://plugin.example.com/ui",
  "manifestJson": "{\"key\":\"my-plugin\",\"version\":\"1.0.0\",\"tier\":\"tier2\"}"
}
```

### Step 3: التثبيت للمستأجر

ثبت المكون الإضافي لمستأجر معين باستخدام نقطة نهاية التثبيت.

```json
POST /api/v1/plugins/install
{
  "pluginDefinitionId": "<definitionId>",
  "tenantId": "<tenantId>",
  "installedByUserId": "<userId>"
}
```

### Step 4: تنشيط التثبيت

نشط التثبيت لجعله متاحًا للمستخدمين.

```http
POST /api/v1/plugins/installed/{installationId}/activate?tenantId={tenantId}
```

### Step 5: افتح واجهة مستخدم المكون الإضافي

انتقل إلى /plugins/installed في الواجهة الأمامية. سترى المكون الإضافي مع شارة حالته الصحية، ويمكنك النقر فوق الإعدادات أو السجلات لطرق عرض التثبيت الفردية.

## الأمان

يفرض نظام المكونات الإضافية حدود أمان متعددة لحماية المستأجرين من المكونات الإضافية الضارة أو التي تحتوي على أخطاء.

> [!WARNING]
> **تعمل مكونات الفئة 1 داخل العمليات**
> 
> تتمتع مكونات الفئة 1 بوصول كامل إلى حاوية DI وقاعدة بيانات SCRIPE. قم بتثبيت المكونات الإضافية المعتمدة فقط من فريقك الخاص أو من مصادر تم تدقيتها بدقة. يقتصر إذن plugins_definition.create على المسؤولين الفائقين بشكل افتراضي.

| افعل | لا تفعل |
| --- | --- |
| ✅ تحقق من event.origin في كل مستمع لرسائل iframe | ❌ تسمح للتنقل داخل إطار iframe بالذهاب لمسارات خارجية (يسمح فقط بـ /) |
| ✅ استخدم إذن plugins_definition.create لتسجيل الكتالوج | ❌ تخزن مفاتيح API الخام في قاعدة البيانات (يتم تخزين KeyHash فقط) |
| ✅ خزن التكوينات الحساسة في SettingsJson (مشفرة في السكون) | ❌ تمنح إذن plugins_definition.create لأدوار غير المشرفين |
| ✅ راقب سجلات التنفيذ بحثًا عن أي ارتفاع غير عادي في زمن الانتقال | ❌ تعطل محدد معدل الطلبات PluginSandbox في الإنتاج |

---

## See Also

- [مرجع SDK للمكونات الإضافية](../../technical-docs/09-modules/plugins)
- [وظائف الخلفية (Background Jobs)](../../technical-docs/07-infrastructure)
- [نمط CQRS](../../technical-docs/02-architecture)


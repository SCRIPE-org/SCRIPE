# حزمة التكنولوجيا المؤسسية (Tech Stack)

تحليل شفاف تماماً لأطر العمل الدقيقة والمكتبات وحزم المصادر المفتوحة التي تشغل محرك SCRIPE الأساسي.

نحن لا نعيد اختراع العجلة. تعمل SCRIPE كغراء معماري نهائي، تدمج بسلاسة أفضل أطر العمل الحديثة والمُختبرة (.NET 9، Next.js 15، React 19) في رؤية مؤسسية واحدة متماسكة.

## مصفوفة هندسة الواجهة الخلفية (Backend)

| التكنولوجيا | الإصدار | الغرض | سبب الاختيار |
| --- | --- | --- | --- |
| .NET | 10 (LTS) | وقت التشغيل (Runtime) وإطار العمل | مستوى مؤسسي، متعدد المنصات، أداء عالٍ |
| ASP.NET Core | 10 | إطار عمل Web API | مُختبر، دعم OpenAPI، مسار البرمجيات الوسيطة (Middleware) |
| EF Core | 10 | نظام ORM والوصول للبيانات | دعم مزودين متعددين، عمليات الترحيل، استعلامات LINQ |
| AstraFlow mediator | 12+ | وسيط نمط CQRS | فصل نظيف للمعالجات (Handlers)، سلوكيات المسار |
| FluentValidation | 11+ | التحقق من صحة الطلب (Request validation) | أنواع قوية (Strongly-typed)، قواعد تحقق قابلة للاختبار |
| SignalR | 10 | WebSockets بالوقت الفعلي | إعادة اتصال تلقائي، مركز (Hub) لكل ميزة، إدارة المجموعات |
| Native / Hangfire / Quartz.NET | 1.8+ | معالجة وظائف الخلفية (Background jobs) | لوحة معلومات، إعادة محاولة، وظائف مجدولة، حفظ الحالة (Persistence) |
| Scriban | 5+ | محرك القوالب | متوافق مع Liquid، سريع، تنفيذ معزول (Sandboxed) |
| Serilog | 4+ | تسجيل مهيكل (Structured logging) | مصبات (Sinks) متعددة، إثراء السياق، مستويات السجل |
| Polly | 8+ | أنماط المرونة (Resilience) | قاطع الدائرة، إعادة المحاولة، مهلة الوقت، حواجز (Bulkhead) |

## مصفوفة هندسة الواجهة الأمامية (Frontend)

| التكنولوجيا | الإصدار | الغرض | سبب الاختيار |
| --- | --- | --- | --- |
| Next.js | 16 (App Router) | إطار عمل React | تصيير الخادم (SSR)، توجيه ملفي، وسائط، بث (Streaming) |
| React | 19 | مكتبة واجهة المستخدم | مكونات الخادم (Server components)، ميزات متزامنة، Hooks |
| TypeScript | 5.8+ | أمان الأنواع (Type safety) | اكتشاف الأخطاء وقت الترجمة، تجربة مطورين أفضل (DX) |
| TanStack Query | v5 | إدارة حالة الخادم (Server state) | تخزين مؤقت تلقائي، إعادة جلب بالخلفية، تحديثات متفائلة |
| Zustand | 5+ | إدارة حالة العميل (Client state) | كود نمطي (Boilerplate) ضئيل، بدون Providers، وسيط الحفظ (Persist) |
| React Hook Form | 7+ | إدارة النماذج (Forms) | مكونات غير متحكم بها (Uncontrolled)، تكامل Zod |
| Zod | 3+ | التحقق من المخطط (Schema validation) | مبني لـ TypeScript أولاً، مخططات كيانات المجال |
| Recharts | 2+ | المخططات والتصور (Visualization) | أصلي لـ React، قابل للتركيب (Composable)، متجاوب |
| Framer Motion | 11+ | الحركات (Animations) | توضيحي (Declarative)، دعم الإيماءات، حركات التخطيط |

## DevOps والبنية التحتية للنشر

| التكنولوجيا | الغرض | البدائل المدعومة |
| --- | --- | --- |
| SQL Server | قاعدة البيانات الأساسية | PostgreSQL, Oracle, SQLite |
| Redis | تخزين مؤقت موزع (Distributed caching) | تخزين احتياطي (Fallback) في الذاكرة |
| Azure Blob Storage | تخزين الملفات | AWS S3, MinIO, القرص المحلي |
| Docker | نشر بالحاويات (Containerization) | نشر مباشر، IIS |
| Nginx / IIS | وكيل عكسي (Reverse proxy) | Traefik, Caddy |
| GitHub Actions | مسار CI/CD | Azure DevOps, Jenkins |

## [commercial.technologyStack.multiDbTitle]

[commercial.technologyStack.multiDbContent]

| [commercial.technologyStack.tblMultiDbHeader1] | [commercial.technologyStack.tblMultiDbHeader2] | [commercial.technologyStack.tblMultiDbHeader3] |
| --- | --- | --- |
| [commercial.technologyStack.tblMultiDbR1C1] | [commercial.technologyStack.tblMultiDbR1C2] | [commercial.technologyStack.tblMultiDbR1C3] |
| [commercial.technologyStack.tblMultiDbR2C1] | [commercial.technologyStack.tblMultiDbR2C2] | [commercial.technologyStack.tblMultiDbR2C3] |
| [commercial.technologyStack.tblMultiDbR3C1] | [commercial.technologyStack.tblMultiDbR3C2] | [commercial.technologyStack.tblMultiDbR3C3] |

## قفل التبعيات الصارم

| وقت التشغيل (Runtime) | الحد الأدنى للإصدار | المُوصى به |
| --- | --- | --- |
| .NET SDK | 10.0 | 10.0+ (أحدث LTS) |
| Node.js | 20.x LTS | 22.x LTS |
| npm | 10+ | 10+ (مرفق مع Node) |
| Docker | 24+ | أحدث إصدار مستقر |
| SQL Server | 2019+ | 2022 |
| PostgreSQL | 14+ | 16+ |
| Oracle | 19c+ | 21c+ |
| Redis | 7+ | 7.2+ |

> [!TIP]
> ملاحظة معمارية: تتجنب SCRIPE عمداً أطر عمل إصدارات (Alpha) غير المستقرة. كل تقنية تم اختيارها تحظى بدعم مؤسسي هائل، مما يضمن دعمها للـ 15 عاماً القادمة.

---

## See Also

- [بنية المنصة المعمارية (Platform Architecture)](../../commercial-docs/11-platform)
- [البنية التحتية ومتطلبات النظام](../../commercial-docs/11-platform)


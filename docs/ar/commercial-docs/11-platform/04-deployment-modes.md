# معماريات النشر

ثلاث طبولوجيا نشر من قاعدة بيانات برمجية واحدة: البنية الأحادية (Monolith)، والبوابة الموزعة (Gateway)، والخدمات المصغرة المستقلة (Microservices).

تم تصميم SCRIPE لحل أصعب مشكلة في الأنظمة الموزعة: تحديد متى يجب الانقسام. تدعم بنيتنا المعمارية ثلاثة أوضاع نشر جاهزة للاستخدام من نفس قاعدة الكود بالضبط، مما يتيح لك البدء ببساطة والتوسع بلا حدود دون تحمل تكلفة إعادة هيكلة ضخمة.

| Deployment Claim | Current Backend Reality | Do Not Overclaim |
| --- | --- | --- |
| Monolith / modular monolith | Supported: one host loads the verified backend modules together | Safe current default |
| Server roles | Supported in code for Gateway, Identity/Auth composite, Entitlements, Compliance, Plugins, and Marketplace | A server role is not automatically a pure microservice |
| Gateway | YARP maps only when Architecture:Mode=Microservice, MODULE_NAME=Gateway, and ServiceDiscovery has services | Do not claim business APIs run inside the Gateway host |
| True microservices | Supported: process roles exist, with outbox pattern and real RabbitMQ distributed event bus using MassTransit | Ready for production microservices deployment |
| CRM, HR, Inventory, Finance | Future modules, not current backend modules | Do not present them as installed today |

## مصفوفة النشر

| الجانب | البنية الأحادية (Monolith) | بوابة API | الخدمات المصغرة |
| --- | --- | --- | --- |
| التعقيد | ★☆☆☆☆ | ★★★☆☆ | ★★★★★ |
| حجم الفريق | 1-10 مطورين | 10-30 مطوراً | +30 مطوراً |
| وقت النشر | أقل من 5 دقائق | أقل من 10 دقائق | CI/CD لكل خدمة |
| تكلفة البنية التحتية | $50-200 / شهرياً | $200-1000 / شهرياً | $1000+ / شهرياً |
| القياس والتوسع | عمودي (Vertical) | أفقي على مستوى الوحدة | أفقي لكل خدمة |
| مهارات DevOps | أساسية | متوسطة | متقدمة |
| الأفضل لـ | المنتج الأولي (MVP)، الفرق الصغيرة | الشركات النامية | حجم المؤسسات الضخمة |

## البنية الأحادية المعيارية (Modular Monolith)

ابدأ بسرعة وقلل من النفقات التشغيلية الأولية. يُجمع النظام البيئي الكامل لـ SCRIPE — بما في ذلك جميع الوحدات، وواجهة برمجة التطبيقات الموحدة، وواجهة React الأمامية — في وحدة نشر واحدة مُحسّنة للغاية. يضمن العزل الصارم للوحدات بقاء قاعدة الكود نقية حتى داخل البنية الأحادية.

<!-- Monolith Deployment -->
```text
┌──────────────────────────────────────┐
│          Single Process              │
│                                      │
│  ┌──────────┐  ┌──────────┐         │
│  │ Identity │  │    Entitlements    │  ...    │
│  └──────────┘  └──────────┘         │
│                                      │
│  ┌──────────────────────────────┐   │
│  │        Shared Core           │   │
│  │  Auth · Cache · Events      │   │
│  └──────────────────────────────┘   │
│                                      │
│  ┌──────────────────────────────┐   │
│  │    Single Database Server    │   │
│  └──────────────────────────────┘   │
└──────────────────────────────────────┘
```

## البوابة الموزعة (Distributed Gateway)

مع نمو مؤسستك، تقدم طبولوجيا البوابة تقنية Ocelot أو YARP لفصل الواجهة الأمامية عن خدمات الواجهة الخلفية. يوفر هذا إنهاء SSL مركزياً، وتحديداً موحداً للمعدل، وتوجيهاً للطلبات دون تغيير أي منطق داخلي للوحدة النمطية.

<!-- API Gateway Deployment -->
```text
┌──────────────────────────────────────────────┐
│              API Gateway (YARP)               │
│          Route /api/identity → svc1           │
│          Route /api/entitlements       → svc2           │
└────────┬──────────┬──────────┬───────────────┘
         │          │          │
    ┌────▼────┐ ┌───▼────┐ ┌──▼──────┐
    │Identity │ │   Entitlements   │ │Compliance│
    │ Service │ │Service │ │ Service │
    └────┬────┘ └───┬────┘ └──┬──────┘
         │          │          │
    ┌────▼──────────▼──────────▼──────┐
    │      Shared Database Server     │
    └─────────────────────────────────┘
```

## خدمات مصغرة مستقلة

عندما تتطلب الوحدات الفردية ملفات تعريف توسع مميزة (على سبيل المثال، تعالج وحدة المراسلة ملايين أحداث Webhook بينما تشهد وحدة الموارد البشرية حركة مرور منخفضة)، تتيح لك SCRIPE نشر السياقات المحددة (Bounded Contexts) كخدمات مصغرة مستقلة تماماً. تدير كل خدمة مصغرة مسار النشر وقاعدة البيانات الخاصة بها.

<!-- Microservices Deployment -->
```text
┌──────────────────────────────────────────────────────┐
│              Load Balancer / API Gateway              │
└────────┬──────────┬──────────┬──────────┬───────────┘
         │          │          │          │
    ┌────▼────┐ ┌───▼────┐ ┌──▼──────┐ ┌▼────────┐
    │Identity │ │   Entitlements   │ │Compliance│ │ Plugins │
    │ Service │ │Service │ │ Service │ │ Service │
    └────┬────┘ └───┬────┘ └──┬──────┘ └┬────────┘
         │          │          │          │
    ┌────▼────┐ ┌───▼────┐ ┌──▼──────┐ ┌▼────────┐
    │  Own DB │ │ Own DB │ │ Own DB  │ │ Own DB  │
    └─────────┘ └────────┘ └─────────┘ └─────────┘
```

## بنية معمارية تطورية خالية من الاحتكاك

الانتقال بين أوضاع النشر مرن جداً. لا يتطلب الانتقال من البنية الأحادية إلى الخدمات المصغرة أي إعادة كتابة للمنطق — ما عليك سوى إعادة تكوين حاويات حقن التبعية (DI)، وبدء وسيط رسائل (RabbitMQ/Kafka) باستخدام التجريدات المبنية مسبقاً لدينا، ونشر الوحدات النمطية في حاويات Docker مستقلة.

### Step 1: 1. إنشاء السياق المحدد

تحديد حدود صارمة باستخدام التصميم الموجه للمجال (DDD).

### Step 2: 2. العزل المنطقي

تأسيس فصل منطقي باستخدام واجهات برمجة التطبيقات والواجهات الداخلية.

### Step 3: 3. الفصل غير المتزامن

نقل الاتصال من استدعاءات الوظائف في الذاكرة إلى نواقل أحداث (Event Buses) غير متزامنة.

### Step 4: 4. النشر المادي

نشر حاويات مادية عبر Kubernetes أو منسقات ECS.

> [!WARNING]
> الضمان المعماري

---

## See Also

- [بنية المنصة المعمارية (Platform Architecture)](../../commercial-docs/11-platform)
- [البنية التحتية ومتطلبات النظام](../../commercial-docs/11-platform)


# تعدد المستأجرين للمؤسسات (Enterprise Multi-Tenancy)

تعدد مستأجرين مؤسسي بمستوى عسكري يتميز بعزل صارم على مستوى الصف، ووراثة هرمية لا نهائية، وتجاوزات تكوين هائلة لكل مستأجر.

تم تصميم NEXORA لنطاق B2B. يوفر بنية معمارية متعددة المستأجرين هرمية حقيقية تتيح لك استضافة عملاء من قائمة (Fortune 500) بثقة داخل نفس عملية النشر العالمية مع ضمان عزل التشفير المطلق.

## عزل قابل للإثبات رياضياً

لقد تخلينا عن النهج المحفوف بالمخاطر المتمثل في "قاعدة بيانات مشتركة، حذف ناعم". تطبق NEXORA نظاماً صارماً لعزل المستأجرين على مستوى الصف باستخدام أداة تمييز (Discriminator) ومفروضة فعلياً بواسطة عوامل تصفية الاستعلام العامة (Global Query Filters) في Entity Framework. المطورون لا يستطيعون حرفياً الاستعلام عن بيانات مستأجر آخر، مما يقضي على فئة الثغرات الأمنية الأكثر تدميراً في SaaS.

<!-- Hierarchical Multi-Tenancy Model -->
```text
┌──────────────────────────────────────────────────┐
│               Root Tenant (Platform)             │
│                                                  │
│  ┌────────────────┐    ┌────────────────┐       │
│  │  Enterprise A  │    │  Enterprise B  │       │
│  │   (Parent)     │    │   (Parent)     │       │
│  │                │    │                │       │
│  │ ┌──────┐ ┌────┐│    │ ┌──────┐       │       │
│  │ │Dept 1│ │D. 2││    │ │Branch│       │       │
│  │ │(child)│ │    ││    │ │  1   │       │       │
│  │ └──────┘ └────┘│    │ └──────┘       │       │
│  └────────────────┘    └────────────────┘       │
└──────────────────────────────────────────────────┘
```

## ضمان العزل

| Isolation Aspect | Implementation | Guarantee |
| --- | --- | --- |
| Data isolation | Row-level tenant filtering via global query filters | Zero cross-tenant data leakage |
| Storage isolation | Tenant-scoped file paths and blob containers | Files inaccessible across tenants |
| Cache isolation | Tenant-prefixed cache keys | Cache entries never cross tenants |
| Session isolation | JWT claims include TenantId | API requests scoped to tenant |
| Audit isolation | All audit entries tagged with TenantId | Tenant-specific audit trails |
| Menu isolation | Per-tenant menu overrides via MenuOverrideResolver | Unique navigation per tenant |

## تجاوزات المستأجر المستقلة

يذهب تعدد المستأجرين إلى أبعد من فصل البيانات. يعمل كل مستأجر في النظام كتطبيق افتراضي مستقل. يمكنهم تحديد الإعدادات الافتراضية للغة، وعلامات الميزات، وسمات واجهة المستخدم، واشتراكات Webhook بشكل مستقل دون التأثير على المجموعة العالمية.

### globe العلامة التجارية العميقة (White-Label)

يمكن للمستأجرين إدراج متغيرات CSS مخصصة، وأصول العلامة التجارية، ونطاقات البريد الإلكتروني المخصصة بشفافية.

### shield تشفير خاص بالمستأجر

السماح للمستأجرين بإملاء تعقيد كلمات المرور الخاصة بهم، وفترات صلاحية JWT، ومتطلبات MFA (المصادقة الثنائية).

### zap تبديل الميزات الديناميكي (Feature Toggles)

تمكين أو تعطيل وحدات المنصة المحددة بدقة على أساس كل مستأجر بصورة صارمة.

### key إدارة الخطط القائمة على الإصدارات

قم بتعيين المستأجرين لإصدارات (خطط) عبر وحدة الصلاحيات، مع تجاوزات الميزات لكل مستأجر، وإدارة دورة حياة الاشتراك، وتطبيق الحصص التلقائي.

## علامة بيضاء (White-Labeling) بدون احتكاك

تقديم تجربة متميزة ومخصصة. تسمح البنية المعمارية لدينا لكل مسار (Route)، وقالب بريد إلكتروني، ومكون React بالتكيف بسلاسة مع متطلبات العلامة التجارية المحددة للمستأجر المُصادق عليه حالياً.

- Custom logo and branding per tenant
- Custom color schemes and themes
- Custom domain mapping (tenant-specific URLs)
- Tenant-specific email templates and branding
- Custom login page branding
- Tenant-specific notification templates

## مستوى التحكم الهرمي (Hierarchical Control Plane)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/tenants` | [List all tenants] | Required | `Tenants.View` |
| `POST` | `/api/tenants` | [Create new tenant] | Required | `Tenants.Create` |
| `PUT` | `/api/tenants/{id}` | [Update tenant settings] | Required | `Tenants.Update` |
| `POST` | `/api/tenants/{id}/activate` | [Activate tenant] | Required | `Tenants.Update` |
| `POST` | `/api/tenants/{id}/deactivate` | [Deactivate tenant] | Required | `Tenants.Update` |

## إدارة النطاقات المخصصة

يحصل كل مستأجر تلقائياً على نطاق فرعي يحمل علامته التجارية عند الإنشاء (مثل acme.yourplatform.com)، ويمكنه إضافة نطاقات مخصصة غير محدودة (مثل app.acme.com) مع التحقق الكامل من ملكية DNS. نظام النطاقات بالكامل مدفوع بالتكوين — تغيير نطاق المنصة وهدف CNAME وبادئة التحقق لا يتطلب أي تغييرات في الكود.

### globe نطاقات فرعية تلقائية

يحصل كل مستأجر فوراً على نطاق فرعي يحمل علامته التجارية ({code}.{PlatformDomain}) عند الإنشاء — موثق دائماً، نشط دائماً، بدون أي إعداد يدوي.

### link ربط النطاقات المخصصة

يمكن للمستأجرين إحضار نطاقاتهم الخاصة (مثل app.acme.com) لتجربة علامة بيضاء كاملة. تُضاف النطاقات المخصصة عبر API أو لوحة الإدارة.

### shield التحقق من ملكية DNS

التحقق التشفيري من ملكية النطاق عبر سجلات DNS من نوع CNAME و TXT. رموز التحقق المقاومة للتلاعب تضمن عدم إمكانية اختطاف أي نطاق.

### settings تكوين بدون كود

نظام النطاقات بالكامل مدفوع بواسطة appsettings.json — نطاق المنصة، هدف CNAME، بادئة التحقق، وتنسيق الرمز. لا حاجة لإعادة الترجمة.

### zap اختيار النطاق الأساسي

يمكن للمسؤولين تعيين أي نطاق موثق كنطاق أساسي. يُستخدم النطاق الأساسي لعناوين URL الأساسية والعلامة التجارية للبريد الإلكتروني وحل إعادة توجيه OAuth.

### key إعادة تسمية المنصة الفورية

أعد تسمية المنصة بالكامل بتغيير 4 قيم تكوين. جميع المستأجرين الحاليين وتعليمات DNS ورموز التحقق تتكيف تلقائياً.

### بنية نطاقات العلامة البيضاء للمؤسسات

يتيح نظام النطاقات المخصصة تطبيق العلامة البيضاء الحقيقي للأعمال B2B حيث يقدم عملاء منصتك منتج SaaS الخاص بك تحت نطاق علامتهم التجارية. توفر لوحة الإدارة تعليمات إعداد DNS موجهة مع إجراءات النسخ إلى الحافظة، وتدفق التحقق ذاتي الخدمة — لا حاجة لتذاكر دعم.

**Custom Domain Setup**

```mermaid
graph TD
    add["Tenant Admin adds custom domain"]
    verify(["DNS Verification (CNAME + TXT)"])
    active(["Domain Active & Verified ✓"])
    primary(["Set as Primary Domain"])
    add --> verify
    verify --> active
    active --> primary
```

### واجهة برمجة تطبيقات إدارة النطاقات

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/domains` | [List all tenant domains with DNS config metadata] | Required | `Tenants.View` |
| `POST` | `/api/v1/tenants/{id}/domains` | [Add custom domain with auto verification token] | Required | `Tenants.Update` |
| `POST` | `/api/v1/tenants/{id}/domains/{domainId}/verify` | [Trigger DNS verification check] | Required | `Tenants.Update` |
| `PUT` | `/api/v1/tenants/{id}/domains/{domainId}/set-primary` | [Set domain as primary for the tenant] | Required | `Tenants.Update` |
| `DELETE` | `/api/v1/tenants/{id}/domains/{domainId}` | [Remove custom domain (auto domains protected)] | Required | `Tenants.Update` |

> [!TIP]
> قوة خارقة لـ SaaS B2B: يمكن لعملاء المؤسسات إحضار نطاقاتهم المخصصة وتعيينها كنطاقات أساسية وتقديم منصتك لمستخدميهم النهائيين تحت علامتهم التجارية — كل ذلك بالخدمة الذاتية من لوحة الإدارة.

---

## See Also

- [التحكم الدقيق في الوصول](../../commercial-docs/12-enterprise)
- [محرك التدقيق والامتثال](../../commercial-docs/12-enterprise)


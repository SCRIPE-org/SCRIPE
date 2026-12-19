# أدوات حتمية فائقة القوة

ضاعف إنتاجية الهندسة بشكل كبير. تقضي أداة SCRIPE CLI الخاصة بنا على احتكاك البنية المعمارية من خلال توليد طبولوجيا البنية النظيفة بدقة عند الطلب.

SCRIPE ليست مجرد إطار عمل للتطبيقات؛ بل هي مُضاعِف قدرات للمطورين على نطاق صناعي. تعمل أداة CLI المخصصة ومتعددة المنصات لدينا على إلغاء الأكواد النمطية (Boilerplate) بشكل دائم. من خلال ربط التبعيات المعقدة متعددة الطبقات بشكل فوري، ينتقل المهندسون فوراً من عمليات الربط المملة إلى تسليم ميزات الأعمال بقوة.

## المعجم التوليدي

| صيغة التنفيذ | مفهوم المؤسسة | مثال على الأمر |
| --- | --- | --- |
| Module | بناء سياق محدد (Bounded Context) كامل من البداية إلى النهاية بشكل فوري. | pnpm run cli module new HR |
| Entity | توليد كيانات (DDD Entities) وتكوينات سليمة برمجياً. | pnpm run cli entity new HR Employee |
| Command | إنشاء معالجات تغييرات (Create/Update/Delete) معزولة بنمط CQRS. | pnpm run cli command new HR CreateEmployee |
| Query | هندسة معالجات بحث CQRS محسنة للقراءة بشفافية. | pnpm run cli query new HR GetEmployees |
| Migration | تجميع ترحيلات قواعد البيانات المجردة (Migrations) عبر مزودين مختلفين بشكل مستقل. | pnpm run cli db migrations add HR Initial |
| Dev | تنفيذ البنية التحتية المصغرة والمحلية بالكامل عبر الحاويات. | pnpm run dev |

## محرك البناء الهيكلي الحتمي

القضاء على التدهور المعماري من المصدر. تنفذ أداة SCRIPE CLI بشكل حتمي عمليات بناء هيكلي معقدة ومتكاملة — بدايةً من تجميع كيانات Entity Framework المعزولة وصولاً إلى متاجر Vite + TanStack Router Zustand المكتوبة بدقة — في توافق مادي مطلق مع المبادئ الأولية الصارمة للتصميم المعماري النظيف.

### Step 1: 1. تحديد هدف النطاق

تزويد CLI بشكل صارم باسم السياق المحدد (Bounded Context). ستقوم فوراً بحساب الطبولوجيا الهيكلية متعددة الطبقات المطلوبة لاستضافة الميزة الجديدة.

### Step 2: 2. مرحلة تنفيذ Handlebars

يقيّم المحرك بشكل متسلسل 66 تخطيطاً مدمجاً لـ Handlebars. يقوم بتحليل مساحات الأسماء، وارتباطات الكيانات، وهياكل شجرة مكونات React ديناميكياً دون تدخل بشري.

### Step 3: 3. ربط التبعيات المطلق

يتم تسجيل كل مستودع C# ومخطط TypeScript Zod تم إنشاؤه بشكل مستقل داخل حاويات حقن التبعية (DI) العامة، مما يقضي تماماً على الانحراف في التكوين واستثناءات (NullReference) أثناء وقت التشغيل.

### Step 4: 4. الجاهزية الفورية للنشر

في غضون 0.8 ثانية، ينتهي CLI من العمل. أصبح السياق المحدد مكتملاً، ومُجَمَّعاً، ومؤمناً بنشاط. يمكن لمهندسيك البدء فوراً في كتابة منطق الأعمال الخام.

<!-- Continuous Deterministic Delivery (CDD) -->
```bash
$ pnpm run cli module new EnterpriseBilling

[SYS] Booting Deterministic Scaffolding Engine...
[SYS] Compiling 111 Handlebars Execution Matrices (@scripe/codegen)...

✓ Created Domain Layer [EnterpriseBilling.Domain]
  → Aggregates/BillingAccount.cs
  → ValueObjects/Currency.cs
  → Events/InvoiceGeneratedDomainEvent.cs
  
✓ Created Application Layer [EnterpriseBilling.Application]
  → Commands/GenerateInvoice/GenerateInvoiceCommand.cs
  → Commands/GenerateInvoice/GenerateInvoiceValidator.cs (FluentValidation)
  → Queries/GetAccountLedger/GetAccountLedgerQuery.cs
  
✓ Created Infrastructure Layer [EnterpriseBilling.Infrastructure]
  → Persistence/BillingAccountConfiguration.cs (EF Core)
  → Persistence/BillingAccountRepository.cs
  → Security/BillingPermissionSeeder.cs (RBAC Injection)

✓ Created Presentation Layer [EnterpriseBilling.Presentation]
  → Controllers/BillingController.cs (JWT Secured)
  
✓ Created Vite + TanStack Router Frontend [EnterpriseBilling.UI]
  → domain/entities/BillingAccount.ts (Zod Schema)
  → presentation/viewmodels/useBillingViewModel.ts (TanStack Query)
  → presentation/views/BillingDashboardView.tsx (Tailwind UI)
  
[VERIFY] Mathematical Clean Architecture Conformance: PASSED
[READY] Successfully generated 18 immutable artifacts in 0.8s.
```

## كمال معماري مثبت

| الحدود المعمارية | الطبولوجيا المولدة | القطع الأثرية الوظيفية المضمنة |
| --- | --- | --- |
| محرك النطاق (Domain) | ملفان أساسيان | فئة كيان غنية، واجهة مواصفات مستودع (Repository) محايدة. |
| مسار التطبيق (Application) | 4 ملفات للمسار | أمر الإنشاء + المعالج، استعلام القائمة + المعالج، تحقق صارم من الصحة (Fluent Validation). |
| طبقة البنية التحتية (Infrastructure) | 4 ملفات ملموسة | تنفيذ المستودع، تعيينات EF Core، حلول حقن التبعية (DI)، وبذر الصلاحيات. |
| واجهة العرض (Presentation) | 5 ملفات معيارية | مخطط Zod، تكامل TanStack Query، العرض (View)، منسق ViewModel، وسجل حقن التبعية. |
| توجيه الاتصال | نقطة إدخال واحدة | تخطيط TanStack Router وموصل البيانات الديناميكي. |

## قابلية توسيع القوالب غير المقيدة

ترفض SCRIPE بشكل قاطع قيود التوليد الصارمة. يتم تشغيل المخطط الداخلي بالكامل بواسطة 66 قالب Handlebars قابلة للتكوين بعمق، مما يتيح لكبار المهندسين تجاوز سلوك العرض على مستوى دقيق. كل بايت يتم إنشاؤه يخضع لسيطرتك الكاملة.

- 66 ملف Handlebars مستقلاً تملي التخطيطات النحوية الدقيقة.
- يفرض البنية النظيفة رياضياً، ويقضي فعلياً على انحراف المطورين.
- يلغي العبء المعرفي لكتابة الأكواد النمطية (Boilerplate) بالكامل.
- يتم حقن نقاط النهاية REST بتشفير صارم يعتمد على الوحدة فوراً.
- تحكم دقيق عبر مخططات scripe.config.json الصارمة.

---

## See Also

- [البنية النظيفة (Clean Architecture)](../../commercial-docs/25-developer)
- [تصميم وبنية واجهة برمجة التطبيقات](../../commercial-docs/25-developer)


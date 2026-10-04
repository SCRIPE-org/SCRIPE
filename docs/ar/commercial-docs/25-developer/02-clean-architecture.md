# البنية النظيفة (Clean Architecture)

استكشاف عميق للتبعيات المعزولة رياضياً، وأساسيات التصميم الموجه للمجال (DDD)، وأنماط SOLID التي تشغل محرك SCRIPE الأساسي.

قم بتحويل فوضى التبعيات إلى وضوح تنظيمي عميق. يمنع تنفيذ البنية النظيفة في SCRIPE مادياً التدهور الهيكلي، ويضمن بقاء الكود البرمجي الأصلي نقياً وقابلاً للقراءة وقابلاً للتوسع بشكل غير محدود على مدار عقود من التطوير المستمر.

## التقسيم المعماري الصارم للطبقات

| الطبقة | المسؤولية | التبعيات |
| --- | --- | --- |
| النطاق (Domain) | الكيانات، كائنات القيمة، أحداث النطاق، المواصفات | لا شيء (C# نقية) |
| التطبيق (Application) | الأوامر، الاستعلامات، أدوات التحقق، السلوكيات | النطاق فقط |
| البنية التحتية (Infrastructure) | المستودعات، EF Core، الخدمات الخارجية | النطاق + التطبيق |
| العرض (Presentation) | المتحكمات (Controllers)، البرمجيات الوسيطة، نقاط نهاية API | التطبيق |

## عمليات CQRS عالية الأداء

تحطيم اختناقات المعاملات (Transactional bottlenecks). من خلال فصل مسؤوليات الأوامر (الكتابة) والاستعلامات (القراءة) عبر مسار SCRIPE mediator، تتيح لك SCRIPE القياس المستقل والتخزين المؤقت وتحسين تدفقات إدخال البيانات الضخمة دون التأثير على سرعة استجابة القراءة (أقل من ثانية).

| المكون | الغرض | مثال |
| --- | --- | --- |
| الأمر (Command) | عملية كتابة (إنشاء، تحديث، حذف) | CreateUserCommand |
| الاستعلام (Query) | عملية قراءة (قائمة، تفاصيل، بحث) | GetUsersQuery |
| المعالج (Handler) | تنفيذ منطق الأعمال | CreateUserCommandHandler |
| أداة التحقق (Validator) | التحقق من صحة المدخلات (FluentValidation) | CreateUserValidator |
| السلوك (Behavior) | العمليات المشتركة (تسجيل، تحقق، تخزين مؤقت) | ValidationBehavior<T> |

## تصميم SOLID مثبت رياضياً

### layers المسؤولية الفردية

كل فئة تنسق عملية واحدة بالضبط، مما يقضي على الفئات الضخمة (God-classes) وتضارب الدمج بشكل دائم.

### zap مبدأ الفتح/الإغلاق

حقن ميزات مؤسسية جديدة باستمرار عبر الواجهات (Interfaces) دون تعديل المحرك الأساسي المُختبر في بيئات العمل.

### shield عكس التبعية (Dependency Inversion)

السياسة عالية المستوى تملي التفاصيل منخفضة المستوى. تخدم البنية التحتية نطاق الأعمال، وليس العكس.

### building فصل الواجهات (Interface Segregation)

عقود شديدة التركيز تضمن أن المكونات تعتمد فقط على الأساليب (Methods) الدقيقة التي تتطلبها للعمل.

## التكافؤ في التصميم الموجه للمجال (DDD)

سد الفجوة بين التنفيذ التقني واستراتيجية الأعمال. تضمن أساسيات DDD القوية لدينا — الكيانات الغنية (Rich Entities)، وكائنات القيمة (Value Objects)، وأحداث النطاق (Domain Events) — أن تعكس قاعدة التعليمات البرمجية الخاصة بك الواقع التشغيلي المعقد لمؤسستك، مما يجعل النظام مفهوماً فوراً لخبراء المجال والمهندسين على حد سواء.

## الحتمية في الواجهة الأمامية عبر SOLID

توسع SCRIPE الانضباط في الواجهة الخلفية (Backend) مباشرة في نظام React البيئي. من خلال الفصل الصارم بين العروض (Views) عديمة الحالة وسريعة التكرار، وبين نماذج العروض (ViewModels) الثقيلة بالمنطق، نضمن إمكانية التنبؤ المطلقة لواجهة المستخدم ونقضي بشكل دائم على سلوكيات العرض غير المنتظمة.

<!-- SOLID View/ViewModel Pattern -->
```typescript
// View — Pure UI (~60 lines, zero logic)
/**
 * Presentation UI component rendering the employee list view.
 * Arranges layout boundaries and accessibility targets (WCAG, tab index) using the core design library (@core/ui/*).
 */
export function EmployeeListView() {
  const vm = useEmployeeListViewModel();
  return (
    <div>
      <FilterSection {...vm.filters} />
      <StatisticsSection {...vm.statistics} />
      <GenericCrudView crud={vm.table} columns={vm.columns} />
    </div>
  );
}

// ViewModel — All Logic (composing section ViewModels)
/**
 * React hook/ViewModel orchestrating state and data flows for employee list view model.
 * Handles active states updates, form fields validations, and browser navigation controllers.
 */
export function useEmployeeListViewModel() {
  const filters = useFilterViewModel();
  const statistics = useStatisticsViewModel();
  const table = useCrudViewModel(config);
  const columns = [...]; // Defined here, not in View
  return { filters, statistics, table, columns };
}
```

## العائد الاستثماري (ROI) الهائل للتصميم النظيف

| الفائدة | الأثر |
| --- | --- |
| قابلية الاختبار | كل طبقة قابلة للاختبار بمعزل، يمكن تحقيق تغطية تصل إلى +80% |
| قابلية الصيانة | لا تمتد التغييرات في إحدى الطبقات إلى الطبقات الأخرى |
| قابلية التوسع | سهولة استخراج الوحدات النمطية إلى خدمات مصغرة |
| إعداد الموظفين الجدد (Onboarding) | يفهم المطورون الجدد الهيكل على الفور |
| المرونة | تبديل قاعدة البيانات، أو إطار العمل، أو واجهة المستخدم بشكل مستقل |

---

## See Also

- [أدوات حتمية فائقة القوة](../../commercial-docs/25-developer)
- [تصميم وبنية واجهة برمجة التطبيقات](../../commercial-docs/25-developer)


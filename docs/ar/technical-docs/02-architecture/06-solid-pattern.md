# مبدأ SOLID: الـ View والـ ViewModel

سيناريوهات أنواع الصفحات: قوائم CRUD، لوحات التحكم، الملفات الشخصية، الإعدادات، النماذج المتعددة الخطوات، وبناة التقارير.

يعد نمط SOLID للـ View/ViewModel إلزامياً لجميع الصفحات في src/modules/. يغطي هذا الدليل 7 سيناريوهات لأنواع الصفحات بهياكل الدلائل الدقيقة، وأنماط ViewModel، وأمثلة على التعليمات البرمجية.

## تطبيق مبادئ SOLID

| Principle | Meaning | Application |
| --- | --- | --- |
| S — Single Responsibility | One reason to change | Each ViewModel handles ONE concern (stats, filters, table) |
| O — Open/Closed | Open for extension, closed for modification | Base hooks extended via composition, never modified |
| L — Liskov Substitution | Subtypes must be substitutable | All ViewModels return consistent typed interfaces |
| I — Interface Segregation | No client forced to depend on unused interfaces | Components receive only the props they need |
| D — Dependency Inversion | Depend on abstractions | Views depend on ViewModel hook interfaces, not implementations |

## سيناريوهات أنواع الصفحات

اختر السيناريو الذي يتوافق مع نوع صفحتك. يوفر كل منها هيكلاً مجرباً ومختبراً يضمن التناسق عبر التطبيق بأكمله.

### السيناريو 1: صفحة قائمة CRUD

تُستخدم لإدارة مجموعات الكيانات (المستخدمين، المنتجات، الطلبات). يقوم المنسق (Orchestrator) بتجميع ViewModels الخاصة بالإحصائيات، الفلاتر، والجدول.

<!-- CRUD List Page Structure -->
```text
user-management/src/presentation/
├── views/
│   └── UserManagementView.tsx      # ~200 lines max, pure composition
├── viewmodels/
│   ├── useUserManagementViewModel.ts    # Orchestrator
│   ├── useStatisticsViewModel.ts        # Stats logic
│   ├── useFilterViewModel.ts            # Filter state
│   └── useBlockUserAction.ts            # Row action
└── components/
    ├── StatisticsSection.tsx       # Stats UI
    └── FilterSection.tsx           # Filter UI
```

### السيناريو 2: لوحة التحكم / التحليلات

تُستخدم لمؤشرات الأداء الرئيسية، الرسوم البيانية، والمقاييس. يحصل كل قسم أو رسم بياني على ViewModel الخاص به مع اختيار الفترة وتحويل البيانات.

<!-- Dashboard Page Structure -->
```text
dashboard/src/presentation/
├── views/
│   └── DashboardView.tsx           # ~200 lines max
├── viewmodels/
│   ├── useDashboardViewModel.ts    # Orchestrator
│   ├── useKPIViewModel.ts          # KPI cards
│   ├── useChartViewModel.ts        # Chart data + period
│   └── useRecentActivityViewModel.ts
└── components/
    ├── KPICards.tsx
    ├── SalesChart.tsx
    └── RecentActivityTable.tsx
```

### السيناريو 3: صفحة التفاصيل / الملف الشخصي

تُستخدم لعرض كيان واحد بعلامات تبويب وأقسام. يقوم المنسق بجلب الكيان الرئيسي وتجميع ViewModels لعلامات التبويب.

<!-- Profile Orchestrator ViewModel -->
<!-- highlight lines: 9, 10, 11 -->
```typescript
export function useUserProfileViewModel(userId: string) {
  const [activeTab, setActiveTab] = useState("activity");

  const { data: user, isLoading, error } = useQuery({
    queryKey: ["user", userId],
    queryFn: () => userRepository.getById(userId),
  });

  const header = useProfileHeaderViewModel(user);
  const activity = useActivityTabViewModel(userId);
  const settings = useSettingsTabViewModel(userId);

  return {
    user, isLoading, error,
    activeTab, setActiveTab,
    tabs: [
      { id: "activity", label: t("profile.tabs.activity") },
      { id: "settings", label: t("profile.tabs.settings") },
    ],
    header, activity, settings,
  };
}
```

### السيناريو 4: صفحة الإعدادات

تُستخدم لعدة أقسام نماذج يمكن حفظها بشكل مستقل. يحصل كل قسم على ViewModel الخاص به لإدارة حالة النموذج وعملية الحفظ.

### السيناريو 5: النموذج المتعدد الخطوات (Wizard)

يُستخدم للتدفقات المعقدة متعددة الخطوات. ينسق الـ ViewModel للـ Wizard التنقل بين الخطوات، بوابات التحقق، والتقديم المدمج.

<!-- Wizard ViewModel Pattern -->
<!-- highlight lines: 5, 6, 7, 9 -->
```typescript
export function useOnboardingViewModel() {
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 3;

  const step1 = useStep1ViewModel();
  const step2 = useStep2ViewModel();
  const step3 = useStep3ViewModel();

  const canGoNext = useMemo(() => {
    if (currentStep === 1) return step1.form.formState.isValid;
    if (currentStep === 2) return step2.form.formState.isValid;
    return true;
  }, [currentStep, step1, step2]);

  const { mutate: submitAll, isPending: isSubmitting } = useMutation({
    mutationFn: async () => {
      const combined = {
        ...step1.form.getValues(),
        ...step2.form.getValues(),
        ...step3.form.getValues(),
      };
      return onboardingRepository.complete(combined);
    },
  });

  return {
    currentStep, totalSteps,
    canGoNext, canGoPrev: currentStep > 1,
    goNext: () => setCurrentStep(s => Math.min(s + 1, totalSteps)),
    goPrev: () => setCurrentStep(s => Math.max(s - 1, 1)),
    step1, step2, step3,
    isSubmitting, submitAll,
  };
}
```

## القواعد الذهبية

1. Views are pure UI — No state, no logic, no mutations
2. ViewModels handle ALL logic — State, mutations, computed values
3. One ViewModel per concern — Statistics, Filters, Table = separate hooks
4. Orchestrator composes — Main ViewModel composes section ViewModels
5. Columns defined in ViewModel — Not in View or Component
6. Max ~200 lines per View — If longer, extract section components
7. No JSX in ViewModels — ViewModels return data, not UI

> [!WARNING]
> نمط سيء (Anti-pattern): وضع useState أو useEffect أو useQuery مباشرة داخل مكون View. يجب أن تعيش جميع الحالات والمنطق في ViewModels. مكونات المشهد (Views) مخصصة فقط لتكوين واجهة المستخدم.

---

## See Also

- [بنية الواجهة الأمامية](../../technical-docs/02-architecture)
- [إدارة الحالة (State Management)](../../technical-docs/02-architecture)


# Паттерн SOLID View/ViewModel

Сценарии типов страниц: CRUD-списки, дашборды, профили, настройки, мастера (wizards) и генераторы отчетов.

Паттерн SOLID View/ViewModel обязателен для всех страниц в src/modules/. В этом руководстве рассматриваются 7 сценариев типов страниц с их точной структурой каталогов, паттернами ViewModel и примерами кода.

## Применение принципов SOLID

| Principle | Meaning | Application |
| --- | --- | --- |
| S — Single Responsibility | One reason to change | Each ViewModel handles ONE concern (stats, filters, table) |
| O — Open/Closed | Open for extension, closed for modification | Base hooks extended via composition, never modified |
| L — Liskov Substitution | Subtypes must be substitutable | All ViewModels return consistent typed interfaces |
| I — Interface Segregation | No client forced to depend on unused interfaces | Components receive only the props they need |
| D — Dependency Inversion | Depend on abstractions | Views depend on ViewModel hook interfaces, not implementations |

## Сценарии типов страниц

Выберите сценарий, который соответствует вашему типу страницы. Каждый из них предлагает проверенную структуру, обеспечивающую согласованность во всем приложении.

### Сценарий 1: Страница CRUD-списка

Используется для управления коллекциями сущностей (пользователи, продукты, заказы). Оркестратор объединяет ViewModels статистики, фильтров и таблицы.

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

### Сценарий 2: Дашборд / Аналитика

Используется для KPI, графиков и метрик. Каждая секция диаграммы или карточки получает свою собственную ViewModel с выбором периода и преобразованием данных.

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

### Сценарий 3: Страница деталей / Профиль

Используется для просмотра одной сущности с вкладками и разделами. Оркестратор загружает основную сущность и компонует ViewModels вкладок.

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

### Сценарий 4: Страница настроек

Используется для нескольких разделов форм, сохраняемых независимо. Каждая секция настроек получает свою собственную ViewModel с состоянием формы и мутацией сохранения.

### Сценарий 5: Мастер (Wizard) / Многошаговая форма

Используется для сложных многошаговых процессов, таких как онбординг или оформление заказа. ViewModel мастера координирует навигацию по шагам, валидацию и совместную отправку данных.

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

## Золотые правила

1. Views are pure UI — No state, no logic, no mutations
2. ViewModels handle ALL logic — State, mutations, computed values
3. One ViewModel per concern — Statistics, Filters, Table = separate hooks
4. Orchestrator composes — Main ViewModel composes section ViewModels
5. Columns defined in ViewModel — Not in View or Component
6. Max ~200 lines per View — If longer, extract section components
7. No JSX in ViewModels — ViewModels return data, not UI

> [!WARNING]
> Анти-паттерн: размещение useState, useEffect или useQuery непосредственно в компоненте View. ВСЕ состояния и логика должны жить во ViewModels. Views предназначены только для чистой композиции UI.

---

## See Also

- [Архитектура фронтенда](../../technical-docs/02-architecture)
- [Управление состоянием (State Management)](../../technical-docs/02-architecture)


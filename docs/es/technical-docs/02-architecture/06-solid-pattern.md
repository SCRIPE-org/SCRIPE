# SOLID View/ViewModel

Escenarios de tipos de página: Listas CRUD, paneles (dashboards), perfiles, ajustes, asistentes (wizards) y constructores de reportes.

El patrón SOLID View/ViewModel es obligatorio para todas las páginas en src/modules/. Esta guía cubre 7 escenarios de tipos de página con sus estructuras de directorios exactas, patrones de ViewModel y ejemplos de código.

## Principios SOLID Aplicados

| Principle | Meaning | Application |
| --- | --- | --- |
| S — Single Responsibility | One reason to change | Each ViewModel handles ONE concern (stats, filters, table) |
| O — Open/Closed | Open for extension, closed for modification | Base hooks extended via composition, never modified |
| L — Liskov Substitution | Subtypes must be substitutable | All ViewModels return consistent typed interfaces |
| I — Interface Segregation | No client forced to depend on unused interfaces | Components receive only the props they need |
| D — Dependency Inversion | Depend on abstractions | Views depend on ViewModel hook interfaces, not implementations |

## Escenarios de Tipos de Página

Elige el escenario que coincida con tu tipo de página. Cada uno proporciona una estructura probada que garantiza consistencia en toda la aplicación.

### Escenario 1: Página de Lista CRUD

Usado para gestionar colecciones de entidades (Usuarios, Productos, Pedidos). El orquestador compone los ViewModels de estadísticas, filtros y la tabla.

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

### Escenario 2: Dashboard / Analítica

Usado para KPIs, gráficos y métricas. Cada sección de gráfico o tarjeta tiene su propio ViewModel con selección de período y transformación de datos.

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

### Escenario 3: Página de Detalle / Perfil

Usado para ver una sola entidad con pestañas y secciones. El orquestador obtiene la entidad principal y compone los ViewModels de las pestañas.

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

### Escenario 4: Página de Configuración

Usado para múltiples secciones de formulario que se guardan independientemente. Cada sección tiene su propio ViewModel con el estado del formulario y la mutación de guardado.

### Escenario 5: Asistente (Wizard) / Formulario Multipaso

Usado para flujos complejos de varios pasos como el onboarding o checkout. El ViewModel del wizard coordina la navegación de los pasos, las validaciones y el envío combinado.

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

## Reglas de Oro

1. Views are pure UI — No state, no logic, no mutations
2. ViewModels handle ALL logic — State, mutations, computed values
3. One ViewModel per concern — Statistics, Filters, Table = separate hooks
4. Orchestrator composes — Main ViewModel composes section ViewModels
5. Columns defined in ViewModel — Not in View or Component
6. Max ~200 lines per View — If longer, extract section components
7. No JSX in ViewModels — ViewModels return data, not UI

> [!WARNING]
> Anti-patrón: Poner useState, useEffect o useQuery directamente en un componente Vista. TODO el estado y la lógica deben vivir en los ViewModels. Las Vistas son solo para la composición pura de la UI.

---

## See Also

- [Arquitectura del Frontend](../../technical-docs/02-architecture)
- [Gestión de Estado (State Management)](../../technical-docs/02-architecture)


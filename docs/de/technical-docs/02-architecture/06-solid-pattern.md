# SOLID View/ViewModel

Seitentyp-Szenarien: CRUD-Listen, Dashboards, Profile, Einstellungen, Wizards und Berichts-Generatoren.

Das SOLID View/ViewModel-Muster ist für alle Seiten in src/modules/ obligatorisch. Dieser Leitfaden behandelt 7 Seitentyp-Szenarien mit ihren genauen Verzeichnisstrukturen, ViewModel-Mustern und Codebeispielen.

## Angewandte SOLID-Prinzipien

| Principle | Meaning | Application |
| --- | --- | --- |
| S — Single Responsibility | One reason to change | Each ViewModel handles ONE concern (stats, filters, table) |
| O — Open/Closed | Open for extension, closed for modification | Base hooks extended via composition, never modified |
| L — Liskov Substitution | Subtypes must be substitutable | All ViewModels return consistent typed interfaces |
| I — Interface Segregation | No client forced to depend on unused interfaces | Components receive only the props they need |
| D — Dependency Inversion | Depend on abstractions | Views depend on ViewModel hook interfaces, not implementations |

## Seitentyp-Szenarien

Wählen Sie das Szenario, das zu Ihrem Seitentyp passt. Jedes bietet eine bewährte Struktur, die Konsistenz in der gesamten Anwendung gewährleistet.

### Szenario 1: CRUD-Listenseite

Verwendung für die Verwaltung von Entitätssammlungen (Benutzer, Produkte, Bestellungen). Der Orchestrator setzt sich aus ViewModels für Statistiken, Filter und Tabelle zusammen.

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

### Szenario 2: Dashboard / Analytics

Verwendung für KPIs, Diagramme und Metriken. Jeder Diagramm- oder Kartenbereich erhält ein eigenes ViewModel mit Zeitraumauswahl und Datentransformation.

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

### Szenario 3: Detail- / Profilseite

Verwendung für die Anzeige einer einzelnen Entität mit Tabs und Abschnitten. Der Orchestrator ruft die Hauptentität ab und stellt die Tab-ViewModels zusammen.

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

### Szenario 4: Einstellungsseite

Verwendung für mehrere unabhängig speicherbare Formularabschnitte. Jeder Einstellungsbereich erhält ein eigenes ViewModel mit Formularstatus und Speichermutation.

### Szenario 5: Wizard / Mehrstufiges Formular

Verwendung für komplexe mehrstufige Abläufe wie Onboarding oder Checkout. Das Wizard-ViewModel koordiniert die Schritt-Navigation, Validierungs-Gates und die gemeinsame Übermittlung.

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

## Goldene Regeln

1. Views are pure UI — No state, no logic, no mutations
2. ViewModels handle ALL logic — State, mutations, computed values
3. One ViewModel per concern — Statistics, Filters, Table = separate hooks
4. Orchestrator composes — Main ViewModel composes section ViewModels
5. Columns defined in ViewModel — Not in View or Component
6. Max ~200 lines per View — If longer, extract section components
7. No JSX in ViewModels — ViewModels return data, not UI

> [!WARNING]
> Anti-Pattern: Direkte Verwendung von useState, useEffect oder useQuery in einer View-Komponente. SÄMTLICHER Status und Logik müssen in ViewModels leben. Views dienen ausschließlich der UI-Zusammenstellung.

---

## See Also

- [Frontend-Architektur](../../technical-docs/02-architecture)
- [State Management](../../technical-docs/02-architecture)


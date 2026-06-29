# SOLID View/ViewModel

Scénarios de types de pages : Listes CRUD, tableaux de bord, profils, paramètres, assistants (wizards) et créateurs de rapports.

Le modèle SOLID View/ViewModel est obligatoire pour toutes les pages dans src/modules/. Ce guide couvre 7 scénarios de types de pages avec leurs structures de répertoires exactes, les modèles ViewModel et des exemples de code.

## Principes SOLID Appliqués

| Principle | Meaning | Application |
| --- | --- | --- |
| S — Single Responsibility | One reason to change | Each ViewModel handles ONE concern (stats, filters, table) |
| O — Open/Closed | Open for extension, closed for modification | Base hooks extended via composition, never modified |
| L — Liskov Substitution | Subtypes must be substitutable | All ViewModels return consistent typed interfaces |
| I — Interface Segregation | No client forced to depend on unused interfaces | Components receive only the props they need |
| D — Dependency Inversion | Depend on abstractions | Views depend on ViewModel hook interfaces, not implementations |

## Scénarios de Types de Pages

Choisissez le scénario qui correspond à votre type de page. Chacun fournit une structure éprouvée qui garantit la cohérence dans toute l'application.

### Scénario 1 : Page de Liste CRUD

Utilisé pour la gestion des collections d'entités (Utilisateurs, Produits, Commandes). L'orchestrateur compose les ViewModels des statistiques, des filtres et du tableau.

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

### Scénario 2 : Tableau de bord / Analytique

Utilisé pour les KPI, les graphiques et les métriques. Chaque section de graphique ou de carte obtient son propre ViewModel avec sélection de période et transformation des données.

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

### Scénario 3 : Page de Détail / Profil

Utilisé pour afficher une seule entité avec des onglets et des sections. L'orchestrateur récupère l'entité principale et compose les ViewModels des onglets.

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

### Scénario 4 : Page des Paramètres

Utilisé pour de multiples sections de formulaires enregistrables indépendamment. Chaque section de paramètres obtient son propre ViewModel avec l'état du formulaire et la mutation d'enregistrement.

### Scénario 5 : Assistant (Wizard) / Formulaire Multi-étapes

Utilisé pour les flux complexes à plusieurs étapes comme l'intégration (onboarding) ou le paiement. Le ViewModel du wizard coordonne la navigation, les validations et la soumission combinée.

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

## Règles d'Or

1. Views are pure UI — No state, no logic, no mutations
2. ViewModels handle ALL logic — State, mutations, computed values
3. One ViewModel per concern — Statistics, Filters, Table = separate hooks
4. Orchestrator composes — Main ViewModel composes section ViewModels
5. Columns defined in ViewModel — Not in View or Component
6. Max ~200 lines per View — If longer, extract section components
7. No JSX in ViewModels — ViewModels return data, not UI

> [!WARNING]
> Anti-modèle : Placer useState, useEffect ou useQuery directement dans un composant Vue. TOUT l'état et la logique doivent vivre dans les ViewModels. Les Vues ne servent qu'à la composition d'interface utilisateur.

---

## See Also

- [Architecture du Frontend](../../technical-docs/02-architecture)
- [Gestion de l'État (State Management)](../../technical-docs/02-architecture)


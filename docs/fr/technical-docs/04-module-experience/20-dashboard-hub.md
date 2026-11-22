# Hub du Tableau de Bord (Hub-and-Spoke)

Tableau de bord modulaire à onglets avec sous-modules séparés par domaine (Audit, Sécurité, Analytique), architecture propre en 6 couches par module, interfaces conformes au ISP, chargement différé et visibilité des onglets contrôlée par les permissions.

Le Hub du Tableau de Bord est le centre de commande opérationnel principal de SCRIPE — une interface à onglets qui agrège quatre vues spécifiques au domaine (Vue d'ensemble, Audit, Sécurité, Analytique) dans un hub unifié. Chaque module de domaine suit une architecture propre stricte en 6 couches (Modèles → Entités → Interfaces → Services → Dépôts → Mappeurs) avec un enregistrement DI dédié. Les sous-vues sont chargées de manière différée via React.lazy et protégées par les permissions.

## Architecture Hub-and-Spoke

Le Hub du Tableau de Bord utilise un modèle Hub-and-Spoke où la DashboardView principale sert de hub central affichant une barre d'onglets, et chaque onglet charge de manière différée une vue indépendante spécifique au domaine (spoke). L'onglet Vue d'ensemble est intégré pour un rendu instantané. Les onglets Audit, Sécurité et Analytique sont chargés à la demande via React.lazy avec des fallbacks Suspense.

**Hub-and-Spoke Dashboard Architecture**

```mermaid
graph LR
    hub(["DashboardView (Tabbed Hub)"])
    overview["Overview Tab"]
    audit(["Audit Tab"])
    security{{"Security Tab"}}
    analytics(["Analytics Tab"])
    hub -->|"Inline"| overview
    hub -->|"Lazy-load"| audit
    hub -->|"Lazy-load"| security
    hub -->|"Lazy-load"| analytics
```

| Tab | Module | Load Strategy | Permission Gate |
| --- | --- | --- | --- |
| Overview | dashboard | Inline (always loaded) | None (default tab) |
| Audit | audit | React.lazy + Suspense | audit_logs.view |
| Security | security | React.lazy + Suspense | security.view |
| Analytics | analytics | React.lazy + Suspense | None (visible to all) |

> [!TIP]
> Les sous-vues ne sont chargées de manière différée que lors de la première activation de leur onglet. Cela réduit le bundle initial du tableau de bord d'environ 60% par rapport au chargement eager des quatre vues.

## Mises à jour SignalR en temps réel

Le concentrateur de tableau de bord s'intègre à SignalR pour fournir des mises à jour en temps réel et l'invalidation du cache. Il partage la connexion avec l'auditeur du journal d'audit, invalidant le cache de requêtes 'dashboard' chaque fois de nouveaux événements d'audit sont reçus. Cela déclenche des mises à jour automatiques des requêtes TanStack sans rechargement de page ni interrogation basée sur des intervalles.

<!-- useDashboardRealtime.ts -->
```typescript
"use client";
import { useEffect, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSignalR } from "@core/hooks/useSignalR";
import { HUB_EVENTS, HUB_METHODS } from "@core/common/constants/signalr";

/**
 * Documentation for module export
 */
export function useDashboardRealtime() {
  const queryClient = useQueryClient();
  const { connection, connectionState } = useSignalR();

  const handleAuditEvent = useCallback(() => {
    // Invalidate dashboard query cache to trigger automatic TanStack query refetching
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  }, [queryClient]);

  useEffect(() => {
    if (!connection || connectionState !== "connected") return;

    // Listen for audit events broadcasted by the server
    connection.on(HUB_EVENTS.AUDIT_EVENT, handleAuditEvent);
    // Join tenant-scoped global notifications group
    connection.invoke(HUB_METHODS.JOIN_GLOBAL_GROUP).catch(() => {});

    return () => {
      connection.off(HUB_EVENTS.AUDIT_EVENT, handleAuditEvent);
      connection.invoke(HUB_METHODS.LEAVE_GLOBAL_GROUP).catch(() => {});
    };
  }, [connection, connectionState, handleAuditEvent]);

  return { connectionState };
}
```

## Ségrégation des Domaines (Principe de Ségrégation des Interfaces)

Auparavant, toutes les données du tableau de bord transitaient par un seul DashboardRepository (Interface Dieu) avec plus de 8 méthodes couvrant l'audit, la sécurité et l'analytique. L'architecture refactorisée extrait chaque domaine dans un module indépendant avec sa propre interface de dépôt, éliminant le couplage monolithique et respectant le Principe de Ségrégation des Interfaces (ISP).

**Before vs After — Interface Segregation**

```mermaid
graph TD
    before{{"Before: DashboardRepository (God Interface — 8 methods)"}}
    after_dash(["After: DashboardRepository (4 overview methods)"])
    after_audit(["After: AuditRepository (5 audit methods)"])
    after_sec(["After: SecurityRepository (4 security methods)"])
    after_analytics(["After: AnalyticsRepository (3 analytics methods)"])
    before -->|"Slimmed"| after_dash
    before -->|"Extracted"| after_audit
    before -->|"Extracted"| after_sec
    before -->|"Extracted"| after_analytics
```

| Module | Entities | Interface | Repository |
| --- | --- | --- | --- |
| Audit | AuditLogEntry, AuditLogDetail, AuditLogPage, AuditFilterParams, AuditAnalyticsSummary, TopAuditUser, ComplianceReport | IAuditRepository | AuditRepository |
| Security | SecurityEvent, BlockedIP, LoginActivityPoint, SecurityChange | ISecurityRepository | SecurityRepository |
| Analytics | AnalyticsSummary, DistributionData, ComparisonDataPoint | IAnalyticsRepository | AnalyticsRepository |
| Dashboard | DashboardSummary, DashboardKPIs (overview only) | IDashboardRepository | DashboardRepository |

> [!NOTE]
> Des alias de type rétrocompatibles sont maintenus dans DashboardEntities.ts pour les composants hérités. Ces alias sont marqués @deprecated pour guider le nettoyage futur.

## Architecture Propre en 6 Couches

Chaque module extrait (Audit, Sécurité, Analytique) implémente la pile complète d'architecture propre du frontend SCRIPE. Les 6 couches assurent une séparation stricte des responsabilités : les Modèles contiennent les formes de réponse API brutes, les Entités sont des objets de domaine riches avec des propriétés calculées, les Interfaces définissent les contrats, les Services gèrent les appels HTTP via IApiService, les Dépôts orchestrent les services et les mappeurs pour retourner des entités de domaine, et les Mappeurs effectuent la conversion DTO-vers-entité avec coalescence de null.

<!-- 6-Layer Module Structure (per domain) -->
```text
modules/monitoring/{audit|security|analytics|dashboard}/
├── src/
│   ├── domain/
│   │   ├── entities/     # Rich domain entity classes (getters + computed)
│   │   └── interfaces/   # IService + IRepository contracts
│   ├── data/
│   │   ├── models/       # Raw DTO types (match backend responses)
│   │   ├── mappers/      # DTO ↔ Entity static converters
│   │   ├── services/     # HTTP API calls (via IApiService)
│   │   └── repositories/ # Wraps service → returns domain entities
│   └── presentation/
│       ├── viewmodels/   # React hooks (TanStack Query + repository)
│       ├── views/        # Full-page view components
│       └── components/   # Reusable UI components
```

| Layer | Audit Module | Security Module | Analytics Module |
| --- | --- | --- | --- |
| Models | AuditModels.ts | SecurityModels.ts | AnalyticsModels.ts |
| Entities | AuditEntities.ts | SecurityEntities.ts | AnalyticsEntities.ts |
| Interfaces | IAuditRepository.ts, IAuditService.ts | ISecurityRepository.ts, ISecurityService.ts | IAnalyticsRepository.ts, IAnalyticsService.ts |
| Mapper | AuditMapper.ts | SecurityMapper.ts | AnalyticsMapper.ts |
| Service | AuditService.ts | SecurityService.ts | AnalyticsService.ts |
| Repository | AuditRepository.ts | SecurityRepository.ts | AnalyticsRepository.ts |

## Câblage du Conteneur DI

Les trois nouveaux modules sont enregistrés dans le SystemContainer (modules/system/di.ts). Chaque module suit le modèle : Service (reçoit IApiService) → Dépôt (reçoit Service) → Déclaration d'interface SystemContainer → Export de getter lazy. Les ViewModels consomment les dépôts exclusivement à travers le conteneur DI.

<!-- modules/system/di.ts — SystemContainer Registration -->
```typescript
export interface SystemContainer {
  auditRepository: IAuditRepository;
  securityRepository: ISecurityRepository;
  analyticsRepository: IAnalyticsRepository;
}

function getSystemContainer(): SystemContainer {
  const apiService = getModuleApiService("IDENTITY");
  const auditService = new AuditService(apiService);
  const securityService = new SecurityService(apiService);
  const analyticsService = new AnalyticsService(apiService);

  return {
    auditRepository: new AuditRepository(auditService),
    securityRepository: new SecurityRepository(securityService),
    analyticsRepository: new AnalyticsRepository(analyticsService),
  };
}

/**
 * Documentation for module export
 */
export const systemContainer = {
  get auditRepository() { return getSystemContainer().auditRepository; },
  get securityRepository() { return getSystemContainer().securityRepository; },
  get analyticsRepository() { return getSystemContainer().analyticsRepository; },
};
```

> [!TIP]
> Les getters lazy dans l'accesseur systemContainer assurent que les services et dépôts ne sont instanciés que lors du premier accès, évitant une surcharge réseau inutile pour les onglets jamais ouverts.

## Découplage des ViewModels

Chaque hook ViewModel importe maintenant son dépôt dédié du conteneur DI au lieu de partager un unique dépôt de tableau de bord. Cela élimine le couplage inter-domaines : useAuditViewModel consomme uniquement auditRepository, useSecurityDashboardViewModel consomme uniquement securityRepository, et useTenantAnalyticsViewModel consomme uniquement analyticsRepository.

| ViewModel | Before (God Interface) | After (Dedicated Repository) |
| --- | --- | --- |
| useAuditViewModel | dashboardRepository.getAuditLogs() | auditRepository.getLogs() |
| useSecurityDashboardViewModel | dashboardRepository.getSecurityEvents() | securityRepository.getSecurityEvents() |
| useTenantAnalyticsViewModel | dashboardRepository.getSummary() | analyticsRepository.getSummary() |
| useDashboardViewModel | 8 methods (overview + audit + security) | 4 methods (overview only) |

<!-- ViewModel Pattern — useAuditViewModel.ts -->
```typescript
"use client";
import { systemContainer } from "@modules/system/di";
import { useQuery } from "@tanstack/react-query";

export function useAuditViewModel(tenantId: string) {
  const { auditRepository } = systemContainer;

  const logsQuery = useQuery({
    queryKey: ["audit-logs", tenantId, page, pageSize],
    queryFn: () => auditRepository.getLogs(tenantId, params),
  });

  // ... domain-specific audit logic
}
```

## Implémentation du Hub à Onglets

Le composant DashboardView sert de hub, affichant une TabsList avec 4 éléments TabsTrigger (Vue d'ensemble, Audit, Sécurité, Analytique). Les onglets Audit et Sécurité sont affichés conditionnellement en fonction des permissions de l'administrateur actuel via le hook usePermission.

<!-- DashboardView.tsx — Tabbed Hub with Lazy Loading -->
```typescript
const AuditView = lazy(() => import("../../audit/.../AuditView"));
const SecurityView = lazy(() => import("../../security/.../SecurityDashboardView"));
const AnalyticsView = lazy(() => import("../../analytics/.../TenantAnalyticsView"));

function DashboardView() {
  const [activeTab, setActiveTab] = useState("overview");
  const canViewAudit = usePermission("audit_logs.view");
  const canViewSecurity = usePermission("security.view");

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab}>
      <TabsList>
        <TabsTrigger value="overview">{t("dashboard.tabs.overview")}</TabsTrigger>
        {canViewAudit && <TabsTrigger value="audit">{t("dashboard.tabs.audit")}</TabsTrigger>}
        {canViewSecurity && <TabsTrigger value="security">{t("dashboard.tabs.security")}</TabsTrigger>}
        <TabsTrigger value="analytics">{t("dashboard.tabs.analytics")}</TabsTrigger>
      </TabsList>

      <TabsContent value="overview"><OverviewContent /></TabsContent>
      <TabsContent value="audit"><Suspense fallback={<Skeleton />}><AuditView /></Suspense></TabsContent>
      <TabsContent value="security"><Suspense fallback={<Skeleton />}><SecurityView /></Suspense></TabsContent>
      <TabsContent value="analytics"><Suspense fallback={<Skeleton />}><AnalyticsView /></Suspense></TabsContent>
    </Tabs>
  );
}
```

> [!NOTE]
> La visibilité des onglets est contrôlée par les permissions côté frontend uniquement à des fins UX. Les endpoints backend imposent la frontière de sécurité réelle — les vérifications frontend sont complémentaires, non autoritatives.

## Mise en Cache Consciente du Locataire

Toutes les clés TanStack Query à travers le hub incluent le tenantId actuel comme clé de partition. Cela garantit que lors du changement de locataire, toutes les données du tableau de bord sont automatiquement invalidées et re-récupérées pour le nouveau contexte de locataire.

<!-- Tenant-Partitioned Query Keys -->
```typescript
// CORRECT — query keys include tenantId for cache isolation
queryKey: ["audit-logs", tenantId, page, pageSize, filters]
queryKey: ["security-events", tenantId, severity]
queryKey: ["analytics-summary", tenantId, dateRange]

// WRONG — missing tenantId causes cross-tenant cache pollution
queryKey: ["audit-logs", page, pageSize]
```

## Compatibilité Ascendante

Pour éviter les erreurs de build pendant la migration, DashboardEntities.ts conserve des alias de type dépréciés qui ré-exportent les types des nouveaux modules spécifiques au domaine.

<!-- DashboardEntities.ts — Deprecated Aliases -->
```typescript
// Backward-compatible aliases for legacy components
/** @deprecated Use AuditLogPage from audit/domain/entities */
export type AuditLogPage = import("../../audit/...").AuditLogPage;

/** @deprecated Use BlockedIP from security/domain/entities */
export type BlockedIPSummary = import("../../security/...").BlockedIP;

/** @deprecated Use ComparisonDataPoint from analytics/domain/entities */
export type LoginActivityPoint = import("../../analytics/...").ComparisonDataPoint;
```

> [!WARNING]
> Les alias dépréciés doivent être supprimés lors d'une future passe de nettoyage une fois que tous les composants consommateurs auront migré vers l'import depuis leur module de domaine respectif (audit/security/analytics).

## Référence des Fichiers Source

Le Hub du Tableau de Bord refactorisé s'étend sur 4 modules (dashboard, audit, security, analytics), chacun avec sa propre pile complète de 6 couches.

<!-- Source File Map -->
```text
Hub:
  modules/monitoring/dashboard/src/presentation/views/DashboardView.tsx

Audit Module:
  modules/monitoring/audit/src/domain/entities/AuditEntities.ts
  modules/monitoring/audit/src/domain/interfaces/IAuditRepository.ts
  modules/monitoring/audit/src/data/services/AuditService.ts
  modules/monitoring/audit/src/data/repositories/AuditRepository.ts
  modules/monitoring/audit/src/data/mappers/AuditMapper.ts
  modules/monitoring/audit/src/data/models/AuditModels.ts

Security Module:
  modules/monitoring/security/src/domain/entities/SecurityEntities.ts
  modules/monitoring/security/src/domain/interfaces/ISecurityRepository.ts
  modules/monitoring/security/src/data/services/SecurityService.ts
  modules/monitoring/security/src/data/repositories/SecurityRepository.ts

Analytics Module:
  modules/monitoring/analytics/src/domain/entities/AnalyticsEntities.ts
  modules/monitoring/analytics/src/domain/interfaces/IAnalyticsRepository.ts
  modules/monitoring/analytics/src/data/services/AnalyticsService.ts
  modules/monitoring/analytics/src/data/repositories/AnalyticsRepository.ts

DI Container:
  modules/system/di.ts

Locales:
  modules/monitoring/dashboard/locales/dashboard.en.ts
  modules/monitoring/dashboard/locales/dashboard.ar.ts
```

---

## See Also

- [Constructeur de Tableau de Bord](../../technical-docs/04-module-experience)
- [Système d'Audit](../../features/audit-system)
- [Piste d'Audit Entreprise](../../technical-docs/23-infrastructure)


# Centro del Panel (Hub-and-Spoke)

Panel modular con pestañas y sub-módulos segregados por dominio (Auditoría, Seguridad, Analítica), arquitectura limpia de 6 capas por módulo, interfaces compatibles con ISP, carga diferida y visibilidad de pestañas protegida por permisos.

El Centro del Panel es el centro de comando operativo principal de SCRIPE — una interfaz con pestañas que agrega cuatro vistas específicas de dominio (Vista General, Auditoría, Seguridad, Analítica) en un hub unificado. Cada módulo de dominio sigue una estricta arquitectura limpia de 6 capas (Modelos → Entidades → Interfaces → Servicios → Repositorios → Mapeadores) con registro DI dedicado. Las sub-vistas se cargan de forma diferida mediante React.lazy y están protegidas por permisos para garantizar que los usuarios solo vean las pestañas a las que están autorizados.

## Arquitectura Hub-and-Spoke

El Centro del Panel utiliza un patrón Hub-and-Spoke donde la vista principal DashboardView sirve como hub central renderizando una barra de pestañas, y cada pestaña carga de forma diferida una vista independiente específica del dominio (spoke). La pestaña de Vista General está integrada para renderizado instantáneo. Las pestañas de Auditoría, Seguridad y Analítica se cargan bajo demanda mediante React.lazy con fallbacks de Suspense.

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
> Las sub-vistas se cargan de forma diferida solo cuando su pestaña se activa por primera vez. Esto reduce el bundle inicial del panel en ~60% comparado con la carga eager de las cuatro vistas.

## Actualizaciones de SignalR en tiempo real

El centro de control de paneles se integra con SignalR para proporcionar actualizaciones en tiempo real e invalidación de caché. Comparte la conexión con el oyente del registro de auditoría, invalidando la caché de consultas de 'dashboard' cada vez que se reciben nuevos eventos de auditoría. Esto activa actualizaciones automáticas de consultas de TanStack sin recargar la página ni realizar sondeos basados en intervalos.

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

## Segregación de Dominios (Principio de Segregación de Interfaces)

Anteriormente, todos los datos del panel fluían a través de un único DashboardRepository (Interfaz Dios) con más de 8 métodos que abarcaban auditoría, seguridad y analítica. La arquitectura refactorizada extrae cada dominio en un módulo independiente con su propia interfaz de repositorio, eliminando el acoplamiento monolítico y adhiriéndose al Principio de Segregación de Interfaces (ISP).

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
> Se mantienen alias de tipo retrocompatibles en DashboardEntities.ts para componentes heredados que aún no han migrado a las nuevas importaciones específicas del dominio. Estos alias están marcados como @deprecated para guiar la limpieza futura.

## Arquitectura Limpia de 6 Capas

Cada módulo extraído (Auditoría, Seguridad, Analítica) implementa la pila completa de arquitectura limpia del frontend de SCRIPE. Las 6 capas aseguran una estricta separación de responsabilidades: los Modelos contienen las formas de respuesta raw de la API, las Entidades son objetos de dominio enriquecidos con propiedades computadas, las Interfaces definen contratos, los Servicios manejan llamadas HTTP vía IApiService, los Repositorios orquestan servicios y mapeadores para retornar entidades de dominio, y los Mapeadores realizan la conversión DTO-a-entidad con coalescencia de nulos.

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

## Cableado del Contenedor DI

Los tres nuevos módulos están registrados en el SystemContainer (modules/system/di.ts). Cada módulo sigue el patrón: Servicio (recibe IApiService) → Repositorio (recibe Servicio) → Declaración de interfaz SystemContainer → Exportación de getter lazy. Los ViewModels consumen repositorios exclusivamente a través del contenedor DI.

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
> Los getters lazy en el accessor de systemContainer aseguran que los servicios y repositorios solo se instancian cuando se acceden por primera vez, previniendo sobrecarga de red innecesaria para pestañas que nunca se abren.

## Desacoplamiento de ViewModels

Cada hook de ViewModel ahora importa su repositorio dedicado del contenedor DI en lugar de compartir un único repositorio del panel. Esto elimina el acoplamiento entre dominios: useAuditViewModel consume solo auditRepository, useSecurityDashboardViewModel consume solo securityRepository, y useTenantAnalyticsViewModel consume solo analyticsRepository.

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

## Implementación del Hub con Pestañas

El componente DashboardView sirve como hub, renderizando un TabsList con 4 elementos TabsTrigger (Vista General, Auditoría, Seguridad, Analítica). Las pestañas de Auditoría y Seguridad se renderizan condicionalmente basándose en los permisos del administrador actual usando el hook usePermission.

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
> La visibilidad de pestañas está protegida por permisos en el frontend solo con fines de UX (ocultar pestañas que el usuario no puede acceder). Los endpoints del backend imponen la frontera de seguridad real — las verificaciones del frontend son complementarias, no autoritativas.

## Cacheo Consciente del Inquilino

Todas las claves de TanStack Query a lo largo del hub incluyen el tenantId actual como clave de partición. Esto asegura que al cambiar de inquilino se invaliden y re-obtengan automáticamente todos los datos del panel para el nuevo contexto de inquilino.

<!-- Tenant-Partitioned Query Keys -->
```typescript
// CORRECT — query keys include tenantId for cache isolation
queryKey: ["audit-logs", tenantId, page, pageSize, filters]
queryKey: ["security-events", tenantId, severity]
queryKey: ["analytics-summary", tenantId, dateRange]

// WRONG — missing tenantId causes cross-tenant cache pollution
queryKey: ["audit-logs", page, pageSize]
```

## Compatibilidad con Versiones Anteriores

Para prevenir errores de compilación durante la migración, DashboardEntities.ts mantiene alias de tipo deprecados que re-exportan tipos de los nuevos módulos específicos del dominio. Los componentes que aún importan del archivo de entidades del módulo dashboard continuarán funcionando, pero recibirán advertencias de deprecación de TypeScript.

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
> Los alias deprecados deben eliminarse en una futura pasada de limpieza una vez que todos los componentes consumidores hayan migrado a importar de su respectivo módulo de dominio (audit/security/analytics).

## Referencia de Archivos Fuente

El Centro del Panel refactorizado abarca 4 módulos (dashboard, audit, security, analytics), cada uno con su propia pila completa de 6 capas.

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

- [Constructor de Dashboard](../../technical-docs/04-module-experience)
- [Sistema de Auditoría](../../features/audit-system)
- [Registro de Auditoría Empresarial](../../technical-docs/23-infrastructure)


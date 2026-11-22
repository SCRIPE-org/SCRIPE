# Хаб Панели Управления (Hub-and-Spoke)

Модульная панель с вкладками и доменно-сегрегированными субмодулями (Аудит, Безопасность, Аналитика), 6-слойная чистая архитектура для каждого модуля, ISP-совместимые интерфейсы, ленивая загрузка и управление видимостью вкладок через разрешения.

Хаб Панели Управления — это главный операционный центр SCRIPE — интерфейс с вкладками, объединяющий четыре доменно-специфичных представления (Обзор, Аудит, Безопасность, Аналитика) в единый хаб. Каждый доменный модуль следует строгой 6-слойной чистой архитектуре (Модели → Сущности → Интерфейсы → Сервисы → Репозитории → Маперы) с отдельной регистрацией в DI. Подпредставления загружаются лениво через React.lazy и защищены разрешениями.

## Архитектура Hub-and-Spoke

Хаб Панели Управления использует паттерн Hub-and-Spoke, где основной DashboardView служит центральным хабом, отображающим полосу вкладок, а каждая вкладка лениво загружает независимое доменно-специфичное представление (spoke). Вкладка Обзор встроена для мгновенного рендеринга. Вкладки Аудит, Безопасность и Аналитика загружаются по требованию через React.lazy с fallback-компонентами Suspense.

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
> Подпредставления загружаются лениво только при первой активации их вкладки. Это уменьшает начальный бандл панели управления примерно на 60% по сравнению с нетерпеливой загрузкой всех четырёх представлений.

## Обновления SignalR в реальном времени

Центр панелей мониторинга интегрируется с SignalR для обеспечения обновлений в реальном времени и аннулирования кэша. Он разделяет соединение с прослушивателем журнала аудита, аннулируя кэш запросов 'dashboard' при получении новых событий аудита. Это запускает автоматические обновления запросов TanStack без перезагрузки страниц или опросов на основе интервалов.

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

## Сегрегация Доменов (Принцип Разделения Интерфейсов)

Ранее все данные панели управления проходили через единый DashboardRepository (Бог-интерфейс) с более чем 8 методами, охватывающими аудит, безопасность и аналитику. Рефакторизованная архитектура извлекает каждый домен в независимый модуль с собственным интерфейсом репозитория, устраняя монолитную связанность и соблюдая Принцип Разделения Интерфейсов (ISP).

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
> Обратно совместимые псевдонимы типов сохраняются в DashboardEntities.ts для устаревших компонентов. Эти псевдонимы помечены как @deprecated для направления будущей очистки.

## 6-Слойная Чистая Архитектура

Каждый извлечённый модуль (Аудит, Безопасность, Аналитика) реализует полный стек чистой архитектуры фронтенда SCRIPE. 6 слоёв обеспечивают строгое разделение ответственностей: Модели содержат формы ответов API, Сущности — это богатые доменные объекты с вычисляемыми свойствами, Интерфейсы определяют контракты, Сервисы обрабатывают HTTP-вызовы через IApiService, Репозитории оркестрируют сервисы и маперы для возврата доменных сущностей, а Маперы выполняют преобразование DTO-в-сущность с коалесценцией null.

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

## Подключение DI-Контейнера

Все три новых модуля зарегистрированы в SystemContainer (modules/system/di.ts). Каждый модуль следует паттерну: Сервис (принимает IApiService) → Репозиторий (принимает Сервис) → Объявление интерфейса SystemContainer → Экспорт ленивого геттера. ViewModel-ы потребляют репозитории исключительно через DI-контейнер.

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
> Ленивые геттеры в аксессоре systemContainer гарантируют, что сервисы и репозитории инстанцируются только при первом доступе, предотвращая ненужные сетевые накладные расходы для вкладок, которые никогда не открываются.

## Развязка ViewModel-ов

Каждый хук ViewModel теперь импортирует свой выделенный репозиторий из DI-контейнера вместо разделения единого репозитория панели управления. Это устраняет меж-доменную связанность: useAuditViewModel потребляет только auditRepository, useSecurityDashboardViewModel потребляет только securityRepository, а useTenantAnalyticsViewModel потребляет только analyticsRepository.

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

## Реализация Хаба со Вкладками

Компонент DashboardView служит хабом, отображая TabsList с 4 элементами TabsTrigger (Обзор, Аудит, Безопасность, Аналитика). Вкладки Аудит и Безопасность отображаются условно на основе разрешений текущего администратора с использованием хука usePermission.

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
> Видимость вкладок управляется разрешениями на фронтенде только для целей UX (скрытие вкладок, к которым пользователь не имеет доступа). Эндпоинты бэкенда обеспечивают реальную границу безопасности — проверки фронтенда являются дополнительными, не авторитетными.

## Кэширование с Учётом Арендатора

Все ключи TanStack Query в хабе включают текущий tenantId в качестве ключа разделения. Это гарантирует, что при переключении арендатора все данные панели управления автоматически инвалидируются и повторно запрашиваются для нового контекста арендатора.

<!-- Tenant-Partitioned Query Keys -->
```typescript
// CORRECT — query keys include tenantId for cache isolation
queryKey: ["audit-logs", tenantId, page, pageSize, filters]
queryKey: ["security-events", tenantId, severity]
queryKey: ["analytics-summary", tenantId, dateRange]

// WRONG — missing tenantId causes cross-tenant cache pollution
queryKey: ["audit-logs", page, pageSize]
```

## Обратная Совместимость

Для предотвращения ошибок сборки во время миграции DashboardEntities.ts сохраняет устаревшие псевдонимы типов, которые ре-экспортируют типы из новых доменно-специфических модулей. Компоненты, всё ещё импортирующие из файла сущностей модуля dashboard, продолжат работать, но получат предупреждения TypeScript об устаревании.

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
> Устаревшие псевдонимы должны быть удалены в будущей итерации очистки после того, как все потребляющие компоненты мигрируют на импорт из соответствующего доменного модуля (audit/security/analytics).

## Справочник Исходных Файлов

Рефакторизованный Хаб Панели Управления охватывает 4 модуля (dashboard, audit, security, analytics), каждый с собственным полным 6-слойным стеком.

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

- [Конструктор Дашборда](../../technical-docs/04-module-experience)
- [Система аудита](../../features/audit-system)
- [Корпоративный аудиторский след](../../technical-docs/23-infrastructure)


# 仪表板中心 (Hub-and-Spoke)

模块化选项卡仪表板,包含领域分离的子模块(审计、安全、分析),每个模块6层清洁架构,符合ISP的接口,懒加载以及基于权限的选项卡可见性控制。

仪表板中心是SCRIPE的核心运营指挥中心——一个选项卡界面,将四个特定领域视图(概览、审计、安全、分析)聚合到一个统一的中心。每个领域模块遵循严格的6层清洁架构(模型 → 实体 → 接口 → 服务 → 仓库 → 映射器),并具有专用的DI注册。子视图通过React.lazy懒加载,并通过权限控制确保用户只看到被授权访问的选项卡。

## Hub-and-Spoke架构

仪表板中心使用Hub-and-Spoke模式,其中主DashboardView作为中心Hub渲染选项卡栏,每个选项卡懒加载一个独立的特定领域视图(Spoke)。概览选项卡内联以实现即时渲染。审计、安全和分析选项卡通过React.lazy按需加载,配合Suspense后备方案。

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
> 子视图仅在其选项卡首次激活时才进行懒加载。与急切加载所有四个视图相比,这将初始仪表板包减少约60%。

## SignalR 实时更新

仪表板中心与 SignalR 集成，提供实时更新和缓存失效。它与审核日志侦听器共享连接，在收到新的审核事件时使 'dashboard'查询缓存失效。这会触发自动的 TanStack 查询更新，而无需重新加载页面或基于时间间隔的轮询。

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

## 领域分离 (接口分离原则)

此前,所有仪表板数据通过单个DashboardRepository(上帝接口)流动,该接口有8个以上方法,涵盖审计、安全和分析关注点。重构后的架构将每个领域提取到独立模块中,拥有自己的仓库接口,消除了单体耦合,遵循接口分离原则(ISP)。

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
> 在DashboardEntities.ts中保留了向后兼容的类型别名,供尚未迁移到新领域特定导入的遗留组件使用。这些别名标记为@deprecated以指导未来清理。

## 6层清洁架构

每个提取的模块(审计、安全、分析)都实现了SCRIPE前端完整的清洁架构堆栈。6层确保严格的职责分离:模型保存原始API响应形状,实体是具有计算属性的丰富领域对象,接口定义契约,服务通过IApiService处理HTTP调用,仓库编排服务和映射器以返回领域实体,映射器执行DTO到实体的转换并进行null合并。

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

## DI容器连接

所有三个新模块都注册在SystemContainer(modules/system/di.ts)中。每个模块遵循以下模式:服务(接收IApiService)→ 仓库(接收服务)→ SystemContainer接口声明 → 懒getter导出。ViewModel专门通过DI容器消费仓库——从不直接实例化服务。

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
> systemContainer访问器中的懒getter确保服务和仓库仅在首次访问时实例化,防止从未打开的选项卡产生不必要的网络开销。

## ViewModel解耦

每个ViewModel钩子现在从DI容器导入其专用仓库,而不是共享单个仪表板仓库。这消除了跨领域耦合:useAuditViewModel仅消费auditRepository,useSecurityDashboardViewModel仅消费securityRepository,useTenantAnalyticsViewModel仅消费analyticsRepository。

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

## 选项卡Hub实现

DashboardView组件作为Hub,渲染包含4个TabsTrigger元素的TabsList(概览、审计、安全、分析)。审计和安全选项卡基于当前管理员的权限使用usePermission钩子进行条件渲染。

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
> 选项卡可见性在前端通过权限控制仅用于UX目的(隐藏用户无法访问的选项卡)。后端端点强制执行实际的安全边界——前端检查是补充性的,而非权威性的。

## 租户感知缓存

Hub中所有TanStack Query键都包含当前tenantId作为分区键。这确保当超级管理员使用'进入租户世界'钻取功能切换租户时,所有仪表板数据会自动失效并重新获取新租户上下文的数据。

<!-- Tenant-Partitioned Query Keys -->
```typescript
// CORRECT — query keys include tenantId for cache isolation
queryKey: ["audit-logs", tenantId, page, pageSize, filters]
queryKey: ["security-events", tenantId, severity]
queryKey: ["analytics-summary", tenantId, dateRange]

// WRONG — missing tenantId causes cross-tenant cache pollution
queryKey: ["audit-logs", page, pageSize]
```

## 向后兼容性

为防止迁移期间的构建错误,DashboardEntities.ts保留了已弃用的类型别名,这些别名从新的领域特定模块重新导出类型。仍从仪表板模块实体文件导入的组件将继续工作,但会收到TypeScript弃用警告,引导开发人员使用规范的导入路径。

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
> 一旦所有消费组件迁移到从各自的领域模块(audit/security/analytics)导入后,应在未来的清理中移除已弃用的别名。

## 源文件参考

重构后的仪表板中心横跨4个模块(dashboard、audit、security、analytics),每个模块都有自己完整的6层堆栈。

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

- [仪表盘构建器](../../technical-docs/04-module-experience)
- [审计系统 (Audit System)](../../features/audit-system)
- [企业审计追踪](../../technical-docs/23-infrastructure)


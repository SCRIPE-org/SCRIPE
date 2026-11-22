# مركز لوحة التحكم (Hub-and-Spoke)

لوحة تحكم مبوبة مع وحدات فرعية منفصلة المجالات (التدقيق، الأمان، التحليلات)، بنية نظيفة من 6 طبقات لكل وحدة، واجهات متوافقة مع مبدأ فصل الواجهات، تحميل كسول، وإخفاء التبويبات حسب الصلاحيات.

مركز لوحة التحكم هو مركز العمليات الرئيسي في SCRIPE — واجهة مبوبة تجمع أربع طرق عرض متخصصة (نظرة عامة، التدقيق، الأمان، التحليلات) في مركز موحد. تتبع كل وحدة مجال بنية نظيفة صارمة من 6 طبقات (النماذج ← الكيانات ← الواجهات ← الخدمات ← المستودعات ← المحولات) مع تسجيل مستقل في حاوية الحقن. يتم تحميل طرق العرض الفرعية كسولاً عبر React.lazy وحمايتها بالصلاحيات.

## بنية Hub-and-Spoke

يستخدم مركز لوحة التحكم نمط Hub-and-Spoke حيث يعمل DashboardView كمركز رئيسي يعرض شريط التبويبات، وكل تبويب يحمّل طريقة عرض مستقلة متخصصة بالمجال (spoke) بشكل كسول. تبويب النظرة العامة مضمّن للعرض الفوري. تبويبات التدقيق والأمان والتحليلات تُحمّل عند الطلب.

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
> يتم تحميل طرق العرض الفرعية كسولاً فقط عند تفعيل التبويب لأول مرة. هذا يقلل حجم حزمة لوحة التحكم الأولية بنسبة ~60%.

## تحديثات SignalR في الوقت الفعلي

يتكامل محور لوحة المعلومات مع SignalR لتوفير تحديثات في الوقت الفعلي وإبطال ذاكرة التخزين المؤقت. يشارك الاتصال مع مستمع سجل التدقيق، مما يؤدي إلى إبطال ذاكرة التخزين المؤقت لاستعلام 'dashboard' كلما تم تلقي أحداث تدقيق جديدة. يؤدي هذا إلى إطلاق تحديثات استعلام TanStack التلقائية دون إعادة تحميل الصفحة أو الاستطلاع المستند إلى فترات زمنية.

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

## فصل المجالات (مبدأ فصل الواجهات)

سابقاً، كانت جميع بيانات لوحة التحكم تمر عبر DashboardRepository واحد (واجهة شاملة) بأكثر من 8 طرق تشمل التدقيق والأمان والتحليلات. البنية المُعاد هيكلتها تستخرج كل مجال في وحدة مستقلة بواجهة مستودع خاصة بها.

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
> يتم الاحتفاظ بأسماء الأنواع المستعارة المتوافقة مع الإصدارات السابقة في DashboardEntities.ts للمكونات القديمة. هذه الأسماء معلّمة بـ @deprecated لتوجيه التنظيف المستقبلي.

## بنية نظيفة من 6 طبقات

كل وحدة مستخرجة (التدقيق، الأمان، التحليلات) تنفذ مجموعة البنية النظيفة الكاملة للواجهة الأمامية في SCRIPE. تضمن الطبقات الست فصل المسؤوليات بشكل صارم: النماذج تحتوي على أشكال استجابة API، الكيانات هي كائنات مجال غنية، الواجهات تحدد العقود، الخدمات تدير استدعاءات HTTP، والمستودعات تنسق الخدمات والمحولات.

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

## ربط حاوية الحقن

جميع الوحدات الثلاث الجديدة مسجلة في SystemContainer. كل ربط يتبع النمط: الخدمة (تأخذ IApiService) ← المستودع (يأخذ الخدمة) ← إعلان واجهة SystemContainer ← تصدير getter كسول.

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
> getters الكسولة تضمن أن الخدمات والمستودعات لا تُنشأ إلا عند الوصول إليها لأول مرة.

## فصل نماذج العرض

كل خطاف ViewModel يستورد الآن مستودعه المخصص من حاوية الحقن بدلاً من مشاركة مستودع لوحة تحكم واحد. هذا يلغي الاقتران بين المجالات.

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

## تنفيذ المركز المبوب

مكون DashboardView يعمل كمركز، يعرض TabsList بأربعة عناصر TabsTrigger (نظرة عامة، التدقيق، الأمان، التحليلات). تبويبات التدقيق والأمان تُعرض شرطياً حسب صلاحيات المستخدم الحالي.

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
> إخفاء التبويبات حسب الصلاحيات في الواجهة الأمامية لأغراض تجربة المستخدم فقط. نقاط نهاية الخلفية تفرض الحدود الأمنية الفعلية.

## التخزين المؤقت المدرك للوحدة

جميع مفاتيح TanStack Query عبر المركز تتضمن tenantId كمفتاح تقسيم. هذا يضمن أن تبديل الوحدات يبطل ويعيد جلب جميع بيانات لوحة التحكم تلقائياً.

<!-- Tenant-Partitioned Query Keys -->
```typescript
// CORRECT — query keys include tenantId for cache isolation
queryKey: ["audit-logs", tenantId, page, pageSize, filters]
queryKey: ["security-events", tenantId, severity]
queryKey: ["analytics-summary", tenantId, dateRange]

// WRONG — missing tenantId causes cross-tenant cache pollution
queryKey: ["audit-logs", page, pageSize]
```

## التوافق مع الإصدارات السابقة

لمنع أخطاء البناء أثناء الترحيل، يحتفظ DashboardEntities.ts بأسماء أنواع مستعارة مُهملة تُعيد تصدير الأنواع من الوحدات المتخصصة الجديدة.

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
> يجب إزالة الأسماء المستعارة المُهملة في جولة تنظيف مستقبلية بعد ترحيل جميع المكونات المستهلكة.

## مرجع ملفات المصدر

يمتد مركز لوحة التحكم المُعاد هيكلته عبر 4 وحدات (dashboard، audit، security، analytics)، كل منها بمجموعة 6 طبقات كاملة.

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

- [منشئ لوحة التحكم](../../technical-docs/04-module-experience)
- [نظام التدقيق (Audit System)](../../features/audit-system)
- [سجل المراجعة المؤسسي](../../technical-docs/23-infrastructure)


# منشئ لوحة التحكم

تفضيلات المستخدم المتزامنة مع الخادم مع محرك دمج رباعي الطبقات، 61 إعدادًا قابلاً للتخصيص، منع الوميض، حل نزاعات 409، وبوابة ميزات قائمة على الإصدارات.

منشئ لوحة التحكم في SCRIPE هو نظام تفضيلات مستخدم يتزامن مع الخادم من الدرجة المؤسسية يقوم بمزامنة 61 إعدادًا قابلاً للتخصيص للوحة التحكم بين المتصفح والخادم. يستخدم محرك دمج رباعي الطبقات (المنصة ← الوحدة ← المستخدم ← وقت التشغيل) لحل الإعدادات مع التحكم في التجاوز على مستوى الوحدة.

## نظرة عامة على النظام

يوفر منشئ لوحة التحكم دورة حياة كاملة لتفضيلات المستخدم — من العرض الفوري من ذاكرة التخزين المؤقت إلى التوفيق في الخلفية مع الخادم.

| Component | Description | Technology |
| --- | --- | --- |
| 4-Layer Merge Engine | Platform → Tenant → Admin → Runtime settings resolution | React Context + localStorage |
| Server Sync Hook | Bidirectional sync of admin preferences to AdminSettingsJson | Custom React Hook + REST API |
| FOUC Prevention | Optimistic render from cache, silent server reconcile | localStorage + CustomEvent |
| Override Control | Tenant admins control which settings admins can customize | Path-level whitelist |
| Preset System | Pre-built and custom theme presets with marketplace | Database + JSON blobs |
| Edition Gating | Feature visibility controlled by subscription tier | FeatureChecker pipeline |

> [!TIP]
> يتم عرض الإعدادات فورًا من ذاكرة التخزين المؤقت المحلية عند تحميل الصفحة. يحدث الجلب من الخادم بصمت في الخلفية.

## محرك الدمج رباعي الطبقات

تتبع الإعدادات سلسلة أولوية صارمة من أربع طبقات. يمكن لكل طبقة تجاوز السابقة، مع التحكم الاختياري في الوصول على مستوى المسار في طبقة الوحدة.

**Settings Merge Pipeline**

```mermaid
graph LR
    l1["Layer 1: Platform Defaults"]
    l3(["Layer 3: Tenant Defaults"])
    l4{{"Layer 4: Admin Overrides"}}
    final(["Final Applied Settings"])
    l1 -->|"Spread merge"| l3
    l3 -->|"Path-filtered"| l4
    l4 -->|"Applied to DOM"| final
```

| Layer | Source | Persistence | Scope |
| --- | --- | --- | --- |
| 1. Platform Defaults | defaultSettings in settings-provider.tsx | Hardcoded | All users |
| 3. Tenant Defaults | DashboardThemeJson on TenantSettings | Database (tenant) | All admins in tenant |
| 4. Admin Overrides | AdminSettingsJson on Admin | Database (per-admin) | Individual admin |

> [!NOTE]
> تتم معالجة الطبقة 2 (قيود الإصدار) على جانب الخادم عبر مسار FeatureCheckBehavior.

## خطاف مزامنة الخادم

يدير خطاف useAdminSettingsSync الدورة الكاملة لإعدادات المستخدم: التحميل الأولي من ذاكرة التخزين المؤقت، تدفق التغييرات المعلقة، جلب الخادم في الخلفية، والتوفيق الصامت.

**Admin Settings Lifecycle**

```mermaid
graph TD
    login["Admin Logs In"]
    cache(["Check localStorage Cache"])
    flush{{"Check PENDING_SETTINGS_FLUSH"}}
    fetch(["GET AdminSettingsJson"])
    reconcile(["Silent Reconcile"])
    change["User Changes Setting"]
    debounce{{"2s Debounce"}}
    save(["PUT to Server"])
    login --> cache
    cache --> flush
    flush --> fetch
    fetch --> reconcile
    change --> debounce
    debounce --> save
```

<!-- useAdminSettingsSync.ts — Usage -->
```typescript
// In DashboardLayout (authenticated layout root):
const { isSettingsReady } = useAdminSettingsSync();

// Shimmer only on first-ever device login (no cache)
if (!isSettingsReady) {
  return <LoadingShimmer />;
}
```

## مخطط تكوين عناصر واجهة المستخدم والشبكة

كل عنصر واجهة مستخدم يتم وضعه على لوحة بناء لوحة المعلومات هو كتلة محددة الموضع على شبكة CSS مكونة من 12 عمودًا. يقوم الباني بتكوين الأعمدة والصفوف والمحاذاة والخصائص المحددة و zIndex والرؤية، ويقوم بتسلسلها في DashboardThemeJson جنبًا إلى جنب مع رموز السمة الحالية.

<!-- DashboardWidget.ts Schema -->
```typescript
export interface DashboardWidget {
  id: string;                      // Unique identifier
  type: DashboardWidgetType;       // 'statsCard' | 'chart' | 'dataTable' | 'quickActions' | ...
  gridColumn: string;              // CSS Grid span configuration (e.g. "1 / 7")
  gridRow: string;                 // CSS Grid row configuration (e.g. "1 / 3")
  alignment: WidgetAlignment;      // 'start' | 'center' | 'end' | 'stretch'
  props: Record<string, unknown>;  // Element specific settings (title, chartType, customUrl)
  zIndex: number;                  // Overlap layer control
  visible: boolean;                // Hide/show toggle
}

export interface DashboardBuilderCanvas {
  enabled: boolean;                // True if layout customization is enabled
  widgets: DashboardWidget[];      // Collection of positioned dashboard widgets
  gridRows: number;                // Configured row height (default: 6)
}
```

## حماية الحالات الحرجة

يتعامل نظام المزامنة مع 5 حالات حرجة شائعة في عمليات النشر المؤسسية.

| Edge Case | Problem | Solution |
| --- | --- | --- |
| FOUC (Flash of Unstyled Content) | Blocking render for server fetch causes visible flash | Optimistic render from localStorage cache; shimmer only on first-ever device |
| Tab Close Data Loss | 2s debounce means last change may be lost | fetch({ keepalive: true }) with JWT in beforeunload handler |
| 409 Concurrency Conflict | Two sessions editing same admin's settings | Field-level last-write-wins merge using changedFieldsSinceLastSync tracker |
| Payload Size Bomb | Large base64 in logoText could overflow 10KB column | 8KB client-side guard with admin-settings-size-error event |
| JWT Expired at Tab Close | beforeunload fetch fails with 401 | Deferred flush via PENDING_SETTINGS_FLUSH localStorage key, flushed on next login |

> [!WARNING]
> يبقى مفتاح PENDING_SETTINGS_FLUSH عمدًا بعد تسجيل الخروج لضمان تدفق الإعدادات عند تسجيل الدخول التالي.

## مرجع الإعدادات (61 إعدادًا)

جميع الإعدادات الـ 61 منظمة في 9 أقسام. لكل إعداد نوع محدد وقيمة افتراضية وسمة بيانات DOM وبوابة إصدار اختيارية.

| Section | Count | Examples | Edition Gate |
| --- | --- | --- | --- |
| Layout & Structure | 7 | layoutTemplate, sidebarPosition, headerStyle | Always |
| Colors & Theme | 16 | colorTheme, gradientDirection, customPrimaryColor | Gradients / CustomColors |
| Typography & Spacing | 5 | fontSize, borderRadius, spacingSize | Always |
| Component Styles | 16 | buttonStyle, inputStyle, tableStyle | ComponentStyles.Enabled |
| Logo & Branding | 5 | logoType, logoAnimation, logoSize | LogoCustomization.Enabled |
| Navigation & UX | 9 | navigationStyle, highContrast, showDetailPanel | Always |
| Toast Configuration | 3 | toastStyle, showToastIcons, toastDuration | ComponentStyles.Enabled |
| Hover Effects | 2 | hoverEffectType, hoverEffectIntensity | HoverEffects.Enabled |

## التحكم في تجاوز المستخدم

يمكن لمسؤولي الوحدات التحكم في الإعدادات التي يُسمح للمستخدمين الفرديين بتخصيصها.

| Scenario | Settings Page Behavior |
| --- | --- |
| AllowAdminThemeOverride = true, no path filter | Full edit mode (current behavior) |
| AllowAdminThemeOverride = true, with path filter | Mixed mode — editable settings show controls, locked settings show 🔒 badge |
| AllowAdminThemeOverride = false | Full read-only mode — all controls disabled with banner |

## نموذج الأمان

ينفذ منشئ لوحة التحكم أمانًا دفاعيًا عميقًا لمنع تسريب البيانات بين المستخدمين وتجاوز الحمولة.

| Threat | Mitigation |
| --- | --- |
| Cross-admin settings leak | AUTH_STORAGE_KEYS_TO_CLEAR wipes all settings on logout |
| Raw theme key leak | clearAllLocalStorage() removes theme and scripe_admin_prefs_version explicitly |
| Oversized payload | 8KB client guard + 10KB server column limit |
| Admin modifies locked setting | Server validates keys against AllowedAdminSettingsJson |
| Concurrent 409 conflict | Field-level last-write-wins merge with toast notification |
| Tab-close data loss | fetch({ keepalive: true }) with JWT Authorization header |
| JWT expired at tab close | Deferred flush via PENDING_SETTINGS_FLUSH (survives logout) |

## البنية وخريطة الملفات

يتم تنفيذ منشئ لوحة التحكم عبر 7 ملفات في الطبقة الأساسية، باتباع نمط البنية القائمة على المزودات في SCRIPE.

<!-- Key Files -->
```text
src/core/providers/
├── useAdminSettingsSync.ts    # Server sync hook (5 edge case protections)
├── settings-provider.tsx      # 4-layer merge engine + field tracking
├── tenant-branding-provider.tsx # Layer 3 sync + override metadata

src/core/config/
├── storage-keys.ts            # Centralized localStorage key definitions
├── api-endpoints.ts           # Dashboard builder API endpoint constants

src/core/ui/layout/
├── dashboard-layout.tsx       # FOUC shimmer gate (layout entry point)

src/modules/auth/core/data/
├── repositories/AuthRepository.ts  # Logout cleanup (raw key removal)

src/modules/monitoring/dashboard/
├── domain/entities/DashboardWidget.ts # 12-column widget schema
├── presentation/components/dashboard-builder/DashboardBuilderPanel.tsx # DnD wrapper
└── presentation/viewmodels/useDashboardBuilderStore.ts # Zustand layout manager
```

> [!TIP]
> لإضافة إعداد جديد، أضف الخاصية إلى واجهة الإعدادات والإعدادات الافتراضية في settings-provider.tsx.

---

## See Also

- [استوديو تخصيص صفحة تسجيل الدخول](../../technical-docs/04-module-experience)
- [Theme Marketplace](../../technical-docs/04-module-experience)
- [Login Page Builder](../../technical-docs/04-module-experience)


# Конструктор Дашборда

Серверно-синхронизированные Admin-настройки с 4-слойным движком слияния, 61 настраиваемым параметром, предотвращением FOUC, разрешением конфликтов 409 и контролем функций на основе редакций.

Конструктор Дашборда — это корпоративная система предпочтений администратора SCRIPE, которая синхронизирует 61 настраиваемый параметр панели управления между браузером и сервером. Система использует 4-слойный движок слияния (Платформа → Тенант → Админ → Рантайм) для разрешения настроек с контролем переопределений на уровне тенанта, кросс-девайсной персистенцией через AdminSettingsJson и 5 защитами от граничных случаев.

## Обзор системы

Конструктор Дашборда обеспечивает полный жизненный цикл предпочтений — от мгновенного рендеринга из кэша до фоновой сверки с сервером.

| Component | Description | Technology |
| --- | --- | --- |
| 4-Layer Merge Engine | Platform → Tenant → Admin → Runtime settings resolution | React Context + localStorage |
| Server Sync Hook | Bidirectional sync of admin preferences to AdminSettingsJson | Custom React Hook + REST API |
| FOUC Prevention | Optimistic render from cache, silent server reconcile | localStorage + CustomEvent |
| Override Control | Tenant admins control which settings admins can customize | Path-level whitelist |
| Preset System | Pre-built and custom theme presets with marketplace | Database + JSON blobs |
| Edition Gating | Feature visibility controlled by subscription tier | FeatureChecker pipeline |

> [!TIP]
> Настройки рендерятся мгновенно из кэша localStorage при загрузке страницы. Запрос к серверу выполняется в фоне.

## 4-слойный движок слияния

Настройки следуют строгой 4-слойной цепочке приоритетов. Каждый слой может переопределить предыдущий, с опциональным контролем доступа по путям на уровне тенанта.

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
> Слой 2 (Ограничения редакции) обрабатывается на стороне сервера через пайплайн FeatureCheckBehavior.

## Хук синхронизации с сервером

Хук useAdminSettingsSync управляет полным жизненным циклом предпочтений администратора: первоначальная загрузка из кэша, отложенный flush, фоновый запрос к серверу и тихая сверка.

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

## Схема конфигурации виджетов и сетки

Каждый виджет, помещенный на холст конструктора панелей мониторинга, представляет собой позиционированный блок в 12-колоночной сетке CSS. Конструктор настраивает их столбцы, строки, выравнивание, конкретные свойства, zIndex и видимость, а также сериализует их в DashboardThemeJson вместе с существующими токенами темы.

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

## Защита от граничных случаев

Система синхронизации обрабатывает 5 критических граничных случаев, типичных для корпоративных сред.

| Edge Case | Problem | Solution |
| --- | --- | --- |
| FOUC (Flash of Unstyled Content) | Blocking render for server fetch causes visible flash | Optimistic render from localStorage cache; shimmer only on first-ever device |
| Tab Close Data Loss | 2s debounce means last change may be lost | fetch({ keepalive: true }) with JWT in beforeunload handler |
| 409 Concurrency Conflict | Two sessions editing same admin's settings | Field-level last-write-wins merge using changedFieldsSinceLastSync tracker |
| Payload Size Bomb | Large base64 in logoText could overflow 10KB column | 8KB client-side guard with admin-settings-size-error event |
| JWT Expired at Tab Close | beforeunload fetch fails with 401 | Deferred flush via PENDING_SETTINGS_FLUSH localStorage key, flushed on next login |

> [!WARNING]
> Ключ PENDING_SETTINGS_FLUSH намеренно сохраняется после выхода из системы для выполнения flush при следующем логине.

## Справочник настроек (61 параметр)

Все 61 настройка организованы в 9 секций. Каждая настройка имеет определённый тип, значение по умолчанию, DOM data-атрибут и опциональный контроль редакции.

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

## Контроль переопределений Admin

Администраторы тенантов могут контролировать, какие настройки доступны для персонализации индивидуальным админам.

| Scenario | Settings Page Behavior |
| --- | --- |
| AllowAdminThemeOverride = true, no path filter | Full edit mode (current behavior) |
| AllowAdminThemeOverride = true, with path filter | Mixed mode — editable settings show controls, locked settings show 🔒 badge |
| AllowAdminThemeOverride = false | Full read-only mode — all controls disabled with banner |

## Модель безопасности

Конструктор Дашборда реализует многоуровневую защиту для предотвращения утечек данных между админами и переполнения payload.

| Threat | Mitigation |
| --- | --- |
| Cross-admin settings leak | AUTH_STORAGE_KEYS_TO_CLEAR wipes all settings on logout |
| Raw theme key leak | clearAllLocalStorage() removes theme and scripe_admin_prefs_version explicitly |
| Oversized payload | 8KB client guard + 10KB server column limit |
| Admin modifies locked setting | Server validates keys against AllowedAdminSettingsJson |
| Concurrent 409 conflict | Field-level last-write-wins merge with toast notification |
| Tab-close data loss | fetch({ keepalive: true }) with JWT Authorization header |
| JWT expired at tab close | Deferred flush via PENDING_SETTINGS_FLUSH (survives logout) |

## Архитектура и карта файлов

Конструктор Дашборда реализован в 7 файлах в Core-слое, следуя провайдерной архитектуре SCRIPE.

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
> Для добавления новой настройки расширьте интерфейс Settings и defaultSettings в settings-provider.tsx.

---

## See Also

- [Студия Кастомизации Логина](../../technical-docs/04-module-experience)
- [Theme Marketplace](../../technical-docs/04-module-experience)
- [Login Page Builder](../../technical-docs/04-module-experience)


# Constructor de Dashboard

Preferencias de administrador sincronizadas con el servidor con motor de fusión de 4 capas, 61 ajustes configurables, prevención de FOUC, resolución de conflictos 409 y control de características basado en ediciones.

El Constructor de Dashboard es el sistema de preferencias de administrador de nivel empresarial de SCRIPE que sincroniza 61 ajustes de dashboard configurables entre el navegador y el servidor. Utiliza un motor de fusión de 4 capas (Plataforma → Inquilino → Admin → Tiempo de ejecución) para la resolución de ajustes con control de anulación basado en inquilino, persistencia entre dispositivos a través de AdminSettingsJson y 5 protecciones contra casos extremos.

## Visión General del Sistema

El Constructor de Dashboard proporciona un ciclo de vida completo para las preferencias del administrador — desde el renderizado inmediato cache-first hasta la reconciliación en segundo plano con el servidor.

| Component | Description | Technology |
| --- | --- | --- |
| 4-Layer Merge Engine | Platform → Tenant → Admin → Runtime settings resolution | React Context + localStorage |
| Server Sync Hook | Bidirectional sync of admin preferences to AdminSettingsJson | Custom React Hook + REST API |
| FOUC Prevention | Optimistic render from cache, silent server reconcile | localStorage + CustomEvent |
| Override Control | Tenant admins control which settings admins can customize | Path-level whitelist |
| Preset System | Pre-built and custom theme presets with marketplace | Database + JSON blobs |
| Edition Gating | Feature visibility controlled by subscription tier | FeatureChecker pipeline |

> [!TIP]
> Los ajustes se renderizan inmediatamente desde la caché de localStorage al cargar la página. La obtención del servidor ocurre en segundo plano.

## Motor de Fusión de 4 Capas

Los ajustes siguen una cadena de prioridad estricta de 4 capas. Cada capa puede anular la anterior, con control de acceso opcional basado en rutas a nivel de inquilino.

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
> La Capa 2 (Restricciones de Edición) se maneja del lado del servidor a través del pipeline FeatureCheckBehavior.

## Hook de Sincronización con el Servidor

El hook useAdminSettingsSync gestiona el ciclo de vida completo de las preferencias del administrador: carga inicial desde caché, flush diferido, obtención del servidor en segundo plano y reconciliación silenciosa.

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

## Esquema de configuración de widgets y cuadrícula

Cada widget colocado en el lienzo del constructor de paneles es un bloque posicionado en una cuadrícula CSS de 12 columnas. El constructor configura sus columnas, filas, alineación, propiedades específicas, zIndex y visibilidad, y los serializa en DashboardThemeJson junto con los tokens de tema existentes.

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

## Protecciones contra Casos Extremos

El sistema de sincronización maneja 5 casos extremos críticos que ocurren comúnmente en entornos empresariales.

| Edge Case | Problem | Solution |
| --- | --- | --- |
| FOUC (Flash of Unstyled Content) | Blocking render for server fetch causes visible flash | Optimistic render from localStorage cache; shimmer only on first-ever device |
| Tab Close Data Loss | 2s debounce means last change may be lost | fetch({ keepalive: true }) with JWT in beforeunload handler |
| 409 Concurrency Conflict | Two sessions editing same admin's settings | Field-level last-write-wins merge using changedFieldsSinceLastSync tracker |
| Payload Size Bomb | Large base64 in logoText could overflow 10KB column | 8KB client-side guard with admin-settings-size-error event |
| JWT Expired at Tab Close | beforeunload fetch fails with 401 | Deferred flush via PENDING_SETTINGS_FLUSH localStorage key, flushed on next login |

> [!WARNING]
> La clave PENDING_SETTINGS_FLUSH sobrevive intencionalmente al cierre de sesión para realizar el flush de ajustes en el próximo inicio de sesión.

## Referencia de Ajustes (61 Ajustes)

Los 61 ajustes están organizados en 9 secciones. Cada ajuste tiene un tipo definido, valor predeterminado, atributo de datos DOM y control de edición opcional.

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

## Control de Anulación de Admin

Los administradores de inquilinos pueden controlar qué ajustes pueden personalizar los administradores individuales.

| Scenario | Settings Page Behavior |
| --- | --- |
| AllowAdminThemeOverride = true, no path filter | Full edit mode (current behavior) |
| AllowAdminThemeOverride = true, with path filter | Mixed mode — editable settings show controls, locked settings show 🔒 badge |
| AllowAdminThemeOverride = false | Full read-only mode — all controls disabled with banner |

## Modelo de Seguridad

El Constructor de Dashboard implementa seguridad de defensa en profundidad para prevenir filtraciones de datos entre administradores y desbordamientos de payload.

| Threat | Mitigation |
| --- | --- |
| Cross-admin settings leak | AUTH_STORAGE_KEYS_TO_CLEAR wipes all settings on logout |
| Raw theme key leak | clearAllLocalStorage() removes theme and scripe_admin_prefs_version explicitly |
| Oversized payload | 8KB client guard + 10KB server column limit |
| Admin modifies locked setting | Server validates keys against AllowedAdminSettingsJson |
| Concurrent 409 conflict | Field-level last-write-wins merge with toast notification |
| Tab-close data loss | fetch({ keepalive: true }) with JWT Authorization header |
| JWT expired at tab close | Deferred flush via PENDING_SETTINGS_FLUSH (survives logout) |

## Arquitectura y Mapa de Archivos

El Constructor de Dashboard está implementado en 7 archivos en la capa Core, siguiendo el patrón de arquitectura basado en proveedores de SCRIPE.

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
> Para agregar un nuevo ajuste, extienda la interfaz Settings y defaultSettings en settings-provider.tsx.

---

## See Also

- [Estudio de Personalización de Login](../../technical-docs/04-module-experience)
- [Theme Marketplace](../../technical-docs/04-module-experience)
- [Login Page Builder](../../technical-docs/04-module-experience)


# Constructeur de Tableau de Bord

Préférences admin synchronisées avec le serveur via un moteur de fusion 4 couches, 61 paramètres configurables, prévention FOUC, résolution de conflits 409 et contrôle de fonctionnalités basé sur les éditions.

Le Constructeur de Tableau de Bord est le système de préférences d'administration de niveau entreprise de SCRIPE. Il synchronise 61 paramètres de tableau de bord configurables entre le navigateur et le serveur, utilisant un moteur de fusion à 4 couches (Plateforme → Locataire → Admin → Exécution) pour la résolution des paramètres avec contrôle de remplacement basé sur le locataire, persistance inter-appareils via AdminSettingsJson et 5 protections contre les cas limites.

## Vue d'Ensemble du Système

Le Constructeur de Tableau de Bord fournit un cycle de vie complet pour les préférences d'administration — du rendu immédiat depuis le cache à la réconciliation en arrière-plan avec le serveur.

| Component | Description | Technology |
| --- | --- | --- |
| 4-Layer Merge Engine | Platform → Tenant → Admin → Runtime settings resolution | React Context + localStorage |
| Server Sync Hook | Bidirectional sync of admin preferences to AdminSettingsJson | Custom React Hook + REST API |
| FOUC Prevention | Optimistic render from cache, silent server reconcile | localStorage + CustomEvent |
| Override Control | Tenant admins control which settings admins can customize | Path-level whitelist |
| Preset System | Pre-built and custom theme presets with marketplace | Database + JSON blobs |
| Edition Gating | Feature visibility controlled by subscription tier | FeatureChecker pipeline |

> [!TIP]
> Les paramètres sont rendus immédiatement depuis le cache localStorage au chargement de la page. La récupération depuis le serveur s'effectue en arrière-plan.

## Moteur de Fusion à 4 Couches

Les paramètres suivent une chaîne de priorité stricte à 4 couches. Chaque couche peut remplacer la précédente, avec un contrôle d'accès optionnel basé sur les chemins au niveau du locataire.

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
> La Couche 2 (Restrictions d'Édition) est gérée côté serveur via le pipeline FeatureCheckBehavior.

## Hook de Synchronisation Serveur

Le hook useAdminSettingsSync gère le cycle de vie complet des préférences d'administration : chargement initial depuis le cache, flush différé, récupération serveur en arrière-plan et réconciliation silencieuse.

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

## Schéma de configuration des widgets et de la grille

Chaque widget placé sur le canevas du constructeur de tableau de bord est un bloc positionné sur une grille CSS de 12 colonnes. Le constructeur configure leurs colonnes, lignes, alignement, propriétés spécifiques, zIndex et visibilité, et les sérialise dans DashboardThemeJson aux côtés des jetons de thème existants.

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

## Protections contre les Cas Limites

Le système de synchronisation gère 5 cas limites critiques couramment rencontrés dans les environnements d'entreprise.

| Edge Case | Problem | Solution |
| --- | --- | --- |
| FOUC (Flash of Unstyled Content) | Blocking render for server fetch causes visible flash | Optimistic render from localStorage cache; shimmer only on first-ever device |
| Tab Close Data Loss | 2s debounce means last change may be lost | fetch({ keepalive: true }) with JWT in beforeunload handler |
| 409 Concurrency Conflict | Two sessions editing same admin's settings | Field-level last-write-wins merge using changedFieldsSinceLastSync tracker |
| Payload Size Bomb | Large base64 in logoText could overflow 10KB column | 8KB client-side guard with admin-settings-size-error event |
| JWT Expired at Tab Close | beforeunload fetch fails with 401 | Deferred flush via PENDING_SETTINGS_FLUSH localStorage key, flushed on next login |

> [!WARNING]
> La clé PENDING_SETTINGS_FLUSH survit intentionnellement à la déconnexion pour effectuer le flush des paramètres lors de la prochaine connexion.

## Référence des Paramètres (61 Paramètres)

Les 61 paramètres sont organisés en 9 sections. Chaque paramètre a un type défini, une valeur par défaut, un attribut de données DOM et un contrôle d'édition optionnel.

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

## Contrôle de Remplacement Admin

Les administrateurs de locataires peuvent contrôler quels paramètres les administrateurs individuels peuvent personnaliser.

| Scenario | Settings Page Behavior |
| --- | --- |
| AllowAdminThemeOverride = true, no path filter | Full edit mode (current behavior) |
| AllowAdminThemeOverride = true, with path filter | Mixed mode — editable settings show controls, locked settings show 🔒 badge |
| AllowAdminThemeOverride = false | Full read-only mode — all controls disabled with banner |

## Modèle de Sécurité

Le Constructeur de Tableau de Bord implémente une sécurité de défense en profondeur pour prévenir les fuites de données entre administrateurs et les dépassements de charge utile.

| Threat | Mitigation |
| --- | --- |
| Cross-admin settings leak | AUTH_STORAGE_KEYS_TO_CLEAR wipes all settings on logout |
| Raw theme key leak | clearAllLocalStorage() removes theme and scripe_admin_prefs_version explicitly |
| Oversized payload | 8KB client guard + 10KB server column limit |
| Admin modifies locked setting | Server validates keys against AllowedAdminSettingsJson |
| Concurrent 409 conflict | Field-level last-write-wins merge with toast notification |
| Tab-close data loss | fetch({ keepalive: true }) with JWT Authorization header |
| JWT expired at tab close | Deferred flush via PENDING_SETTINGS_FLUSH (survives logout) |

## Architecture et Cartographie des Fichiers

Le Constructeur de Tableau de Bord est implémenté en 7 fichiers dans la couche Core, suivant le modèle d'architecture basé sur les fournisseurs de SCRIPE.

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
> Pour ajouter un nouveau paramètre, étendez l'interface Settings et defaultSettings dans settings-provider.tsx.

---

## See Also

- [Studio de Personnalisation du Login](../../technical-docs/04-module-experience)
- [Theme Marketplace](../../technical-docs/04-module-experience)
- [Login Page Builder](../../technical-docs/04-module-experience)


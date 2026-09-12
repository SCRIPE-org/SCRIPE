# Module de Conformité

Automatisation de la conformité au RGPD, CCPA et PDPA — réglementations, traitement des DSR, gestion du consentement, rétention des données, inventaire et génération de rapports.

Le module de Conformité est le moteur de conformité réglementaire intégré de SCRIPE. Il aide les opérateurs de plateformes et leurs locataires à se conformer aux principales lois sur la protection des données (RGPD, CCPA, PDPA) via des outils automatisés pour gérer les demandes des personnes concernées, les registres de consentement, les politiques de rétention et générer des rapports de conformité prêts pour l'audit.

> [!NOTE]
> **Avis de Conformité**
> 
> Le module de Conformité est essentiel pour maintenir le respect des réglementations et éviter les amendes. Assurez-vous que toutes les fonctionnalités sont correctement mappées aux politiques de traitement des données.

| Claim | Current Code Reality | Documentation Rule |
| --- | --- | --- |
| Tier 2 plugin sandbox | Gateway, scoped auth, rate limiting, execution logs, iframe bridge, and key-value data boundaries | Do not describe as process or container isolation |
| Tier 1 plugins | Trusted in-process extensions | Only install trusted or certified code |
| Marketplace plugins | Infrastructure exists but production safety depends on review, isolation, billing, and payout hardening | Mark as partial or postponed for production commerce |

## Qu'est-ce que le Module de Conformité ?

Le module de Conformité fournit six sous-systèmes interconnectés qui couvrent le cycle de vie complet de conformité. Au lieu de concevoir des outils de conformité de toutes pièces, les locataires de SCRIPE bénéficient d'un système prêt pour la production qui suit, automatise et rend compte de leurs obligations de protection des données.

### Puzzle [modules.plugins.overview.featureTier1]

[modules.plugins.overview.featureTier1Desc]

### Shield [modules.plugins.overview.featureTier2]

[modules.plugins.overview.featureTier2Desc]

### Monitor [modules.plugins.overview.featureSDK]

[modules.plugins.overview.featureSDKDesc]

### Key [modules.plugins.overview.featureGateway]

[modules.plugins.overview.featureGatewayDesc]

### Activity [modules.plugins.overview.featureLogs]

[modules.plugins.overview.featureLogsDesc]

### Bell Événements Webhook

11 événements webhook en temps réel couvrant le cycle de vie des DSR, les changements de consentement, l'application de la rétention et la génération de rapports.

## [modules.plugins.overview.tiersTitle]

[modules.plugins.overview.tiersIntro]

| [modules.plugins.overview.thAspect] | [modules.plugins.overview.thTier1] | [modules.plugins.overview.thTier2] |
| --- | --- | --- |
| [modules.plugins.overview.rowWho] | [modules.plugins.overview.rowWhoT1] | [modules.plugins.overview.rowWhoT2] |
| [modules.plugins.overview.rowRuntime] | [modules.plugins.overview.rowRuntimeT1] | [modules.plugins.overview.rowRuntimeT2] |
| [modules.plugins.overview.rowFrontend] | [modules.plugins.overview.rowFrontendT1] | [modules.plugins.overview.rowFrontendT2] |
| [modules.plugins.overview.rowData] | [modules.plugins.overview.rowDataT1] | [modules.plugins.overview.rowDataT2] |
| [modules.plugins.overview.rowAuth] | [modules.plugins.overview.rowAuthT1] | [modules.plugins.overview.rowAuthT2] |
| [modules.plugins.overview.rowQuota] | [modules.plugins.overview.rowQuotaT1] | [modules.plugins.overview.rowQuotaT2] |

## [modules.plugins.overview.architectureTitle]

[modules.plugins.overview.architectureIntro]

```mermaid
graph TD
    catalog["[modules.plugins.overview.nodeCatalog]"]
    %% catalog: [modules.plugins.overview.nodeCatalogDesc]
    install["[modules.plugins.overview.nodeInstall]"]
    %% install: [modules.plugins.overview.nodeInstallDesc]
    tier1host["[modules.plugins.overview.nodeTier1Host]"]
    %% tier1host: [modules.plugins.overview.nodeTier1HostDesc]
    tier2gateway["[modules.plugins.overview.nodeTier2Gateway]"]
    %% tier2gateway: [modules.plugins.overview.nodeTier2GatewayDesc]
    sandbox["[modules.plugins.overview.nodeSandbox]"]
    %% sandbox: [modules.plugins.overview.nodeSandboxDesc]
    logs["[modules.plugins.overview.nodeLogs]"]
    %% logs: [modules.plugins.overview.nodeLogsDesc]
    catalog -->|"[modules.plugins.overview.connInstall]"| install
    install -->|"[modules.plugins.overview.connTier1]"| tier1host
    install -->|"[modules.plugins.overview.connTier2]"| tier2gateway
    tier2gateway -->|"[modules.plugins.overview.connRate]"| sandbox
    tier2gateway -->|"[modules.plugins.overview.connLog]"| logs
```

## [modules.plugins.overview.registrationTitle]

[modules.plugins.overview.registrationIntro]

```mermaid
graph TD
    register["[modules.plugins.overview.nodeRegRegister]"]
    %% register: [modules.plugins.overview.nodeRegRegisterDesc]
    publish(["[modules.plugins.overview.nodeRegPublish]"])
    %% publish: [modules.plugins.overview.nodeRegPublishDesc]
    version(["[modules.plugins.overview.nodeRegVersion]"])
    %% version: [modules.plugins.overview.nodeRegVersionDesc]
    install(["[modules.plugins.overview.nodeRegInstall]"])
    %% install: [modules.plugins.overview.nodeRegInstallDesc]
    upgrade{{"[modules.plugins.overview.nodeRegUpgrade]"}}
    %% upgrade: [modules.plugins.overview.nodeRegUpgradeDesc]
    uninstall["[modules.plugins.overview.nodeRegUninstall]"]
    %% uninstall: [modules.plugins.overview.nodeRegUninstallDesc]
    register -->|"[modules.plugins.overview.connRegDraft]"| publish
    publish -->|"[modules.plugins.overview.connRegPublish]"| version
    version -->|"[modules.plugins.overview.connRegVersion]"| install
    install -->|"[modules.plugins.overview.connRegActive]"| upgrade
    install -->|"[modules.plugins.overview.connRegChange]"| uninstall
```

## Architecture du Backend

Le backend de conformité suit la structure de module standard de 3 projets SCRIPE (Domain / Application / Infrastructure) avec un ComplianceDbContext et ComplianceController dédiés.

<!-- PluginsDbContext.cs -->
<!-- highlight lines: 3, 5, 7, 10 -->
```csharp
public abstract class PluginsDbContext : DbContext
{
    public DbSet<PluginDefinition>         PluginDefinitions         { get; set; }
    public DbSet<PluginVersion>            PluginVersions            { get; set; }
    public DbSet<PluginInstallation>       PluginInstallations       { get; set; }
    public DbSet<PluginPermissionGrant>    PluginPermissionGrants    { get; set; }
    public DbSet<PluginDataStore>          PluginDataStores          { get; set; }
    public DbSet<PluginApiKey>             PluginApiKeys             { get; set; }
    public DbSet<PluginWebhookSubscription>PluginWebhookSubscriptions{ get; set; }
    public DbSet<PluginExecutionLog>       PluginExecutionLogs       { get; set; }
}
```

### Commandes & Requêtes CQRS

Le module de Conformité utilise le modèle de médiateur CQRS standard de SCRIPE. Les commandes gèrent les opérations d'écriture et les requêtes gèrent les opérations de lecture, chacune ayant des validateurs FluentValidation dédiés.

| Type | [modules.plugins.overview.cqrsName] | Description |
| --- | --- | --- |
| Command | InstallPluginCommand | [modules.plugins.overview.cqrsInstall] |
| Command | UninstallPluginCommand | [modules.plugins.overview.cqrsUninstall] |
| Command | ActivatePluginCommand | [modules.plugins.overview.cqrsActivate] |
| Command | DeactivatePluginCommand | [modules.plugins.overview.cqrsDeactivate] |
| Command | UpgradePluginCommand | [modules.plugins.overview.cqrsUpgrade] |
| Command | UpdatePluginSettingsCommand | [modules.plugins.overview.cqrsSettings] |
| Command | RegisterPluginDefinitionCommand | [modules.plugins.overview.cqrsRegister] |
| Command | SetPluginDataCommand | [modules.plugins.overview.cqrsSetData] |
| Command | GrantPluginPermissionCommand | [modules.plugins.overview.cqrsGrant] |
| Command | SubscribePluginWebhookCommand | [modules.plugins.overview.cqrsSubscribe] |
| Query | GetPluginCatalogQuery | [modules.plugins.overview.cqrsCatalog] |
| Query | GetInstalledPluginsQuery | [modules.plugins.overview.cqrsInstalled] |
| Query | GetPluginDetailsQuery | [modules.plugins.overview.cqrsDetails] |
| Query | GetPluginDataQuery | [modules.plugins.overview.cqrsGetData] |
| Query | GetPluginExecutionLogsQuery | [modules.plugins.overview.cqrsLogs] |

## [modules.plugins.overview.entitiesTitle]

[modules.plugins.overview.entitiesIntro]

| [modules.plugins.overview.entityName] | [modules.plugins.overview.entityBase] | [modules.plugins.overview.entityPurpose] |
| --- | --- | --- |
| PluginDefinition | AuditableEntity<Guid> | [modules.plugins.overview.entityDefPurpose] |
| PluginVersion | AuditableEntity<Guid> | [modules.plugins.overview.entityVerPurpose] |
| PluginInstallation | AuditableEntity<Guid> | [modules.plugins.overview.entityInstPurpose] |
| PluginPermissionGrant | AuditableEntity<Guid> | [modules.plugins.overview.entityGrantPurpose] |
| PluginDataStore | AuditableEntity<Guid> | [modules.plugins.overview.entityDataPurpose] |
| PluginApiKey | AuditableEntity<Guid> | [modules.plugins.overview.entityKeyPurpose] |
| PluginWebhookSubscription | AuditableEntity<Guid> | [modules.plugins.overview.entityWebhookPurpose] |
| PluginExecutionLog | Entity<Guid> | [modules.plugins.overview.entityLogPurpose] |

## Architecture du Frontend

Le frontend est organisé en six sous-modules indépendants sous src/modules/compliance/, chacun avec ses propres couches de domaine, de données et de présentation suivant le modèle View/ViewModel.

<!-- Module Structure -->
```text
src/modules/plugins/
├── di.ts                              # DI container (PluginService → PluginRepository)
├── index.ts                           # Public exports (views, components, viewmodels)
└── src/
    ├── domain/
    │   ├── entities/                  # PluginCatalogItem, PluginInstallation,
    │   │                              #   PluginDefinition, PluginManifest
    │   └── interfaces/                # IPluginRepository, IPluginService
    ├── data/
    │   ├── models/PluginModels.ts     # API DTOs + PagedResult<T>
    │   ├── mappers/PluginMapper.ts    # DTO ↔ Entity conversion
    │   ├── repositories/              # PluginRepository (implements IPluginRepository)
    │   └── services/                  # PluginService (Axios via IApiService)
    └── presentation/
        ├── viewmodels/                # usePluginCatalogViewModel
        │                              # useInstalledPluginsViewModel
        │                              # usePluginSettingsViewModel
        │                              # usePluginLogsViewModel
        ├── views/                     # PluginCatalogView, InstalledPluginsView
        │                              # PluginSettingsView, PluginLogsView
        └── components/                # PluginCard, PluginInstallDialog
                                       # PluginHealthBadge
```

## [modules.plugins.overview.sdkTitle]

[modules.plugins.overview.sdkIntro]

<!-- SDK Structure -->
```text
src/core/plugins/
├── plugin-sdk/
│   ├── types.ts               # HostToPluginMessage | PluginToHostMessage
│   ├── PluginBridge.ts        # postMessage channel (origin-validated)
│   ├── PluginFrame.tsx        # iframe host component
│   ├── PluginThemeSync.ts     # dark/light/accent/RTL push to iframe
│   ├── PluginAuthRelay.ts     # scoped token delivery on request
│   ├── PluginNavigationBridge.ts  # iframe → host router.push()
│   ├── PluginToastBridge.ts   # iframe → host toast notifications
│   └── PluginEventBus.ts      # in-process plugin event dispatcher
├── plugin-host/
│   ├── usePluginHost.ts       # manages active plugin bridge map
│   └── PluginHostProvider.tsx # React context wiring all bridges
└── tier1/
    ├── federation-config.ts   # Module Federation shared deps manifest
    └── ModuleFederationLoader.tsx  # runtime loader for Tier 1 remotes
```

## Aperçu des Endpoints API

Tous les points de terminaison sont sous /api/v1/compliances/ et nécessitent une authentification avec la permission compliance.view.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/plugins/catalog` | [modules.plugins.overview.apiCatalog] | AdminOnly | `plugins_catalog.view` |
| `GET` | `/api/v1/plugins/catalog/{id}` | [modules.plugins.overview.apiCatalogId] | AdminOnly | `plugins_catalog.view` |
| `GET` | `/api/v1/plugins/installed` | [modules.plugins.overview.apiInstalled] | AdminOnly | `plugins_installed.view` |
| `POST` | `/api/v1/plugins/install` | [modules.plugins.overview.apiInstall] | AdminOnly | `plugins_catalog.install` |
| `DELETE` | `/api/v1/plugins/installed/{id}` | [modules.plugins.overview.apiUninstall] | AdminOnly | `plugins_catalog.uninstall` |
| `POST` | `/api/v1/plugins/installed/{id}/activate` | [modules.plugins.overview.apiActivate] | AdminOnly | `plugins_installed.manage` |
| `POST` | `/api/v1/plugins/installed/{id}/deactivate` | [modules.plugins.overview.apiDeactivate] | AdminOnly | `plugins_installed.manage` |
| `POST` | `/api/v1/plugins/installed/{id}/upgrade` | [modules.plugins.overview.apiUpgrade] | AdminOnly | `plugins_installed.manage` |
| `PUT` | `/api/v1/plugins/installed/{id}/settings` | [modules.plugins.overview.apiSettings] | AdminOnly | `plugins_installed.manage` |
| `GET` | `/api/v1/plugins/installed/{id}/logs` | [modules.plugins.overview.apiLogs] | AdminOnly | `plugins_execution_logs.view` |
| `POST` | `/api/v1/plugins/definitions` | [modules.plugins.overview.apiDefinitions] | AdminOnly | `plugins_definition.create` |
| `GET` | `/api/v1/plugins/context/tenant` | [modules.plugins.overview.apiContextTenant] | AdminOnly | -- |
| `POST` | `/api/v1/plugins/webhooks/subscribe` | [modules.plugins.overview.apiWebhookSub] | AdminOnly | `plugins_webhooks.manage` |
| `DELETE` | `/api/v1/plugins/webhooks/{id}` | [modules.plugins.overview.apiWebhookUnsub] | AdminOnly | `plugins_webhooks.manage` |
| `POST` | `/api/v1/plugin-api/v1/auth/tokens/exchange` | [modules.plugins.overview.apiTokenExchange] | ApiKey | -- |
| `GET` | `/api/v1/plugin-api/v1/data/{installId}/{ns}` | [modules.plugins.overview.apiDataGet] | ApiKey | -- |
| `PUT` | `/api/v1/plugin-api/v1/data/{installId}/{ns}/{key}` | [modules.plugins.overview.apiDataSet] | ApiKey | -- |
| `DELETE` | `/api/v1/plugin-api/v1/data/{installId}/{ns}/{key}` | [modules.plugins.overview.apiDataDelete] | ApiKey | -- |

## Événements Webhook

Le module de Conformité déclenche 11 événements webhook en temps réel auxquels les systèmes externes peuvent s'abonner. Les événements sont enregistrés via le ComplianceWebhookEventCatalog et distribués par la pipeline IWebhookDispatcher.

| Clé de l'Événement | [modules.plugins.overview.webhookTrigger] | Description |
| --- | --- | --- |
| plugin.installed | [modules.plugins.overview.whInstalled] | [modules.plugins.overview.whInstalledDesc] |
| plugin.uninstalled | [modules.plugins.overview.whUninstalled] | [modules.plugins.overview.whUninstalledDesc] |
| plugin.activated | [modules.plugins.overview.whActivated] | [modules.plugins.overview.whActivatedDesc] |
| plugin.deactivated | [modules.plugins.overview.whDeactivated] | [modules.plugins.overview.whDeactivatedDesc] |
| plugin.upgraded | [modules.plugins.overview.whUpgraded] | [modules.plugins.overview.whUpgradedDesc] |
| plugin.health_failed | [modules.plugins.overview.whHealthFailed] | [modules.plugins.overview.whHealthFailedDesc] |
| plugin.rate_limit_exceeded | [modules.plugins.overview.whRateLimit] | [modules.plugins.overview.whRateLimitDesc] |

## [modules.plugins.overview.jobsTitle]

[modules.plugins.overview.jobsIntro]

| [modules.plugins.overview.jobId] | [modules.plugins.overview.jobSchedule] | [modules.plugins.overview.jobDesc] |
| --- | --- | --- |
| plugins-soft-delete-cleanup | [modules.plugins.overview.jobSched1] | [modules.plugins.overview.jobDesc1] |
| plugins-health-check | [modules.plugins.overview.jobSched2] | [modules.plugins.overview.jobDesc2] |
| plugins-data-cleanup | [modules.plugins.overview.jobSched3] | [modules.plugins.overview.jobDesc3] |

## [modules.plugins.overview.permissionsTitle]

[modules.plugins.overview.permissionsIntro]

| [modules.plugins.overview.permKey] | [modules.plugins.overview.permGrants] |
| --- | --- |
| plugins_catalog.view | [modules.plugins.overview.permCatalogView] |
| plugins_catalog.install | [modules.plugins.overview.permCatalogInstall] |
| plugins_catalog.uninstall | [modules.plugins.overview.permCatalogUninstall] |
| plugins_installed.view | [modules.plugins.overview.permInstalledView] |
| plugins_installed.manage | [modules.plugins.overview.permInstalledManage] |
| plugins_execution_logs.view | [modules.plugins.overview.permLogs] |
| plugins_definition.create | [modules.plugins.overview.permDefCreate] |
| plugins_permissions.manage | [modules.plugins.overview.permPermManage] |
| plugins_webhooks.manage | [modules.plugins.overview.permWebhooks] |

## Guide de Démarrage Rapide

### Step 1: Alimenter les Données de Conformité

Exécutez le seeder de développement pour remplir les profils réglementaires, les buts de consentement types et les politiques de rétention pour votre environnement de test.

```bash
scripe db add-migration Initial -m Plugins
scripe db update -m Plugins
```

### Step 2: Configurer les Profils Réglementaires

Accédez à Conformité → Réglementations dans le panneau d'administration. Activez les réglementations sous lesquelles votre plateforme opère (RGPD, CCPA, PDPA). Chaque réglementation définit les délais de SLA et les sanctions qui seront appliquées.

```json
POST /api/v1/plugins/definitions
{
  "key": "my-plugin",
  "name": "My Plugin",
  "nameAr": "مكوني",
  "description": "A test plugin",
  "descriptionAr": "وصف",
  "tier": 2,
  "scope": 1,
  "baseUrl": "https://plugin.example.com",
  "frontendUrl": "https://plugin.example.com/ui",
  "manifestJson": "{\"key\":\"my-plugin\",\"version\":\"1.0.0\",\"tier\":\"tier2\"}"
}
```

### Step 3: Soumettre une DSR de Test

Créez une demande de droits pour tester le cycle de vie. Le système validera la demande, calculera le délai de SLA et la mettra à disposition pour attribution à un officier de conformité.

```json
POST /api/v1/plugins/install
{
  "pluginDefinitionId": "<definitionId>",
  "tenantId": "<tenantId>",
  "installedByUserId": "<userId>"
}
```

### Step 4: Enregistrer le Consentement et Configurer la Rétention

Définissez les buts de consentement (Marketing, Analyses, Tiers) et configurez les politiques de rétention pour chaque catégorie de données. La tâche d'application de la rétention appliquera automatiquement les actions configurées lorsque les données dépassent le délai.

```http
POST /api/v1/plugins/installed/{installationId}/activate?tenantId={tenantId}
```

### Step 5: Générer un Rapport de Conformité

Mettez en file d'attente un rapport de conformité asynchrone. Le rapport sera généré en arrière-plan et apparaîtra dans la liste des rapports dès qu'il sera prêt. Téléchargez-le au format CSV, JSON, XLSX ou PDF.

## Considérations de Sécurité

Les données de conformité sont parmi les plus sensibles de la plateforme. Tous les points de terminaison sont protégés par l'authentification JWT, l'autorisation basée sur les rôles et le transfert d'identifiants chiffrés. Les données personnelles dans les DSR et les registres de consentement sont soumises à des restrictions de sécurité au niveau du champ.

> [!WARNING]
> **Avertissement de Protection des Données**
> 
> Les données de conformité contiennent des informations personnelles (PII). Assurez-vous que les contrôles d'accès, la journalisation d'audit et le chiffrement des données appropriés sont configurés. Ne divulguez jamais d'endpoints de conformité bruts sans authentification.

| Pratiques Recommandées | Anti-patterns à Éviter |
| --- | --- |
| ✅ Activer la sécurité au niveau du champ pour les champs PII dans les réponses DSR | ❌ Ne jamais exposer les points de terminaison DSR sans authentification réservée aux administrateurs (AdminOnly) |
| ✅ Configurer des secrets de webhook pour tous les abonnements aux événements de conformité | ❌ Ne jamais sauter le suivi de version du consentement — cela annule la piste d'audit |
| ✅ Définir des politiques de rétention pour les données de conformité elles-mêmes (méta-conformité) | ❌ Ne jamais supprimer définitivement les dossiers de conformité — utilisez toujours la suppression logique (soft-delete) |
| ✅ Examiner régulièrement les journaux d'audit pour détecter les tentatives d'accès non autorisées | ❌ Ne jamais contourner le répartiteur de webhooks pour les événements de conformité |

---

## See Also

- [[modules.plugins.sdk.title]](../../technical-docs/09-modules/plugins)
- [Tâches en Arrière-plan (Background Jobs)](../../technical-docs/07-infrastructure)
- [Modèle CQRS](../../technical-docs/02-architecture)


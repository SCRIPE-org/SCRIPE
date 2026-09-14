# Compliance-Modul

Automatisierung der DSGVO-, CCPA- und PDPA-Konformität — Vorschriften, DSR-Bearbeitung, Einwilligungsverwaltung, Datenaufbewahrung, Inventar und Berichtserstellung.

Das Compliance-Modul ist die integrierte regulatorische Compliance-Engine von SCRIPE. Es hilft Plattformbetreibern und deren Mandanten, die wichtigsten Datenschutzgesetze (DSGVO, CCPA, PDPA) einzuhalten, indem es automatisierte Tools zur Verwaltung von Betroffenenanfragen, Einwilligungsdatensätzen und Aufbewahrungsrichtlinien sowie zur Erstellung prüfungsbereiter Compliance-Berichte bereitstellt.

> [!NOTE]
> **Compliance-Hinweis**
> 
> Das Compliance-Modul ist entscheidend für die Einhaltung gesetzlicher Vorschriften und die Vermeidung von Geldbußen. Stellen Sie sicher, dass alle Funktionen korrekt den Datenverarbeitungsrichtlinien zugeordnet sind.

| Claim | Current Code Reality | Documentation Rule |
| --- | --- | --- |
| Tier 2 plugin sandbox | Gateway, scoped auth, rate limiting, execution logs, iframe bridge, and key-value data boundaries | Do not describe as process or container isolation |
| Tier 1 plugins | Trusted in-process extensions | Only install trusted or certified code |
| Marketplace plugins | Infrastructure exists but production safety depends on review, isolation, billing, and payout hardening | Mark as partial or postponed for production commerce |

## Was ist das Compliance-Modul?

Das Compliance-Modul bietet sechs miteinander verbundene Subsysteme, die den gesamten Compliance-Lebenszyklus abdecken. Anstatt Compliance-Tools von Grund auf neu zu entwickeln, erhalten SCRIPE-Mandanten ein produktionsbereites System, das ihre Datenschutzverpflichtungen verfolgt, automatisiert und darüber berichtet.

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

### Bell Webhook-Ereignisse

11 Echtzeit-Webhook-Ereignisse, die den DSR-Lebenszyklus, Einwilligungsänderungen, die Durchsetzung der Aufbewahrung und die Berichtserstellung abdecken.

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

## Backend-Architektur

Das Compliance-Backend folgt dem standardmäßigen dreiphasigen SCRIPE-Modullayout (Domain / Application / Infrastructure) mit einem dedizierten ComplianceDbContext und ComplianceController.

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

### CQRS-Befehle & -Abfragen

Das Compliance-Modul verwendet das standardmäßige SCRIPE-Mediator-CQRS-Muster. Befehle verarbeiten Schreibvorgänge und Abfragen verarbeiten Lesevorgänge, jeweils mit dedizierten FluentValidation-Validatoren.

| Typ | [modules.plugins.overview.cqrsName] | Beschreibung |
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

## Frontend-Architektur

Das Frontend ist in sechs unabhängige Submodule unter src/modules/compliance/ unterteilt, die jeweils über eigene Domain-, Daten- und Präsentationsschichten verfügen und dem View/ViewModel-Muster folgen.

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

## API-Endpunkte Übersicht

Alle Endpunkte befinden sich unter /api/v1/compliances/ und erfordern eine Authentifizierung mit der Berechtigung compliance.view.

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

## Webhook-Ereignisse

Das Compliance-Modul löst 11 Echtzeit-Webhook-Ereignisse aus, die externe Systeme abonnieren können. Ereignisse werden automatisch über den ComplianceWebhookEventCatalog registriert und über die IWebhookDispatcher-Pipeline versendet.

| Ereignisschlüssel | [modules.plugins.overview.webhookTrigger] | Beschreibung |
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

## Schnellstartanleitung

### Step 1: Compliance-Daten einspielen

Führen Sie den Entwicklungs-Seeder aus, um Regulierungsprofile, Muster-Einwilligungszwecke und Aufbewahrungsrichtlinien für Ihre Testumgebung zu füllen.

```bash
scripe db add-migration Initial -m Plugins
scripe db update -m Plugins
```

### Step 2: Regulierungsprofile konfigurieren

Navigieren Sie im Admin-Panel zu Compliance → Regulations. Aktivieren Sie die Vorschriften, unter denen Ihre Plattform betrieben wird (DSGVO, CCPA, PDPA). Jede Vorschrift definiert die SLA-Fristen und Strafstrukturen, die durchgesetzt werden.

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

### Step 3: Eine Test-DSR einreichen

Erstellen Sie eine Betroffenenanfrage, um den gesamten Lebenszyklus zu testen. Das System validiert die Anfrage, berechnet die SLA-Frist und stellt sie zur Zuweisung an einen Compliance-Beauftragten bereit.

```json
POST /api/v1/plugins/install
{
  "pluginDefinitionId": "<definitionId>",
  "tenantId": "<tenantId>",
  "installedByUserId": "<userId>"
}
```

### Step 4: Einwilligung erfassen & Aufbewahrung konfigurieren

Richten Sie Einwilligungszwecke ein (Marketing, Analysen, Dritte) und konfigurieren Sie Aufbewahrungsrichtlinien für jede Datenkategorie. Der Aufbewahrungsdurchsetzungsjob wendet automatisch die konfigurierten Aktionen an, wenn Daten das Aufbewahrungsalter überschreiten.

```http
POST /api/v1/plugins/installed/{installationId}/activate?tenantId={tenantId}
```

### Step 5: Compliance-Bericht generieren

Reihen Sie einen asynchronen Compliance-Bericht ein. Der Bericht wird im Hintergrund generiert und erscheint in der Berichtsliste, sobald er fertig ist. Laden Sie ihn im CSV-, JSON-, XLSX- oder PDF-Format herunter.

## Sicherheitsüberlegungen

Compliance-Daten gehören zu den sensibelsten auf der Plattform. Alle Endpunkte sind durch JWT-Authentifizierung, rollenbasierte Autorisierung und verschlüsselte ID-Übertragung geschützt. Personenbezogene Daten in DSRs und Einwilligungsdatensätzen unterliegen Sicherheitsbeschränkungen auf Feldebene.

> [!WARNING]
> **Datenschutz-Warnung**
> 
> Compliance-Daten enthalten personenbezogene Daten (PII). Stellen Sie sicher, dass geeignete Zugriffskontrollen, Audit-Protokollierung und Datenverschlüsselung konfiguriert sind. Legen Sie niemals rohe Compliance-Endpunkte ohne Authentifizierung offen.

| Empfohlene Praktiken | Zu vermeidende Anti-Patterns |
| --- | --- |
| ✅ Aktivieren Sie die Feldebenen-Sicherheit für PII-Felder in DSR-Antworten | ❌ Legen Sie DSR-Endpunkte niemals ohne AdminOnly-Authentifizierung offen |
| ✅ Konfigurieren Sie Webhook-Secrets für alle Abonnements von Compliance-Ereignissen | ❌ Überspringen Sie niemals die Einwilligungsversionsverfolgung — dies macht den Audit-Trail ungültig |
| ✅ Legen Sie Aufbewahrungsrichtlinien für Compliance-Daten selbst fest (Meta-Compliance) | ❌ Löschen Sie Compliance-Datensätze niemals dauerhaft — verwenden Sie immer Soft-Delete |
| ✅ Überprüfen Sie regelmäßig die Audit-Protokolle auf unbefugte Zugriffsversuche | ❌ Umgehen Sie niemals den Webhook-Dispatcher für Compliance-Ereignisse |

---

## See Also

- [[modules.plugins.sdk.title]](../../technical-docs/09-modules/plugins)
- [Hintergrundjobs (Background Jobs)](../../technical-docs/07-infrastructure)
- [CQRS-Muster](../../technical-docs/02-architecture)


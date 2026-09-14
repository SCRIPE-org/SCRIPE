# Módulo de Cumplimiento

Automatización del cumplimiento de RGPD, CCPA y PDPA: regulaciones, procesamiento de DSR, gestión de consentimiento, retención de datos, inventario y generación de informes.

El módulo de Cumplimiento es el motor integrado de cumplimiento normativo de SCRIPE. Ayuda a los operadores de la plataforma y a sus inquilinos a cumplir con las principales leyes de protección de datos (RGPD, CCPA, PDPA) mediante herramientas automatizadas para gestionar las solicitudes de los interesados, los registros de consentimiento, las políticas de retención y la generación de informes listos para auditorías.

> [!NOTE]
> **Aviso de Cumplimiento**
> 
> El módulo de Cumplimiento es fundamental para mantener el cumplimiento normativo y evitar multas. Asegúrese de que todas las funciones estén mapeadas correctamente a las políticas de procesamiento de datos.

| Claim | Current Code Reality | Documentation Rule |
| --- | --- | --- |
| Tier 2 plugin sandbox | Gateway, scoped auth, rate limiting, execution logs, iframe bridge, and key-value data boundaries | Do not describe as process or container isolation |
| Tier 1 plugins | Trusted in-process extensions | Only install trusted or certified code |
| Marketplace plugins | Infrastructure exists but production safety depends on review, isolation, billing, and payout hardening | Mark as partial or postponed for production commerce |

## ¿Qué es el Módulo de Cumplimiento?

El módulo de Cumplimiento proporciona seis sub-sistemas interconectados que cubren el ciclo de vida completo de cumplimiento. En lugar de crear herramientas de cumplimiento desde cero, los inquilinos de SCRIPE obtienen un sistema listo para producción que rastrea, automatiza e informa sobre sus obligaciones de protección de datos.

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

### Bell Eventos de Webhook

11 eventos de webhook en tiempo real que cubren el ciclo de vida de DSR, cambios de consentimiento, aplicación de retención y generación de informes.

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

## Arquitectura del Backend

El backend de cumplimiento sigue el diseño estándar de módulo de 3 proyectos de SCRIPE (Domain / Application / Infrastructure) con un ComplianceDbContext y ComplianceController dedicados.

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

### Comandos y Consultas CQRS

El módulo de Cumplimiento utiliza el patrón mediador CQRS estándar de SCRIPE. Los comandos manejan operaciones de escritura y las consultas manejan operaciones de lectura, cada uno con validadores dedicados de FluentValidation.

| Tipo | [modules.plugins.overview.cqrsName] | Descripción |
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

## Arquitectura del Frontend

El frontend está organizado como seis sub-módulos independientes bajo src/modules/compliance/, cada uno con sus propias capas de dominio, datos y presentación siguiendo el patrón View/ViewModel.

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

## Resumen de Endpoints de API

Todos los endpoints están bajo /api/v1/compliances/ y requieren autenticación con el permiso compliance.view.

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

## Eventos de Webhook

El módulo de Cumplimiento activa 11 eventos de webhook en tiempo real a los que se pueden suscribir sistemas externos. Los eventos se registran automáticamente a través de ComplianceWebhookEventCatalog y se distribuyen a través de la tubería IWebhookDispatcher.

| Clave de Evento | [modules.plugins.overview.webhookTrigger] | Descripción |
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

## Guía de Inicio Rápido

### Step 1: Sembrar Datos de Cumplimiento

Ejecute el sembrador de desarrollo para rellenar perfiles regulatorios, propósitos de consentimiento de muestra y políticas de retención para su entorno de prueba.

```bash
scripe db add-migration Initial -m Plugins
scripe db update -m Plugins
```

### Step 2: Configurar Perfiles Regulatorios

Vaya a Cumplimiento → Regulaciones en el panel de administración. Habilite las regulaciones bajo las cuales opera su plataforma (RGPD, CCPA, PDPA). Cada regulación define los plazos de SLA y las estructuras de sanciones que se aplicarán.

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

### Step 3: Enviar un DSR de Prueba

Cree una solicitud de derechos del interesado para probar el ciclo de vida completo. El sistema validará la solicitud, calculará el plazo de SLA y la pondrá a disposición para su asignación a un oficial de cumplimiento.

```json
POST /api/v1/plugins/install
{
  "pluginDefinitionId": "<definitionId>",
  "tenantId": "<tenantId>",
  "installedByUserId": "<userId>"
}
```

### Step 4: Registrar Consentimiento y Configurar Retención

Configure los propósitos del consentimiento (Marketing, Análisis, Terceros) y configure las políticas de retención para cada categoría de datos. El trabajo de aplicación de retención aplicará automáticamente las acciones configuradas cuando los datos superen el período de retención.

```http
POST /api/v1/plugins/installed/{installationId}/activate?tenantId={tenantId}
```

### Step 5: Generar un Informe de Cumplimiento

Encole un informe de cumplimiento asincrónico. El informe se generará en segundo paso y aparecerá en la lista de informes una vez que esté listo. Descárguelo en formato CSV, JSON, XLSX o PDF.

## Consideraciones de Seguridad

Los datos de cumplimiento se encuentran entre los más sensibles de la plataforma. Todos los endpoints están protegidos por autenticación JWT, autorización basada en roles y tránsito cifrado de ID. Los datos personales en DSR y registros de consentimiento están sujetos a restricciones de seguridad a nivel de campo.

> [!WARNING]
> **Advertencia de Protección de Datos**
> 
> Los datos de cumplimiento contienen información de identificación personal (PII). Asegúrese de configurar los controles de acceso adecuados, el registro de auditoría y el cifrado de datos. Nunca exponga endpoints de cumplimiento sin procesar sin autenticación.

| Prácticas Recomendadas | Antipatrones a Evitar |
| --- | --- |
| ✅ Habilite la seguridad a nivel de campo para los campos PII en las respuestas DSR | ❌ Nunca exponga los endpoints de DSR sin autenticación de solo administrador (AdminOnly) |
| ✅ Configure secretos de webhook para todas las suscripciones a eventos de cumplimiento | ❌ Nunca omita el seguimiento de la versión del consentimiento: invalida la pista de auditoría |
| ✅ Establezca políticas de retención para los mismos datos de cumplimiento (meta-cumplimiento) | ❌ Nunca elimine permanentemente los registros de cumplimiento; use siempre la eliminación lógica (soft-delete) |
| ✅ Revise los registros de auditoría regularmente para detectar intentos de acceso no autorizados | ❌ Nunca omita el despachador de webhooks para los eventos de cumplimiento |

---

## See Also

- [[modules.plugins.sdk.title]](../../technical-docs/09-modules/plugins)
- [Trabajos en Segundo Plano (Background Jobs)](../../technical-docs/07-infrastructure)
- [Patrón CQRS](../../technical-docs/02-architecture)


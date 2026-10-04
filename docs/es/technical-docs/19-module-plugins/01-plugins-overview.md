# Visión General del Sistema de Plugins

Plataforma de plugins de dos niveles con plugins certificados en proceso y plugins aislados para marketplace.

El sistema de plugins es el motor de extensibilidad de SCRIPE. Permite a los operadores instalar plugins Tier 1 en el mismo proceso con acceso total a la infraestructura, y plugins Tier 2 de terceros en un gateway REST aislado.

> [!NOTE]
> **Plataforma de Plugins Empresarial**
> 
> Cubre el ciclo de vida completo: definición, instalación, activación, actualización, comprobación de estado, registros de auditoría y SDK de frontend mediante postMessage.

| Claim | Current Code Reality | Documentation Rule |
| --- | --- | --- |
| Tier 2 plugin sandbox | Gateway, scoped auth, rate limiting, execution logs, iframe bridge, and key-value data boundaries | Do not describe as process or container isolation |
| Tier 1 plugins | Trusted in-process extensions | Only install trusted or certified code |
| Marketplace plugins | Infrastructure exists but production safety depends on review, isolation, billing, and payout hardening | Mark as partial or postponed for production commerce |

## ¿Qué es el Sistema de Plugins?

Proporciona una arquitectura de dos niveles para ampliar la plataforma. Los plugins Tier 1 se integran directamente en el runtime de .NET vía IPluginStartup. Los Tier 2 se comunican a través de un gateway REST y un SDK postMessage.

### Puzzle Tier 1 — Plugins Certificados

Plugins en proceso con acceso total a inyección de dependencias, Module Federation y contrato IPluginStartup.

### Shield Tier 2 — Plugins en Sandbox

Plugins aislados vía REST gateway con limitación de frecuencia, tokens específicos y almacén clave-valor exclusivo.

### Monitor SDK de Plugins

Protocolo de comunicación seguro por postMessage con adaptadores tipados para temas, autenticación y navegación.

### Key API Gateway

Gateway autenticado con cuotas de uso por inquilino, registro de actividad y gestión de claves API.

### Activity Registros de Ejecución

Historial inmutable por instalación que almacena punto final, duración, código HTTP y resultado.

### Bell Eventos de Webhook

7 eventos del sistema (instalación, desinstalación, activación, desactivación, actualización, error de salud, limitación).

## Comparativa de Niveles

El modelo separa las funciones internas críticas de los complementos de terceros con barreras de seguridad infranqueables.

| Aspecto | Tier 1 (Certificado) | Tier 2 (Marketplace) |
| --- | --- | --- |
| Responsable | Equipo interno / Socios certificados | Desarrolladores terceros / Comunidad |
| Entorno | En proceso (mismo runtime .NET) | Sandbox REST aislado |
| Frontend | Module Federation (React compartido) | iframe + SDK postMessage |
| Acceso a Datos | Acceso total a DI y base de datos | Exclusivamente almacén clave-valor |
| Autenticación | JWT del Host | Token restringido del plugin |
| Cuota | Sin límite (confianza total) | 60 peticiones/minuto por instalación |

## Arquitectura del Sistema

Orquesta desde el registro en el catálogo hasta la auditoría continua de ejecuciones.

```mermaid
graph TD
    catalog["Catálogo de Plugins"]
    %% catalog: Registro de todas las definiciones de plugins disponibles con nivel, estado y manifiesto.
    install["Instalación"]
    %% install: Registro de instalación del inquilino con JSON de configuración y estado de salud.
    tier1host["Host de Nivel 1"]
    %% tier1host: IPluginHost — detecta IPluginStartup y activa plugins dentro del proceso.
    tier2gateway["Pasarela de Nivel 2"]
    %% tier2gateway: IPluginGateway — reenvía HTTP a la BaseUrl del plugin con autenticación.
    sandbox["Limitador de Frecuencia"]
    %% sandbox: PluginSandbox — ventana deslizante de 60 peticiones/min por inquilino e instalación.
    logs["Registros de Ejecución"]
    %% logs: Registros inmutables PluginExecutionLog por cada llamada a través de la pasarela.
    catalog -->|"instalar"| install
    install -->|"Nivel 1"| tier1host
    install -->|"Nivel 2"| tier2gateway
    tier2gateway -->|"control de tasa"| sandbox
    tier2gateway -->|"registrar resultado"| logs
```

## Ciclo de Vida de Registro de Extensiones

Las extensiones transitan desde la validación del manifiesto y pruebas en sandbox hasta su publicación productiva.

```mermaid
graph TD
    register["Registrar Complemento"]
    %% register: Envío del manifiesto del plugin, esquema del paquete y permisos.
    publish(["Publicar en el Registro"])
    %% publish: Validación de firmas digitales y publicación en el marketplace.
    version(["Versión SemVer"])
    %% version: Etiquetado inmutable de versiones con scripts de migración de datos.
    install(["Instalación en Inquilino"])
    %% install: Aprovisionamiento de sandbox aislada, cuotas de almacenamiento y webhooks.
    upgrade{{"Actualización Sin Interrupciones"}}
    %% upgrade: Migración de esquemas automática y sustitución transparente de iframe.
    uninstall["Desinstalación Limpia"]
    %% uninstall: Archivado del almacén de datos y revocación de alcances de acceso.
    register -->|"Borrador a Revisión"| publish
    publish -->|"Revisión a Publicación"| version
    version -->|"Publicación a Versionado"| install
    install -->|"Versión a Instalación Activa"| upgrade
    install -->|"Activo a Actualización"| uninstall
```

## Arquitectura Backend

Sigue el esquema de Clean Architecture de 3 capas: Plugins.Domain → Plugins.Application → Plugins.Infrastructure.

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

Registra controladores MediatR con validadores FluentValidation para cada operación de ciclo de vida.

| Tipo | Manejador | Descripción |
| --- | --- | --- |
| Command | InstallPluginCommand | Instalar una definición de plugin para un inquilino |
| Command | UninstallPluginCommand | Eliminar una instalación de plugin y limpiar datos asociados |
| Command | ActivatePluginCommand | Establecer estado de instalación en 'Activo' |
| Command | DeactivatePluginCommand | Establecer estado de instalación en 'Desactivado' |
| Command | UpgradePluginCommand | Actualizar a una nueva versión del plugin |
| Command | UpdatePluginSettingsCommand | Actualizar el JSON de configuración de la instalación |
| Command | RegisterPluginDefinitionCommand | Registrar una nueva definición de plugin en el catálogo |
| Command | SetPluginDataCommand | Insertar o actualizar entrada clave-valor en el almacén de datos del plugin |
| Command | GrantPluginPermissionCommand | Conceder un permiso a una instalación de plugin |
| Command | SubscribePluginWebhookCommand | Suscribirse a un evento de webhook de la plataforma |
| Query | GetPluginCatalogQuery | Listar todos los plugins publicados en el catálogo |
| Query | GetInstalledPluginsQuery | Listar todas las instalaciones de un inquilino |
| Query | GetPluginDetailsQuery | Obtener detalles completos de una definición de plugin |
| Query | GetPluginDataQuery | Leer entradas del almacén de datos para un espacio de nombres |
| Query | GetPluginExecutionLogsQuery | Obtener registros de ejecución paginados para una instalación |

## Entidades del Dominio de Extensiones

Comprende 8 entidades; los registros de ejecución son append-only, mientras las demás admiten borrado lógico.

| Entidad | Clase Base | Propósito |
| --- | --- | --- |
| PluginDefinition | AuditableEntity<Guid> | Entrada del catálogo de plugins — global, no restringida al inquilino |
| PluginVersion | AuditableEntity<Guid> | Historial de versiones por definición de plugin |
| PluginInstallation | AuditableEntity<Guid> | Registro de instalación por inquilino con JSON de configuración |
| PluginPermissionGrant | AuditableEntity<Guid> | Registro de consentimiento para un permiso otorgado al plugin |
| PluginDataStore | AuditableEntity<Guid> | Almacén clave-valor de Nivel 2 (espacio de nombres + clave + valor JSON) |
| PluginApiKey | AuditableEntity<Guid> | Clave de API con hash SHA-256 para autenticación en la pasarela |
| PluginWebhookSubscription | AuditableEntity<Guid> | Suscripción a webhooks para eventos de la plataforma |
| PluginExecutionLog | Entity<Guid> | Registro inmutable de llamadas de pasarela (sin borrado suave) |

## Arquitectura Frontend de Extensiones

Patrón MVVM estricto donde los ViewModels gestionan el estado y las mutaciones mediante TanStack Query.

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

## Kit de Desarrollo de Extensiones (SDK)

Ubicado en src/core/plugins/, facilita la comunicación anfitrión-extensión mediante postMessage o Module Federation.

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

## Puntos de Entrada API

Rutas administrativas bajo /api/v1/plugins/ y pasarela de sandbox aislada bajo /api/v1/plugin-api/v1/.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/plugins/catalog` | Explorar plugins publicados en el catálogo | AdminOnly | `plugins_catalog.view` |
| `GET` | `/api/v1/plugins/catalog/{id}` | Obtener detalles completos de una definición de plugin específica | AdminOnly | `plugins_catalog.view` |
| `GET` | `/api/v1/plugins/installed` | Listar todos los plugins instalados para un inquilino | AdminOnly | `plugins_installed.view` |
| `POST` | `/api/v1/plugins/install` | Instalar un plugin para un inquilino | AdminOnly | `plugins_catalog.install` |
| `DELETE` | `/api/v1/plugins/installed/{id}` | Desinstalar un plugin e iniciar limpieza de datos | AdminOnly | `plugins_catalog.uninstall` |
| `POST` | `/api/v1/plugins/installed/{id}/activate` | Activar una instalación de plugin desactivada | AdminOnly | `plugins_installed.manage` |
| `POST` | `/api/v1/plugins/installed/{id}/deactivate` | Desactivar una instalación de plugin activa | AdminOnly | `plugins_installed.manage` |
| `POST` | `/api/v1/plugins/installed/{id}/upgrade` | Actualizar una instalación a una nueva versión | AdminOnly | `plugins_installed.manage` |
| `PUT` | `/api/v1/plugins/installed/{id}/settings` | Actualizar la configuración JSON de una instalación | AdminOnly | `plugins_installed.manage` |
| `GET` | `/api/v1/plugins/installed/{id}/logs` | Obtener registros de ejecución paginados (page + pageSize) | AdminOnly | `plugins_execution_logs.view` |
| `POST` | `/api/v1/plugins/definitions` | Registrar una nueva definición de plugin (solo superadministrador) | AdminOnly | `plugins_definition.create` |
| `GET` | `/api/v1/plugins/context/tenant` | Obtener perfil del inquilino y funciones habilitadas para contexto del plugin | AdminOnly | -- |
| `POST` | `/api/v1/plugins/webhooks/subscribe` | Suscribir una instalación a un evento de webhook de la plataforma | AdminOnly | `plugins_webhooks.manage` |
| `DELETE` | `/api/v1/plugins/webhooks/{id}` | Cancelar suscripción a un evento de webhook | AdminOnly | `plugins_webhooks.manage` |
| `POST` | `/api/v1/plugin-api/v1/auth/tokens/exchange` | Intercambiar clave de API por token de acceso temporal con alcance delimitado | ApiKey | -- |
| `GET` | `/api/v1/plugin-api/v1/data/{installId}/{ns}` | Listar todas las entradas clave-valor en un espacio de nombres de datos | ApiKey | -- |
| `PUT` | `/api/v1/plugin-api/v1/data/{installId}/{ns}/{key}` | Crear o actualizar un valor en el almacén de datos (máx. 64 KB) | ApiKey | -- |
| `DELETE` | `/api/v1/plugin-api/v1/data/{installId}/{ns}/{key}` | Eliminar una entrada clave-valor del almacén de datos | ApiKey | -- |

## Eventos de Notificación Webhook

Emite 7 eventos clave para alertar a sistemas integradores sobre cambios en las extensiones.

| Evento | Disparador | Descripción |
| --- | --- | --- |
| plugin.installed | Éxito de InstallPluginCommandHandler | Se dispara tras instalar con éxito un plugin para un inquilino |
| plugin.uninstalled | UninstallPluginCommandHandler + limpieza | Se dispara tras desinstalar y completar la limpieza del almacén de datos |
| plugin.activated | Éxito de ActivatePluginCommand | Se dispara cuando el estado de una instalación cambia a 'Activo' |
| plugin.deactivated | Éxito de DeactivatePluginCommand | Se dispara cuando el estado de una instalación cambia a 'Desactivado' |
| plugin.upgraded | Éxito de UpgradePluginCommand | Se dispara al actualizar una instalación a una nueva versión |
| plugin.health_failed | PluginHealthCheckJob | Se dispara cuando la comprobación de salud devuelve un código no 2xx en plugin activo |
| plugin.rate_limit_exceeded | PluginSandbox.IsAllowed() = false | Se dispara cuando un plugin de Nivel 2 supera la cuota de 60 peticiones/min |

## Tareas en Segundo Plano

Monitorizan la operatividad de los complementos, sanean datos temporales y depuran registros descartados.

| ID de Tarea | Frecuencia | Descripción |
| --- | --- | --- |
| plugins-soft-delete-cleanup | Diariamente a las 03:00 | Elimina definitivamente entidades de plugins con borrado suave con más de 30 días |
| plugins-health-check | Cada 5 minutos | Llama a GET {baseUrl}/health para cada instalación activa de Nivel 2 |
| plugins-data-cleanup | Diariamente a las 02:00 | Limpia entradas huérfanas en almacén de datos de plugins desinstalados |

## Matriz de Permisos de Extensiones

Todas las operaciones están resguardadas por autorizaciones granulares sembradas en el arranque.

| Clave de Permiso | Otorga Acceso A |
| --- | --- |
| plugins_catalog.view | Explorar catálogo de plugins publicados |
| plugins_catalog.install | Instalar plugins para un inquilino |
| plugins_catalog.uninstall | Desinstalar plugins de un inquilino |
| plugins_installed.view | Ver lista de plugins instalados |
| plugins_installed.manage | Activar, desactivar, actualizar y modificar configuraciones |
| plugins_execution_logs.view | Consultar registros de ejecución de una instalación |
| plugins_definition.create | Registrar nuevas definiciones de plugins (administrador de plataforma) |
| plugins_permissions.manage | Conceder y revocar permisos de plugins |
| plugins_webhooks.manage | Suscribirse y cancelar suscripciones a eventos de webhook |

## Guía de Inicio Rápido

### Step 1: Ejecutar Migración de Base de Datos

Cree la base de datos del módulo Plugins y aplique migraciones mediante la CLI de SCRIPE.

```bash
scripe db add-migration Initial -m Plugins
scripe db update -m Plugins
```

### Step 2: Registrar Definición de Plugin

Registre su plugin en el catálogo invocando el endpoint de definiciones como superadministrador.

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

### Step 3: Instalar para un Inquilino

Instale el plugin para un inquilino específico a través del endpoint de instalación.

```json
POST /api/v1/plugins/install
{
  "pluginDefinitionId": "<definitionId>",
  "tenantId": "<tenantId>",
  "installedByUserId": "<userId>"
}
```

### Step 4: Activar la Instalación

Active la instalación para que esté disponible para los usuarios.

```http
POST /api/v1/plugins/installed/{installationId}/activate?tenantId={tenantId}
```

### Step 5: Abrir la Interfaz del Plugin

Navegue a /plugins/installed en la interfaz. Verá el plugin con su indicador de salud y accesos a Configuración y Registros.

## Seguridad y Blindaje de Extensiones

Múltiples perímetros de defensa para aislar a las organizaciones frente a complementos defectuosos.

> [!WARNING]
> **Extensiones Tier 1 en el Proceso Principal**
> 
> Las extensiones Tier 1 acceden al contenedor DI y base de datos; instale únicamente código corporativo homologado.

| Prácticas Recomendadas | Patrones Desaconsejados |
| --- | --- |
| ✅ [modules.plugins.overview.secDo1] | ❌ [modules.plugins.overview.secDont1] |
| ✅ [modules.plugins.overview.secDo2] | ❌ [modules.plugins.overview.secDont2] |
| ✅ [modules.plugins.overview.secDo3] | ❌ [modules.plugins.overview.secDont3] |
| ✅ [modules.plugins.overview.secDo4] | ❌ [modules.plugins.overview.secDont4] |

---

## See Also

- [Referencia del SDK de Plugins](../../technical-docs/19-module-plugins)
- [Trabajos en Segundo Plano (Background Jobs)](../../technical-docs/23-infrastructure)
- [Patrón CQRS](../../technical-docs/02-architecture)


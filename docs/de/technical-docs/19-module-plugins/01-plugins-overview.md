# Plugin-System Übersicht

Zweistufige Enterprise-Plugin-Plattform mit zertifizierten In-Process-Plugins und isolierten Marktplatz-Plugins.

Das Plugin-System ist SCRIPEs Erweiterungs-Engine. Es ermöglicht Plattformbetreibern die Installation zertifizierter Tier-1-Plugins im selben Prozess mit vollem Infrastrukturzugriff sowie von Drittanbieter-Tier-2-Plugins in einem isolierten REST-Gateway mit separatem Datenspeicher.

> [!NOTE]
> **Enterprise Plugin Plattform**
> 
> Das Plugin-System deckt den gesamten Lebenszyklus ab: Definition, Installation, Aktivierung, Upgrades, Gesundheitsüberwachung, Ausführungsüberwachung, Webhook-Abonnements und ein vollständiges Frontend-SDK für die Host-iframe-Kommunikation.

| Claim | Current Code Reality | Documentation Rule |
| --- | --- | --- |
| Tier 2 plugin sandbox | Gateway, scoped auth, rate limiting, execution logs, iframe bridge, and key-value data boundaries | Do not describe as process or container isolation |
| Tier 1 plugins | Trusted in-process extensions | Only install trusted or certified code |
| Marketplace plugins | Infrastructure exists but production safety depends on review, isolation, billing, and payout hardening | Mark as partial or postponed for production commerce |

## Was ist das Plugin-System?

Das System bietet eine 2-Stufen-Architektur zur sicheren Erweiterung von SCRIPE. Tier-1-Plugins integrieren sich direkt in die .NET-Laufzeitumgebung via IPluginStartup. Tier-2-Plugins binden sich über ein sicheres REST-Gateway an und kommunizieren über ein postMessage-SDK.

### Puzzle Tier 1 — Zertifizierte Plugins

In-Process-Plugins mit vollem DI-Zugriff, Module-Federation-Frontend und IPluginStartup-Vertrag.

### Shield Tier 2 — Sandbox-Plugins

Drittanbieter-Plugins, isoliert über ein REST-Gateway mit Rate-Limiting, Scoped-Tokens und getrenntem Key-Value-Speicher.

### Monitor Plugin SDK

postMessage-Kommunikationsprotokoll mit typisierten Brücken für Themes, Authentifizierung, Navigation und Benachrichtigungen.

### Key API Gateway

Authentifiziertes Plugin-API-Gateway mit mandantenspezifischem Rate-Limiting, Ausführungsprotokollierung und Schlüsselverwaltung.

### Activity Ausführungs-Logs

Unveränderliches Ausführungsprotokoll je Installation mit Endpunkt, Dauer, HTTP-Statuscode und Erfolgsstatus.

### Bell Webhook-Ereignisse

7 Plattform-Ereignisse (installiert, deinstalliert, aktiviert, deaktiviert, aktualisiert, Health-Check fehlgeschlagen, gedrosselt).

## Zweistufiger Vergleich

Das Modell trennt vertrauenswürdige interne Erweiterungen von externen Marktplatz-Plugins mit klaren Sicherheitsgrenzen.

| Merkmal | Tier 1 (Zertifiziert) | Tier 2 (Marktplatz) |
| --- | --- | --- |
| Entwickler | Intern / Zertifizierte Partner | Drittanbieter / Community |
| Laufzeit | In-Process (.NET gemeinsame Laufzeit) | Isoliertes REST-Gateway |
| Frontend | Module Federation (getrenntes React) | iframe + postMessage SDK |
| Datenzugriff | Voller Entity-Framework- & DI-Zugriff | Ausschließlich isolierter Key-Value-Speicher |
| Authentifizierung | Host JWT | Eingeschränktes Plugin-Token |
| Kontingent | Unbegrenzt (vertrauenswürdig) | 60 API-Aufrufe pro Minute |

## Systemarchitektur

Das System orchestriert den gesamten Pfad von der Katalogregistrierung bis zur Ausführungsüberwachung.

```mermaid
graph TD
    catalog["Plugin-Katalog"]
    %% catalog: Verzeichnis aller verfügbaren Plugin-Definitionen mit Stufe, Status und Manifest.
    install["Installation"]
    %% install: Mandantenspezifischer Installationsdatensatz mit Einstellungs-JSON und Integritätsstatus.
    tier1host["Tier-1-Host"]
    %% tier1host: IPluginHost — erkennt IPluginStartup und aktiviert Plugins prozessintern.
    tier2gateway["Tier-2-Gateway"]
    %% tier2gateway: IPluginGateway — leitet HTTP-Anfragen mit Authentifizierung an die BaseUrl des Plugins weiter.
    sandbox["Rate-Limiter"]
    %% sandbox: PluginSandbox — gleitendes Fenster mit 60 Anfragen/Minute pro Mandant und Installation.
    logs["Ausführungsprotokolle"]
    %% logs: Unveränderliche PluginExecutionLog-Einträge für jeden Gateway-Aufruf.
    catalog -->|"installieren"| install
    install -->|"Stufe 1"| tier1host
    install -->|"Stufe 2"| tier2gateway
    tier2gateway -->|"Rate prüfen"| sandbox
    tier2gateway -->|"Ergebnis protokollieren"| logs
```

## Plugin-Registrierungslebenszyklus

Plugins durchlaufen standardisierte Phasen von der Manifest-Validierung über Sandbox-Tests bis zum Produktivbetrieb.

```mermaid
graph TD
    register["Plugin Registrieren"]
    %% register: Übermittlung des Plugin-Manifests, Paketschemas und der Berechtigungen.
    publish(["Im Register Veröffentlichen"])
    %% publish: Signaturprüfung und Freigabe im Mandanten-Marktplatz.
    version(["SemVer-Versionierung"])
    %% version: Unveränderliche Versionstags mit Datenbankschemamigrationen.
    install(["Mandanten-Installation"])
    %% install: Bereitstellung isolierter Mandanten-Sandboxes, Kontingente und Webhooks.
    upgrade{{"Upgrade Ohne Ausfallzeit"}}
    %% upgrade: Automatische Schemamigrationen und nahtloser Iframe-Austausch.
    uninstall["Saubere Deinstallation"]
    %% uninstall: Archivierung des Datenspeichers und Entzug der Berechtigungstokens.
    register -->|"Entwurf zu Prüfung"| publish
    publish -->|"Prüfung zu Freigabe"| version
    version -->|"Freigabe zu Versionierung"| install
    install -->|"Version zu Aktive Installation"| upgrade
    install -->|"Aktiv zu Versions-Upgrade"| uninstall
```

## Backend-Architektur

Das Backend folgt SCRIPEs 3-Schichten Clean Architecture: Plugins.Domain → Plugins.Application → Plugins.Infrastructure.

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

### CQRS Commands & Queries

Das Modul registriert MediatR-Handler für Installations-, Aktivierungs- und Ausführungsbefehle.

| Typ | Handler | Beschreibung |
| --- | --- | --- |
| Command | InstallPluginCommand | Eine Plugin-Definition für einen Mandanten installieren |
| Command | UninstallPluginCommand | Eine Plugin-Installation entfernen und zugehörige Daten bereinigen |
| Command | ActivatePluginCommand | Installationsstatus auf 'Aktiv' setzen |
| Command | DeactivatePluginCommand | Installationsstatus auf 'Deaktiviert' setzen |
| Command | UpgradePluginCommand | Auf eine neuere Plugin-Version aktualisieren |
| Command | UpdatePluginSettingsCommand | JSON-Konfiguration der Installation aktualisieren |
| Command | RegisterPluginDefinitionCommand | Eine neue Plugin-Definition im Katalog registrieren |
| Command | SetPluginDataCommand | Schlüssel-Wert-Eintrag im Plugin-Datenspeicher erstellen oder aktualisieren |
| Command | GrantPluginPermissionCommand | Einer Plugin-Installation eine Berechtigung erteilen |
| Command | SubscribePluginWebhookCommand | Ein Plattform-Webhook-Ereignis abonnieren |
| Query | GetPluginCatalogQuery | Alle veröffentlichten Plugins im Katalog auflisten |
| Query | GetInstalledPluginsQuery | Alle Installationen für einen Mandanten auflisten |
| Query | GetPluginDetailsQuery | Vollständige Details einer Plugin-Definition abrufen |
| Query | GetPluginDataQuery | Datenspeichereinträge für einen Namensraum abrufen |
| Query | GetPluginExecutionLogsQuery | Paginierte Ausführungsprotokolle für eine Installation abrufen |

## Plugin-Domänenentitäten

Definiert 8 Entitäten; Ausführungsprotokolle sind unveränderlich, übrige Entitäten unterstützen Soft-Delete und Audits.

| Entität | Basisklasse | Zweck |
| --- | --- | --- |
| PluginDefinition | AuditableEntity<Guid> | Plugin-Katalogeintrag — global, nicht mandantenbezogen |
| PluginVersion | AuditableEntity<Guid> | Versionshistorie je Plugin-Definition |
| PluginInstallation | AuditableEntity<Guid> | Mandantenspezifischer Installationsdatensatz mit Einstellungs-JSON |
| PluginPermissionGrant | AuditableEntity<Guid> | Zustimmungsdatensatz für eine dem Plugin erteilte Berechtigung |
| PluginDataStore | AuditableEntity<Guid> | Tier-2-Schlüssel-Wert-Sandbox (Namensraum + Schlüssel + Wert-JSON) |
| PluginApiKey | AuditableEntity<Guid> | SHA-256-gehashter API-Schlüssel für die Gateway-Authentifizierung |
| PluginWebhookSubscription | AuditableEntity<Guid> | Webhook-Abonnement für Plattform-Ereignisse |
| PluginExecutionLog | Entity<Guid> | Unveränderliches Gateway-Aufrufprotokoll (kein Soft-Delete) |

## Frontend-Plugin-Architektur

Klare Trennung nach dem MVVM-Muster mit TanStack Query für reaktive Datenhaltung.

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

## Plugin-SDK

Befindet sich in src/core/plugins/ und steuert die Kommunikation via iframe-postMessage oder Module Federation.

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

## API-Endpunkte

Endpunkte unter /api/v1/plugins/ für Verwaltung und /api/v1/plugin-api/v1/ für die Tier-2-Gateway-Sandbox.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/plugins/catalog` | Veröffentlichte Plugins im Katalog durchsuchen | AdminOnly | `plugins_catalog.view` |
| `GET` | `/api/v1/plugins/catalog/{id}` | Vollständige Details einer bestimmten Plugin-Definition abrufen | AdminOnly | `plugins_catalog.view` |
| `GET` | `/api/v1/plugins/installed` | Alle für einen Mandanten installierten Plugins auflisten | AdminOnly | `plugins_installed.view` |
| `POST` | `/api/v1/plugins/install` | Ein Plugin für einen Mandanten installieren | AdminOnly | `plugins_catalog.install` |
| `DELETE` | `/api/v1/plugins/installed/{id}` | Ein Plugin deinstallieren und Datenbereinigung auslösen | AdminOnly | `plugins_catalog.uninstall` |
| `POST` | `/api/v1/plugins/installed/{id}/activate` | Eine deaktivierte Plugin-Installation aktivieren | AdminOnly | `plugins_installed.manage` |
| `POST` | `/api/v1/plugins/installed/{id}/deactivate` | Eine aktive Plugin-Installation deaktivieren | AdminOnly | `plugins_installed.manage` |
| `POST` | `/api/v1/plugins/installed/{id}/upgrade` | Eine Installation auf eine neue Version aktualisieren | AdminOnly | `plugins_installed.manage` |
| `PUT` | `/api/v1/plugins/installed/{id}/settings` | JSON-Einstellungen einer Installation aktualisieren | AdminOnly | `plugins_installed.manage` |
| `GET` | `/api/v1/plugins/installed/{id}/logs` | Paginierte Ausführungsprotokolle abrufen (page + pageSize) | AdminOnly | `plugins_execution_logs.view` |
| `POST` | `/api/v1/plugins/definitions` | Eine neue Plugin-Definition registrieren (nur Super-Admin) | AdminOnly | `plugins_definition.create` |
| `GET` | `/api/v1/plugins/context/tenant` | Mandantenprofil und aktivierte Funktionen für Plugin-Kontext abrufen | AdminOnly | -- |
| `POST` | `/api/v1/plugins/webhooks/subscribe` | Eine Installation für ein Plattform-Webhook-Ereignis registrieren | AdminOnly | `plugins_webhooks.manage` |
| `DELETE` | `/api/v1/plugins/webhooks/{id}` | Ein Webhook-Ereignis abbestellen | AdminOnly | `plugins_webhooks.manage` |
| `POST` | `/api/v1/plugin-api/v1/auth/tokens/exchange` | API-Schlüssel gegen ein kurzlebiges, berechtigungsbeschränktes Zugriffstoken austauschen | ApiKey | -- |
| `GET` | `/api/v1/plugin-api/v1/data/{installId}/{ns}` | Alle Schlüssel-Wert-Einträge in einem Datenspeicher-Namensraum auflisten | ApiKey | -- |
| `PUT` | `/api/v1/plugin-api/v1/data/{installId}/{ns}/{key}` | Einen Wert im Datenspeicher erstellen oder aktualisieren (max. 64 KB) | ApiKey | -- |
| `DELETE` | `/api/v1/plugin-api/v1/data/{installId}/{ns}/{key}` | Einen Schlüssel-Wert-Eintrag aus dem Datenspeicher löschen | ApiKey | -- |

## Webhook-Ereignisse

Das Plugin-System emittiert 7 Webhook-Ereignisse zur Benachrichtigung externer Drittsysteme.

| Ereignis | Auslöser | Beschreibung |
| --- | --- | --- |
| plugin.installed | Erfolg von InstallPluginCommandHandler | Wird ausgelöst, nachdem ein Plugin erfolgreich für einen Mandanten installiert wurde |
| plugin.uninstalled | UninstallPluginCommandHandler + Bereinigung | Wird nach Deinstallation und Bereinigung des Datenspeichers ausgelöst |
| plugin.activated | Erfolg von ActivatePluginCommand | Wird ausgelöst, wenn sich der Status einer Installation auf 'Aktiv' ändert |
| plugin.deactivated | Erfolg von DeactivatePluginCommand | Wird ausgelöst, wenn sich der Status einer Installation auf 'Deaktiviert' ändert |
| plugin.upgraded | Erfolg von UpgradePluginCommand | Wird ausgelöst, wenn eine Installation auf eine neuere Version aktualisiert wird |
| plugin.health_failed | PluginHealthCheckJob | Wird ausgelöst, wenn ein Integritätscheck für ein aktives Plugin einen Nicht-2xx-Status liefert |
| plugin.rate_limit_exceeded | PluginSandbox.IsAllowed() = false | Wird ausgelöst, wenn ein Tier-2-Plugin sein Kontingent von 60 Anfragen/Minute überschreitet |

## Hintergrund-Aufgaben

Hintergrund-Jobs überwachen Plugin-Gesundheit, bereinigen temporäre Daten und löschen archivierte Einträge.

| Job-ID | Zeitplan | Beschreibung |
| --- | --- | --- |
| plugins-soft-delete-cleanup | Täglich um 03:00 | Löscht endgültig soft-gelöschte Plugin-Entitäten, die älter als 30 Tage sind |
| plugins-health-check | Alle 5 Minuten | Ruft GET {baseUrl}/health für jede aktive Tier-2-Installation auf |
| plugins-data-cleanup | Täglich um 02:00 | Entfernt verwaiste Datenspeichereinträge deinstallierter Plugins |

## Berechtigungsreferenz

Alle Plugin-Schnittstellen sind durch feingranulare Berechtigungsprüfungen geschützt.

| Berechtigungsschlüssel | Gewährt Zugriff auf |
| --- | --- |
| plugins_catalog.view | Veröffentlichten Plugin-Katalog durchsuchen |
| plugins_catalog.install | Plugins für einen Mandanten installieren |
| plugins_catalog.uninstall | Plugins von einem Mandanten deinstallieren |
| plugins_installed.view | Liste der installierten Plugins anzeigen |
| plugins_installed.manage | Aktivieren, Deaktivieren, Aktualisieren und Einstellungen anpassen |
| plugins_execution_logs.view | Ausführungsprotokolle für eine Installation einsehen |
| plugins_definition.create | Neue Plugin-Definitionen registrieren (Plattform-Administrator) |
| plugins_permissions.manage | Plugin-Berechtigungen erteilen und widerrufen |
| plugins_webhooks.manage | Webhook-Ereignisse abonnieren und abbestellen |

## Schnellstartanleitung

### Step 1: Datenbankmigration ausführen

Erstellen Sie die Datenbank für das Plugin-Modul und wenden Sie Migrationen über die SCRIPE-CLI an.

```bash
scripe db add-migration Initial -m Plugins
scripe db update -m Plugins
```

### Step 2: Plugin-Definition registrieren

Registrieren Sie Ihr Plugin im Katalog über den Definitions-Endpunkt als Super-Admin.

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

### Step 3: Für einen Mandanten installieren

Installieren Sie das Plugin für einen bestimmten Mandanten über den Installations-Endpunkt.

```json
POST /api/v1/plugins/install
{
  "pluginDefinitionId": "<definitionId>",
  "tenantId": "<tenantId>",
  "installedByUserId": "<userId>"
}
```

### Step 4: Installation aktivieren

Aktivieren Sie die Installation, um sie für Benutzer verfügbar zu machen.

```http
POST /api/v1/plugins/installed/{installationId}/activate?tenantId={tenantId}
```

### Step 5: Plugin-Benutzeroberfläche öffnen

Navigieren Sie im Frontend zu /plugins/installed. Das Plugin wird mit Integritäts-Badge angezeigt; Einstellungen und Protokolle können aufgerufen werden.

## Plugin-Sicherheit

Mehrstufige Schutzwälle sichern Mandanten vor fehlerhaften oder schädlichen Plugins.

> [!WARNING]
> **Tier-1-Plugins laufen im Hauptprozess**
> 
> Tier-1-Plugins haben vollen Zugriff auf DI-Container und Datenbank; nur zertifizierten Code installieren.

| Empfohlene Best Practices | Zu vermeidende Muster |
| --- | --- |
| ✅ [modules.plugins.overview.secDo1] | ❌ [modules.plugins.overview.secDont1] |
| ✅ [modules.plugins.overview.secDo2] | ❌ [modules.plugins.overview.secDont2] |
| ✅ [modules.plugins.overview.secDo3] | ❌ [modules.plugins.overview.secDont3] |
| ✅ [modules.plugins.overview.secDo4] | ❌ [modules.plugins.overview.secDont4] |

---

## See Also

- [Plugin-SDK-Referenz](../../technical-docs/19-module-plugins)
- [Hintergrundjobs (Background Jobs)](../../technical-docs/23-infrastructure)
- [CQRS-Muster](../../technical-docs/02-architecture)


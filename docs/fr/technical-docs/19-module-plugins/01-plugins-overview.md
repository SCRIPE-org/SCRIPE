# Vue d'Ensemble du Système de Plugins

Plateforme d'extensions à deux niveaux avec plugins certifiés en processus et plugins isolés pour place de marché.

Le système de plugins est le moteur d'extensibilité de SCRIPE. Il permet aux opérateurs de déployer des extensions Tier 1 en processus avec accès intégral à l'infrastructure, ainsi que des plugins Tier 2 en environnement sandbox via une passerelle REST.

> [!NOTE]
> **Plateforme d'Extensions d'Entreprise**
> 
> Gère le cycle de vie complet : déclaration, installation, activation, montée de version, supervision de santé, traçabilité et SDK frontend basé sur postMessage.

| Claim | Current Code Reality | Documentation Rule |
| --- | --- | --- |
| Tier 2 plugin sandbox | Gateway, scoped auth, rate limiting, execution logs, iframe bridge, and key-value data boundaries | Do not describe as process or container isolation |
| Tier 1 plugins | Trusted in-process extensions | Only install trusted or certified code |
| Marketplace plugins | Infrastructure exists but production safety depends on review, isolation, billing, and payout hardening | Mark as partial or postponed for production commerce |

## Qu'est-ce que le Système de Plugins ?

Une architecture sécurisée à deux niveaux pour enrichir la plateforme. Le Tier 1 s'interface directement dans le runtime .NET via IPluginStartup. Le Tier 2 s'exécute à travers une passerelle REST sécurisée et un SDK postMessage.

### Puzzle Tier 1 — Plugins Certifiés

Extensions en processus avec accès à l'injection de dépendances, Module Federation et contrat IPluginStartup.

### Shield Tier 2 — Plugins en Sandbox

Extensions tierces régulées par passerelle REST avec limitation de requêtes, jetons dédiés et stockage clé-valeur étanche.

### Monitor SDK d'Extension

Protocole de dialogue postMessage avec passerelles typées pour le thème graphique, l'authentification et les toasts.

### Key Passerelle API

Gateway authentifiée avec quotas de requêtes par locataire, journalisation d'activité et gestion des clés API.

### Activity Journaux d'Exécution

Historique inaltérable consignant par installation l'URL appelée, la durée, le code retour HTTP et le statut.

### Bell Événements Webhook

7 événements système émis lors des phases clés de l'extension (installation, suppression, mise à jour, incident).

## Comparatif des Niveaux

Une séparation nette entre fonctionnalités natives certifiées et extensions externes du marché.

| Caractéristique | Tier 1 (Certifié) | Tier 2 (Place de Marché) |
| --- | --- | --- |
| Auteur | Équipe interne / Partenaires agréés | Développeurs tiers / Communauté |
| Environnement | En processus (même runtime .NET) | Sandbox REST étanche |
| Interface Frontend | Module Federation (React partagé) | iframe + SDK postMessage |
| Accès aux Données | Accès total au contexte de données | Uniquement magasin clé-valeur isolé |
| Authentification | JWT du socle hôte | Jeton restreint propre au plugin |
| Quota d'Appels | Illimité (confiance totale) | 60 requêtes/minute par installation |

## Architecture Système

Pilote l'ensemble du cycle, de l'inscription au catalogue jusqu'à l'audit continu des exécutions.

```mermaid
graph TD
    catalog["Catalogue de Plugins"]
    %% catalog: Registre de toutes les définitions de plugins disponibles avec niveau, état et manifeste.
    install["Installation"]
    %% install: Enregistrement d'installation par locataire avec paramètres JSON et état de santé.
    tier1host["Hôte Niveau 1"]
    %% tier1host: IPluginHost — découvre IPluginStartup et active les extensions in-process.
    tier2gateway["Passerelle Niveau 2"]
    %% tier2gateway: IPluginGateway — route les requêtes HTTP vers la BaseUrl du plugin avec authentification.
    sandbox["Limiteur de Débit"]
    %% sandbox: PluginSandbox — fenêtre glissante de 60 requêtes/minute par locataire et installation.
    logs["Journaux d'Exécution"]
    %% logs: Enregistrements PluginExecutionLog immuables pour chaque appel passant par la passerelle.
    catalog -->|"installer"| install
    install -->|"Niveau 1"| tier1host
    install -->|"Niveau 2"| tier2gateway
    tier2gateway -->|"vérif. quota"| sandbox
    tier2gateway -->|"journaliser résultat"| logs
```

## Cycle de Vie d'Enregistrement des Plugins

Chaque extension traverse un cycle normé : vérification du manifeste, essais en bac à sable puis déploiement effectif.

```mermaid
graph TD
    register["Enregistrer le Plugin"]
    %% register: Soumission du manifeste de plugin, du schéma et des autorisations.
    publish(["Publier au Registre"])
    %% publish: Validation des signatures cryptographiques et publication sur la marketplace.
    version(["Versionnement SemVer"])
    %% version: Étiquetage de version immuable avec scripts de migration de données.
    install(["Installation Locataire"])
    %% install: Provisionnement de bac à sable isolé, quotas de stockage et webhooks.
    upgrade{{"Mise à Niveau Sans Coupure"}}
    %% upgrade: Migrations de schéma automatiques et permutation à chaud d'iframe.
    uninstall["Désinstallation Propre"]
    %% uninstall: Archivage de l'espace de données et révocation des jetons d'accès.
    register -->|"Brouillon vers Révision"| publish
    publish -->|"Révision vers Publication"| version
    version -->|"Publication vers Versionnement"| install
    install -->|"Version vers Installation Active"| upgrade
    install -->|"Actif vers Mise à Niveau"| uninstall
```

## Architecture Backend

Structure Clean Architecture en 3 couches : Plugins.Domain → Plugins.Application → Plugins.Infrastructure.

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

### Commandes et Requêtes CQRS

Enregistre des gestionnaires MediatR avec validation systématique FluentValidation pour chaque commande.

| Type | Gestionnaire | Description |
| --- | --- | --- |
| Command | InstallPluginCommand | Installer une définition de plugin pour un locataire |
| Command | UninstallPluginCommand | Supprimer une installation de plugin et nettoyer les données associées |
| Command | ActivatePluginCommand | Définir l'état de l'installation sur 'Actif' |
| Command | DeactivatePluginCommand | Définir l'état de l'installation sur 'Désactivé' |
| Command | UpgradePluginCommand | Mettre à niveau vers une nouvelle version du plugin |
| Command | UpdatePluginSettingsCommand | Mettre à jour les paramètres JSON de l'installation |
| Command | RegisterPluginDefinitionCommand | Enregistrer une nouvelle définition de plugin dans le catalogue |
| Command | SetPluginDataCommand | Créer ou mettre à jour une clé-valeur dans le stockage de données du plugin |
| Command | GrantPluginPermissionCommand | Accorder une permission à une installation de plugin |
| Command | SubscribePluginWebhookCommand | S'abonner à un événement webhook de la plateforme |
| Query | GetPluginCatalogQuery | Lister tous les plugins publiés dans le catalogue |
| Query | GetInstalledPluginsQuery | Lister toutes les installations pour un locataire |
| Query | GetPluginDetailsQuery | Obtenir tous les détails d'une définition de plugin |
| Query | GetPluginDataQuery | Consulter les données du stockage pour un espace de noms |
| Query | GetPluginExecutionLogsQuery | Obtenir les journaux d'exécution paginés pour une installation |

## Entités Métiers des Plugins

Comprend 8 entités clés ; les journaux d'exécution sont en écriture seule, les autres gèrent la suppression douce et l'audit.

| Entité | Classe de Base | Finalité |
| --- | --- | --- |
| PluginDefinition | AuditableEntity<Guid> | Entrée de catalogue — globale, non restreinte au locataire |
| PluginVersion | AuditableEntity<Guid> | Historique des versions par définition de plugin |
| PluginInstallation | AuditableEntity<Guid> | Enregistrement d'installation par locataire avec configuration JSON |
| PluginPermissionGrant | AuditableEntity<Guid> | Consignation du consentement pour une permission accordée à un plugin |
| PluginDataStore | AuditableEntity<Guid> | Stockage clé-valeur Niveau 2 (espace de noms + clé + valeur JSON) |
| PluginApiKey | AuditableEntity<Guid> | Clé API hachée en SHA-256 pour l'authentification auprès de la passerelle |
| PluginWebhookSubscription | AuditableEntity<Guid> | Abonnement webhook aux événements de la plateforme |
| PluginExecutionLog | Entity<Guid> | Journal immuable des appels passerelle (sans suppression réversible) |

## Architecture Frontend des Extensions

Découpage MVVM strict où les ViewModels gouvernent l'état et les requêtes réactives via TanStack Query.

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

## Kit de Développement Plugin (SDK)

Situé sous src/core/plugins/, il administre les canaux d'échange hôte-plugin via postMessage ou Module Federation.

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

## Points de Terminaison API

Gestion globale sous /api/v1/plugins/ et passerelle cloisonnée sous /api/v1/plugin-api/v1/ pour le Tier 2.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/plugins/catalog` | Parcourir les plugins publiés dans le catalogue | AdminOnly | `plugins_catalog.view` |
| `GET` | `/api/v1/plugins/catalog/{id}` | Obtenir les détails complets d'une définition de plugin spécifique | AdminOnly | `plugins_catalog.view` |
| `GET` | `/api/v1/plugins/installed` | Lister tous les plugins installés pour un locataire | AdminOnly | `plugins_installed.view` |
| `POST` | `/api/v1/plugins/install` | Installer un plugin pour un locataire | AdminOnly | `plugins_catalog.install` |
| `DELETE` | `/api/v1/plugins/installed/{id}` | Désinstaller un plugin et déclencher le nettoyage des données | AdminOnly | `plugins_catalog.uninstall` |
| `POST` | `/api/v1/plugins/installed/{id}/activate` | Activer une installation de plugin désactivée | AdminOnly | `plugins_installed.manage` |
| `POST` | `/api/v1/plugins/installed/{id}/deactivate` | Désactiver une installation de plugin active | AdminOnly | `plugins_installed.manage` |
| `POST` | `/api/v1/plugins/installed/{id}/upgrade` | Mettre à niveau une installation vers une version plus récente | AdminOnly | `plugins_installed.manage` |
| `PUT` | `/api/v1/plugins/installed/{id}/settings` | Mettre à jour la configuration JSON d'une installation | AdminOnly | `plugins_installed.manage` |
| `GET` | `/api/v1/plugins/installed/{id}/logs` | Obtenir les journaux d'exécution paginés (page + pageSize) | AdminOnly | `plugins_execution_logs.view` |
| `POST` | `/api/v1/plugins/definitions` | Enregistrer une nouvelle définition de plugin (super administrateur uniquement) | AdminOnly | `plugins_definition.create` |
| `GET` | `/api/v1/plugins/context/tenant` | Obtenir le profil du locataire et les fonctionnalités activées pour le contexte plugin | AdminOnly | -- |
| `POST` | `/api/v1/plugins/webhooks/subscribe` | Abonner une installation à un événement webhook de la plateforme | AdminOnly | `plugins_webhooks.manage` |
| `DELETE` | `/api/v1/plugins/webhooks/{id}` | Se désabonner d'un événement webhook | AdminOnly | `plugins_webhooks.manage` |
| `POST` | `/api/v1/plugin-api/v1/auth/tokens/exchange` | Échanger une clé API contre un jeton d'accès temporaire et restreint | ApiKey | -- |
| `GET` | `/api/v1/plugin-api/v1/data/{installId}/{ns}` | Lister toutes les clés-valeurs d'un espace de noms du stockage de données | ApiKey | -- |
| `PUT` | `/api/v1/plugin-api/v1/data/{installId}/{ns}/{key}` | Insérer ou mettre à jour une valeur dans le stockage de données (max 64 Ko) | ApiKey | -- |
| `DELETE` | `/api/v1/plugin-api/v1/data/{installId}/{ns}/{key}` | Supprimer une entrée clé-valeur du stockage de données | ApiKey | -- |

## Événements Webhook Diffusés

7 événements d'alerte notifient les serveurs tiers des changements intervenant sur le parc d'extensions.

| Événement | Déclencheur | Description |
| --- | --- | --- |
| plugin.installed | Succès d'InstallPluginCommandHandler | Déclenché après l'installation réussie d'un plugin pour un locataire |
| plugin.uninstalled | UninstallPluginCommandHandler + nettoyage | Déclenché après la désinstallation et le nettoyage du stockage de données |
| plugin.activated | Succès d'ActivatePluginCommand | Déclenché lorsque le statut d'une installation passe à 'Actif' |
| plugin.deactivated | Succès de DeactivatePluginCommand | Déclenché lorsque le statut d'une installation passe à 'Désactivé' |
| plugin.upgraded | Succès d'UpgradePluginCommand | Déclenché lors de la mise à niveau d'une installation vers une nouvelle version |
| plugin.health_failed | PluginHealthCheckJob | Déclenché lorsque le bilan de santé renvoie un code non 2xx pour un plugin actif |
| plugin.rate_limit_exceeded | PluginSandbox.IsAllowed() = false | Déclenché lorsqu'un plugin Niveau 2 dépasse le quota de 60 requêtes/min |

## Tâches de Supervision en Arrière-Plan

Contrôlent la santé des modules, nettoient les données temporaires et purgent les éléments archivés.

| ID du Traitement | Planification | Description |
| --- | --- | --- |
| plugins-soft-delete-cleanup | Tous les jours à 03:00 | Supprime définitivement les entités de plugins marquées supprimées de plus de 30 jours |
| plugins-health-check | Toutes les 5 minutes | Appelle GET {baseUrl}/health pour chaque installation Niveau 2 active |
| plugins-data-cleanup | Tous les jours à 02:00 | Supprime les entrées orphelines du stockage de données pour les plugins désinstallés |

## Nomenclature des Droits d'Accès

Toutes les routes d'extension sont verrouillées par des autorisations strictes initialisées au démarrage.

| Clé de Permission | Donne Accès À |
| --- | --- |
| plugins_catalog.view | Parcourir le catalogue de plugins publiés |
| plugins_catalog.install | Installer des plugins pour un locataire |
| plugins_catalog.uninstall | Désinstaller des plugins d'un locataire |
| plugins_installed.view | Consulter la liste des plugins installés |
| plugins_installed.manage | Activer, désactiver, mettre à niveau et modifier les configurations |
| plugins_execution_logs.view | Consulter les journaux d'exécution d'une installation |
| plugins_definition.create | Enregistrer de nouvelles définitions de plugins (admin plateforme) |
| plugins_permissions.manage | Accorder et révoquer les permissions des plugins |
| plugins_webhooks.manage | S'abonner et se désabonner aux événements webhook |

## Guide de Démarrage Rapide

### Step 1: Exécuter les Migrations de Base de Données

Créez la base de données du module Plugins et appliquez les migrations avec le CLI SCRIPE.

```bash
scripe db add-migration Initial -m Plugins
scripe db update -m Plugins
```

### Step 2: Enregistrer une Définition de Plugin

Enregistrez votre plugin dans le catalogue en appelant l'endpoint dédié en tant que super admin.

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

### Step 3: Installer pour un Locataire

Installez le plugin pour un locataire donné via l'endpoint d'installation.

```json
POST /api/v1/plugins/install
{
  "pluginDefinitionId": "<definitionId>",
  "tenantId": "<tenantId>",
  "installedByUserId": "<userId>"
}
```

### Step 4: Activer l'Installation

Activez l'installation pour la rendre accessible aux utilisateurs finaux.

```http
POST /api/v1/plugins/installed/{installationId}/activate?tenantId={tenantId}
```

### Step 5: Ouvrir l'Interface du Plugin

Naviguez vers /plugins/installed dans l'interface. Le plugin s'affiche avec son badge d'état et ses accès aux Paramètres et Journaux.

## Sécurité & Isolation des Extensions

Barrières étanches empêchant tout impact d'un module défaillant sur les données des locataires.

> [!WARNING]
> **Exécution des Plugins Tier 1 dans le Processus**
> 
> Les extensions Tier 1 accèdent au conteneur DI et à la base de données ; n'installez que du code certifié par votre organisation.

| Recommandations Architecturales | Pratiques Proscrites |
| --- | --- |
| ✅ [modules.plugins.overview.secDo1] | ❌ [modules.plugins.overview.secDont1] |
| ✅ [modules.plugins.overview.secDo2] | ❌ [modules.plugins.overview.secDont2] |
| ✅ [modules.plugins.overview.secDo3] | ❌ [modules.plugins.overview.secDont3] |
| ✅ [modules.plugins.overview.secDo4] | ❌ [modules.plugins.overview.secDont4] |

---

## See Also

- [Référence du SDK de Plugins](../../technical-docs/19-module-plugins)
- [Tâches en Arrière-plan (Background Jobs)](../../technical-docs/23-infrastructure)
- [Modèle CQRS](../../technical-docs/02-architecture)


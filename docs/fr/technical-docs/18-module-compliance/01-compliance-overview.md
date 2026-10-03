# Module de Conformité

Automatisation de la conformité au RGPD, CCPA et PDPA — réglementations, traitement des DSR, gestion du consentement, rétention des données, inventaire et génération de rapports.

Le module de Conformité est le moteur de conformité réglementaire intégré de SCRIPE. Il aide les opérateurs de plateformes et leurs locataires à se conformer aux principales lois sur la protection des données (RGPD, CCPA, PDPA) via des outils automatisés pour gérer les demandes des personnes concernées, les registres de consentement, les politiques de rétention et générer des rapports de conformité prêts pour l'audit.

> [!NOTE]
> **Avis de Conformité**
> 
> Le module de Conformité est essentiel pour maintenir le respect des réglementations et éviter les amendes. Assurez-vous que toutes les fonctionnalités sont correctement mappées aux politiques de traitement des données.

## Qu'est-ce que le Module de Conformité ?

Le module de Conformité fournit six sous-systèmes interconnectés qui couvrent le cycle de vie complet de conformité. Au lieu de concevoir des outils de conformité de toutes pièces, les locataires de SCRIPE bénéficient d'un système prêt pour la production qui suit, automatise et rend compte de leurs obligations de protection des données.

### FileText Demandes des Personnes Concernées (DSR)

Gère les demandes des personnes concernées, y compris l'Exportation, la Suppression, la Rectification et la Restriction avec suivi complet du cycle de vie et surveillance du SLA.

### Shield Gestion du Consentement

Suivi immuable des états de consentement, instantanés et pistes d'audit pour la conformité à l'Article 6 du RGPD et à la CCPA.

### Clock Politiques de Rétention

Applique des politiques de destruction des données basées sur des périodes de rétention configurables avec des actions automatisées de Suppression ou d'Anonymisation.

### Database Inventaire des Données

Cartographie les emplacements sensibles des PII à travers les modules, requis pour le Registre des Activités de Traitement (RoPA) de l'Article 30 du RGPD.

### BarChart Rapports de Conformité

Génère des rapports asynchrones prêts pour l'audit (Aperçu RGPD, Résumé DSR, Audit du Consentement, Analyse de la Rétention, Exportation de l'Inventaire).

### Bell Événements Webhook

11 événements webhook en temps réel couvrant le cycle de vie des DSR, les changements de consentement, l'application de la rétention et la génération de rapports.

## Six Sous-Systèmes

Chaque sous-système gère un domaine de conformité spécifique :

```mermaid
graph TD
    dsr["Demandes des Personnes Concernées (DSR) — Gère les demandes de droits des personnes concernées (exportation, suppression, rectification, restriction)."]
    %% dsr: Gère les demandes des personnes concernées (Exportation, Suppression, Rectification)
    consent["Gestion du Consentement — Enregistre, suit et audite les octrois et retraits de consentement des utilisateurs."]
    %% consent: Suivi immuable des états de consentement et instantanés
    retention["Politiques de Rétention des Données — Définit combien de temps les données sont conservées et ce qui se passe à l'expiration (suppression ou anonymisation)."]
    %% retention: Applique des politiques de destruction des données basées sur l'âge
    inventory["Inventaire des Données — Un registre de toutes les catégories de données personnelles traitées par la plateforme."]
    %% inventory: Cartographie les emplacements sensibles des PII dans tous les modules
    reports["Rapports de Conformité — Génère des rapports asynchrones prêts pour l'audit (Aperçu RGPD, Résumé DSR, Audit du Consentement, etc.)."]
    %% reports: Génère des rapports de conformité RoPA et DPIA
    identity["Module d'Identité"]
    %% identity: Fournit le contexte Utilisateur/Administrateur et l'Authentification
    entitlements["Module d'Autorisations"]
    %% entitlements: Contrôle les capacités de conformité via des portes de fonctionnalités
    identity -->|"initie les demandes"| dsr
    identity -->|"accorde/révoque"| consent
    entitlements -->|"contrôle les politiques"| retention
    inventory -->|"guide la suppression"| dsr
    inventory -->|"cible les données"| retention
    dsr -->|"pistes d'audit"| reports
    consent -->|"pistes d'audit"| reports
```

## Réglementations Prises en Charge

Le module de Conformité de SCRIPE prend en charge l'application de ces principales réglementations de protection des données. Chaque réglementation est pré-configurée avec ses délais de SLA et ses structures de sanctions.

| Réglementation | Région / Juridiction | SLA de Réponse | Sanction Maximale |
| --- | --- | --- | --- |
| GDPR | Union Européenne (UE/EEE) | 30 days | €20M / 4% revenue |
| CCPA / CPRA | Californie, États-Unis | 45 days | $7,500 / violation |
| LGPD | Brésil | 15 days | 2% revenue (R$50M cap) |
| POPIA | Afrique du Sud | 30 days | R10M / imprisonment |
| PDPA | Singapour | 30 days | SGD 1M |

## Architecture du Backend

Le backend de conformité suit la structure de module standard de 3 projets SCRIPE (Domain / Application / Infrastructure) avec un ComplianceDbContext et ComplianceController dédiés.

<!-- ComplianceDbContext.cs -->
<!-- highlight lines: 3, 6, 9, 11 -->
```csharp
public class ComplianceDbContext : DbContext
{
    public DbSet<DataSubjectRequest> DsrRequests { get; set; }
    public DbSet<DsrModuleExecution> DsrModuleExecutions { get; set; }
    public DbSet<DsrStatusHistory> DsrStatusHistories { get; set; }
    public DbSet<ConsentRecord> ConsentRecords { get; set; }
    public DbSet<ConsentPurpose> ConsentPurposes { get; set; }
    public DbSet<ConsentSnapshot> ConsentSnapshots { get; set; }
    public DbSet<RetentionPolicy> RetentionPolicies { get; set; }
    public DbSet<RetentionExecution> RetentionExecutions { get; set; }
    public DbSet<DataInventoryItem> DataInventoryItems { get; set; }
    public DbSet<ComplianceReport> ComplianceReports { get; set; }
    public DbSet<RegulationProfile> RegulationProfiles { get; set; }
}
```

### Commandes & Requêtes CQRS

Le module de Conformité utilise le modèle de médiateur CQRS standard de SCRIPE. Les commandes gèrent les opérations d'écriture et les requêtes gèrent les opérations de lecture, chacune ayant des validateurs FluentValidation dédiés.

| Type | Gestionnaire | Description |
| --- | --- | --- |
| Command | SubmitDsrCommand | Soumet une nouvelle demande DSR avec validation et calcul de SLA |
| Command | ReviewDsrCommand | Examine et met à jour le statut d'une DSR (approuver, rejeter, terminer) |
| Command | RecordConsentCommand | Enregistre un octroi de consentement avec des métadonnées d'audit complètes (IP, agent utilisateur, version) |
| Command | UpdateRetentionPolicyCommand | Met à jour la configuration de la politique de rétention (jours, action, statut actif) |
| Query | GetDsrListQuery | Liste toutes les DSR avec pagination, filtrage par statut/type/réglementation |
| Query | GetConsentAnalyticsQuery | Agrège les statistiques de consentement par but, statut et période |
| Query | GetComplianceDashboardQuery | Renvoie un tableau de bord de résumé avec des décomptes pour tous les sous-systèmes de conformité |

## Architecture du Frontend

Le frontend est organisé en six sous-modules indépendants sous src/modules/compliance/, chacun avec ses propres couches de domaine, de données et de présentation suivant le modèle View/ViewModel.

| Composant | Responsabilité |
| --- | --- |
| modules.compliance.overview.tr1_1 | modules.compliance.overview.tr1_2 |
| modules.compliance.overview.tr2_1 | modules.compliance.overview.tr2_2 |

<!-- Module Structure -->
```text
src/modules/compliance/
├── di.ts                       # Dependency Injection container
├── index.ts                    # Public exports
├── dashboard/                  # Dashboard sub-module
│   └── src/presentation/views/
├── dsr/                        # Data Subject Requests
│   └── src/{domain,data,presentation}/
├── consent/                    # Consent Management
│   └── src/{domain,data,presentation}/
├── retention/                  # Retention Policies
│   └── src/{domain,data,presentation}/
├── inventory/                  # Data Inventory
│   └── src/{domain,data,presentation}/
└── reports/                    # Compliance Reports
    └── src/{domain,data,presentation}/
```

## Aperçu des Endpoints API

Tous les points de terminaison sont sous /api/v1/compliances/ et nécessitent une authentification avec la permission compliance.view.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/regulations` | Liste tous les profils réglementaires configurés pour la plateforme | AdminOnly | `compliance_regulations.view` |
| `POST` | `/api/v1/compliance/dsr` | Soumet une nouvelle demande DSR (Exportation, Suppression, Rectification, Restriction) | AdminOnly | `compliance_dsr.create` |
| `GET` | `/api/v1/compliance/dsr` | Liste toutes les DSR avec pagination, filtrage par statut/type/réglementation | AdminOnly | `compliance_dsr.view` |
| `POST` | `/api/v1/compliance/dsr/{id}/review` | Examine une DSR — approuver, rejeter, ou marquer comme terminée avec des notes de résolution | AdminOnly | `compliance_dsr.review` |
| `POST` | `/api/v1/compliance/consent` | Enregistre un nouvel octroi de consentement avec des métadonnées d'audit complètes | AdminOnly | `compliance_consent.manage` |
| `GET` | `/api/v1/compliance/consent/analytics` | Récupère les analyses de consentement (taux d'octroi/retrait par but) | AdminOnly | `compliance_consent.view_analytics` |
| `GET` | `/api/v1/compliance/retention` | Liste toutes les politiques de rétention avec le statut d'application | AdminOnly | `compliance_retention.view` |
| `PUT` | `/api/v1/compliance/retention` | Met à jour une politique de rétention (jours, action, statut actif) | AdminOnly | `compliance_retention.manage` |
| `GET` | `/api/v1/compliance/data-inventory` | Liste tous les éléments de l'inventaire des données (RGPD Article 30 RoPA) | AdminOnly | `compliance_data_inventory.view` |
| `GET` | `/api/v1/compliance/reports` | Liste tous les rapports de conformité avec filtres de statut et de type | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}/download` | Télécharge un rapport généré au format CSV, JSON, XLSX ou PDF | AdminOnly | `compliance_reports.view` |
| `POST` | `/api/v1/compliance/reports/generate` | Met en file d'attente un travail de génération de rapport de conformité asynchrone | AdminOnly | `compliance_reports.generate` |
| `GET` | `/api/v1/compliance/dashboard` | Récupère le résumé du tableau de bord de conformité (décomptes, statut SLA, alertes) | AdminOnly | `compliance_dashboard.view` |

## Événements Webhook

Le module de Conformité déclenche 11 événements webhook en temps réel auxquels les systèmes externes peuvent s'abonner. Les événements sont enregistrés via le ComplianceWebhookEventCatalog et distribués par la pipeline IWebhookDispatcher.

| Clé de l'Événement | Catégorie | Description |
| --- | --- | --- |
| compliance.dsr_submitted | Compliance DSR | Déclenché lors de la soumission d'une nouvelle demande DSR |
| compliance.dsr_status_changed | Compliance DSR | Déclenché lorsque le statut d'une DSR change (En attente → En cours → Terminé/Rejeté) |
| compliance.dsr_completed | Compliance DSR | Déclenché lorsqu'une DSR est entièrement terminée (données exportées, supprimées ou rectifiées) |
| compliance.dsr_erasure_confirmed | Compliance DSR | Déclenché lorsqu'une DSR de suppression est confirmée par un administrateur (action nucléaire) |
| compliance.dsr_cancelled | Compliance DSR | Déclenché lorsqu'une DSR est annulée avant la fin |
| compliance.consent_granted | Compliance Consent | Déclenché lorsqu'un utilisateur accorde son consentement pour un but spécifique |
| compliance.consent_withdrawn | Compliance Consent | Déclenché lorsqu'un utilisateur retire un consentement préalablement accordé |
| compliance.retention_policy_updated | Compliance Retention | Déclenché lors de la mise à jour d'une politique de rétention |
| compliance.retention_execution_completed | Compliance Retention | Déclenché à la fin d'un travail d'application des politiques de rétention |
| compliance.report_generated | Compliance Reports | Déclenché lorsque la génération d'un rapport de conformité se termine avec succès |
| compliance.report_failed | Compliance Reports | Déclenché lorsque la génération d'un rapport de conformité échoue |

## Guide de Démarrage Rapide

### Step 1: Alimenter les Données de Conformité

Exécutez le seeder de développement pour remplir les profils réglementaires, les buts de consentement types et les politiques de rétention pour votre environnement de test.

```bash
scripe db seed --dev -m Compliance
```

### Step 2: Configurer les Profils Réglementaires

Accédez à Conformité → Réglementations dans le panneau d'administration. Activez les réglementations sous lesquelles votre plateforme opère (RGPD, CCPA, PDPA). Chaque réglementation définit les délais de SLA et les sanctions qui seront appliquées.

### Step 3: Soumettre une DSR de Test

Créez une demande de droits pour tester le cycle de vie. Le système validera la demande, calculera le délai de SLA et la mettra à disposition pour attribution à un officier de conformité.

```json
POST /api/v1/compliance/dsr
{
  "requestType": "Access",
  "regulationCode": "GDPR",
  "subjectEmail": "user@example.com"
}
```

### Step 4: Enregistrer le Consentement et Configurer la Rétention

Définissez les buts de consentement (Marketing, Analyses, Tiers) et configurez les politiques de rétention pour chaque catégorie de données. La tâche d'application de la rétention appliquera automatiquement les actions configurées lorsque les données dépassent le délai.

### Step 5: Générer un Rapport de Conformité

Mettez en file d'attente un rapport de conformité asynchrone. Le rapport sera généré en arrière-plan et apparaîtra dans la liste des rapports dès qu'il sera prêt. Téléchargez-le au format CSV, JSON, XLSX ou PDF.

```json
POST /api/v1/compliance/reports/generate
{
  "reportType": "DSR_Summary",
  "periodStart": "2026-01-01",
  "periodEnd": "2026-05-01"
}
```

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

- [Droits des personnes concernées (DSR)](../../technical-docs/18-module-compliance)
- [Gestion du consentement](../../technical-docs/18-module-compliance)
- [Politiques de conservation des données](../../technical-docs/18-module-compliance)
- [Tâches en Arrière-plan (Background Jobs)](../../technical-docs/23-infrastructure)


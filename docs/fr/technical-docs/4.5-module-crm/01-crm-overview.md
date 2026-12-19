# CRM Commercial & Moteur de Revenus

Plateforme multi-tenant d'opérations commerciales unifiant Comptes 360, Contexte des Contacts, Qualification des Prospects, Progression des Opportunités avec Kanban, Studio de Workflow 2D, Gouvernance & Moteur Multi-Devises et Historique des Activités.

Le module SCRIPE CRM est le moteur commercial central destiné aux organisations sportives, exploitants de sites et clubs professionnels. Il orchestre l'ensemble du cycle de revenus, de l'acquisition multicanale des prospects et la déduplication jusqu'à la progression dynamique en 1..N étapes, le Kanban accessible, la modélisation graphique 2D, l'évaluation multi-devises et le journal d'activités immuable.

## Fondations Architecturales & Périmètres du Système

Conçu selon la Clean Architecture .NET 10, AstraFlow CQRS et Vite + TanStack Router MVVM avec isolation multi-DB (moteur PostgreSQL 18, SQL Server, Oracle). Conformément à l'invariante D5/B, aucun lien physique de clé étrangère n'existe entre modules ; les dépendances reposent sur des GUID logiques avec PartyKernel, Identity et WorkManagement.

### Building Comptes Commerciaux 360

Profils clients holistiques reliés aux organisations de PartyKernel avec cumul des valeurs d'opportunités et arborescence des contacts.

### Users Contexte des Contacts & Parties Prenantes

Fiches de contacts associées aux personnes de PartyKernel avec identification du contact principal et autorités décisionnelles.

### UserPlus Acquisition & Double Conversion des Prospects

Entrée multicanale avec liaison ABM, plafonds quotidiens et deux parcours de conversion avec verrouillage de rétrogradation.

### TrendingUp Cycle de Vie des Opportunités

Cycle de vente strict respectant les invariantes PD-1 à PD-5, transitions dirigées et moteur multi-devises à triple valeur.

### Kanban Tableau Kanban Interactif & Accessible

Tableau visuel fluide avec compatibilité clavier WCAG 2.1 AA, totaux multi-devises en en-tête et annulation optimiste.

### Sliders Administration du Pipeline par Défaut

Gouvernance des flux de vente pour étapes dynamiques 1..N, probabilités de gain et validation des sorties d'étapes.

### Network Studio de Workflow 2D Souverain

Éditeur graphique 2D interactif avec nœuds à 8 ports, arêtes SVG orthogonales, portes de validation et mappage de colonnes découplé.

### DollarSign Gouvernance d'Équipement Double Niveau & Moteur FX

Règles d'organisation pour le locataire associées aux préférences du commercial, suivi instantané des taux de change et devise de référence.

### Activity Desk d'Exécution Commerciale & Activités

Enregistrement chronologique immuable des interactions avec délégation de tâches à WorkManagement.

## Racines d'Agrégats du Domaine & Modèles

Le modèle de domaine applique des règles strictes, des horodatages UTC et des jetons RowVersion Base64.

<!-- src/Modules/CRM/CRM.Domain/Entities/CrmOpportunity.cs -->
```csharp
public class CrmOpportunity : AuditableEntity<Guid>, ITenantAwareEntity, ICrmScopedRecord, IConcurrencyAwareEntity
{
    public Guid? TenantId { get; set; }
    public string Title { get; set; } = null!;
    public Guid? LeadId { get; set; }
    public Guid? AccountId { get; set; }
    public Guid? PartyId { get; set; } // Required before Proposal / Won (PD-1)
    
    public Guid PipelineId { get; set; }
    public Guid StageId { get; set; }
    public string StageKey { get; set; } = null!;
    public string? LastActiveStageKey { get; set; } // Preserved on close for PD-3 reopen
    
    public Guid? OwnerUserId { get; set; }
    public Guid? OwnerTeamId { get; set; }
    public DealKind DealKind { get; set; } = DealKind.NewBusiness;
    public HqOutcomeKind? HqOutcomeKind { get; set; }
    
    public decimal EstimatedAmount { get; set; } // Protected by FLS masking
    public string CurrencyCode { get; set; } = "SAR";
    public DateTime? TargetCloseDate { get; set; }
    public OpportunityStatus Status { get; set; } = OpportunityStatus.Open;
    public byte[] RowVersion { get; set; } = []; // Concurrency token
}
```

## Sécurité à 5 Niveaux, Masquage FLS & PBAC

Gouverné par 32 permissions PBAC, la sécurité D4/B au niveau des lignes et le masquage FLS des données financières.

| Resource Area | Permissions | Access Gate & Visibility Scope |
| --- | --- | --- |
| Accounts | crm.accounts.read, create, update, delete, view_financials | D4/B Row-Level Security: Owner / Team / Manager Grant |
| Contacts | crm.contacts.read, create, update, delete | Linked to canonical PartyKernel Person identities |
| Leads | crm.leads.read, create, update, delete, qualify, convert | Deduplication gate, daily intake caps, ABM colleague linking |
| Opportunities | crm.opportunities.read, create, update, stage, close, reopen, view_financials | PD-1..PD-5 pipeline rules, FLS financial figure masking |
| Pipelines | crm.pipelines.read, manage | Single tenant default pipeline invariant, contiguous 1..5 permutations |
| Activities | crm.activities.read, create | Append-only interaction audit timeline, WorkManagement follow-ups |

## Catalogue des Contrôleurs REST API du CRM

Contrôleurs ASP.NET Core retournant des enveloppes standardisées selon le patron Result<T>.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/opportunities | [crm.opportunities.read] | List CRM opportunities with pagination, search, status, and stage filters under D4/B visibility |
| POST | /api/v1/crm/opportunities | [crm.opportunities.create] | Create a qualified commercial opportunity adhering to PD-1 and currency rules |
| PUT | /api/v1/crm/opportunities/{id}/stage | [crm.opportunities.stage] | Advance or transition opportunity stage with RowVersion concurrency guard (PD-2) |
| POST | /api/v1/crm/opportunities/{id}/close-won | [crm.opportunities.close] | Close opportunity as Won enforcing verified PartyId (PD-1, PD-4) |
| POST | /api/v1/crm/opportunities/{id}/reopen | [crm.opportunities.reopen] | Reopen terminal opportunity restoring exact LastActiveStageKey (PD-3) |
| GET | /api/v1/crm/accounts/{id} | [crm.accounts.read] | Retrieve comprehensive 360-degree commercial account details with FLS projection |
| GET | /api/v1/crm/pipelines/default | [crm.pipelines.read] | Retrieve tenant default commercial pipeline definition with 5 canonical stages |
| PUT | /api/v1/crm/pipelines/default | [crm.pipelines.manage] | Update default pipeline stage order, win probabilities, and labels in PostgreSQL |
| GET | /api/v1/crm/activities | [crm.activities.read] | Query chronological sales interaction timeline filtered by account or opportunity |
| POST | /api/v1/crm/activities | [crm.activities.create] | Log append-only sales touchpoint and optionally delegate follow-up task to WorkManagement |

## Fournisseurs de Module, Seeders, Droits et Espaces de Travail

Intégration avec les fondations de la plateforme SCRIPE via des fournisseurs et seeders spécialisés.

| Subsystem Component | Contract Interface & Implementation | Responsibility & Governance |
| --- | --- | --- |
| Permission Provider | IModulePermissionProvider (CRMPermissionProvider) | Supplies 32 granular permissions (27 route/action + 5 bridge) to global PermissionSeeder. Strictly enforces zero read_all bypass. |
| Feature & Quota Provider | IModuleFeatureProvider (CRMFeatureProvider) | Defines boolean feature gates (CRM.Enabled, CRM.Pipelines.Custom, CRM.ManagerGrants.Enabled, CRM.Activities.Enabled) and quotas (CRM.MaxPipelines, CRM.MaxLeads, CRM.MaxOpportunities). |
| Menu & Workspace Provider | IModuleMenuProvider (CRMMenuProvider) | Registers isolated 'crm' Workspace in primary rail (SortOrder 10, Hue 249) with secondary rail navigation across Leads, Deals, Accounts, Contacts, and Activities. |
| Production Seeder | IModuleSeeder (CRMModuleSeeder) | Idempotently initializes the default commercial pipeline with 5 canonical stages (Discovery, Qualification, SolutionFit, Proposal, Negotiation) across tenant schemas. |
| Development Seeder | IModuleDevDataSeeder (CRMDevDataSeeder) | Seeds deterministic multi-status test data and Ahly SC demo personas for unmocked local development and UAT readiness. |

> [!NOTE]
> Tous les points de terminaison de mutation requièrent des jetons Bearer JWT et des jetons RowVersion.

---

## See Also

- [Comptes Commerciaux 360](../../technical-docs/4.5-module-crm)
- [Contexte des Contacts & Parties Prenantes](../../technical-docs/4.5-module-crm)
- [Acquisition, Qualification & Double Conversion des Prospects](../../technical-docs/4.5-module-crm)
- [Cycle de Vie des Opportunités & Vélocité Kanban](../../technical-docs/4.5-module-crm)
- [Studio d'Administration du Pipeline par Défaut](../../technical-docs/4.5-module-crm)
- [Studio de Workflow 2D Souverain & Moteur Dynamique](../../technical-docs/4.5-module-crm)
- [Gouvernance CRM, Configuration Double Niveau & Moteur FX](../../technical-docs/4.5-module-crm)
- [Desk d'Exécution Commerciale & Historique des Activités](../../technical-docs/4.5-module-crm)


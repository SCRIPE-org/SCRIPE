# Kommerzielles CRM & Revenue Engine

Mandantenfähige Plattform für kommerzielle Abläufe, die Accounts 360, Kontaktkontext, Lead-Qualifizierung, Opportunity-Entwicklung mit Kanban, 2D-Workflow-Studio, Governance-Einstellungen & Multi-Währungs-FX-Engine vereint.

Das SCRIPE CRM-Modul ist die zentrale kommerzielle Betriebsengine für Sportorganisationen, Sportstättenbetreiber und Proficlubs. Es steuert den gesamten Vertriebszyklus von der mehrkanaligen Lead-Erfassung über die dynamische 1..N-Phasen-Progression, WCAG-konformes Kanban, 2D-Workflow-Modellierung bis hin zur revisionssicheren Aktivitätschronik.

## Architekturfundamente & Systemgrenzen

Basiert auf Clean Architecture .NET 10, AstraFlow CQRS und Vite + TanStack Router MVVM mit Multi-DB-Isolation (PostgreSQL 18, SQL Server, Oracle). Gemäß Invariante D5/B existieren keine physischen Fremdschlüssel zwischen Modulen; die Kopplung erfolgt über logische GUIDs mit PartyKernel, Identity und WorkManagement.

### Building Kommerzielle Accounts 360

Ganzheitliche Kundenprofile mit Anbindung an PartyKernel-Organisationen, aggregiertem Pipeline-Wert und Kontakthierarchien.

### Users Kontaktkontext & Stakeholder

Rollenbasierte Kontakte, verknüpft mit PartyKernel-Personen, inklusive primärer Ansprechpartner und Entscheidungsbefugnissen.

### UserPlus Lead-Erfassung & Duale Konvertierung

Mehrkanaliger Eingang mit ABM-Verknüpfung, Tageslimits und zwei Konvertierungspfaden inklusive Rückstufungssperre.

### TrendingUp Vertriebs-Opportunities-Lebenszyklus

Strikter Verkaufszyklus unter Einhaltung der Invarianten PD-1 bis PD-5, gerichteten Transitionen und Dreifachwert-FX-Engine.

### Kanban Interaktives & Barrierefreies Kanban-Board

Hochperformantes Deal-Board mit voller WCAG 2.1 AA-Tastaturnavigation, Multi-Währungs-Gesamtwerten und optimistischem Rollback.

### Sliders Standard-Pipeline-Administration

Vertriebs-Governance für dynamische 1..N konfigurierbare Phasen, Gewinnwahrscheinlichkeiten und Ausgangsvalidatoren.

### Network Souveränes 2D-Workflow-Studio

Visueller 2D-Grapheditor mit 8-Port-Knoten, orthogonalen SVG-Kanten, Prüfgates und entkoppelter Spaltenzuordnung.

### DollarSign Zweistufige Governance & Multi-Währungs-Engine

Mandantenweite Organisationsregeln kombiniert mit Benutzerpräferenzen, Echtzeit-Wechselkursen und standardisierter Basisbewertung.

### Activity Vertriebs-Execution-Desk & Timeline

Chronologische, unveränderliche Protokollierung aller Interaktionen mit nahtloser Aufgabendelegation an WorkManagement.

## Domain-Aggregate-Roots & Kernmodelle

Das Domänenmodell erzwingt strikte Geschäftsregeln, UTC-Präzision und Base64-RowVersion-Tokens.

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

## 5-Stufen-Sicherheit, FLS-Maskierung & PBAC

Gesteuert durch 32 PBAC-Berechtigungen, D4/B-Zeilensicherheit und serverseitige FLS-Maskierung von Finanzdaten.

| Resource Area | Permissions | Access Gate & Visibility Scope |
| --- | --- | --- |
| Accounts | crm.accounts.read, create, update, delete, view_financials | D4/B Row-Level Security: Owner / Team / Manager Grant |
| Contacts | crm.contacts.read, create, update, delete | Linked to canonical PartyKernel Person identities |
| Leads | crm.leads.read, create, update, delete, qualify, convert | Deduplication gate, daily intake caps, ABM colleague linking |
| Opportunities | crm.opportunities.read, create, update, stage, close, reopen, view_financials | PD-1..PD-5 pipeline rules, FLS financial figure masking |
| Pipelines | crm.pipelines.read, manage | Single tenant default pipeline invariant, contiguous 1..5 permutations |
| Activities | crm.activities.read, create | Append-only interaction audit timeline, WorkManagement follow-ups |

## CRM REST API Controller-Katalog

ASP.NET Core Controller mit einheitlichen Result<T>-Rückgabewerten gemäß RFC-7807.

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

## Modul-Provider, Seeder, Entitlements & Workspaces

Integration in die Plattform-Grundlagen über spezialisierte Provider und Seeder für Isolation und Quoten.

| Subsystem Component | Contract Interface & Implementation | Responsibility & Governance |
| --- | --- | --- |
| Permission Provider | IModulePermissionProvider (CRMPermissionProvider) | Supplies 32 granular permissions (27 route/action + 5 bridge) to global PermissionSeeder. Strictly enforces zero read_all bypass. |
| Feature & Quota Provider | IModuleFeatureProvider (CRMFeatureProvider) | Defines boolean feature gates (CRM.Enabled, CRM.Pipelines.Custom, CRM.ManagerGrants.Enabled, CRM.Activities.Enabled) and quotas (CRM.MaxPipelines, CRM.MaxLeads, CRM.MaxOpportunities). |
| Menu & Workspace Provider | IModuleMenuProvider (CRMMenuProvider) | Registers isolated 'crm' Workspace in primary rail (SortOrder 10, Hue 249) with secondary rail navigation across Leads, Deals, Accounts, Contacts, and Activities. |
| Production Seeder | IModuleSeeder (CRMModuleSeeder) | Idempotently initializes the default commercial pipeline with 5 canonical stages (Discovery, Qualification, SolutionFit, Proposal, Negotiation) across tenant schemas. |
| Development Seeder | IModuleDevDataSeeder (CRMDevDataSeeder) | Seeds deterministic multi-status test data and Ahly SC demo personas for unmocked local development and UAT readiness. |

> [!NOTE]
> Alle schreibenden Endpunkte erfordern gültige Bearer-JWTs und RowVersion-Tokens.

---

## See Also

- [Kommerzielle Accounts 360](../../technical-docs/4.5-module-crm)
- [Kontaktkontext & Stakeholder](../../technical-docs/4.5-module-crm)
- [Lead-Erfassung, Qualifizierung & Duale Konvertierung](../../technical-docs/4.5-module-crm)
- [Opportunity-Lebenszyklus & Kanban-Geschwindigkeit](../../technical-docs/4.5-module-crm)
- [Standard-Pipeline-Administrationsstudio](../../technical-docs/4.5-module-crm)
- [Souveränes 2D-Workflow-Studio & Dynamische Engine](../../technical-docs/4.5-module-crm)
- [CRM-Governance, Zweistufige Einstellungen & FX-Engine](../../technical-docs/4.5-module-crm)
- [Vertriebs-Execution-Desk & Aktivitätschronik](../../technical-docs/4.5-module-crm)


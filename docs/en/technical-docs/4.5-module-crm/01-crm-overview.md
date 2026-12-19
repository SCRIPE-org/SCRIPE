# Commercial CRM & Revenue Engine

Enterprise multi-tenant commercial operations platform uniting Commercial Accounts 360, Contacts Context, Lead Intake & Qualification, Opportunity Progression with Interactive Kanban, Sovereign 2D Workflow Studio, Dual-Tier Settings & Multi-Currency FX Engine, and Sales Activities Timeline.

The SCRIPE CRM module is the central commercial operating engine designed for sports organizations, venue operators, and enterprise clubs. It orchestrates end-to-end revenue lifecycles from multi-channel prospect intake, deduplication, and party verification to dynamic 1..N opportunity pipeline progression, optimistic Kanban deal velocity, 2D workflow graph design, administrative pipeline governance, multi-currency FX valuation, and append-only sales interaction timeline tracking.

## Architectural Foundations & System Boundaries

Built on Clean Architecture .NET 10, AstraFlow CQRS, Vite + TanStack Router MVVM, and multi-DB schema isolation (PostgreSQL 18 runtime engine, SQL Server, Oracle). In accordance with Platform Invariant D5/B, the CRM module maintains zero physical cross-module foreign keys, utilizing logical GUID contracts with PartyKernel (Party identities), Identity (Users/Tenants), and WorkManagement (Follow-up Tasks).

### Building Commercial Accounts 360

Holistic 360-degree commercial customer profiles referencing PartyKernel Organization entities with aggregate pipeline value, deal counts, and contact trees.

### Users Contacts Context & Stakeholders

Role-aware contact profiles mapped to PartyKernel Person entities with primary commercial contact flags, communication channels, and account associations.

### UserPlus Lead Intake & Dual Conversion

Multi-channel prospect intake with ABM parent linking, daily rate caps, qualification verification gates, and dual conversion pathways (Tenant Provisioning vs Commercial Deal).

### TrendingUp Opportunity Deal Lifecycle

Rigorous deal progression enforcing PD-1 Party Verification, PD-2 Directed Graph Progression, PD-3 Reopen Preservation, PD-4 Segregated Outcomes, and PD-5 Triple-Value Multi-Currency FX Engine.

### Kanban Interactive Accessible Kanban

High-velocity visual deal board with full WCAG 2.1 AA keyboard support, drag-and-drop mechanics, multi-currency header rollups, and optimistic client state rollback on server rejection.

### Sliders Default Pipeline Administration

Tenant-level sales workflow governance for dynamic 1..N configurable stages, win probabilities, exit validator gates, and directed transition integrity.

### Network Sovereign 2D Workflow Studio

Visual interactive 2D graph editor with 8-port connection nodes, orthogonal SVG edges, stage exit validator gates, custom field bindings, and decoupled board column mapping.

### DollarSign Dual-Tier Governance & Multi-Currency FX Engine

Organization-wide tenant governance paired with sales rep user preferences, triple-value multi-currency exchange rate tracking, and standardized base valuation rollups.

### Activity Sales Execution Desk & Timeline

Chronological append-only interaction logging (Calls, Meetings, Emails, Tasks, Notes) and seamless delegation of actionable follow-ups to WorkManagement.

## Core Domain Aggregate Roots & Models

The CRM domain model enforces strict business invariants, UTC timestamp precision, Base64 RowVersion concurrency tokens, and D4/B Row-Level Security.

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

## 5-Layer Security, FLS Masking & PBAC Matrix

Governed by 32 granular PBAC permissions across 7 resources, D4/B row-level security (Owner, Team, and Manager Grant scopes), and server-authoritative Field-Level Security (FLS) masking financial figures for unauthorized roles.

| Resource Area | Permissions | Access Gate & Visibility Scope |
| --- | --- | --- |
| Accounts | crm.accounts.read, create, update, delete, view_financials | D4/B Row-Level Security: Owner / Team / Manager Grant |
| Contacts | crm.contacts.read, create, update, delete | Linked to canonical PartyKernel Person identities |
| Leads | crm.leads.read, create, update, delete, qualify, convert | Deduplication gate, daily intake caps, ABM colleague linking |
| Opportunities | crm.opportunities.read, create, update, stage, close, reopen, view_financials | PD-1..PD-5 pipeline rules, FLS financial figure masking |
| Pipelines | crm.pipelines.read, manage | Single tenant default pipeline invariant, contiguous 1..5 permutations |
| Activities | crm.activities.read, create | Append-only interaction audit timeline, WorkManagement follow-ups |

## CRM REST API Controller Catalog

Server-authoritative ASP.NET Core API controllers returning uniform Result<T> envelopes with standard RFC-7807 error problem details.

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

## Module Providers, Seeders, Entitlements & Workspaces

Integration with SCRIPE platform foundations via specialized providers and seeders. Enforces strict commercial isolation, quota management, role initialization, and primary rail workspace navigation.

| Subsystem Component | Contract Interface & Implementation | Responsibility & Governance |
| --- | --- | --- |
| Permission Provider | IModulePermissionProvider (CRMPermissionProvider) | Supplies 32 granular permissions (27 route/action + 5 bridge) to global PermissionSeeder. Strictly enforces zero read_all bypass. |
| Feature & Quota Provider | IModuleFeatureProvider (CRMFeatureProvider) | Defines boolean feature gates (CRM.Enabled, CRM.Pipelines.Custom, CRM.ManagerGrants.Enabled, CRM.Activities.Enabled) and quotas (CRM.MaxPipelines, CRM.MaxLeads, CRM.MaxOpportunities). |
| Menu & Workspace Provider | IModuleMenuProvider (CRMMenuProvider) | Registers isolated 'crm' Workspace in primary rail (SortOrder 10, Hue 249) with secondary rail navigation across Leads, Deals, Accounts, Contacts, and Activities. |
| Production Seeder | IModuleSeeder (CRMModuleSeeder) | Idempotently initializes the default commercial pipeline with 5 canonical stages (Discovery, Qualification, SolutionFit, Proposal, Negotiation) across tenant schemas. |
| Development Seeder | IModuleDevDataSeeder (CRMDevDataSeeder) | Seeds deterministic multi-status test data and Ahly SC demo personas for unmocked local development and UAT readiness. |

> [!NOTE]
> All mutating endpoints require valid Bearer JWT tokens, Tenant context resolution, and Base64 RowVersion concurrency tokens where applicable.

---

## See Also

- [Commercial Accounts 360](../../technical-docs/4.5-module-crm)
- [Contacts Context & Stakeholders](../../technical-docs/4.5-module-crm)
- [Lead Intake, Qualification & Dual Conversion](../../technical-docs/4.5-module-crm)
- [Opportunities Lifecycle & Kanban Velocity](../../technical-docs/4.5-module-crm)
- [Tenant Default Pipeline Administration Studio](../../technical-docs/4.5-module-crm)
- [Sovereign 2D Workflow Studio & Dynamic Pipeline Engine](../../technical-docs/4.5-module-crm)
- [CRM Governance, Dual-Tier Settings & Multi-Currency Engine](../../technical-docs/4.5-module-crm)
- [Sales Activities Execution Desk & Timeline](../../technical-docs/4.5-module-crm)


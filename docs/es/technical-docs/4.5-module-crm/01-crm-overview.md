# CRM Comercial y Motor de Ingresos

Plataforma multiinquilino de operaciones comerciales: Cuentas 360, Contexto de Contactos, Calificación de Prospectos, Progresión de Acuerdos con Kanban, Administración de Pipeline y Línea de Tiempo de Actividades.

El módulo SCRIPE CRM es el motor comercial central para organizaciones deportivas y operadores de recintos. Gestiona el ciclo completo de ingresos, desde la captación de prospectos y deduplicación hasta la progresión de acuerdos en Kanban y el registro cronológico inmutable de actividades.

## Fundamentos de Arquitectura y Límites del Sistema

Basado en Clean Architecture .NET 10, AstraFlow CQRS y Next.js 16 MVVM con esquemas aislados multi-DB. Cumpliendo la invariante D5/B, no existen claves foráneas físicas entre módulos; las relaciones se gestionan mediante GUIDs lógicos.

### Building Cuentas Comerciales 360

Perfiles de clientes 360 conectados a organizaciones de PartyKernel con métricas acumuladas de acuerdos.

### Users Contexto de Contactos e Interesados

Perfiles de contactos basados en roles vinculados a personas de PartyKernel con canales de comunicación.

### UserPlus Captación y Conversión Dual de Prospectos

Entrada multicanal con vinculación ABM, límites diarios y doble vía de conversión (Inquilino vs Acuerdo comercial).

### TrendingUp Progresión de Acuerdos en 5 Fases

Ciclo de acuerdos riguroso con cumplimiento de invariantes PD-1 a PD-5 y enmascaramiento FLS.

### Kanban Tablero Kanban Interactivo y Accesible

Tablero visual de acuerdos con soporte de teclado WCAG 2.1 AA y reversión optimista ante fallos del servidor.

### Sliders Administración del Pipeline Predeterminado

Estudio de configuración del pipeline del inquilino para nombres de fases, orden de permutación y probabilidades.

### Activity Mesa de Ejecución de Ventas y Actividades

Registro cronológico inmutable de interacciones con delegación de tareas a WorkManagement.

## Raíces de Agregado del Dominio y Modelos

El modelo de dominio aplica reglas estrictas, marcas de tiempo UTC y tokens RowVersion en Base64.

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

## Seguridad en 5 Capas, Enmascaramiento FLS y PBAC

Controlado por 31 permisos PBAC, seguridad a nivel de registro D4/B y enmascaramiento FLS de importes financieros.

| Resource Area | Permissions | Access Gate & Visibility Scope |
| --- | --- | --- |
| Accounts | crm.accounts.read, create, update, delete, view_financials | D4/B Row-Level Security: Owner / Team / Manager Grant |
| Contacts | crm.contacts.read, create, update, delete | Linked to canonical PartyKernel Person identities |
| Leads | crm.leads.read, create, update, delete, qualify, convert | Deduplication gate, daily intake caps, ABM colleague linking |
| Opportunities | crm.opportunities.read, create, update, stage, close, reopen, view_financials | PD-1..PD-5 pipeline rules, FLS financial figure masking |
| Pipelines | crm.pipelines.read, manage | Single tenant default pipeline invariant, contiguous 1..5 permutations |
| Activities | crm.activities.read, create | Append-only interaction audit timeline, WorkManagement follow-ups |

## Catálogo de Controladores REST API del CRM

Controladores ASP.NET Core que devuelven respuestas uniformes mediante el patrón Result<T>.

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

## Proveedores del Módulo, Sembradores, Derechos y Espacios de Trabajo

Integración con los fundamentos de la plataforma SCRIPE mediante proveedores y sembradores especializados. Aplica aislamiento comercial, cuotas, roles y navegación en riel principal.

| Subsystem Component | Contract Interface & Implementation | Responsibility & Governance |
| --- | --- | --- |
| Permission Provider | IModulePermissionProvider (CRMPermissionProvider) | Supplies 32 granular permissions (27 route/action + 5 bridge) to global PermissionSeeder. Strictly enforces zero read_all bypass. |
| Feature & Quota Provider | IModuleFeatureProvider (CRMFeatureProvider) | Defines boolean feature gates (CRM.Enabled, CRM.Pipelines.Custom, CRM.ManagerGrants.Enabled, CRM.Activities.Enabled) and quotas (CRM.MaxPipelines, CRM.MaxLeads, CRM.MaxOpportunities). |
| Menu & Workspace Provider | IModuleMenuProvider (CRMMenuProvider) | Registers isolated 'crm' Workspace in primary rail (SortOrder 10, Hue 249) with secondary rail navigation across Leads, Deals, Accounts, Contacts, and Activities. |
| Production Seeder | IModuleSeeder (CRMModuleSeeder) | Idempotently initializes the default commercial pipeline with 5 canonical stages (Discovery, Qualification, SolutionFit, Proposal, Negotiation) across tenant schemas. |
| Development Seeder | IModuleDevDataSeeder (CRMDevDataSeeder) | Seeds deterministic multi-status test data and Ahly SC demo personas for unmocked local development and UAT readiness. |

> [!NOTE]
> Todas las rutas mutables requieren tokens Bearer JWT y tokens RowVersion para control de concurrencia.

---

## See Also

- [Cuentas Comerciales 360](../../technical-docs/4.5-module-crm)
- [Contexto de Contactos e Interesados](../../technical-docs/4.5-module-crm)
- [Captación, Calificación y Conversión Dual de Prospectos](../../technical-docs/4.5-module-crm)
- [Ciclo de Vida de Oportunidades y Velocidad Kanban](../../technical-docs/4.5-module-crm)
- [Estudio de Administración del Pipeline Predeterminado](../../technical-docs/4.5-module-crm)
- [Mesa de Ejecución de Ventas y Línea de Tiempo](../../technical-docs/4.5-module-crm)


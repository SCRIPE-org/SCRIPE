# CRM Comercial y Motor de Ingresos

Plataforma multiinquilino de operaciones comerciales que unifica Cuentas 360, Contexto de Contactos, Calificación de Clientes Potenciales, Progresión de Oportunidades con Kanban, Estudio de Flujo 2D, Gobernanza Multi-Moneda y Cronología de Actividades.

El módulo SCRIPE CRM es el motor comercial central diseñado para entidades deportivas, operadores de recintos y clubes profesionales. Orquesta el ciclo de ingresos completo, desde la captación multicanal y deduplicación hasta la progresión dinámica en 1..N etapas, Kanban accesible, modelado de flujo 2D, valoración multidivisa y registro de actividades inmutable.

## Fundamentos de Arquitectura y Límites del Sistema

Construido bajo Clean Architecture .NET 10, AstraFlow CQRS y Vite + TanStack Router MVVM con aislamiento multibase de datos (PostgreSQL 18, SQL Server, Oracle). Cumpliendo la invariante D5/B, no existen claves foráneas físicas entre módulos; las dependencias utilizan GUIDs lógicos con PartyKernel, Identity y WorkManagement.

### Building Cuentas Comerciales 360

Perfiles integrales vinculados a organizaciones de PartyKernel con valor agregado del pipeline y jerarquías de contactos.

### Users Contexto de Contactos y Partes Interesadas

Contactos basados en roles vinculados a personas de PartyKernel con indicadores de contacto principal y autoridad de decisión.

### UserPlus Captación y Doble Conversión de Clientes Potenciales

Entrada multicanal con enlace ABM, límites diarios y dos rutas de conversión con bloqueo contra retrocesos.

### TrendingUp Ciclo de Vida de Oportunidades Comerciales

Ciclo riguroso conforme a invariantes PD-1 a PD-5, transiciones dirigidas y motor FX multidivisa de triple valor.

### Kanban Tablero Kanban Interactivo y Accesible

Tablero ágil con navegación por teclado WCAG 2.1 AA, sumas multidivisa en cabeceras y reversión optimista.

### Sliders Administración del Pipeline Predeterminado

Gobernanza de ventas para etapas dinámicas 1..N, probabilidades de éxito y puertas de salida con validadores.

### Network Estudio de Flujo de Trabajo 2D Soberano

Editor gráfico 2D interactivo con nodos de 8 puertos, aristas SVG ortogonales, puertas de validación y columnas desacopladas.

### DollarSign Gobernanza de Ajustes de Dos Niveles y Motor FX

Reglas organizativas para el inquilino combinadas con preferencias del vendedor, tipos de cambio en tiempo real y valoración base.

### Activity Mesa de Ejecución Comercial y Cronología

Registro cronológico inmutable de interacciones con delegación fluida de tareas hacia WorkManagement.

## Raíces de Agregado del Dominio y Modelos

El modelo de dominio aplica reglas estrictas, marcas de tiempo UTC y tokens de concurrencia RowVersion en Base64.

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

Regulado por 32 permisos PBAC, seguridad de fila D4/B y enmascaramiento FLS en servidor para cifras financieras.

| Resource Area | Permissions | Access Gate & Visibility Scope |
| --- | --- | --- |
| Accounts | crm.accounts.read, create, update, delete, view_financials | D4/B Row-Level Security: Owner / Team / Manager Grant |
| Contacts | crm.contacts.read, create, update, delete | Linked to canonical PartyKernel Person identities |
| Leads | crm.leads.read, create, update, delete, qualify, convert | Deduplication gate, daily intake caps, ABM colleague linking |
| Opportunities | crm.opportunities.read, create, update, stage, close, reopen, view_financials | PD-1..PD-5 pipeline rules, FLS financial figure masking |
| Pipelines | crm.pipelines.read, manage | Single tenant default pipeline invariant, contiguous 1..5 permutations |
| Activities | crm.activities.read, create | Append-only interaction audit timeline, WorkManagement follow-ups |

## Catálogo de Controladores API REST de CRM

Controladores ASP.NET Core que devuelven respuestas uniformes Result<T> conforme a RFC-7807.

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

## Proveedores de Módulo, Sembradores y Espacios de Trabajo

Integración con la plataforma SCRIPE mediante proveedores y sembradores para aislamiento comercial y cuotas.

| Subsystem Component | Contract Interface & Implementation | Responsibility & Governance |
| --- | --- | --- |
| Permission Provider | IModulePermissionProvider (CRMPermissionProvider) | Supplies 32 granular permissions (27 route/action + 5 bridge) to global PermissionSeeder. Strictly enforces zero read_all bypass. |
| Feature & Quota Provider | IModuleFeatureProvider (CRMFeatureProvider) | Defines boolean feature gates (CRM.Enabled, CRM.Pipelines.Custom, CRM.ManagerGrants.Enabled, CRM.Activities.Enabled) and quotas (CRM.MaxPipelines, CRM.MaxLeads, CRM.MaxOpportunities). |
| Menu & Workspace Provider | IModuleMenuProvider (CRMMenuProvider) | Registers isolated 'crm' Workspace in primary rail (SortOrder 10, Hue 249) with secondary rail navigation across Leads, Deals, Accounts, Contacts, and Activities. |
| Production Seeder | IModuleSeeder (CRMModuleSeeder) | Idempotently initializes the default commercial pipeline with 5 canonical stages (Discovery, Qualification, SolutionFit, Proposal, Negotiation) across tenant schemas. |
| Development Seeder | IModuleDevDataSeeder (CRMDevDataSeeder) | Seeds deterministic multi-status test data and Ahly SC demo personas for unmocked local development and UAT readiness. |

> [!NOTE]
> Los puntos finales mutables exigen tokens Bearer JWT válidos y tokens de concurrencia RowVersion.

---

## See Also

- [Cuentas Comerciales 360](../../technical-docs/4.5-module-crm)
- [Contexto de Contactos y Partes Interesadas](../../technical-docs/4.5-module-crm)
- [Captación, Calificación y Doble Conversión de Prospectos](../../technical-docs/4.5-module-crm)
- [Ciclo de Vida de Oportunidades y Velocidad Kanban](../../technical-docs/4.5-module-crm)
- [Estudio de Administración del Pipeline Predeterminado](../../technical-docs/4.5-module-crm)
- [Estudio de Flujo 2D Soberano y Motor Dinámico](../../technical-docs/4.5-module-crm)
- [Gobernanza de CRM, Ajustes de Dos Niveles y Motor FX](../../technical-docs/4.5-module-crm)
- [Mesa de Ejecución Comercial y Cronología de Actividades](../../technical-docs/4.5-module-crm)


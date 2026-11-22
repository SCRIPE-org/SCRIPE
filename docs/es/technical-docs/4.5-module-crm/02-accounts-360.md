# Cuentas Comerciales 360

Visión unificada 360 del cliente, enlace de organizaciones en PartyKernel y métricas financieras.

Las cuentas representan entidades jurídicas, patrocinadores y clubes socios sin duplicación de metadatos.

## Integración con PartyKernel y Arquitectura Universal de Partes

PartyKernel actúa como sistema de registro para identidades, mientras que CRM gestiona la capa de relación comercial.

| Attribute / Concept | System of Record | CRM Role & Responsibility |
| --- | --- | --- |
| Party Identity (PartyId) | PartyKernel (Party) | Logical GUID reference; immutable organization identity. |
| Legal Name & Registration | PartyKernel (PartyOrganization) | PartyKernel owns company registration, legal names, and tax identifiers. |
| Account Classification | CRM (CrmAccountPartyRef) | Enterprise, Mid-Market, SME, Federation, or Partner Club. |
| Commercial Ownership | CRM (OwnerUserId, OwnerTeamId) | D4/B record ownership and assignment for sales representatives. |
| Pipeline Value Rollup | CRM (Computed Aggregate) | Sum of estimated amount for open vs won opportunities. |
| Interaction History | CRM (CrmSalesActivity) | Chronological timeline of touchpoints with this legal entity. |

## Entidad CrmAccountPartyRef y Proyecciones 360

Combina referencias lógicas de partes con metadatos comerciales, valor de vida del cliente y propiedad de registros.

<!-- src/Modules/CRM/CRM.Domain/Entities/CrmAccountPartyRef.cs -->
```csharp
public class CrmAccountPartyRef : AuditableEntity<Guid>, ITenantAwareEntity, ICrmScopedRecord
{
    public Guid? TenantId { get; set; }
    
    /// <summary>
    /// Logical reference to PartyKernel Party aggregate (PartyType.Organization).
    /// </summary>
    public Guid PartyId { get; set; }
    
    public string AccountNameSnapshot { get; set; } = null!;
    public string? CommercialSector { get; set; }
    public string? AccountTier { get; set; } // Tier 1, Strategic, Enterprise, Standard
    
    public Guid? OwnerUserId { get; set; }
    public Guid? OwnerTeamId { get; set; }
    
    public decimal TotalWonRevenue { get; set; }
    public int ActiveOpportunitiesCount { get; set; }
}
```

## Seguridad D4/B y Enmascaramiento Financiero FLS

Los comerciales solo ven cuentas asignadas; las cifras se enmascaran si no se tienen permisos financieros.

## Puntos Finales REST de Cuentas y Contratos

Permite búsqueda paginada, detalles 360, creación de cuentas comerciales y gestión de propietarios.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/accounts | [crm.accounts.read] | List commercial accounts with search, sector, and ownership filtering under D4/B visibility |
| GET | /api/v1/crm/accounts/{id} | [crm.accounts.read] | Get full 360-degree commercial profile including active deals, contacts, and FLS figures |
| POST | /api/v1/crm/accounts | [crm.accounts.create] | Register a new commercial account referencing an existing PartyKernel organization |
| PUT | /api/v1/crm/accounts/{id} | [crm.accounts.update] | Update commercial classification, tier, or ownership assignment |

---

## See Also

- [CRM Comercial y Motor de Ingresos](../../technical-docs/4.5-module-crm)
- [Contexto de Contactos y Partes Interesadas](../../technical-docs/4.5-module-crm)
- [Ciclo de Vida de Oportunidades y Velocidad Kanban](../../technical-docs/4.5-module-crm)
- [Módulo Party Kernel](../../technical-docs/10-module-party-kernel)


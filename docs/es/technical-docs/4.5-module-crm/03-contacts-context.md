# Contexto de Contactos e Interesados

Gestión de interesados vinculando identidades de personas de PartyKernel con cuentas comerciales.

Permite a los equipos comerciales asociar personas clave y responsables de compras a cuentas comerciales.

## Referencias Canónicas de Personas y Comunicación

Las identidades se mantienen unificadas en PartyKernel mientras los roles en CRM se adaptan a cada inquilino.

| Role Category | Description | Commercial Authority |
| --- | --- | --- |
| Primary Commercial Contact | Default liaison for quotes, scheduling, and notifications | Operational / Day-to-Day |
| Economic Decision Maker | Authorized to approve contracts, pricing, and capital outlays | Executive / Budget Authority |
| Technical / Athletic Evaluator | Reviews facility specifications, pitch surfaces, and academy schedules | Operational Evaluator |
| Procurement / Billing Liaison | Coordinates purchase orders, tax receipts, and payment settlements | Financial / Administrative |

## Entidad CrmContactPartyRef y Reglas de Asociación

Exige un contacto comercial principal por cuenta y valida los datos de contacto antes de la asociación.

<!-- src/Modules/CRM/CRM.Domain/Entities/CrmContactPartyRef.cs -->
```csharp
public class CrmContactPartyRef : AuditableEntity<Guid>, ITenantAwareEntity, ICrmScopedRecord
{
    public Guid? TenantId { get; set; }
    
    /// <summary>
    /// Logical reference to PartyKernel Party aggregate (PartyType.Person).
    /// </summary>
    public Guid PartyId { get; set; }
    
    /// <summary>
    /// Optional parent Commercial Account.
    /// </summary>
    public Guid? AccountId { get; set; }
    
    public string ContactNameSnapshot { get; set; } = null!;
    public string? JobTitle { get; set; }
    public string? Department { get; set; }
    public bool IsPrimaryContact { get; set; }
    
    public string? DirectEmail { get; set; }
    public string? DirectPhone { get; set; }
}
```

## Puntos de Entrada REST de Contactos

Operaciones completas para crear contactos, vincular cuentas y consultar canales de comunicación.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/contacts | [crm.contacts.read] | List contacts with account, job title, and keyword filtering under D4/B visibility |
| GET | /api/v1/crm/contacts/{id} | [crm.contacts.read] | Retrieve contact details, account associations, and recent interaction timeline |
| POST | /api/v1/crm/contacts | [crm.contacts.create] | Create and link a contact profile referencing a verified PartyKernel Person party |
| PUT | /api/v1/crm/contacts/{id} | [crm.contacts.update] | Update job title, primary commercial contact flag, or communication channels |

---

## See Also

- [CRM Comercial y Motor de Ingresos](../../technical-docs/4.5-module-crm)
- [Cuentas Comerciales 360](../../technical-docs/4.5-module-crm)
- [Módulo Party Kernel](../../technical-docs/10-module-party-kernel)


# Ediciones

Planes de suscripción con nombre, paquetes de funciones, políticas de desbordamiento, versionado y estrategias de implementación.

Las Ediciones son planes con nombre (ej. Básico, Pro, Enterprise) que agrupan valores de funciones. Cada inquilino se suscribe a una edición, lo que determina su acceso a las funciones. Las ediciones admiten el control de versiones con estrategias de implementación controladas para un despliegue seguro de los cambios.

## Entidad de Edición

Una Edición es un plan con nombre que agrupa valores de funciones. Las ediciones del sistema son creadas por los administradores de la plataforma; las ediciones minoristas (retail) son creadas por los inquilinos revendedores para sus inquilinos secundarios.

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| Name | string | Display name (e.g. 'Pro', 'Enterprise') |
| Description | string? | Human-readable description of the plan |
| IsSystemEdition | bool | true = created by platform admin, false = retail edition |
| CreatedByTenantId | Guid? | If retail edition, the tenant that created it |
| OverflowPolicy | enum | What happens on downgrade: Block, Warn, Allow |
| IsActive | bool | Whether the edition can be subscribed to |
| Price | decimal? | Optional pricing for display purposes |
| BillingCycle | string? | Monthly, Annual, Lifetime, Custom |
| MaxTenants | int? | Maximum tenants that can subscribe (-1 = unlimited) |
| SortOrder | int | Display order in edition list |
| CreatedAt | DateTime | When the edition was created |
| UpdatedAt | DateTime? | When the edition was last modified |

<!-- Edition Entity -->
```csharp
public class Edition : AuditableEntity, ISoftDeletable
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public bool IsSystemEdition { get; set; } = true;
    public Guid? CreatedByTenantId { get; set; }
    public OverflowPolicy OverflowPolicy { get; set; } = OverflowPolicy.Warn;
    public bool IsActive { get; set; } = true;
    public decimal? Price { get; set; }
    public string? BillingCycle { get; set; }
    public int? MaxTenants { get; set; }
    public int SortOrder { get; set; }

    // Navigation properties
    public ICollection<EditionFeature> Features { get; set; } = [];
    public ICollection<EditionVersion> Versions { get; set; } = [];
    public ICollection<TenantSubscription> Subscriptions { get; set; } = [];
}
```

## Ediciones del Sistema vs Minoristas (Retail)

NEXORA admite dos tipos de ediciones: las ediciones del Sistema, creadas por administradores de la plataforma y visibles para todos los inquilinos, y las ediciones Minoristas, creadas por inquilinos revendedores solo para sus inquilinos secundarios.

| Type | Created By | Visible To | Can Subscribe | Use Case |
| --- | --- | --- | --- | --- |
| System Edition | Platform SuperAdmin | All tenants | Any tenant | Standard platform plans (Basic, Pro, Enterprise) |
| Retail Edition | Reseller tenant | Creator + child tenants | Child tenants only | Reseller creating custom plans for sub-tenants |

> [!NOTE]
> Los administradores de inquilinos solo ven las ediciones del sistema más sus propias ediciones minoristas. Esto garantiza el aislamiento de la edición entre los inquilinos revendedores.

## Política de Desbordamiento (Overflow Policy)

Cuando un inquilino baja a una edición con límites inferiores (downgrade), sus recursos existentes pueden superar los nuevos límites. La Política de Desbordamiento determina qué sucede:

| Policy | Behavior | When to Use |
| --- | --- | --- |
| Block | Prevents downgrade if any feature would overflow. Returns 409 Conflict with details. | Strict enforcement — tenant must clean up first |
| Warn | Allows the downgrade but logs a warning. Existing resources above the new limit continue to work, but new ones are blocked. | Soft enforcement — graceful transition period |
| Allow | Silently allows the downgrade. No restrictions on existing resources. | Lenient — existing resources are grandfathered |

<!-- OverflowPolicy Enum -->
```csharp
public enum OverflowPolicy
{
    /// <summary>Block downgrade if any resource exceeds the new limit</summary>
    Block = 0,
    
    /// <summary>Allow downgrade but warn; existing resources grandfathered</summary>
    Warn = 1,
    
    /// <summary>Silently allow downgrade; no enforcement on existing data</summary>
    Allow = 2,
}
```

## Funciones de la Edición

Cada edición contiene un conjunto de registros EditionFeature que mapean las funciones a sus valores dentro de ese plan. Las funciones que no se establecen explícitamente en una edición recurren al valor de Feature.DefaultValue.

| Property | Type | Description |
| --- | --- | --- |
| EditionId | Guid | FK to the parent Edition |
| FeatureId | Guid | FK to the Feature being configured |
| Value | string | The feature value for this edition (interpreted by Feature.ValueType) |

<!-- EditionFeature Entity -->
```csharp
public class EditionFeature
{
    public Guid EditionId { get; set; }
    public Edition Edition { get; set; } = null!;
    
    public Guid FeatureId { get; set; }
    public Feature Feature { get; set; } = null!;
    
    public string Value { get; set; } = string.Empty;
    // Interpreted as: bool (Boolean), int (Numeric), or string (String)
}
```

> [!TIP]
> Las funciones no establecidas explícitamente en una edición recurren a Feature.DefaultValue. Solo necesita configurar las funciones que difieren del valor predeterminado global.

## Versiones de la Edición

Las Versiones de la Edición proporcionan un sistema de versionado e implementación para los cambios en las funciones. En lugar de modificar las funciones directamente, los administradores pueden crear una nueva versión (instantánea), elegir una estrategia de implementación y publicarla.

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Version identifier |
| EditionId | Guid | FK to parent Edition |
| VersionNumber | int | Auto-incrementing version number (1, 2, 3...) |
| FeaturesSnapshot | JSON | Complete snapshot of all feature values at this version |
| ChangeNotes | string? | Description of what changed |
| RolloutStrategy | enum | How to deploy: Immediate, Gradual, Manual |
| Status | enum | Draft, Published, RolledBack |
| PublishedAt | DateTime? | When the version was published |
| PublishedBy | Guid? | Who published the version |
| CreatedAt | DateTime | When the version was created |

```mermaid
graph LR
    draft["Draft"]
    %% draft: Created, not applied
    pub["Published"]
    %% pub: Applied to subscribers
    rb["Rolled Back"]
    %% rb: Reverted to previous
    draft -->|"Publish"| pub
    pub -->|"Rollback"| rb
```

## Estrategias de Implementación

Al publicar una versión de edición, los administradores eligen cómo se implementan los cambios en los inquilinos suscritos:

| Strategy | Behavior | Use Case |
| --- | --- | --- |
| Immediate | All subscribed tenants receive the new feature values instantly upon publish | Urgent fixes, security patches, small changes |
| Gradual | Tenants are migrated in batches (configurable batch size and delay) | Large changes where you want to monitor impact |
| Manual | Tenants must be manually assigned the new version via API | Controlled rollouts, beta programs, VIP tenants first |

## Aplicar Ahora vs Guardar como Versión

NEXORA ofrece dos formas de actualizar las funciones de la edición, cada una adecuada para diferentes escenarios:

|  | Apply Now (Direct) | Save as Version |
| --- | --- | --- |
| Speed | Instant — changes take effect immediately | Requires create → review → publish |
| Audit Trail | Logged as a single mutation | Full version history with change notes |
| Rollback | Must manually revert changes | One-click rollback to any previous version |
| Rollout Control | All-or-nothing | Immediate, Gradual, or Manual per-tenant |
| Best For | Urgent fixes, small tweaks | Major plan updates, feature launches |

> [!TIP]
> Utilice 'Aplicar Ahora' para correcciones urgentes y pequeños cambios. Utilice 'Guardar como Versión' para actualizaciones importantes del plan que necesiten una implementación gradual y un registro de auditoría.

## Puntos de Conexión API (Endpoints)

El controlador de Ediciones expone 11 endpoints para gestionar las ediciones, sus funciones y el ciclo de vida de las versiones:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/editions` | Listar todas las ediciones (paginado, filtrable) | JWT | `editions.view` |
| `GET` | `/api/v1/editions/{id}` | Obtener detalles de la edición por ID | JWT | `editions.view` |
| `POST` | `/api/v1/editions` | Crear una nueva edición | JWT | `editions.create` |
| `PUT` | `/api/v1/editions/{id}` | Actualizar metadatos de la edición | JWT | `editions.update` |
| `DELETE` | `/api/v1/editions/{id}` | Eliminado lógico (soft-delete) de una edición | JWT | `editions.delete` |
| `GET` | `/api/v1/editions/{id}/features` | Listar las funciones configuradas para esta edición | JWT | `editions.view` |
| `PUT` | `/api/v1/editions/{id}/features` | Establecer/actualizar funciones para esta edición | JWT | `editions.update` |
| `POST` | `/api/v1/editions/{id}/features/apply` | Aplicar cambios de funciones inmediatamente (sin versionado) | JWT | `editions.update` |
| `GET` | `/api/v1/editions/{id}/versions` | Listar todas las versiones para esta edición | JWT | `editions.view` |
| `POST` | `/api/v1/editions/{id}/versions` | Crear una nueva versión borrador con una instantánea de funciones | JWT | `editions.update` |
| `POST` | `/api/v1/editions/{id}/versions/{vId}/publish` | Publicar una versión borrador con la estrategia de implementación elegida | JWT | `editions.update` |

---

## See Also

- [Resumen de Derechos](../../technical-docs/09-modules/entitlements)
- [Suscripciones](../../technical-docs/09-modules/entitlements)
- [Funciones (Features)](../../technical-docs/09-modules/entitlements)


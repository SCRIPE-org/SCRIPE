# Recursos Programables y Árboles Compuestos

Modelado jerárquico de recursos, reglas de reserva compuesta padre-hijo y asignación de capacidad.

Los recursos programables representan los activos físicos atómicos y compuestos disponibles para reserva en todas las instalaciones.

> [!TIP]
> **Bloqueo de Recursos Compuestos**
> 
> Reservar un recurso padre bloquea automáticamente todos los activos hijos para evitar conflictos y reservas dobles.

## Arquitectura de Jerarquía Compuesta

Representación visual del desglose de instalaciones deportivas desde complejos hasta sectores de pista.

<!-- Schedulable Resource Composite Hierarchy -->
```text
Facility: Olympic Aquatic & Sports Center
├── Schedulable Resource [Id: res_pool_main] (Full 50m Olympic Pool)
│   ├── Sub-resource [res_lane_1] (Lane 1 - Speed)
│   ├── Sub-resource [res_lane_2] (Lane 2 - Speed)
│   └── Sub-resource [res_lane_3] (Lane 3 - Open Swim)
└── Schedulable Resource [res_arena_indoor] (Multi-purpose Stadium)
    ├── Partition [res_arena_half_a] (Basketball Court Alpha)
    └── Partition [res_arena_half_b] (Basketball Court Beta)
```

## Modelo de Árbol de Recursos Reservables

Activos atómicos y compuestos estructurados en árboles de reserva con dependencias.

<!-- src/Modules/Venue/Venue.Domain/Entities/SchedulableResource.cs -->
```csharp
public sealed class SchedulableResource : TenantAggregateRoot
{
    public Guid FacilityId { get; private set; }
    public Guid? ParentResourceId { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public string KindCode { get; private set; } = string.Empty;
    public int Capacity { get; private set; }
    public bool IsComposite { get; private set; }
    public PublicationStatus PublicationStatus { get; private set; }
    public TimeZoneInfo FacilityTimeZone { get; private set; } = TimeZoneInfo.Utc;

    public Result Publish(PublicationChecklist checklist)
    {
        if (!checklist.HasOperatingHours || !checklist.HasRateCard)
            return Result.Failure("Cannot publish resource without active hours and pricing.");

        PublicationStatus = PublicationStatus.Published;
        RaiseDomainEvent(new SchedulableResourcePublishedDomainEvent(Id, TenantId, FacilityId));
        return Result.Success();
    }
}
```

## Lista de Verificación de Publicación

Verificar precios, horarios de apertura y capacidad antes de activar la reserva pública.

## APIs de Gestión de Recursos

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/schedulable-resources` | Listar activos programables de una instalación con filtros de capacidad | Bearer JWT | `venue.resources.view` |
| `POST` | `/api/v1/venue/schedulable-resources` | Registrar un nuevo recurso atómico o compuesto | Bearer JWT | `venue.resources.create` |
| `POST` | `/api/v1/venue/schedulable-resources/{id}/publish` | Publicar recurso para permitir reservas de clientes | Bearer JWT | `venue.resources.publish` |

---

## See Also

- [Gestión de Instalaciones y Sedes Deportivas](../../technical-docs/05-module-venue)
- [Motor de Disponibilidad y Árboles de Intervalos](../../technical-docs/05-module-venue)
- [Espacio de Reserva y Bloqueos en 2 Fases](../../technical-docs/05-module-venue)


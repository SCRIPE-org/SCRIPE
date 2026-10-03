# Ressources Réservables & Arbres Composites

Modélisation hiérarchique, règles de réservation composite parent-enfant et gestion des capacités.

Les ressources réservables représentent les actifs physiques atomiques et composites disponibles à la réservation.

> [!TIP]
> **Verrouillage de Ressources Composites**
> 
> La réservation d'une ressource parente réserve automatiquement tous ses actifs enfants pour éviter les doublons.

## Architecture de la Hiérarchie Composite

Représentation visuelle des complexes sportifs depuis les campus jusqu'aux secteurs de terrains individuels.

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

## Modèle d'Arbre de Ressources

Actifs atomiques et composites organisés en arbres de dépendance opérationnelle.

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

## Checklist de Mise en Service

Vérifier tarifs, horaires et capacités avant d'ouvrir la réservation au public.

## APIs de Gestion des Ressources

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/schedulable-resources` | Lister les ressources réservables d'une infrastructure avec filtres de capacité | Bearer JWT | `venue.resources.view` |
| `POST` | `/api/v1/venue/schedulable-resources` | Créer une nouvelle ressource réservable atomique ou composite | Bearer JWT | `venue.resources.create` |
| `POST` | `/api/v1/venue/schedulable-resources/{id}/publish` | Publier la ressource pour la rendre réservable | Bearer JWT | `venue.resources.publish` |

---

## See Also

- [Gestion des Installations et Complexes Sportifs](../../technical-docs/05-module-venue)
- [Moteur de Disponibilité & Arbres d'Intervalles](../../technical-docs/05-module-venue)
- [Espace de Réservation & Verrous 2-Phases](../../technical-docs/05-module-venue)


# Buchbare Ressourcen & Verbundbäume

Hierarchische Ressourcenmodellierung, übergeordnete Verbundregeln und Kapazitätszuteilung.

Buchbare Ressourcen repräsentieren atomare und zusammengesetzte physische Einheiten in allen Anlagen.

> [!TIP]
> **Verbund-Ressourcensperre**
> 
> Die Buchung einer übergeordneten Ressource sperrt automatisch alle untergeordneten Einheiten, um Doppelbelegungen zu verhindern.

## Hierarchische Verbundarchitektur

Visuelle Darstellung der Sportanlagengliederung vom Hauptcampus bis zu einzelnen Platzsektoren.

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

## Ressourcenbaum-Modell

Atomare und zusammengesetzte Ressourcen in Eltern-Kind-Beziehungsbäumen strukturiert.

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

## Freigabe-Checkliste

Preise, Betriebszeiten und Kapazitäten vor Aktivierung der Buchung prüfen.

## Ressourcen-Verwaltungs-APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/schedulable-resources` | Buchbare Ressourcen einer Anlage mit Kapazitätsfiltern auflisten | Bearer JWT | `venue.resources.view` |
| `POST` | `/api/v1/venue/schedulable-resources` | Neue atomare oder zusammengesetzte Ressource anlegen | Bearer JWT | `venue.resources.create` |
| `POST` | `/api/v1/venue/schedulable-resources/{id}/publish` | Ressource für öffentliche Buchungen freigeben | Bearer JWT | `venue.resources.publish` |

---

## See Also

- [Sportstätten- & Ressourcenmanagement](../../technical-docs/05-module-venue)
- [Verfügbarkeits-Engine & Intervallbäume](../../technical-docs/05-module-venue)
- [Buchungs-Workspace & 2-Phasen-Sperren](../../technical-docs/05-module-venue)


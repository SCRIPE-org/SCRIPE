# Moteur de Disponibilité & Arbres d'Intervalles

Calcul rapide des créneaux, périodes d'entretien, fermetures et contraintes horaires.

Le moteur calcule les créneaux libres en croisant horaires d'ouverture, réservations en cours et indisponibilités.

> [!NOTE]
> **Calcul d'Intervalles Haute Performance**
> 
> Les recherches en mémoire par arbres d'intervalles délivrent les disponibilités en moins d'une milliseconde.

## Calcul par Arbre d'Intervalles

Traitement ultra-rapide en mémoire pour une expérience utilisateur instantanée.

<!-- src/Modules/Venue/Venue.Application/Services/AvailabilityService.cs -->
```csharp
public async Task<IReadOnlyList<TimeSlot>> CalculateAvailableSlotsAsync(
    Guid resourceId,
    DateOnly targetDate,
    CancellationToken ct = default)
{
    var operatingHours = await _hoursRepo.GetByResourceAsync(resourceId, targetDate.DayOfWeek, ct);
    var confirmedReservations = await _resRepo.GetActiveByDateAsync(resourceId, targetDate, ct);
    var activeHolds = await _holdsRepo.GetActiveHoldsAsync(resourceId, targetDate, ct);
    var blackouts = await _blackoutsRepo.GetOverlappingAsync(resourceId, targetDate, ct);

    return IntervalTreeCalculator.ComputeFreeIntervals(
        operatingHours.OpenTimeUtc,
        operatingHours.CloseTimeUtc,
        confirmedReservations.Concat(activeHolds).Concat(blackouts),
        granularityMinutes: 30
    );
}
```

## Fermetures Exceptionnelles & Travaux

Suspension immédiate des réservations lors d'imprévus techniques.

## APIs de Résolution de Disponibilité

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/availability` | Calculer les créneaux libres pour une ressource et un intervalle | Bearer JWT | `venue.availability.view` |
| `POST` | `/api/v1/venue/blackouts` | Créer une période de fermeture pour entretien | Bearer JWT | `venue.blackouts.manage` |

---

## See Also

- [Gestion des Installations et Complexes Sportifs](../../technical-docs/05-module-venue)
- [Ressources Réservables & Arbres Composites](../../technical-docs/05-module-venue)
- [Espace de Réservation & Verrous 2-Phases](../../technical-docs/05-module-venue)


# Espace de Réservation & Verrous 2-Phases

Verrous mutex distribués, concurrence optimiste et options temporaires de 15 minutes au paiement.

L'espace de réservation pilote les flux en temps réel avec des verrous atomiques pour éliminer les conflits.

> [!TIP]
> **Protocole de Verrouillage en Deux Phases**
> 
> L'étape 1 pose un verrou temporaire de 15 minutes dans Redis ; l'étape 2 confirme la réservation au webhook de paiement.

## Cycle de l'Option en 2 Phases

Réservation temporaire de 15 minutes protégeant le créneau durant le paiement.

<!-- Hold Expiration State Transitions -->
```text
[User Selects Slot]
        │
        ▼ (POST /api/v1/venue/booking-holds)
[Hold Active (10-minute Lock Acquired)] ──(No payment after 10m)──► [Expired / Slot Released]
        │
        ▼ (User Submits Sealed Price Quote & Payment)
[Hold Committed -> Reservation Confirmed]
        │
        ▼ (Customer Arrives)
[Checked-In] ────► [Completed]
```

## Réducteur d'État Côté Client

Mise à jour prédictive maintenant les créneaux synchronisés entre onglets ouverts.

<!-- src/modules/venue/booking/src/presentation/viewmodels/bookingWorkspaceState.ts -->
```typescript
export function reduceBookingWorkspace(
  state: BookingWorkspaceState,
  action: BookingWorkspaceAction
): BookingWorkspaceState {
  switch (action.type) {
    case "SET_CRITERIA":
      return { ...state, criteria: action.payload, candidates: [] };
    case "SET_HOLD_ACQUIRED":
      return {
        ...state,
        activeHold: action.payload,
        holdExpiryUtc: action.payload.expiryUtc,
        stage: "held",
      };
    case "SET_CONFIRMED":
      return { ...state, reservation: action.payload, stage: "confirmed" };
    default:
      return state;
  }
}
```

## APIs d'Options de Réservation

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/venue/booking-holds` | Poser une option atomique de 15 minutes sur un créneau | Bearer JWT | `venue.holds.create` |
| `POST` | `/api/v1/venue/reservations/{id}/confirm` | Confirmer définitivement après validation bancaire | Bearer JWT | `venue.reservations.update` |

---

## See Also

- [Gestion des Installations et Complexes Sportifs](../../technical-docs/05-module-venue)
- [Moteur de Disponibilité & Arbres d'Intervalles](../../technical-docs/05-module-venue)
- [Hiérarchie des Complexes & Réservations Parallèles](../../technical-docs/26-tutorials)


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

## Nouvelles tentatives sûres et reçus de réservation

Conservez la même clé d’idempotence pour les tentatives d’une même intention de réservation. Un résultat positif enregistré n’est renvoyé qu’après une nouvelle vérification du tenant et des droits opérationnels actuels sur le site ; la réservation n’est pas confirmée une seconde fois et le quota n’est pas débité à nouveau. Réutiliser la clé avec une autre réservation, un autre devis, une autre ressource, une autre période ou un autre motif d’annulation/non-présentation provoque un conflit. Dans Booking 360, une nouvelle tentative au contenu inchangé conserve la même clé ; modifier le motif d’annulation ou de non-présentation crée une nouvelle intention avec une nouvelle clé. Un devis actualisé crée également une nouvelle intention de confirmation. Les anciens reçus sans empreinte de requête restent lisibles avec des garanties de comparaison plus limitées. Les mutations Venue envoient la même clé dans le corps et l’en-tête `Idempotency-Key` ; Axios effectue jusqu’à trois nouvelles tentatives après une erreur réseau, un délai dépassé ou les réponses HTTP 500, 502, 503 et 504, avec un nonce anti-rejeu renouvelé à chaque tentative.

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
- [Parcours Réservation de Terrains](../../technical-docs/27-tutorials/tut-user-journeys)


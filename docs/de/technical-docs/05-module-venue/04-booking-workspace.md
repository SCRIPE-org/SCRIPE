# Buchungs-Workspace & 2-Phasen-Sperren

Verteilte Mutex-Sperren, optimistische Parallelität und 15-Minuten-Reservierungssperren.

Der Buchungs-Workspace steuert Reservierungen in Echtzeit mit atomaren Sperren gegen Race Conditions.

> [!TIP]
> **Zwei-Phasen-Sperrprotokoll**
> 
> Schritt 1 setzt eine 15-minütige Redis-Sperre; Schritt 2 bestätigt die feste Buchung bei Zahlungsbestätigung.

## Zwei-Phasen-Buchungszyklus

Temporäre 15-Minuten-Reservierungen sichern Plätze während des Bezahlvorgangs.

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

## Client-seitiger Zustands-Reducer

Vorausschauende UI-Aktualisierungen halten Schlitze über alle Browserfenster synchron.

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

## Buchungssperren-APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/venue/booking-holds` | Atomare 15-Minuten-Sperre auf Zeitschlitz anfordern | Bearer JWT | `venue.holds.create` |
| `POST` | `/api/v1/venue/reservations/{id}/confirm` | Buchung nach erfolgreicher Zahlung verbindlich bestätigen | Bearer JWT | `venue.reservations.update` |

---

## See Also

- [Sportstätten- & Ressourcenmanagement](../../technical-docs/05-module-venue)
- [Verfügbarkeits-Engine & Intervallbäume](../../technical-docs/05-module-venue)
- [Sportstätten-Hierarchie & Buchungssperren](../../technical-docs/26-tutorials)


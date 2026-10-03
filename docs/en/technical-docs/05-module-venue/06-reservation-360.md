# Reservation 360 & Lifecycle Engine

End-to-end reservation states, operational amendments, participant check-ins, and audit history.

Reservation 360 centralizes every detail of a booking: customer info, payment receipts, schedule alterations, and access credentials.

> [!TIP]
> **Finite State Machine**
> 
> Strict state machine transitions govern the entire reservation lifecycle from Draft to Completed.

## Full Reservation State Lifecycle

Complete audit history tracking reservations from Draft to Completed or Cancelled.

<!-- Reservation Lifecycle Transitions -->
```text
State Transitions:
Draft ──► Held ──► Confirmed ──► CheckedIn ──► Completed
                    │                │
                    ├──► Cancelled   └──► NoShow
                    │
                    └──► Rescheduled
```

## Operational Alterations & Upgrades

Process time extensions, resource swaps, and add-on rentals with automatic price recalculation.

## Reservation 360 APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/reservations/{id}` | Retrieve full reservation details and audit timeline | Bearer JWT | `venue.reservations.view` |
| `POST` | `/api/v1/venue/reservations/{id}/check-in` | Record participant physical check-in at venue | Bearer JWT | `venue.reservations.update` |
| `POST` | `/api/v1/venue/reservations/{id}/reschedule` | Reschedule reservation to new time slot | Bearer JWT | `venue.reservations.update` |

---

## See Also

- [Venue & Facilities Operations](../../technical-docs/05-module-venue)
- [Booking Workspace & 2-Phase Holds](../../technical-docs/05-module-venue)


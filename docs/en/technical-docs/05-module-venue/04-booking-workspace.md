# Booking Workspace & 2-Phase Holds

Distributed mutex locking, optimistic concurrency, and 15-minute checkout reservation holds.

The booking workspace manages the real-time reservation workflow, acquiring atomic holds to eliminate race conditions.

> [!TIP]
> **Two-Phase Locking Protocol**
> 
> Step 1 acquires a temporary 15-minute lock in Redis; Step 2 commits the permanent reservation upon payment webhook confirmation.

## Two-Phase Hold Lifecycle

Temporary 15-minute reservations reserve slots during payment without race conditions.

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

## Client-Side State Reducer

Predictive UI state updates keeping slot displays synchronized across multiple active sessions.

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

## Booking Hold APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/venue/booking-holds` | Acquire atomic 15-minute hold on a resource slot | Bearer JWT | `venue.holds.create` |
| `POST` | `/api/v1/venue/reservations/{id}/confirm` | Confirm reservation upon successful checkout | Bearer JWT | `venue.reservations.update` |

---

## See Also

- [Venue & Facilities Operations](../../technical-docs/05-module-venue)
- [Availability Engine & Interval Trees](../../technical-docs/05-module-venue)
- [Venue Hierarchy & Concurrent Booking](../../technical-docs/26-tutorials)


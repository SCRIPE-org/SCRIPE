# Espacio de Reserva y Bloqueos en 2 Fases

Bloqueos mutex distribuidos, concurrencia optimista y reservas temporales de 15 minutos en checkout.

El espacio de reserva gestiona el flujo en tiempo real adquiriendo bloqueos atómicos que evitan colisiones.

> [!TIP]
> **Protocolo de Bloqueo en Dos Fases**
> 
> El Paso 1 establece un bloqueo temporal de 15 minutos en Redis; el Paso 2 consolida la reserva fija tras recibir el webhook de pago.

## Ciclo de Vida del Bloqueo en 2 Fases

Retenciones temporales de 15 minutos que protegen el turno durante la pasarela de pago.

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

## Reductor de Estado en Cliente

Actualizaciones reactivas en interfaz para mantener los turnos sincronizados entre navegadores.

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

## APIs de Bloqueos de Reserva

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/venue/booking-holds` | Adquirir bloqueo atómico de 15 minutos en un turno | Bearer JWT | `venue.holds.create` |
| `POST` | `/api/v1/venue/reservations/{id}/confirm` | Confirmar reserva tras cobro satisfactorio | Bearer JWT | `venue.reservations.update` |

---

## See Also

- [Gestión de Instalaciones y Sedes Deportivas](../../technical-docs/05-module-venue)
- [Motor de Disponibilidad y Árboles de Intervalos](../../technical-docs/05-module-venue)
- [Jerarquía de Instalaciones y Reservas Concurrentes](../../technical-docs/26-tutorials)


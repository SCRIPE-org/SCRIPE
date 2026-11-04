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

## Reintentos seguros y recibos de reserva

Conserve la misma clave de idempotencia al reintentar una misma intención de reserva. El resultado exitoso guardado solo se devuelve después de volver a comprobar el tenant y el alcance operativo actual del usuario en la instalación; no se confirma otra vez la reserva ni se consume de nuevo la cuota. Reutilizar la clave con otra reserva, cotización, instalación, intervalo o motivo de cancelación/ausencia produce un conflicto. En Booking 360, los reintentos sin cambios conservan la clave; editar el motivo de cancelación o ausencia inicia una intención nueva con otra clave, y una cotización actualizada crea una nueva intención de confirmación. Los recibos antiguos sin huella de la solicitud siguen siendo legibles con garantías de comparación más limitadas. Las mutaciones Venue envían la misma clave en el cuerpo y en el encabezado `Idempotency-Key`; Axios realiza hasta tres reintentos por errores de red/tiempo de espera o respuestas HTTP 500, 502, 503 y 504, con un nonce anti-repetición nuevo en cada intento.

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
- [Viaje de Reserva de Espacios](../../technical-docs/27-tutorials/tut-user-journeys)


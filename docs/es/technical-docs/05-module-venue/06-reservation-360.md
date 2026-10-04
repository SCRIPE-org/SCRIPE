# Reserva 360 y Máquina de Estados

Ciclo de vida completo de reservas, modificaciones operativas, check-in de asistentes y auditoría.

Reserva 360 unifica los datos del cliente, cobros, cambios de horario y permisos de acceso al recinto.

> [!TIP]
> **Máquina de Estados Finitos**
> 
> Transiciones estrictas controlan la reserva desde Borrador hasta Finalizada o Cancelada.

## Ciclo Completo de Estados de Reserva

Trazabilidad íntegra desde la reserva inicial hasta el cierre del servicio.

<!-- Reservation Lifecycle Transitions -->
```text
State Transitions:
Draft ──► Held ──► Confirmed ──► CheckedIn ──► Completed
                    │                │
                    ├──► Cancelled   └──► NoShow
                    │
                    └──► Rescheduled
```

## Modificaciones Operativas y Suplementos

Ampliaciones de tiempo, cambio de pista y alquiler de material con recálculo automático.

## APIs de Reserva 360

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/reservations/{id}` | Consultar ficha completa de la reserva y línea temporal | Bearer JWT | `venue.reservations.view` |
| `POST` | `/api/v1/venue/reservations/{id}/check-in` | Registrar llegada física del participante al centro | Bearer JWT | `venue.reservations.update` |
| `POST` | `/api/v1/venue/reservations/{id}/reschedule` | Reprogramar reserva a un nuevo turno horario | Bearer JWT | `venue.reservations.update` |

---

## See Also

- [Gestión de Instalaciones y Sedes Deportivas](../../technical-docs/05-module-venue)
- [Espacio de Reserva y Bloqueos en 2 Fases](../../technical-docs/05-module-venue)


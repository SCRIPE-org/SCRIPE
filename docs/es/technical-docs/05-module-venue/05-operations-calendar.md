# Calendario Operativo y Cuadrícula de Despacho

Cronogramas Gantt en tiempo real, mapas térmicos de ocupación, visualización de conflictos y ajustes.

El calendario operativo proporciona a los gestores visibilidad total sobre pistas, partidos en curso y mantenimientos.

> [!NOTE]
> **Renderizado de Cronograma en Tiempo Real**
> 
> Lienzo virtualizado capaz de mover miles de bloques de reserva diarios a 60 FPS sin retrasos.

## Cuadrícula de Asignación Multipista

Interfaz visual de arrastrar y soltar para reprogramar turnos con detección instantánea de conflictos.

## Cronograma Gantt en Tiempo Real

Visualización optimizada de cientos de reservas concurrentes en pantalla.

## APIs de Calendario y Despacho

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/operations-calendar` | Consultar bloques del calendario de una instalación | Bearer JWT | `venue.calendar.view` |

---

## See Also

- [Gestión de Instalaciones y Sedes Deportivas](../../technical-docs/05-module-venue)
- [Espacio de Reserva y Bloqueos en 2 Fases](../../technical-docs/05-module-venue)


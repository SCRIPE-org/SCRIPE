# Operations Calendar & Dispatch Grid

Real-time Gantt timelines, resource heatmaps, conflict visualization, and administrative overrides.

The operations calendar gives venue managers full operational visibility over field schedules, ongoing matches, and upcoming maintenance.

> [!NOTE]
> **Real-Time Timeline Rendering**
> 
> Virtualized timeline canvas handles thousands of daily booking blocks with 60 FPS scrolling performance.

## Multi-Court Dispatch Grid

Visual dispatch interface allowing drag-and-drop rescheduling with instantaneous conflict detection.

## Real-Time Gantt Timeline

Virtualized canvas rendering thousands of concurrent booking blocks with 60 FPS scrolling performance.

## Dispatch & Calendar APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/operations-calendar` | Query operational calendar blocks for facility | Bearer JWT | `venue.calendar.view` |

---

## See Also

- [Venue & Facilities Operations](../../technical-docs/05-module-venue)
- [Booking Workspace & 2-Phase Holds](../../technical-docs/05-module-venue)


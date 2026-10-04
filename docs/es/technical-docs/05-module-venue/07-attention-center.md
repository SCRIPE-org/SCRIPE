# Centro de Atención y Limpieza de Excepciones

Detección automática de checkouts parados, desajustes de pago, bloqueos caducados y solapamientos.

El Centro de Atención alerta al personal sobre incidencias operativas que precisan intervención humana.

> [!WARNING]
> **Detección Proactiva de Anomalías**
> 
> Procesos en segundo plano identifican anomalías antes de que generen conflictos o pérdidas económicas.

## Clasificación de Incidencias Operativas

Categorización automática por gravedad e impacto en la operativa.

## Motor de Limpieza de Bloqueos Caducados

Servicio que libera bloqueos huérfanos en Redis y purga registros temporales cada 60 segundos.

## APIs del Centro de Atención

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/attention-items` | Obtener detalle de la alerta por identificador | Bearer JWT | `venue.attention.view` |
| `POST` | `/api/v1/venue/attention-items/{id}/resolve` | Marcar incidencia como resuelta con nota de auditoría | Bearer JWT | `venue.attention.manage` |

---

## See Also

- [Gestión de Instalaciones y Sedes Deportivas](../../technical-docs/05-module-venue)
- [Espacio de Reserva y Bloqueos en 2 Fases](../../technical-docs/05-module-venue)


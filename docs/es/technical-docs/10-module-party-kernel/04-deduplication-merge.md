# Motor de deduplicación y fusión de registros

Cotejo fonético difuso, puntuación de confianza y procedimiento seguro de fusión.

El motor de deduplicación identifica registros duplicados originados por reservas web, registros presenciales y apps.

> [!WARNING]
> **Fusión no destructiva de registros**
> 
> La fusión reasigna reservas, pagos e historial al registro superviviente, archivando el duplicado.

## Algoritmo de puntuación por coincidencia difusa

Puntuación multifactorial que combina distancia Levenshtein, normalización telefónica, hash de email y fecha de nacimiento.

## Flujo de resolución y selección de datos supervivientes

Pantalla de conciliación guiada para revisar campos en conflicto y elegir valores definitivos.

## APIs de deduplicación

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/party-kernel/merge-candidates` | Consultar parejas de partes sospechosas de duplicidad | Bearer JWT | `parties.merge.view` |
| `POST` | `/api/v1/party-kernel/merge-candidates/{id}/merge` | Fusionar parte duplicada en el registro superviviente | Bearer JWT | `parties.merge.execute` |

---

## See Also

- [Módulo Party Kernel](../../technical-docs/10-module-party-kernel)
- [Modelo polimórfico de partes y gestión de contactos](../../technical-docs/10-module-party-kernel)


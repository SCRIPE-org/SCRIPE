# Gestión de Instalaciones y Geometría

Complejos deportivos multisede, mapeo GIS perimetral, zonas de acceso y equipamiento.

Gestión de instalaciones organiza los recintos en unidades operativas jerárquicas con geolocalización.

> [!NOTE]
> **Jerarquía Geoespacial**
> 
> Polígonos GeoJSON delimitan perímetros de campus, plantas de edificios y pistas individuales.

## Arquitectura Física de Instalaciones

Modelado de complejos deportivos con desglose detallado de áreas y pistas.

## Zonas Operativas y Etiquetas de Servicios

Clasificación según disciplina, superficie (césped natural, artificial, parqué) e iluminación.

## APIs de Configuración de Instalaciones

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/facilities` | Listar centros deportivos y pabellones registrados | Bearer JWT | `venue.facilities.view` |
| `POST` | `/api/v1/venue/facilities` | Dar de alta un nuevo complejo deportivo | Bearer JWT | `venue.facilities.create` |

---

## See Also

- [Gestión de Instalaciones y Sedes Deportivas](../../technical-docs/05-module-venue)
- [Recursos Programables y Árboles Compuestos](../../technical-docs/05-module-venue)


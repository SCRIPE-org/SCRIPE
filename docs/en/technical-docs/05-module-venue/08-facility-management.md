# Facility Management & Geometry

Multi-site physical campuses, GIS boundary mapping, access zones, and amenity tagging.

Facility management structures physical properties into hierarchical operating units with precise geographic coordinates.

> [!NOTE]
> **Geospatial Hierarchy**
> 
> GeoJSON polygons define campus perimeters, building footprints, and individual athletic zone coordinates.

## Physical Hierarchy Architecture

Geographic multi-campus structures organizing zones, athletic courts, and physical amenities.

## Operating Zones & Amenity Tags

Classify areas by sport suitability, surface type (natural grass, artificial turf, parquet), and lighting equipment.

## Facility Configuration APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/facilities` | List physical campuses and facilities | Bearer JWT | `venue.facilities.view` |
| `POST` | `/api/v1/venue/facilities` | Register new physical sports campus | Bearer JWT | `venue.facilities.create` |

---

## See Also

- [Venue & Facilities Operations](../../technical-docs/05-module-venue)
- [Schedulable Resources & Composite Trees](../../technical-docs/05-module-venue)


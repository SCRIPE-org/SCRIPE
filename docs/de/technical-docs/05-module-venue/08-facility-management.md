# Facility Management & Geometrie

Standortübergreifende Sportanlagen, GIS-Grenzkarten, Zutrittszonen und Ausstattungsmerkmale.

Facility Management gliedert Immobilien in hierarchische Einheiten mit genauen Geokoordinaten.

> [!NOTE]
> **Georäumliche Hierarchie**
> 
> GeoJSON-Polygone beschreiben Grundstücksgrenzen, Gebäudegrundrisse und Platzsektoren.

## Physische Anlagenhierarchie

Strukturierung komplexer Sportparks mit genauer Gebäude- und Platzzuordnung.

## Nutzungszonen & Ausstattungsmerkmale

Zonen nach Sportart, Belag (Naturrasen, Kunstrasen, Parkett) und Beleuchtungsanlage klassifizieren.

## Anlagenkonfigurations-APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/facilities` | Physische Sportzentren und Hallen auflisten | Bearer JWT | `venue.facilities.view` |
| `POST` | `/api/v1/venue/facilities` | Neuen Sportcampus im System anlegen | Bearer JWT | `venue.facilities.create` |

---

## See Also

- [Sportstätten- & Ressourcenmanagement](../../technical-docs/05-module-venue)
- [Buchbare Ressourcen & Verbundbäume](../../technical-docs/05-module-venue)


# Gestion des Infrastructures & SIG

Complexes multisites, délimitations géographiques SIG, zones d'accès et équipements.

Gestion des infrastructures structure les domaines fonciers en unités opérationnelles géolocalisées.

> [!NOTE]
> **Hiérarchie Géospatiale**
> 
> Les polygones GeoJSON bornent les limites des campus, l'emprise des bâtiments et chaque terrain.

## Architecture Physique des Sites

Structuration modulaire des parcs sportifs et repérage précis des installations.

## Zones d'Exploitation & Caractéristiques

Typologie par discipline, revêtement (herbe naturelle, synthétique, parquet) et éclairage nocturne.

## APIs de Paramétrage des Sites

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/facilities` | Lister les campus sportifs et complexes référencés | Bearer JWT | `venue.facilities.view` |
| `POST` | `/api/v1/venue/facilities` | Créer un nouveau campus sportif dans l'écosystème | Bearer JWT | `venue.facilities.create` |

---

## See Also

- [Gestion des Installations et Complexes Sportifs](../../technical-docs/05-module-venue)
- [Ressources Réservables & Arbres Composites](../../technical-docs/05-module-venue)


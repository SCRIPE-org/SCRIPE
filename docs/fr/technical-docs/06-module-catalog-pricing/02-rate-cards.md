# Grilles Tarifaires & Catalogues Multi-Devises

Tarifs horaires de base, livres de devises régionales, coefficients saisonniers et paliers de volume.

Les grilles tarifaires définissent les prix unitaires de référence pour les terrains, cours et locations.

> [!TIP]
> **Livres de Tarifs Multi-Devises**
> 
> Prise en charge des devises locales avec conversion automatique ou tarification fixe par territoire.

## Architecture de la Matrice Tarifaire

Configuration matricielle fixant prix de base, majorations week-end et ajustements jours fériés.

## Tarifs Unitaires & Granularité

Paramétrage fin des tarifs horaires, demi-horaires et journaliers des équipements.

## APIs de Grilles Tarifaires

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/pricing/rate-cards` | Lister les grilles actives par complexe et typologie de ressource | Bearer JWT | `pricing.ratecards.view` |
| `POST` | `/api/v1/pricing/rate-cards` | Créer une nouvelle grille tarifaire avec barème | Bearer JWT | `pricing.ratecards.create` |

---

## See Also

- [Catalogue et Moteur de Tarification Dynamique](../../technical-docs/06-module-catalog-pricing)
- [Règles Dynamiques & Majorations](../../technical-docs/06-module-catalog-pricing)
- [Devis Cryptographiques & Paiement](../../technical-docs/06-module-catalog-pricing)


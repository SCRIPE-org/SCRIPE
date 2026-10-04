# Règles Dynamiques & Majorations

Moteur d'évaluation, coefficients d'heures de pointe, remises de réservation anticipée et météo.

Les règles dynamiques ajustent les prix de base selon la demande, les plages horaires et le statut client.

> [!NOTE]
> **Évaluation Fonctionnelle Pure**
> 
> Les calculs tarifaires s'exécutent sous forme de fonctions pures produisant des résultats déterministes.

## Paliers Dégressifs & Volume

Tarifs progressifs accordant des remises automatiques à mesure que le temps réservé augmente.

## Majorations Temporelles & Heures Pleines

Coefficients de tension appliqués durant les créneaux prisés de soirée et week-end.

## Pipeline d'Évaluation Tarifaire

Enchaînement ordonné : Prix de base -> Majoration horaire -> Remise fidélité -> Plafond de contrôle.

---

## See Also

- [Catalogue et Moteur de Tarification Dynamique](../../technical-docs/06-module-catalog-pricing)
- [Grilles Tarifaires & Catalogues Multi-Devises](../../technical-docs/06-module-catalog-pricing)
- [Devis Cryptographiques & Paiement](../../technical-docs/06-module-catalog-pricing)


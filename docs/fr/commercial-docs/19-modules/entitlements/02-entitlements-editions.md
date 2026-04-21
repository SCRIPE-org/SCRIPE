# Éditions & Plans

Définissez, gérez et versionnez les plans de vos produits SaaS à l'aide du puissant moteur d'Éditions de NEXORA.

Les éditions sont les éléments constitutifs de votre stratégie de tarification SaaS. Chaque édition regroupe un ensemble spécifique de valeurs de fonctionnalités (commutateurs booléens, limites numériques, configurations textuelles) dans un plan nommé qui peut être attribué aux locataires via des abonnements.

## Que sont les Éditions ?

Une Édition est un plan nommé (ex. 'Basic', 'Pro', 'Enterprise') qui définit une combinaison spécifique de valeurs de fonctionnalités. Lorsqu'un locataire souscrit à une édition, il a automatiquement accès à exactement les fonctionnalités que cette édition définit — ni plus, ni moins.

<!-- Edition Example: Pro Plan -->
```json
{
  "name": "Pro",
  "scope": "System",
  "isDefault": false,
  "overflowEditionId": "enterprise-id",
  "features": [
    { "feature": "MaxUsers",     "value": "50" },
    { "feature": "ApiAccess",    "value": "true" },
    { "feature": "StorageGB",    "value": "100" },
    { "feature": "CustomDomain", "value": "true" },
    { "feature": "Priority",     "value": "Standard" }
  ]
}
```

## Éditions Système vs Détail (Retail)

| Portée | Créé Par | Cas d'Utilisation |
| --- | --- | --- |
| Système | Propriétaire de la plateforme (locataire racine) | Plans globaux disponibles pour tous les locataires (Basic, Pro, Enterprise) |
| Détail (Retail) | Locataires revendeurs | Plans personnalisés pour les sous-locataires (revente en marque blanche) |

## Politiques de Dépassement (Overflow Policies)

Lorsqu'un locataire dépasse les limites de son édition, la politique de dépassement détermine le comportement. Cela crée des chemins naturels de montée en gamme (upsell) sans briser l'expérience utilisateur.

### arrow-up Suggérer une Mise à Niveau

Lorsque les limites sont atteintes, le système renvoie une suggestion de mise à niveau pointant vers l'édition de dépassement — créant ainsi un chemin d'upsell fluide.

### alert-triangle Blocage Strict (Hard Block)

Appliquer strictement la limite. Les commandes sont rejetées avec un message d'erreur clair indiquant que la fonctionnalité est à sa capacité maximale pour le plan actuel.

## Versionnage & Déploiements

Les versions d'édition vous permettent de modifier les fonctionnalités d'un plan sans perturber les abonnés existants. Créez une nouvelle version avec des valeurs de fonctionnalités mises à jour, puis choisissez votre stratégie de déploiement.

| Stratégie | Comportement | Idéal Pour |
| --- | --- | --- |
| Immédiat | Tous les locataires abonnés sont mis à jour instantanément | Correctifs de bugs, patchs de sécurité |
| Canary | Déploiement graduel basé sur des pourcentages | Expérimentations de fonctionnalités, atténuation des risques |
| Planifié | Déployer à une date/heure spécifique | Lancements de produits alignés, cycles de facturation |

## Points de terminaison API (Endpoints)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/editions` | [List all editions] | Required | `Editions.View` |
| `POST` | `/api/editions` | [Create new edition] | Required | `Editions.Create` |
| `PUT` | `/api/editions/{id}` | [Update edition] | Required | `Editions.Update` |
| `DELETE` | `/api/editions/{id}` | [Delete edition] | Required | `Editions.Delete` |
| `POST` | `/api/editions/{id}/features` | [Set edition features] | Required | `Editions.Update` |
| `POST` | `/api/editions/{id}/versions` | [Create edition version] | Required | `Editions.Update` |
| `POST` | `/api/editions/{id}/versions/{vId}/apply` | [Apply version (rollout)] | Required | `Editions.Update` |

> [!TIP]
> Les éditions ne sont jamais supprimées de la base de données — elles subissent une suppression logique (soft-delete) pour préserver l'historique des abonnements et les pistes d'audit. Les abonnements actifs empêchent totalement la suppression d'une édition.

---

## See Also

- [Aperçu des Droits (Entitlements)](../../commercial-docs/19-modules/entitlements)
- [Gestion des Abonnements](../../commercial-docs/19-modules/entitlements)
- [Licences Commerciales & ROI](../../commercial-docs/17-pricing)


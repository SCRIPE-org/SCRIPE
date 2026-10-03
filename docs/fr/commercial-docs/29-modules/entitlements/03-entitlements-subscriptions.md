# Gestion des Abonnements

Gestion complète du cycle de vie des abonnements des locataires avec tarification multi-devises, remises promotionnelles, analyse d'impact des mises à niveau/rétrogradations, essais, gestion des expirations et export analytique complet.

Les abonnements sont le pont entre les locataires et les éditions. Ils définissent sur quel plan se trouve un locataire, quand il commence et expire, et comment le système se comporte lorsque le cycle de vie de l'abonnement change. Avec la tarification multi-devises intégrée et le suivi des remises promotionnelles, SCRIPE fournit tout ce dont vous avez besoin pour la monétisation.

## Cycle de Vie des Abonnements

Chaque abonnement suit une machine à états bien définie. Le système impose automatiquement des transitions valides et émet des événements de domaine à chaque étape à des fins d'audit et d'intégration.

**Subscription Status Lifecycle**

```mermaid
graph LR
    pending["Pending"]
    active(["Active"])
    trial(["Trial"])
    suspended{{"Suspended"}}
    expired["Expired"]
    cancelled["Cancelled"]
    pending -->|"Activate"| active
    pending -->|"Start trial"| trial
    trial -->|"Convert"| active
    trial -->|"Trial ends"| expired
    active -->|"Suspend"| suspended
    suspended -->|"Reactivate"| active
    active -->|"Expiry date"| expired
    active -->|"Cancel"| cancelled
```

## Types d'Abonnements

| Type | Durée | Cas d'Utilisation |
| --- | --- | --- |
| Standard | Période fixe avec date d'expiration | Abonnements commerciaux réguliers |
| Essai (Trial) | Période d'évaluation à court terme | Essais gratuits qui se convertissent automatiquement ou expirent |
| Module Complémentaire (Add-on) | Supplémentaire à l'abonnement principal | Packs de fonctionnalités supplémentaires (ex. stockage extra) |

## Opérations Clés

### plus-circle Attribuer un Abonnement

Lier un locataire à une édition avec une date de début, une durée, une devise, un code promotionnel optionnel et une configuration de renouvellement automatique.

### arrow-up Mettre à Niveau le Plan (Upgrade)

Déplacer un locataire vers une édition supérieure. Les nouvelles fonctionnalités sont disponibles immédiatement et la période d'abonnement peut être ajustée.

### arrow-down Rétrograder le Plan (Downgrade)

Passer à une édition inférieure. Le système fournit une analyse d'impact complète montrant quelles fonctionnalités seront perdues avant confirmation.

### alert-triangle Analyse d'Impact

Avant toute rétrogradation, l'API renvoie une analyse détaillée des fonctionnalités affectées et de l'utilisation actuelle — évitant ainsi une perte de données inattendue.

## Comportement d'Expiration

| Politique | Comportement | Cas d'Utilisation |
| --- | --- | --- |
| Délai de Grce | Les fonctionnalités restent actives pendant N jours après l'expiration | Donner aux clients le temps de renouveler |
| Blocage Immédiat | Fonctionnalités désactivées dès l'expiration de l'abonnement | Application stricte des quotas |
| Édition de Repli (Fallback) | Rétrograder automatiquement vers l'édition par défaut (gratuite) | Modèles Freemium avec mises à niveau payantes |

## Gestion des Abonnements d'Entreprise

### file-text Piste d'Audit de Revenus Immuable

Les renouvellements créent de NOUVELLES lignes d'abonnement au lieu d'écraser les enregistrements existants. Chaque cycle de facturation préserve les prix figés pour des tendances MRR précises et des audits financiers.

### clock Expiration Intelligente des Promotions

Les promotions à durée limitée sont automatiquement suivies via PromotionExpiresAt. Lors du renouvellement, les promotions expirées sont supprimées — les nouveaux prix s'appliquent de manière transparente.

### shield Protection contre les Conditions de Course

Des tampons de concurrence optimiste sur chaque abonnement empêchent les collisions entre opérations parallèles. Intégrité des données de niveau entreprise sans pénalité de performance.

### check-circle Validation au Niveau du Pipeline

Les 8 commandes d'abonnement sont protégées par des validateurs FluentValidation avec des messages d'erreur entièrement localisés en anglais et en arabe.

### link Intégration Inter-Modules Administrateurs

Les événements du cycle de vie des abonnements se propagent automatiquement à la gestion des identités. Lors d'une suspension, tous les administrateurs du locataire sont désactivés en toute sécurité. Lors d'une reprise, seuls les administrateurs désactivés par suspension sont réactivés.

## Points de terminaison API (Endpoints)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/subscriptions` | [List all subscriptions] | Required | `Subscriptions.View` |
| `POST` | `/api/subscriptions/assign` | [Assign subscription to tenant] | Required | `Subscriptions.Create` |
| `PUT` | `/api/subscriptions/{id}/upgrade` | [Upgrade subscription edition] | Required | `Subscriptions.Update` |
| `PUT` | `/api/subscriptions/{id}/downgrade` | [Downgrade subscription edition] | Required | `Subscriptions.Update` |
| `GET` | `/api/subscriptions/{id}/downgrade-impact` | [Analyze downgrade impact] | Required | `Subscriptions.View` |
| `PUT` | `/api/subscriptions/{id}/suspend` | [Suspend subscription] | Required | `Subscriptions.Update` |
| `PUT` | `/api/subscriptions/{id}/reactivate` | [Reactivate subscription] | Required | `Subscriptions.Update` |
| `PUT` | `/api/subscriptions/{id}/cancel` | [Cancel subscription] | Required | `Subscriptions.Update` |

> [!TIP]
> L'API d'analyse d'impact de rétrogradation est un puissant outil de fidélisation commerciale. Montrez aux clients exactement ce qu'ils vont perdre avant qu'ils ne rétrogradent — créant ainsi des moments naturels de rétention.

---

## See Also

- [Éditions & Plans](../../commercial-docs/29-modules/entitlements)
- [Aperçu des Droits (Entitlements)](../../commercial-docs/29-modules/entitlements)
- [Architecture Multi-Tenant d'Entreprise](../../commercial-docs/22-enterprise)


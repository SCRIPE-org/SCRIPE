# Aperçu des Droits (Entitlements)

Un moteur de droits complet, de niveau entreprise, qui transforme votre plateforme en un produit SaaS différencié avec des éditions, des abonnements et un contrôle des fonctionnalités par locataire.

Arrêtez de coder en dur (hardcoding) les vérifications de plans dans votre base de code. Le module de Droits de SCRIPE fournit un moteur de contrôle d'accès aux fonctionnalités (feature gating) full-stack au niveau de l'API qui applique automatiquement ce que chaque locataire peut et ne peut pas faire — en fonction de son édition souscrite, des surcharges actives et des compteurs de quotas en temps réel.

## Pourquoi des Droits Intégrés ?

La plupart des plateformes SaaS ajoutent des feature flags après coup. SCRIPE intègre les droits directement dans le pipeline CQRS via l'interface IRequireFeature, ce qui signifie que chaque commande peut être automatiquement contrôlée sans une seule ligne de middleware personnalisé.

### layers Éditions (Plans)

Des ensembles de fonctionnalités nommés comme Basic, Pro, Enterprise qui définissent ce que chaque plan inclut.

### refresh-cw Cycle de Vie des Abonnements

Attribuez, mettez à niveau, rétrogradez, suspendez et renouvelez les abonnements des locataires avec des pistes d'audit complètes.

### key Catalogue de Fonctionnalités

Types de fonctionnalités Booléennes, Numériques et Chaînes avec des valeurs par défaut initialisées par le système et une extensibilité personnalisée.

### sliders Surcharges par Locataire

Personnalisez n'importe quelle valeur de fonctionnalité pour des locataires individuels — parfait pour les accords d'entreprise ou l'accès bêta.

### bar-chart Application des Quotas

Les fonctionnalités numériques avec des entités QuotaCounter sont automatiquement appliquées au niveau du pipeline.

### git-branch Versionnage & Déploiement

Déployez les modifications d'édition via des stratégies de déploiement immédiat, canary ou planifié.

## Comment Ça Marche

Chaque commande API qui implémente IRequireFeature est interceptée par le pipeline FeatureCheckBehavior. Le système résout les valeurs de fonctionnalités effectives du locataire (surcharges → édition → défauts) et autorise l'exécution ou renvoie une réponse claire 'fonctionnalité désactivée'.

**Entitlements Resolution Flow**

```mermaid
graph LR
    req["API Request"]
    pipe(["AstraFlow Mediator Pipeline"])
    check(["IRequireFeature Check"])
    resolve{{"Resolve Tenant Features"}}
    allow(["Execute ✓"])
    deny["Feature Disabled ✗"]
    req --> pipe
    pipe --> check
    check --> resolve
    resolve -->|"Allowed"| allow
    resolve -->|"Blocked"| deny
```

## Priorité de Résolution

Lorsque le système résout une valeur de fonctionnalité pour un locataire, il vérifie les sources dans un ordre de priorité strict. La première source qui fournit une valeur l'emporte.

| Priorité | Source | Cas d'Utilisation |
| --- | --- | --- |
| 1 (Plus haute) | Surcharge du Locataire | Accords d'entreprise sur mesure, promotions, tests bêta |
| 2 | Abonnement Actif → Édition | Accès aux fonctionnalités standard basé sur le plan |
| 3 | Abonnements Complémentaires (Add-ons) | Packs de fonctionnalités optionnels achetés séparément |
| 4 (Plus basse) | Valeur par Défaut de la Fonctionnalité | Solution de repli lorsqu'aucune autre source ne s'applique |

## Valeur Commerciale

| Défi | Sans SCRIPE | Avec les Droits SCRIPE |
| --- | --- | --- |
| Différenciation des plans | Vérifications if/else codées en dur dispersées partout | Contrôle automatique au niveau du pipeline par édition |
| Accords d'entreprise personnalisés | Déploiements de code pour chaque cas particulier | Surcharges par locataire via API en quelques secondes |
| Limites d'utilisation | Comptage et validation manuels | Application automatique des QuotaCounter |
| Changements de plan | Migrations de base de données risquées | Upgrade/Downgrade en temps réel avec analyse d'impact |
| Déploiements de fonctionnalités | Déploiements massifs risquant d'impacter tous les locataires | Stratégies de déploiement canary et planifié |

> [!TIP]
> Le module de Droits est entièrement intégré au pipeline AstraFlow mediator. Les commandes implémentant IRequireFeature sont automatiquement contrôlées — votre logique métier reste propre et concentrée.

---

## See Also

- [Éditions & Plans](../../commercial-docs/19-modules/entitlements)
- [Gestion des Fonctionnalités (Features)](../../commercial-docs/19-modules/entitlements)
- [Licences Commerciales & ROI](../../commercial-docs/17-pricing)


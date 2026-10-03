# Gestion des Fonctionnalités (Features)

Définissez, catégorisez et appliquez des fonctionnalités Booléennes, Numériques et Textuelles avec un suivi automatique des quotas et un cache haute performance.

Les fonctionnalités sont les éléments de base atomiques de votre système de droits. Chaque capacité qui peut être activée, limitée ou configurée par plan est définie comme une Fonctionnalité. Le système prend en charge trois types de valeurs, une initialisation automatique et l'application des quotas en temps réel.

## Types de Valeurs de Fonctionnalités

Chaque fonctionnalité a un type de valeur spécifique qui détermine comment elle est évaluée, stockée et appliquée à travers les éditions et les surcharges.

| Type | Valeurs | Exemple | Application (Enforcement) |
| --- | --- | --- | --- |
| Booléen | true / false | ApiAccess, CustomDomain, SSO | Contrôle d'accès : autoriser ou bloquer |
| Numérique | Valeur entière | MaxUsers: 50, StorageGB: 100 | QuotaCounter : rejet automatique si dépassé |
| Chaîne (String) | Texte libre | SupportTier: 'Priority', Theme: 'dark' | Valeur de configuration, aucune application stricte |

## Fonctionnalités Système vs Personnalisées

### lock Fonctionnalités Système

Pré-initialisées au démarrage de l'application. Immuables et toujours présentes. Elles définissent les capacités de base de votre plateforme (ex. MaxUsers, ApiAccess).

### edit Fonctionnalités Personnalisées

Créées par les administrateurs au moment de l'exécution via l'API. Parfait pour les fonctionnalités spécifiques aux modules qui évoluent au fur et à mesure que votre produit se développe.

## Application Automatique des Quotas

Les fonctionnalités numériques peuvent avoir des entités QuotaCounter associées qui suivent l'utilisation en temps réel. Lorsqu'une commande implémente IRequireFeature pour une fonctionnalité numérique, le pipeline FeatureCheckBehavior compare automatiquement le compte actuel avec la limite autorisée.

**Quota Enforcement Flow**

```mermaid
graph LR
    cmd["Create Entity Command"]
    pipe(["FeatureCheckBehavior"])
    quota(["Check QuotaCounter"])
    pass(["Execute ✓"])
    fail["Quota Exceeded ✗"]
    cmd --> pipe
    pipe --> quota
    quota -->|"Under limit"| pass
    quota -->|"At limit"| fail
```

## Cache de Fonctionnalités Haute Performance

Les valeurs de fonctionnalités résolues sont mises en cache de manière agressive par locataire pour garantir des vérifications d'autorisation sans latence. Le cache est automatiquement invalidé chaque fois que les éditions, les abonnements ou les surcharges changent.

### zap Recherches Sous-Milliseconde

Les fonctionnalités résolues sont mises en cache en mémoire (in-memory) par locataire. Les vérifications du pipeline s'effectuent en microsecondes, et non en millisecondes.

### refresh-cw Invalidation Automatique

Toute modification des éditions, des abonnements ou des surcharges invalide immédiatement le cache de fonctionnalités du locataire concerné.

## Points de terminaison API (Endpoints)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/features` | [List all features] | Required | `Features.View` |
| `POST` | `/api/features` | [Create custom feature] | Required | `Features.Create` |
| `PUT` | `/api/features/{id}` | [Update feature] | Required | `Features.Update` |
| `DELETE` | `/api/features/{id}` | [Delete custom feature] | Required | `Features.Delete` |
| `GET` | `/api/features/resolved` | [Get resolved features for current tenant] | Required | `Features.View` |

> [!TIP]
> Les fonctionnalités système sont automatiquement initialisées (seeded) à partir de votre code à chaque démarrage de l'application. Cela signifie que votre catalogue de fonctionnalités reste parfaitement synchronisé avec votre base de code réelle — aucune gestion manuelle de la base de données n'est requise.

---

## See Also

- [Éditions & Plans](../../commercial-docs/29-modules/entitlements)
- [Surcharges par Locataire](../../commercial-docs/29-modules/entitlements)
- [Aperçu des Droits (Entitlements)](../../commercial-docs/29-modules/entitlements)


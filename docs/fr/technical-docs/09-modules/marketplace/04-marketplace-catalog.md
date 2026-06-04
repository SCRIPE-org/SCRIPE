# Catalogue d'Apps

Recherche dans le catalogue d'applications, catégories, installation et évaluations des utilisateurs.

Le sous-système de catalogue affiche les listes actives. Il prend en charge le regroupement par catégories, la recherche textuelle, l'installation et les avis.

## Endpoints du Catalogue

Les points de terminaison du catalogue sont gérés par AppCatalogController, AppCategoryController et AppReviewController.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/marketplace/catalog` | Obtient le catalogue actif avec pagination, recherche et filtres | AdminOnly | `marketplace.catalog.view` |
| `GET` | `/api/v1/marketplace/catalog/{id}` | Obtient les détails complets, les prix, les captures et les avis de l'application | AdminOnly | `marketplace.catalog.view` |
| `GET` | `/api/v1/marketplace/categories` | Liste les catégories actives pour le filtrage du catalogue | AdminOnly | `marketplace.catalog.view` |
| `POST` | `/api/v1/marketplace/catalog/{id}/install` | Initie l'installation de l'application et la mise à jour des droits | AdminOnly | `marketplace.catalog.install` |
| `POST` | `/api/v1/marketplace/catalog/{id}/uninstall` | Initie la désinstallation et le nettoyage des dépendances | AdminOnly | `marketplace.catalog.uninstall` |
| `POST` | `/api/v1/marketplace/catalog/{id}/reviews` | Ajoute une évaluation et un avis pour une application | AdminOnly | `marketplace.reviews.create` |
| `POST` | `/api/v1/marketplace/catalog/reviews/{reviewId}/reply` | Permet aux développeurs de répondre aux avis | AdminOnly | `marketplace.reviews.reply` |

## Flux d'Installation

L'installation de l'application suit une séquence de vérification en plusieurs étapes.

### Step 1: Filtre des Droits

Le système vérifie les éditions d'abonnement du locataire pour confirmer si les intégrations personnalisées sont autorisées.

### Step 2: Validation du Paiement

Si l'application est payante, la licence est vérifiée ou l'utilisateur est redirigé vers le paiement avant activation.

### Step 3: Activation du Locataire

L'application est marquée comme active pour le locataire, déclenchant des webhooks pour configurer l'environnement.

---

## See Also

- [Présentation de la Place de Marché](../../technical-docs/09-modules/marketplace)
- [Soumissions d'Apps](../../technical-docs/09-modules/marketplace)
- [Finances de la Place de Marché](../../technical-docs/09-modules/marketplace)


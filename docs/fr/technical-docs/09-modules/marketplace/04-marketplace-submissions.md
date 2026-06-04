# Soumissions d'Apps

Configuration du profil du développeur, création de fiches et flux de révision.

Les développeurs externes peuvent s'inscrire, configurer des profils et soumettre des fiches d'applications pour révision.

## Endpoints de Soumission

La gestion des développeurs et des soumissions est contrôlée par DeveloperProfileController et AppSubmissionController.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/marketplace/developers/profile` | Crée ou met à jour les informations du développeur | AdminOnly | `marketplace.developers.profile` |
| `POST` | `/api/v1/marketplace/submissions` | Crée une nouvelle soumission d'application et télécharge des fichiers | AdminOnly | `marketplace.listings.create` |
| `GET` | `/api/v1/marketplace/submissions` | Obtient l'historique des soumissions du développeur connecté | AdminOnly | `marketplace.listings.view` |
| `POST` | `/api/v1/marketplace/submissions/{id}/approve` | Endpoint d'administration pour approuver et publier l'application | AdminOnly | `marketplace.listings.approve` |
| `POST` | `/api/v1/marketplace/submissions/{id}/reject` | Endpoint d'administration pour rejeter l'application avec des commentaires | AdminOnly | `marketplace.listings.approve` |

## Ciclo de vie de la Soumission

Toutes les demandes passent par un pipeline de révision sécurisé.

### Step 1: Inscription du Développeur

Le développeur crée un profil, configure les informations de paiement et les environnements de test.

### Step 2: Création de la Fiche

Le développeur définit le nom, la description, les prix, les captures et les informations de sécurité.

### Step 3: Vérification en Sandbox

Les administrateurs de SCRIPE testent l'intégration dans un bac à sable sécurisé pour valider la conformité.

### Step 4: Publication au Catalogue

Après approbation, le système publie l'application dans le catalogue global.

---

## See Also

- [Présentation de la Place de Marché](../../technical-docs/09-modules/marketplace)
- [Catalogue d'Apps](../../technical-docs/09-modules/marketplace)
- [Finances de la Place de Marché](../../technical-docs/09-modules/marketplace)


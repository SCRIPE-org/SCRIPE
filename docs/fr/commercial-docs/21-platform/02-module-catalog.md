# Catalogue de Modules d'Entreprise

Un répertoire complet des contextes délimités (Bounded Contexts) d'entreprise pré-construits et prêts pour la production inclus dans la plateforme SCRIPE.

SCRIPE est livré avec une bibliothèque massive de contextes délimités testés et de qualité professionnelle. Dès le premier jour, vous possédez la maturité opérationnelle d'une application SaaS vieille de 5 ans.

## Le Cœur de Fondation

La couche Fondation fournit les éléments absolument non négociables : le fournisseur d'identité, les stratégies de résolution multi-tenant, les abstractions de contexte EF Core et le répartiteur centralisé SCRIPE mediator. C'est le socle solide sur lequel repose l'ensemble de votre application.

| Module | Description | Capacités Clés |
| --- | --- | --- |
| Identité & Authentification | Authentification complète et gestion des utilisateurs | JWT, 2FA, gestion des sessions, suivi des appareils, login social |
| Multi-Tenant | Isolation des locataires et organisation hiérarchique | Isolation des lignes, locataires parents/enfants, paramètres par locataire, marque blanche |
| Rôles & Permissions | Contrôle d'accès à grain fin | RBAC, restrictions au niveau des champs, catégories de permissions, clonage de rôles |
| Système d'Audit | Suivi complet des activités | Pipeline à 4 sources : API, changements d'entités, événements de sécurité, opérations métier |
| Système de Menus | Gestion de navigation dynamique | Arbre auto-référencé, surcharges par locataire, visibilité basée sur les rôles |
| Groupes d'Utilisateurs | Attribution par lots de rôles et de restrictions | RBAC basé sur les groupes, restrictions de champs, gestion des membres, groupes limités au locataire |
| Droits | Contrôle d'accès aux fonctionnalités basé sur les éditions et gestion des plans | Fonctionnalités, éditions, abonnements, surcharges, application des quotas, déploiements versionnés, portée revendeur |

## Communication & Webhooks

| Module | Description | Capacités Clés |
| --- | --- | --- |
| Notifications | Notifications push en temps réel | SignalR WebSockets, adhésion automatique par locataire, marquer lu/non lu, UI de cloche |
| Système d'E-mail | Pipeline d'e-mails transactionnels | Envoi basé sur file d'attente, modèles Scriban, réessai avec délai, SMTP/SendGrid |
| Webhooks | Intégrations pilotées par les événements | Signé HMAC-SHA256, réessai exponentiel, gestion des abonnements, catalogue d'événements |
| Modèles de Messages | Rendu de messages bilingues | Syntaxe Scriban, aperçu des variables, 6 modèles intégrés, entité bilingue |

## Données & Audit

| Module | Description | Capacités Clés |
| --- | --- | --- |
| Téléchargement de Fichiers | Gestion sécurisée des fichiers | Pipeline de traitement d'images, prêt pour analyse antivirus, stockage par locataire, 4 backends |
| Téléchargement & Exportation | Exportation de données et livraison de fichiers | Téléchargements reprenables (Range), mise en cache ETag, basé sur session, prévention du Path Traversal |
| Corbeille | Gestion de suppression douce (Soft-delete) | Restauration avec dépendances, purge planifiée, restauration en cascade, politiques par entité |
| Gestion des Utilisateurs | Opérations administratives sur les utilisateurs | 27 points de terminaison, opérations en masse (bulk), opérations d'entreprise, règles d'admin protégées |

## Logique Métier Accélérée

SCRIPE n'est pas une coquille vide ; c'est un écosystème d'entreprise fonctionnel dès le premier jour. Utilisez nos modules métier existants — tels que la gestion des utilisateurs, les journaux d'audit et les notifications — comme points de départ immédiats, ou clonez-les pour construire rapidement des fonctionnalités propriétaires.

> [!TIP]
> La couche d'abstraction de données de SCRIPE prend en charge PostgreSQL, SQL Server et SQLite sans modification du code applicatif.

### users Gestion des Identités et des Accès (IAM)

Contrôlez les autorisations granulaires basées sur les rôles, les durées de vie des JWT et les synchronisations d'annuaires.

### boxes Module de Suivi des Actifs

Cartographiez des inventaires hiérarchiques complexes et suivez les changements d'état grce à des événements de domaine strictement appliqués.

### bar-chart Moteur de Facturation

Générez des factures PDF, gérez les localités fiscales et intégrez Stripe ou des passerelles de paiement personnalisées.

### building Module CRM Headless

Gérez les hiérarchies organisationnelles, les relations clients et les attributs personnalisés avec une architecture CRM entièrement pilotée par API.

### briefcase Module de Projets & Workflows

Gérez des machines à états complexes et des flux de travail d'approbation organisationnelle à plusieurs étapes.

### book Module d'Intégration Propriétaire

Une sandbox immaculée utilisant exactement les mêmes frontières de la Clean Architecture pour héberger votre logique industrielle unique.

## Isolation Cryptographique des Modules

Chaque module du catalogue est strictement isolé. Le module de Notification ne partage aucun état avec le module de Gestion des Utilisateurs. Ils communiquent purement par des événements asynchrones, garantissant qu'une défaillance catastrophique dans un domaine ne se répercute jamais sur un autre.

<!-- Add a New Module in Seconds -->
```bash
# Scaffold a complete module with SCRIPE CLI
scripe new-module --name "ProjectManagement"

# This generates:
# ├── Backend
# │   ├── Domain/       → Entities, interfaces, domain events
# │   ├── Application/  → Commands, queries, validators
# │   └── Infrastructure/ → Repos, EF config, DI
# ├── Frontend
# │   ├── domain/       → Zod schemas, repository interfaces
# │   ├── data/         → API repos, mappers, DTOs
# │   └── presentation/ → Views, ViewModels, components
# └── Auto-registered in DI and module registry
```

---

## See Also

- [Architecture de la Plateforme](../../commercial-docs/21-platform)
- [La Pile Technologique (Stack) d'Entreprise](../../commercial-docs/21-platform)


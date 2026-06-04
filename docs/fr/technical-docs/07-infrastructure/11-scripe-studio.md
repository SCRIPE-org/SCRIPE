# SCRIPE Studio

Tableau de bord visuel pour développeurs avec gestion de modules en temps réel, générateurs de code, contrôles de serveurs de développement et terminal intégré.

SCRIPE Studio est un tableau de bord visuel complet pour développeurs offrant une interface web en temps réel pour la gestion des modules, l'exécution de générateurs de code, le contrôle des serveurs de développement, les opérations de base de données, la gestion Docker et plus encore — le tout depuis un seul onglet de navigateur.

## Architecture du Studio

Le Studio se compose de deux composants : le Moteur (Express + Socket.io + SQLite sur le port 4201) gère les requêtes API, l'exécution des commandes et le streaming en temps réel. L'UI (Next.js sur le port 4200) offre 19 pages couvrant tous les aspects du workflow de développement.

## Modèle de Sécurité

Sécurité de défense en profondeur : authentification par jeton (généré à chaque démarrage), validation de liste blanche de commandes, assainissement centralisé des entrées, limitation de débit (200 req/min par IP), liste blanche CORS (localhost uniquement) et validation d'URL.

## Fonctionnalités du Studio

- Dashboard — Score de santé, flux d'activité, statistiques des modules et vue d'ensemble du système.
- Gestionnaire de Modules — Créer, supprimer, inspecter et parcourir les modules avec une UI visuelle et un retour en temps réel.
- Générateurs de Code — Générer des événements, spécifications, validateurs, enums, hooks, composants et pages via des formulaires.
- Serveurs de Développement — Démarrer, arrêter et redémarrer les serveurs backend et frontend en un clic.
- Base de Données — Exécuter des migrations, initialiser des données, vérifier le statut des migrations, sauvegarder et réinitialiser les modules.
- Docker — Gérer les services Docker Compose, consulter les logs, vérifier la santé des conteneurs.
- Terminal — Terminal intégré avec historique des commandes, rendu de sortie ANSI et streaming via WebSocket.
- Éditeur de Configuration — Afficher et modifier les variables d'environnement dans .env, appsettings.json et scripe.config.json.
- Gestionnaire de Paquets — Ajouter, supprimer et mettre à jour les paquets npm et NuGet pour le frontend et le backend.
- Outils de Sécurité — Générer des secrets JWT/AES, exécuter des audits de vulnérabilités et valider la complétude de l'environnement.

## Commandes CLI du Studio

Le Studio est entièrement lancé et géré via la CLI SCRIPE. La commande scripe studio supporte le mode dev (--dev), le mode production, le mode build uniquement (studio build), les ports personnalisés (--port, --engine-port) et le mode headless (--no-browser).

<!-- Studio Control Commands -->
```bash
# Launch Studio in production mode (auto-opens browser)
$ scripe studio

# Launch Studio in developer mode with hot-reloading enabled
$ scripe studio --dev

# Run build engine for Studio (without starting the service)
$ scripe studio build

# Start Studio with custom ports
$ scripe studio --port 4300 --engine-port 4301

# Start Studio without auto-opening the browser (headless mode)
$ scripe studio --no-browser
```

---

## See Also

- [L'Outil SCRIPE CLI](../../technical-docs/07-infrastructure)
- [Vue d'ensemble](../../technical-docs/01-get-started)


# Plateforme d'Extensions et Écosystème

Extensibilité de niveau entreprise : plugins en processus pour une vitesse optimale ou plugins en sandbox pour la place de marché.

Le système de plugins de SCRIPE offre une modularité totale sans jamais compromettre la sécurité ni la stabilité du cœur applicatif.

## Valeur Stratégique

### puzzle Évolutivité sans Limite

Déployez de nouvelles fonctionnalités — passerelles CRM, assistants IA, tableaux de bord — sans modifier le code source de base.

### shield-check Isolation Sécurisée en Sandbox

Les plugins Tier 2 fonctionnent dans un environnement isolé via une passerelle REST protégée, sans accès direct à la base de données.

### store Prêt pour Place de Marché

Catalogue intégré, gestion des installations/désinstallations et habilitations pour les éditeurs partenaires.

### zap Intégration Fluide

Injectez facilement des éléments de menu, des écrans de configuration et des tâches d'arrière-plan grâce au SDK standardisé.

### bar-chart Journaux d'Exécution Détaillés

Traçabilité complète de chaque appel API avec latence, code statut HTTP et contexte locataire pour un dépannage rapide.

### globe Multilingue et Support RTL

Transmission automatique de la langue, du sens d'écriture (LTR/RTL) et de la charte graphique à toutes les interfaces d'extension.

## Comparaison Tier 1 vs Tier 2

Tier 1 pour les modules certifiés à haute performance ; Tier 2 pour les plugins tiers et communautaires.

| Tier 1 — Certifié et en Processus | Tier 2 — Place de Marché en Sandbox |
| --- | --- |
| ✅ Exécution dans le même processus — latence ultra-faible inférieure à 1 milliseconde | ✅ Parfaitement isolé — aucun accès aux secrets système de l'hôte |
| ✅ Accès complet à l'injection de dépendances, Entity Framework et événements de domaine | ✅ Limitation de débit (60 requêtes/minute par installation) |
| ✅ Intégration d'interface utilisateur via Module Federation | ✅ Intégration en iframe sécurisée avec SDK typé basé sur postMessage |
| ✅ Implémente le contrat de cycle de vie IPluginStartup | ✅ Magasin de données clé-valeur isolé par locataire et installation |

## Bénéfices par Rôle

L'écosystème d'extensions génère une valeur immédiate pour l'ensemble des acteurs de la plateforme.

| Rôle | Avantage Clé |
| --- | --- |
| Opérateur de Plateforme | Lancez de nouveaux services sans déployer le noyau et monétisez votre place de marché. |
| Administrateur Locataire | Activez des fonctionnalités sur mesure pour votre club ou enceinte en quelques clics. |
| Éditeurs Partenaires | Distribuez et valorisez vos créations sur un écosystème robuste et pérenne. |
| Développeur Cœur | Gardez le socle technique propre en déléguant les spécificités à des contrats modulaires. |

## Architecture de Sécurité

Sécurité dès la conception : chiffrement des clés, validation des origines et étanchéité stricte des données locataires.

> [!NOTE]
> **Protection par Défaut**
> 
> Les plugins ne touchent jamais aux données d'autres locataires ; les clés API sont enregistrées sous forme de condensats SHA-256.


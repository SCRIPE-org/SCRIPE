# Système de plugins

Extensibilité d'entreprise — installez des plugins internes certifiés ou des plugins de marketplace isolés avec une gestion complète du cycle de vie.

Le système de plugins de SCRIPE vous offre une extensibilité infinie sans compromettre la sécurité. Les équipes de plateforme peuvent publier des plugins certifiés de niveau 1 qui s'exécutent en cours de processus avec un accès complet à l'infrastructure. Les fournisseurs tiers peuvent publier des plugins de niveau 2 qui s'exécutent dans une sandbox sécurisée — isolés de vos données de base, limités en débit et audités.

## Valeur commerciale

### puzzle Extensibilité infinite

Étendez SCRIPE avec n'importe quelle capacité — intégrations CRM, assistants IA, tableaux de bord d'analyse — sans forker la base de code principale.

### shield-check Sandbox sécurisée

Les plugins de niveau 2 sont isolés dans une passerelle REST. Ils ne peuvent pas accéder à votre base de données, services internes ou autres locataires.

### store Prêt pour le marketplace

Catalogue de plugins intégré, cycle de vie d'installation/désinstallation et flux de consentement prêts pour un marché commercial.

### zap Intégration rapide

Les plugins peuvent injecter des éléments de navigation, des interfaces utilisateur de paramètres et des services backend avec zéro modification de l'application hôte.

### bar-chart Auditabilité totale

Chaque appel API effectué par un plugin de niveau 2 est enregistré avec le point de terminaison, la durée, le code d'état et l'horodatage.

### globe Prêt pour RTL & i18n

Le SDK du plugin transmet automatiquement la direction de la langue de l'hôte (LTR/RTL) et la couleur d'accentuation à tous les iframes du plugin.

## Niveau 1 vs Niveau 2

Choisissez le bon niveau pour chaque cas d'utilisation. Niveau 1 pour vos propres plugins certifiés ; Niveau 2 pour les intégrations de marketplace tiers.

| Niveau 1 — Certifiés | Niveau 2 — Marketplace |
| --- | --- |
| ✅ En cours de processus — zéro surcharge réseau | ✅ Isolé — ne peut pas accéder aux détails internes de l'hôte |
| ✅ Accès complet à la DI, à la base de données et aux événements | ✅ Limitation de débit (60 requêtes/min par installation) |
| ✅ Frontend de fédération de modules (bundle React partagé) | ✅ Frontend d'iframe avec SDK postMessage |
| ✅ Contrat IPluginStartup pour un enregistrement propre | ✅ Magasin de données clé-valeur isolé par installation |

## Qui en bénéficie

Le système de plugins crée de la valeur pour chaque partie prenante de l'écosystème SCRIPE.

| Rôle | Bénéfice |
| --- | --- |
| Opérateur de plateforme | Étendez la plateforme sans modifier le cœur. Publiez des plugins certifiés de niveau 1 pour votre équipe. |
| Administrateur de locataire | Installez et configurez des plugins du marketplace en quelques minutes. Contrôlez quels plugins sont actifs pour votre équipe. |
| Fournisseur tiers | Publiez votre produit en tant que plugin de niveau 2. Bénéficiez gratuitement de la distribution, de la gestion du cycle de vie et des événements de webhook. |
| Développeur de plateforme | Créez des plugins avec des contrats clairs — IPluginStartup pour le niveau 1, SDK postMessage pour le niveau 2. Pas de hooks non documentés. |

## Security Architecture

Le système de plugins applique des limites de sécurité strictes à chaque couche — validation d'origine, hachage de clé API, isolation des locataires et limitation de débit.

> [!NOTE]
> **Sécurité par défaut**
> 
> Les plugins de niveau 2 ne touchent jamais à votre base de données. Toutes les clés API sont stockées sous forme de hachages SHA-256. L'attribut de sandbox de l'iframe empêche l'injection de scripts. La validation de l'origine sur chaque postMessage empêche l'usurpation d'identité.


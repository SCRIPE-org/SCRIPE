# FAQ

Foire aux questions (FAQ) sur SCRIPE.

Réponses aux questions les plus fréquemment posées sur l'architecture, les licences, le déploiement et les capacités de SCRIPE.

## Général

### Qu'est-ce que SCRIPE ?

SCRIPE est une plateforme ERP modulaire de niveau entreprise, construite sur .NET 10 et Vite + TanStack Router. Elle fournit une fondation prête pour la production intégrant la Clean Architecture, le multi-tenant, le contrôle d'accès basé sur les rôles (RBAC), des capacités en temps réel et un catalogue croissant de modules métier — tout cela à partir d'une base de code unique qui prend en charge les déploiements de types monolithe, passerelle (gateway) et microservices.

### À qui s'adresse SCRIPE ?

SCRIPE est conçu pour les équipes de développement et les organisations qui ont besoin de lancer rapidement des applications d'entreprise sans sacrifier la qualité architecturale. Que vous soyez une startup à la recherche d'une base évolutive, une SSII (Software House) livrant des projets clients, ou une grande entreprise modernisant des systèmes hérités, SCRIPE élimine des mois de code répétitif fondamental (boilerplate) afin que vous puissiez vous concentrer sur la logique métier.

### En quoi SCRIPE diffère-t-il des autres plateformes ERP ?

Contrairement aux systèmes ERP traditionnels qui vous enferment dans des flux de travail rigides, SCRIPE vous donne un accès complet au code source tout en respectant les principes de la Clean Architecture. Vous bénéficiez d'une véritable isolation des modules (chaque module peut être extrait dans son propre microservice), d'une architecture multi-tenant intégrée avec isolation des données au niveau des lignes, de 4 fournisseurs de bases de données, d'une internationalisation (i18n) en 7 langues avec support complet RTL, et de fonctionnalités de sécurité d'entreprise telles que le modèle de sécurité à 8 couches — le tout conçu pour être étendu, et non seulement configuré.

### Pour quels secteurs SCRIPE est-il adapté ?

SCRIPE est intrinsèquement agnostique quant au secteur d'activité. Son architecture modulaire vous permet de construire des solutions pour la santé, la finance, la fabrication, la logistique, l'éducation, le gouvernement, le commerce de détail, l'immobilier, et plus encore. La plateforme de base fournit l'infrastructure commune (authentification, locataires, audit, permissions), tandis que les modules spécifiques à l'entreprise peuvent être ajoutés ou construits sur mesure en suivant les modèles établis.

### Combien de temps faut-il pour démarrer ?

Vous pouvez faire fonctionner SCRIPE localement en moins de 15 minutes. Clonez le dépôt, configurez votre connexion à la base de données (SQL Server, Oracle, PostgreSQL ou SQLite), exécutez les migrations, et lancez le serveur de développement. L'outil scripe-cli accélère encore le développement en générant la structure (scaffolding) de nouveaux modules, entités et code répétitif en quelques secondes. La plupart des équipes sont productives dès le premier jour.

## Technique

### Quelle pile technologique (stack) SCRIPE utilise-t-il ?

Le backend est construit sur ASP.NET Core (.NET 10) avec Entity Framework Core, SCRIPE mediator (CQRS) et FluentValidation. Le frontend utilise Vite + TanStack Router avec TypeScript, TanStack Query, Zustand et un système de conception personnalisé construit sur Radix UI. Les fonctionnalités en temps réel sont propulsées par SignalR WebSockets, et la plateforme prend en charge la conteneurisation Docker pour le déploiement.

### SCRIPE peut-il évoluer d'un monolithe vers des microservices ?

Oui — c'est un principe de conception fondamental. SCRIPE utilise des frontières de modules strictes sans aucune importation inter-modules. Chaque module suit la Clean Architecture avec ses propres couches de domaine, de données et de présentation. Vous pouvez commencer en tant que monolithe pour des raisons de simplicité, passer à une topologie de passerelle (gateway) pour séparer le frontend du backend, et finalement extraire des modules individuels en microservices indépendants — le tout sans refactoriser votre code.

### Quelles bases de données sont prises en charge ?

SCRIPE prend en charge 3 fournisseurs de bases de données via Entity Framework Core : SQL Server, Oracle et PostgreSQL. Changer de fournisseur ne nécessite qu'une modification de configuration. De plus, le paramètre Database.Mode contrôle l'isolation de la base de données : le mode 'Single' place toutes les tables des modules dans une seule base de données partagée, tandis que le mode 'Multi' (par défaut) permet à chaque module d'avoir sa propre base de données avec des chaînes de connexion séparées et même des fournisseurs différents. Chaque fournisseur possède son propre ensemble de migrations, et la plateforme gère les particularités spécifiques aux fournisseurs de manière transparente.

### Pouvons-nous personnaliser et étendre les modules de SCRIPE ?

Absolument. Vous recevez un accès complet au code source, et chaque module suit le modèle SOLID View/ViewModel avec une séparation claire des préoccupations. Vous pouvez modifier les modules existants, les étendre avec de nouvelles fonctionnalités, ou construire des modules entièrement nouveaux à l'aide de l'outil de génération de code scripe-cli. Le principe Ouvert/Fermé (Open/Closed) garantit que vous pouvez étendre le comportement par composition sans modifier le framework de base.

### Comment SCRIPE gère-t-il les migrations de base de données entre les fournisseurs ?

Chaque fournisseur de base de données possède son propre dossier de migration dédié, géré par EF Core. Lorsque vous ajoutez ou modifiez des entités, vous générez des migrations spécifiques au fournisseur qui tiennent compte des types de données et des contraintes de chaque base de données. La plateforme inclut des utilitaires de migration et la CLI peut générer des migrations pour tous les fournisseurs configurés simultanément, garantissant la cohérence dans tous les environnements.

| Base de Données | Statut | Notes |
| --- | --- | --- |
| Oracle | ✅ Entièrement pris en charge | Cible principale, prêt pour la production |
| PostgreSQL | ✅ Entièrement pris en charge | Fournisseur EF Core complet |
| SQL Server | ✅ Entièrement pris en charge | Parité complète des fonctionnalités |
| MySQL | 🔄 Prévu | Demande de la communauté, sur la feuille de route |
| SQLite | ⚙️ Dev uniquement | Pour le développement local et les tests |

## Licences

### Quelles sont les options de licence disponibles ?

SCRIPE propose des niveaux de licence flexibles conçus pour évoluer avec votre organisation. Les options incluent une licence Starter pour les petites équipes et les projets individuels, une licence Professional pour les entreprises en croissance avec des fonctionnalités avancées, et une licence Enterprise avec des déploiements illimités, un support prioritaire et des SLA personnalisés. Toutes les licences incluent un accès complet au code source et le droit d'utiliser SCRIPE en production.

### Y a-t-il un modèle de tarification par poste (per-seat) ou par utilisateur ?

Non. SCRIPE utilise un modèle de licence par projet, et non par poste. Cela signifie que votre équipe de développement et vos utilisateurs finaux sont illimités. Vous payez pour le niveau de licence en fonction des fonctionnalités et du niveau de support, et non en fonction du nombre de développeurs ou d'utilisateurs de l'application. Cela rend SCRIPE particulièrement rentable pour les organisations disposant de grandes équipes ou d'un nombre élevé d'utilisateurs.

### Pouvons-nous utiliser SCRIPE pour plusieurs projets clients ?

Cela dépend de votre niveau de licence. La licence Starter couvre un seul projet, tandis que les licences Professional et Enterprise prennent en charge de multiples déploiements. Le niveau Enterprise fournit des déploiements de projets illimités, ce qui le rend idéal pour les éditeurs de logiciels (Software Houses) et les cabinets de conseil qui créent des solutions pour plusieurs clients. Chaque déploiement peut être personnalisé de manière indépendante.

### Y a-t-il une période d'essai ou d'évaluation ?

Oui. SCRIPE offre une période d'évaluation de 30 jours avec un accès complet aux fonctionnalités de la plateforme, à la documentation et au support de la communauté. Pendant l'essai, vous pouvez construire une preuve de concept (PoC), explorer l'architecture, et évaluer si SCRIPE correspond à vos exigences techniques. Aucune carte de crédit n'est requise pour commencer l'évaluation.

### Quel est le processus de mise à niveau entre les niveaux de licence ?

Vous pouvez mettre à niveau votre niveau de licence à tout moment en payant la différence entre votre niveau actuel et le nouveau. Les mises à niveau sont immédiates — vous recevrez l'accès aux fonctionnalités supplémentaires, aux canaux de support et aux droits de déploiement dès que la mise à niveau sera traitée. Il n'y a pas de pénalités ni de périodes d'engagement (lock-in). Les rétrogradations (downgrades) sont traitées au moment du renouvellement.

## Sécurité

### Comment SCRIPE gère-t-il les exigences de résidence des données ?

SCRIPE est auto-hébergé (self-hosted), ce qui signifie que vous avez un contrôle total sur l'endroit où résident vos données. Déployez sur votre propre infrastructure — sur site (on-premise), dans votre région cloud préférée (AWS, Azure, GCP), ou dans un centre de données privé. Le système multi-tenant prend en charge la configuration par locataire, de sorte que vous pouvez même héberger différents locataires dans différentes régions pour vous conformer au RGPD, à l'HIPAA ou aux réglementations locales sur la souveraineté des données.

### Quelles sont les capacités d'audit fournies par SCRIPE ?

SCRIPE capture les événements d'audit à partir de 4 sources : les journaux des requêtes HTTP (chaque appel API avec son timing et ses codes de réponse), le suivi des modifications des entités (qui a changé quoi, quand, avec des instantanés avant/après), les événements de sécurité (tentatives de connexion, changements de mot de passe, modifications de permissions), et les journaux des opérations métier. Toutes les données d'audit sont diffusables en temps réel via SignalR, exportables au format CSV/Excel, et prennent en charge des politiques de rétention configurables.

### SCRIPE prend-il en charge le SSO et les fournisseurs d'identité externes ?

SCRIPE comprend un système d'authentification intégré basé sur JWT, avec prise en charge de l'authentification à deux facteurs (2FA), la gestion des sessions et des politiques de mots de passe configurables. L'architecture est conçue pour s'intégrer aux fournisseurs d'identité externes (OAuth2, OIDC, SAML) via le middleware d'authentification standard d'ASP.NET Core. Les clients Enterprise peuvent également s'intégrer à Active Directory, Azure AD ou Okta pour l'authentification unique (SSO).

## Support

### À quelle fréquence SCRIPE est-il mis à jour ?

SCRIPE suit un rythme de publication régulier avec des mises à jour mineures toutes les 2 à 4 semaines, et des versions majeures alignées sur les cycles de publication de .NET et Vite + TanStack Router. Chaque publication inclut des journaux des modifications détaillés (changelogs), des guides de migration et des notes de rétrocompatibilité. Les correctifs de sécurité sont publiés selon les besoins, généralement dans les 48 heures suivant la divulgation de la vulnérabilité. Les clients Enterprise reçoivent un accès anticipé aux versions candidates (release candidates).

### Comment SCRIPE gère-t-il les changements majeurs (breaking changes) ?

Les changements majeurs sont minimisés par l'adhésion de SCRIPE au principe Ouvert/Fermé (Open/Closed) — de nouvelles fonctionnalités sont ajoutées par extension, et non par modification. Lorsque des changements majeurs sont inévitables (comme les mises à niveau majeures du framework), ils sont clairement documentés avec des guides de migration étape par étape, des scripts de migration automatisés lorsque c'est possible, et une période de dépréciation (deprecation) d'au moins un cycle de version majeur. Les clients Enterprise reçoivent une assistance à la migration dédiée.

### Pouvons-nous obtenir de l'aide pour migrer depuis un système existant ?

Oui. Les titulaires de licences Professional et Enterprise ont accès à des services de conseil en migration. L'équipe SCRIPE peut aider à la planification de la migration des données, au mappage des schémas, aux scripts ETL et aux stratégies de basculement progressif (phased cutover). Pour les migrations complexes, un support d'ingénierie dédié est disponible pour accélérer la transition et minimiser les temps d'arrêt. Des ressources communautaires et des guides de migration sont également disponibles pour les migrations en libre-service.

> [!TIP]
> Vous avez une question qui n'est pas couverte ici ? Contactez notre équipe à support@scripe.dev ou rejoignez la communauté Discord pour une assistance en temps réel.

---

## See Also

- [Guide de Déploiement d'Entreprise](../../commercial-docs/28-support)
- [Feuille de Route d'Ingénierie](../../commercial-docs/28-support)


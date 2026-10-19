# La Pile Technologique (Stack) d'Entreprise

Une ventilation totalement transparente des frameworks exacts, des bibliothèques et des packages open-source qui font fonctionner le moteur principal de SCRIPE.

Nous ne réinventons pas la roue. SCRIPE agit comme le ciment architectural ultime, intégrant de manière transparente les meilleurs frameworks modernes éprouvés sur le terrain (.NET 10, Next.js 15, React 19) dans une vision d'entreprise singulière et cohérente.

## La Matrice Architecturale du Backend

| Technologie | Version | Objectif | Pourquoi ce Choix |
| --- | --- | --- | --- |
| .NET | 10 (LTS) | Environnement d'exécution (Runtime) & Framework | Niveau entreprise, multiplateforme, hautes performances |
| ASP.NET Core | 10 | Framework Web API | Éprouvé, support OpenAPI, pipeline middleware |
| EF Core | 10 | ORM & accès aux données | Support multi-fournisseurs, migrations, requêtes LINQ |
| SCRIPE mediator | 12+ | Médiateur CQRS | Séparation propre des gestionnaires, comportements de pipeline |
| FluentValidation | 11+ | Validation des requêtes | Fortement typé, règles de validation testables |
| SignalR | 10 | WebSockets en temps réel | Reconnexion auto, hub par fonctionnalité, gestion de groupes |
| Native / Hangfire / Quartz.NET | 1.8+ | Traitement de tches en arrière-plan | Tableau de bord, réessai, tches planifiées, persistance |
| Scriban | 5+ | Moteur de modèles | Compatible Liquid, rapide, exécution isolée (sandboxée) |
| Serilog | 4+ | Journalisation structurée | Sinks multiples, enrichissement du contexte, niveaux de log |
| Polly | 8+ | Modèles de résilience | Disjoncteur, réessai, délai d'attente, cloisonnement (bulkhead) |

## La Matrice Architecturale du Frontend

| Technologie | Version | Objectif | Pourquoi ce Choix |
| --- | --- | --- | --- |
| Next.js | 16 (App Router) | Framework React | SSR, routage par fichiers, middleware, streaming |
| React | 19 | Bibliothèque UI | Composants serveur, fonctionnalités concurrentes, hooks |
| TypeScript | 5.8+ | Sécurité des types (Type safety) | Détection des erreurs à la compilation, meilleure DX |
| TanStack Query | v5 | Gestion de l'état du serveur | Cache auto, récupération en arrière-plan, mises à jour optimistes |
| Zustand | 5+ | Gestion de l'état du client | Boilerplate minimal, sans providers, middleware de persistance |
| React Hook Form | 7+ | Gestion des formulaires | Composants non contrôlés, intégration Zod |
| Zod | 3+ | Validation de schémas | Conçu pour TypeScript, schémas d'entités de domaine |
| Recharts | 2+ | Graphiques & visualisation | Natif React, composable, responsif |
| Framer Motion | 11+ | Animations | Déclaratif, support des gestes, animations de mise en page |

## Infrastructure DevOps & Déploiement

| Technologie | Objectif | Alternatives Prises en Charge |
| --- | --- | --- |
| SQL Server | Base de données principale | PostgreSQL, Oracle, SQLite |
| Redis | Mise en cache distribuée | Mise en cache de secours en mémoire |
| Azure Blob Storage | Stockage de fichiers | AWS S3, MinIO, Disque local |
| Docker | Conteneurisation | Déploiement direct, IIS |
| Nginx / IIS | Proxy inverse | Traefik, Caddy |
| GitHub Actions | Pipeline CI/CD | Azure DevOps, Jenkins |

## Stratégie Multi-Bases de Données

Exploitez des topologies unifiées à base de données unique pour le prototypage rapide, ou des bases partitionnées par module en production d'entreprise.

| Moteur de Base de Données | ORM / Connecteur | Modèle de Déploiement |
| --- | --- | --- |
| PostgreSQL 15+ | Npgsql EntityFrameworkCore | Recommandation prioritaire: schéma partagé ou base de données dédiée |
| Microsoft SQL Server 2022+ | Microsoft EntityFrameworkCore SqlServer | Infrastructures d'entreprise: Always On Availability Groups avec chiffrement TDE |
| SQLite 3 | Microsoft EntityFrameworkCore Sqlite | Postes de développement locaux et suites de tests d'intégration automatisés |

## Verrouillage Strict des Dépendances

| Environnement (Runtime) | Version Minimale | Recommandée |
| --- | --- | --- |
| SDK .NET | 10.0 | 10.0+ (Dernière LTS) |
| Node.js | 20.x LTS | 22.x LTS |
| npm | 10+ | 10+ (Inclus avec Node) |
| Docker | 24+ | Dernière version stable |
| SQL Server | 2019+ | 2022 |
| PostgreSQL | 14+ | 16+ |
| Oracle | 19c+ | 21c+ |
| Redis | 7+ | 7.2+ |

> [!TIP]
> Note d'Architecture : SCRIPE évite délibérément les frameworks en version 'alpha' à la pointe de la technologie. Chaque technologie choisie bénéficie d'un soutien massif d'entreprise, garantissant un support pour les 15 prochaines années.

---

## See Also

- [Architecture de la Plateforme](../../commercial-docs/21-platform)
- [Infrastructure & Exigences Système](../../commercial-docs/21-platform)


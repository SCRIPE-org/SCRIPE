# Architecture de la Plateforme

Explorez la perfection structurelle de la Clean Architecture de SCRIPE, des pipelines AstraFlow mediator et des frontières de modules impénétrables conçues pour une échelle d'entreprise massive.

Expérimentez la convergence entre une scalabilité horizontale massive et une organisation de code immaculée. L'architecture de SCRIPE est une fondation méticuleusement conçue pour résister à des décennies d'évolution d'entreprise.

## Le Monolithe Modulaire Évolutif

Commencez par une simplicité opérationnelle radicale et évoluez dynamiquement vers une profonde complexité de microservices sans jamais réécrire votre base fondamentale. L'isolation absolue des modules de SCRIPE garantit une friction nulle lorsque vous passez d'un MVP rapide à une armada universellement distribuée.

<!-- SCRIPE Architecture Layers -->
```text
┌─────────────────────────────────────────────────────────────┐
│                     Presentation Layer                       │
│  Next.js 16 App Router · React · TanStack Query · Zustand  │
├─────────────────────────────────────────────────────────────┤
│                     API Gateway Layer                        │
│  18 REST Controllers · 400+ Endpoints · Swagger/OpenAPI    │
├─────────────────────────────────────────────────────────────┤
│                     Application Layer                        │
│  AstraFlow mediator commands/queries · FluentValidation · explicit DTO mapping  │
├─────────────────────────────────────────────────────────────┤
│                       Domain Layer                          │
│  Entities · Value Objects · Domain Events · Specifications  │
├─────────────────────────────────────────────────────────────┤
│                    Infrastructure Layer                      │
│  EF Core · Redis · SignalR · Hangfire · Blob Storage       │
├─────────────────────────────────────────────────────────────┤
│                      Database Layer                         │
│  SQL Server │ PostgreSQL │ Oracle │ SQLite                  │
└─────────────────────────────────────────────────────────────┘
```

## Architecture Propre (Clean Architecture) Intransigeante

Votre logique métier propriétaire réside dans le noyau protégé. En isolant mathématiquement le domaine de l'infrastructure et des couches de transport HTTP, nous garantissons que votre propriété intellectuelle de base reste parfaitement lisible, technologiquement agnostique et testable sans effort.

**Flux de Dépendances de la Clean Architecture**

```mermaid
graph LR
    pres(["Présentation"])
    app(["Application"])
    domain(["Domaine"])
    infra{{"Infrastructure"}}
    pres -->|"dépend de"| app
    app -->|"dépend de"| domain
    infra -->|"implémente"| domain
```

## Frontières Imperméables des Modules

La pollution de l'espace de noms entre les modules est physiquement impossible. SCRIPE impose une ségrégation définitive des modules via des outils stricts et une validation CI automatisée, garantissant que des équipes de développement massives opèrent avec une autonomie totale et sans conflits de fusion (merge collisions).

| Règle de Frontière | Application | Bénéfice |
| --- | --- | --- |
| Aucune importation inter-modules | Chemins TypeScript + Vérification CI | Véritable isolation des modules |
| Code partagé dans @core/ uniquement | Restrictions d'importation | Graphe de dépendance clair |
| Traversée de modules via URL/IDs | Navigation basée sur les routes | Zéro couplage |
| Chaque module a sa propre DI | Conteneur séparé par module | Cycle de vie indépendant |
| Événements de domaine (cross-module) | Modèle de bus d'événements (Event bus) | Découplage asynchrone |

## Pipelines d'Événements CQRS Éprouvés

Détruisez les blocages de bases de données (deadlocks) en séparant définitivement les responsabilités opérationnelles de Commande (Écriture) et de Requête (Lecture). Le pipeline de requêtes AstraFlow mediator agit comme un système nerveux central à grande vitesse, interceptant, validant, authentifiant et consignant de manière cryptographique et agressive chaque action atomique avant son exécution.

**Pipeline de Requête**

```mermaid
graph LR
    req["Requête HTTP"]
    val(["Validation"])
    cache(["Vérification du Cache"])
    audit{{"Journalisation d'Audit"}}
    auth["Autorisation"]
    handler(["Logique du Gestionnaire (Handler)"])
    resp["Réponse"]
    req --> val
    val --> cache
    cache --> audit
    audit --> auth
    auth --> handler
    handler --> resp
```

## Topologies de Déploiement Sans Friction

| Domination Monolithique | Agilité de la Passerelle (Gateway) | Suprématie des Microservices |
| --- | --- | --- |
| ✅ Unité déployable unique |  Passerelle API + services backend | ✅ Chaque module comme service distinct |
| ✅ Le plus simple à opérer |  Mise à l'échelle au niveau du module | ✅ Cycles de déploiement indépendants |
| ✅ Idéal pour les équipes < 10 devs |  Autonomie de l'équipe par module | ✅ Mise à l'échelle horizontale maximale |
| ✅ Coût d'infrastructure le plus bas |  Coût d'infrastructure modéré | ✅ Indépendance totale de l'équipe |
| ✅ Idéal pour la phase MVP/startup |  Idéal pour les organisations en croissance | ✅ Idéal pour l'échelle de l'entreprise |

---

## See Also

- [La Pile Technologique (Stack) d'Entreprise](../../commercial-docs/11-platform)
- [Architectures de Déploiement](../../commercial-docs/11-platform)


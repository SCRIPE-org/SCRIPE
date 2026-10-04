# Architectures de Déploiement

Trois topologies de déploiement à partir d'une seule base de code : Monolithe, Passerelle Distribuée (Gateway) et Microservices Indépendants.

SCRIPE a été conçu pour résoudre le problème le plus difficile dans les systèmes distribués : décider quand se séparer. Notre architecture prend en charge trois modes de déploiement prêts à l'emploi à partir de la même base de code, vous permettant de commencer simple et de mettre à l'échelle de manière infinie sans le coût d'une refactorisation massive.

| Deployment Claim | Current Backend Reality | Do Not Overclaim |
| --- | --- | --- |
| Monolith / modular monolith | Supported: one host loads the verified backend modules together | Safe current default |
| Server roles | Supported in code for Gateway, Identity/Auth composite, Entitlements, Compliance, Plugins, and Marketplace | A server role is not automatically a pure microservice |
| Gateway | YARP maps only when Architecture:Mode=Microservice, MODULE_NAME=Gateway, and ServiceDiscovery has services | Do not claim business APIs run inside the Gateway host |
| True microservices | Supported: process roles exist, with outbox pattern and real RabbitMQ distributed event bus using MassTransit | Ready for production microservices deployment |
| CRM, HR, Inventory, Finance | Future modules, not current backend modules | Do not present them as installed today |

## Matrice de Déploiement

| Aspect | Monolithe | API Gateway | Microservices |
| --- | --- | --- | --- |
| Complexité | ★☆☆☆☆ | ★★★☆☆ | ★★★★★ |
| Taille de l'Équipe | 1-10 développeurs | 10-30 développeurs | 30+ développeurs |
| Temps de Déploiement | < 5 minutes | < 10 minutes | CI/CD par service |
| Coût d'Infrastructure | 50-200 $/mois | 200-1000 $/mois | 1000+ $/mois |
| Mise à l'échelle | Verticale | Horizontale par module | Horizontale par service |
| Compétence DevOps | Basique | Modérée | Avancée |
| Idéal Pour | MVP, petites équipes | Entreprises en croissance | Échelle de l'entreprise |

## Le Monolithe Modulaire

Démarrez rapidement et réduisez les frais généraux opérationnels initiaux. L'ensemble de l'écosystème SCRIPE — y compris tous les modules, l'API unifiée et le frontend React — est compilé en une unité de déploiement unique hautement optimisée. Une isolation stricte des modules garantit que la base de code reste immaculée même au sein d'un monolithe.

<!-- Monolith Deployment -->
```text
┌──────────────────────────────────────┐
│          Single Process              │
│                                      │
│  ┌──────────┐  ┌──────────┐         │
│  │ Identity │  │    Entitlements    │  ...    │
│  └──────────┘  └──────────┘         │
│                                      │
│  ┌──────────────────────────────┐   │
│  │        Shared Core           │   │
│  │  Auth · Cache · Events      │   │
│  └──────────────────────────────┘   │
│                                      │
│  ┌──────────────────────────────┐   │
│  │    Single Database Server    │   │
│  └──────────────────────────────┘   │
└──────────────────────────────────────┘
```

## Passerelle Distribuée (API Gateway)

À mesure que votre organisation se développe, la topologie Gateway introduit Ocelot ou YARP pour découpler le frontend des services backend. Cela fournit une terminaison SSL centralisée, une limitation de débit unifiée et un routage des requêtes sans modifier aucune logique interne des modules.

<!-- API Gateway Deployment -->
```text
┌──────────────────────────────────────────────┐
│              API Gateway (YARP)               │
│          Route /api/identity → svc1           │
│          Route /api/entitlements       → svc2           │
└────────┬──────────┬──────────┬───────────────┘
         │          │          │
    ┌────▼────┐ ┌───▼────┐ ┌──▼──────┐
    │Identity │ │   Entitlements   │ │Compliance│
    │ Service │ │Service │ │ Service │
    └────┬────┘ └───┬────┘ └──┬──────┘
         │          │          │
    ┌────▼──────────▼──────────▼──────┐
    │      Shared Database Server     │
    └─────────────────────────────────┘
```

## Microservices Autonomes

Lorsque les modules individuels nécessitent des profils de mise à l'échelle distincts (par exemple, le module de messagerie gère des millions de webhooks tandis que le module RH a un faible trafic), SCRIPE vous permet de déployer des contextes délimités (Bounded Contexts) en tant que microservices entièrement autonomes. Chaque microservice gère son propre pipeline de déploiement et sa propre base de données.

<!-- Microservices Deployment -->
```text
┌──────────────────────────────────────────────────────┐
│              Load Balancer / API Gateway              │
└────────┬──────────┬──────────┬──────────┬───────────┘
         │          │          │          │
    ┌────▼────┐ ┌───▼────┐ ┌──▼──────┐ ┌▼────────┐
    │Identity │ │   Entitlements   │ │Compliance│ │ Plugins │
    │ Service │ │Service │ │ Service │ │ Service │
    └────┬────┘ └───┬────┘ └──┬──────┘ └┬────────┘
         │          │          │          │
    ┌────▼────┐ ┌───▼────┐ ┌──▼──────┐ ┌▼────────┐
    │  Own DB │ │ Own DB │ │ Own DB  │ │ Own DB  │
    └─────────┘ └────────┘ └─────────┘ └─────────┘
```

## Architecture Évolutive Sans Friction

La transition entre les modes de déploiement est fluide. Passer d'un monolithe à des microservices ne nécessite aucune réécriture logique — reconfigurez simplement les conteneurs DI, lancez un courtier de messages (RabbitMQ/Kafka) en utilisant nos abstractions pré-construites, et déployez les modules dans des conteneurs Docker indépendants.

### Step 1: 1. Création du Contexte Délimité

Définissez des limites strictes à l'aide du Domain-Driven Design.

### Step 2: 2. Isolation Logique

Établissez une séparation logique en utilisant des API et des interfaces internes.

### Step 3: 3. Découplage Asynchrone

Passez d'une communication par appels de fonctions en mémoire à des bus d'événements asynchrones.

### Step 4: 4. Déploiement Physique

Déployez des conteneurs physiques via Kubernetes ou des orchestrateurs ECS.

> [!WARNING]
> Garantie Architecturale

---

## See Also

- [Architecture de la Plateforme](../../commercial-docs/21-platform)
- [Infrastructure & Exigences Système](../../commercial-docs/21-platform)


# Deployment-Architekturen

Drei Deployment-Topologien aus einer einzigen Codebasis: Monolith, Distributed Gateway und unabhängige Microservices.

NEXORA wurde entwickelt, um das schwierigste Problem in verteilten Systemen zu lösen: die Entscheidung, wann aufgeteilt werden soll. Unsere Architektur unterstützt von Haus aus drei Deployment-Modi aus exakt derselben Codebasis, sodass Sie einfach beginnen und unendlich skalieren können, ohne die Kosten eines massiven Refactorings.

## Deployment-Matrix

| Aspekt | Monolith | API Gateway | Microservices |
| --- | --- | --- | --- |
| Komplexität | ★☆☆☆☆ | ★★★☆☆ | ★★★★★ |
| Teamgröße | 1-10 Entwickler | 10-30 Entwickler | 30+ Entwickler |
| Deployment-Zeit | < 5 Minuten | < 10 Minuten | CI/CD pro Service |
| Infra-Kosten | $50-200/Monat | $200-1000/Monat | $1000+/Monat |
| Skalierung | Vertikal | Horizontal auf Modulebene | Horizontal pro Service |
| DevOps-Fähigkeit | Grundlegend | Moderat | Fortgeschritten |
| Am besten für | MVP, kleine Teams | Wachsende Unternehmen | Enterprise-Skalierung |

## Der Modulare Monolith

Starten Sie schnell und reduzieren Sie anfänglichen operativen Overhead. Das gesamte NEXORA-Ökosystem – einschließlich aller Module, der einheitlichen API und des React-Frontends – wird in einer hochoptimierten einzigen Deployment-Einheit kompiliert. Strikte Modulisolierung stellt sicher, dass die Codebasis auch innerhalb eines Monolithen makellos bleibt.

<!-- Monolith Deployment -->
```text
┌──────────────────────────────────────┐
│          Single Process              │
│                                      │
│  ┌──────────┐  ┌──────────┐         │
│  │ Identity │  │    HR    │  ...    │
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

## Verteiltes Gateway (Distributed Gateway)

Wenn Ihre Organisation skaliert, führt die Gateway-Topologie Ocelot oder YARP ein, um das Frontend von Backend-Diensten zu entkoppeln. Dies bietet zentralisierte SSL-Terminierung, einheitliches Rate Limiting und Request Routing, ohne die interne Modullogik zu ändern.

<!-- API Gateway Deployment -->
```text
┌──────────────────────────────────────────────┐
│              API Gateway (YARP)               │
│          Route /api/identity → svc1           │
│          Route /api/hr       → svc2           │
└────────┬──────────┬──────────┬───────────────┘
         │          │          │
    ┌────▼────┐ ┌───▼────┐ ┌──▼──────┐
    │Identity │ │   HR   │ │Inventory│
    │ Service │ │Service │ │ Service │
    └────┬────┘ └───┬────┘ └──┬──────┘
         │          │          │
    ┌────▼──────────▼──────────▼──────┐
    │      Shared Database Server     │
    └─────────────────────────────────┘
```

## Autonome Microservices

Wenn einzelne Module unterschiedliche Skalierungsprofile erfordern (z.B. das Messaging-Modul verarbeitet Millionen von Webhooks, während das HR-Modul wenig Traffic sieht), ermöglicht NEXORA die Bereitstellung von Bounded Contexts als völlig autonome Microservices. Jeder Microservice verwaltet seine eigene Deployment-Pipeline und Datenbank.

<!-- Microservices Deployment -->
```text
┌──────────────────────────────────────────────────────┐
│              Load Balancer / API Gateway              │
└────────┬──────────┬──────────┬──────────┬───────────┘
         │          │          │          │
    ┌────▼────┐ ┌───▼────┐ ┌──▼──────┐ ┌▼────────┐
    │Identity │ │   HR   │ │Inventory│ │ Finance │
    │ Service │ │Service │ │ Service │ │ Service │
    └────┬────┘ └───┬────┘ └──┬──────┘ └┬────────┘
         │          │          │          │
    ┌────▼────┐ ┌───▼────┐ ┌──▼──────┐ ┌▼────────┐
    │  Own DB │ │ Own DB │ │ Own DB  │ │ Own DB  │
    └─────────┘ └────────┘ └─────────┘ └─────────┘
```

## Reibungslose Evolutionäre Architektur

Der Übergang zwischen Deployment-Modi ist fließend. Der Wechsel von einem Monolithen zu Microservices erfordert keine Logik-Umschreibungen – rekonfigurieren Sie einfach DI-Container, starten Sie einen Message Broker (RabbitMQ/Kafka) mit unseren vorgefertigten Abstraktionen und stellen Sie die Module in unabhängigen Docker-Containern bereit.

### Step 1: 1. Bounded Context-Erstellung

Definieren Sie strenge Grenzen mithilfe von Domain-Driven Design.

### Step 2: 2. Logische Isolierung

Etablieren Sie eine logische Trennung mithilfe von internen APIs und Schnittstellen.

### Step 3: 3. Asynchrone Entkopplung

Verlagern Sie die Kommunikation von In-Memory-Funktionsaufrufen zu asynchronen Event-Bussen.

### Step 4: 4. Physisches Deployment

Stellen Sie physische Container über Kubernetes oder ECS-Orchestratoren bereit.

> [!WARNING]
> Architektonische Garantie

---

## See Also

- [Plattform-Architektur](../../commercial-docs/11-platform)
- [Infrastruktur- & Systemvoraussetzungen](../../commercial-docs/11-platform)


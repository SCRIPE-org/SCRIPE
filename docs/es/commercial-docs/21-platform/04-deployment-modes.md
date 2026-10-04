# Arquitecturas de Despliegue

Tres topologías de despliegue desde una sola base de código: Monolito, Puerta de Enlace (Gateway) Distribuida y Microservicios Independientes.

SCRIPE fue diseñado para resolver el problema más difícil en los sistemas distribuidos: decidir cuándo dividirse. Nuestra arquitectura admite tres modos de despliegue listos para usar desde exactamente la misma base de código, lo que le permite comenzar de forma sencilla y escalar infinitamente sin el costo de una refactorización masiva.

| Deployment Claim | Current Backend Reality | Do Not Overclaim |
| --- | --- | --- |
| Monolith / modular monolith | Supported: one host loads the verified backend modules together | Safe current default |
| Server roles | Supported in code for Gateway, Identity/Auth composite, Entitlements, Compliance, Plugins, and Marketplace | A server role is not automatically a pure microservice |
| Gateway | YARP maps only when Architecture:Mode=Microservice, MODULE_NAME=Gateway, and ServiceDiscovery has services | Do not claim business APIs run inside the Gateway host |
| True microservices | Supported: process roles exist, with outbox pattern and real RabbitMQ distributed event bus using MassTransit | Ready for production microservices deployment |
| CRM, HR, Inventory, Finance | Future modules, not current backend modules | Do not present them as installed today |

## Matriz de Despliegue

| Aspecto | Monolito | API Gateway | Microservicios |
| --- | --- | --- | --- |
| Complejidad | ★☆☆☆☆ | ★★★☆☆ | ★★★★★ |
| Tamaño del Equipo | 1-10 desarrolladores | 10-30 desarrolladores | 30+ desarrolladores |
| Tiempo de Despliegue | < 5 minutos | < 10 minutos | CI/CD por servicio |
| Costo de Infraestructura | $50-200/mes | $200-1000/mes | $1000+/mes |
| Escalamiento | Vertical | Horizontal a nivel de módulo | Horizontal por servicio |
| Habilidades DevOps | Básicas | Moderadas | Avanzadas |
| Mejor Para | MVP, equipos pequeños | Empresas en crecimiento | Escala empresarial |

## El Monolito Modular

Comience rápido y reduzca los costos operativos iniciales. Todo el ecosistema de SCRIPE, incluidos todos los módulos, la API unificada y el frontend de React, se compila en una única unidad de implementación altamente optimizada. El aislamiento estricto de los módulos garantiza que la base de código permanezca inmaculada incluso dentro de un monolito.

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

## Puerta de Enlace (Gateway) Distribuida

A medida que su organización crece, la topología Gateway introduce Ocelot o YARP para desacoplar el frontend de los servicios del backend. Esto proporciona terminación SSL centralizada, limitación de tasa unificada y enrutamiento de solicitudes sin alterar ninguna lógica interna del módulo.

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

## Microservicios Autónomos

Cuando los módulos individuales requieren perfiles de escalamiento distintos (ej. el módulo de Mensajería maneja millones de webhooks mientras que el módulo de RR.HH. ve poco tráfico), SCRIPE le permite desplegar Contextos Delimitados como microservicios totalmente autónomos. Cada microservicio gestiona su propio pipeline de despliegue y su propia base de datos.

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

## Arquitectura Evolutiva Sin Fricciones

La transición entre los modos de implementación es fluida. Pasar de un monolito a microservicios no requiere reescribir la lógica: simplemente reconfigure los contenedores DI, inicie un agente de mensajes (RabbitMQ/Kafka) utilizando nuestras abstracciones preconstruidas e implemente los módulos en contenedores Docker independientes.

### Step 1: 1. Creación del Contexto Delimitado (Bounded Context)

Defina límites estrictos utilizando el Diseño Guiado por el Dominio (DDD).

### Step 2: 2. Aislamiento Lógico

Establezca una separación lógica mediante el uso de APIs y las interfaces internas.

### Step 3: 3. Desacoplamiento Asíncrono

Cambie la comunicación de llamadas a funciones en memoria a buses de eventos asíncronos.

### Step 4: 4. Despliegue Físico

Despliegue contenedores físicos a través de Kubernetes u orquestadores ECS.

> [!WARNING]
> Garantía Arquitectónica

---

## See Also

- [Arquitectura de la Plataforma](../../commercial-docs/21-platform)
- [Requisitos de Sistema e Infraestructura](../../commercial-docs/21-platform)


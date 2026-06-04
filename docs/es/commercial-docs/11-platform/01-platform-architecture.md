# Arquitectura de la Plataforma

Explore la perfección estructural de la Arquitectura Limpia de SCRIPE, las canalizaciones AstraFlow mediator y los límites de módulos impenetrables diseñados para la escala empresarial masiva.

Experimente la convergencia entre una escalabilidad horizontal masiva y una organización de código prístina. La arquitectura de SCRIPE es una base de ingeniería meticulosa construida para soportar décadas de evolución empresarial.

## El Monolito Modular Evolutivo

Comience con una simplicidad operativa radical y evolucione dinámicamente hacia una profunda complejidad de microservicios sin reescribir nunca su base principal. El aislamiento absoluto de módulos de SCRIPE garantiza cero fricción a medida que escala desde un MVP rápido hasta una armada universalmente distribuida.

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

## Arquitectura Limpia Intransigente

Su lógica de negocio propietaria se encuentra en el núcleo protegido. Al aislar matemáticamente el dominio de las capas de transporte HTTP e infraestructura, garantizamos que su propiedad intelectual central permanezca perfectamente legible, agnóstica tecnológicamente y evaluable (testable) sin esfuerzo.

**Flujo de Dependencias de la Arquitectura Limpia**

```mermaid
graph LR
    pres(["Presentación"])
    app(["Aplicación"])
    domain(["Dominio"])
    infra{{"Infraestructura"}}
    pres -->|"depende de"| app
    app -->|"depende de"| domain
    infra -->|"implementa"| domain
```

## Fronteras de Módulos Impermeables

La contaminación del espacio de nombres entre módulos es físicamente imposible. SCRIPE impone una segregación de módulos definitiva mediante herramientas estrictas y validación de CI automatizada, garantizando que los equipos de desarrollo masivos operen con total autonomía y sin colisiones de fusión.

| Regla de Frontera | Aplicación | Beneficio |
| --- | --- | --- |
| Sin importaciones cruzadas entre módulos | Rutas de TypeScript + Verificación CI | Verdadero aislamiento de módulos |
| Código compartido solo en @core/ | Restricciones de importación | Gráfico de dependencias claro |
| Transversal a módulos vía URL/IDs | Navegación basada en rutas | Acoplamiento cero |
| Cada módulo tiene su propia DI | Contenedor separado por módulo | Ciclo de vida independiente |
| Eventos de dominio para cruces de módulos | Patrón de bus de eventos (Event bus) | Desacoplamiento asíncrono |

## Canalizaciones de Eventos CQRS Probadas en Batalla

Demuela los cuellos de botella de la base de datos dividiendo definitivamente las responsabilidades operativas de lectura y escritura. La canalización de peticiones AstraFlow mediator actúa como un sistema nervioso central de alta velocidad, interceptando, validando, autenticando y registrando criptográficamente de manera agresiva cada acción atómica antes de su ejecución.

**Canalización de Peticiones**

```mermaid
graph LR
    req["Petición HTTP"]
    val(["Validación"])
    cache(["Verificación de Caché"])
    audit{{"Registro de Auditoría"}}
    auth["Autorización"]
    handler(["Lógica del Manejador"])
    resp["Respuesta"]
    req --> val
    val --> cache
    cache --> audit
    audit --> auth
    auth --> handler
    handler --> resp
```

## Topologías de Despliegue Sin Fricciones

| Dominancia Monolítica | Agilidad de Puerta de Enlace (Gateway) | Supremacía de Microservicios |
| --- | --- | --- |
| ✅ Unidad desplegable única |  API Gateway + servicios backend | ✅ Cada módulo como servicio separado |
| ✅ Lo más simple de operar |  Escalamiento a nivel de módulo | ✅ Ciclos de despliegue independientes |
| ✅ Mejor para equipos < 10 devs |  Autonomía de equipo por módulo | ✅ Máxima escalabilidad horizontal |
| ✅ Costo de infraestructura más bajo |  Costo de infraestructura moderado | ✅ Independencia total del equipo |
| ✅ Ideal para MVP/fase de startup |  Ideal para organizaciones en crecimiento | ✅ Ideal para escala empresarial |

---

## See Also

- [El Stack Tecnológico Empresarial](../../commercial-docs/11-platform)
- [Arquitecturas de Despliegue](../../commercial-docs/11-platform)


# El Stack Tecnológico Empresarial

Un desglose totalmente transparente de los frameworks, bibliotecas y paquetes de código abierto exactos que ejecutan el motor principal de SCRIPE.

No reinventamos la rueda. SCRIPE actúa como el pegamento arquitectónico definitivo, integrando a la perfección los mejores frameworks modernos probados en batalla (.NET 9, Next.js 15, React 19) en una visión empresarial única y cohesiva.

## La Matriz Arquitectónica del Backend

| Tecnología | Versión | Propósito | Motivo de la Elección |
| --- | --- | --- | --- |
| .NET | 10 (LTS) | Entorno de ejecución (Runtime) y Framework | Grado empresarial, multiplataforma, alto rendimiento |
| ASP.NET Core | 10 | Framework Web API | Probado en batalla, soporte OpenAPI, canalización middleware |
| EF Core | 10 | ORM y acceso a datos | Soporte multiproveedor, migraciones, consultas LINQ |
| AstraFlow mediator | 12+ | Mediador CQRS | Separación limpia de manejadores, comportamientos de pipeline |
| FluentValidation | 11+ | Validación de peticiones | Fuertemente tipado, reglas de validación testeables |
| SignalR | 10 | WebSockets en tiempo real | Reconexión automática, hub-por-función, gestión de grupos |
| Native / Hangfire / Quartz.NET | 1.8+ | Procesamiento de trabajos en segundo plano | Panel de control, reintentos, tareas programadas, persistencia |
| Scriban | 5+ | Motor de plantillas | Compatible con Liquid, rápido, ejecución aislada (sandbox) |
| Serilog | 4+ | Registro (logging) estructurado | Múltiples destinos (sinks), enriquecimiento de contexto, niveles de log |
| Polly | 8+ | Patrones de resiliencia | Interruptor circuito, reintentos, tiempos espera (timeout), mamparo (bulkhead) |

## La Matriz Arquitectónica del Frontend

| Tecnología | Versión | Propósito | Motivo de la Elección |
| --- | --- | --- | --- |
| Next.js | 16 (App Router) | Framework de React | SSR, enrutamiento basado en archivos, middleware, streaming |
| React | 19 | Biblioteca de UI | Componentes del servidor, características concurrentes, hooks |
| TypeScript | 5.8+ | Seguridad de tipos | Detección errores en compilación, mejor exp. desarrollador (DX) |
| TanStack Query | v5 | Gestión del estado del servidor | Auto-caching, refetch en segundo plano, actualizaciones optimistas |
| Zustand | 5+ | Gestión del estado del cliente | Código repetitivo (boilerplate) mínimo, sin providers, middleware persistencia |
| React Hook Form | 7+ | Gestión de formularios | Componentes no controlados, integración con Zod |
| Zod | 3+ | Validación de esquemas | Prioriza TypeScript, esquemas de entidades de dominio |
| Recharts | 2+ | Gráficos y visualización | Nativo React, componible, responsivo |
| Framer Motion | 11+ | Animaciones | Declarativo, soporte gestos, animaciones de diseño (layout) |

## DevOps e Infraestructura de Despliegue

| Tecnología | Propósito | Alternativas Compatibles |
| --- | --- | --- |
| SQL Server | Base de datos principal | PostgreSQL, Oracle, SQLite |
| Redis | Almacenamiento en caché distribuido | Caché de respaldo (fallback) en memoria |
| Azure Blob Storage | Almacenamiento de archivos | AWS S3, MinIO, Disco Local |
| Docker | Contenedorización | Despliegue directo, IIS |
| Nginx / IIS | Proxy inverso | Traefik, Caddy |
| GitHub Actions | Canalización CI/CD | Azure DevOps, Jenkins |

## [commercial.technologyStack.multiDbTitle]

[commercial.technologyStack.multiDbContent]

| [commercial.technologyStack.tblMultiDbHeader1] | [commercial.technologyStack.tblMultiDbHeader2] | [commercial.technologyStack.tblMultiDbHeader3] |
| --- | --- | --- |
| [commercial.technologyStack.tblMultiDbR1C1] | [commercial.technologyStack.tblMultiDbR1C2] | [commercial.technologyStack.tblMultiDbR1C3] |
| [commercial.technologyStack.tblMultiDbR2C1] | [commercial.technologyStack.tblMultiDbR2C2] | [commercial.technologyStack.tblMultiDbR2C3] |
| [commercial.technologyStack.tblMultiDbR3C1] | [commercial.technologyStack.tblMultiDbR3C2] | [commercial.technologyStack.tblMultiDbR3C3] |

## Fijación (Locking) Estricta de Dependencias

| Entorno (Runtime) | Versión Mínima | Recomendada |
| --- | --- | --- |
| SDK de .NET | 10.0 | 10.0+ (Última LTS) |
| Node.js | 20.x LTS | 22.x LTS |
| npm | 10+ | 10+ (incluido con Node) |
| Docker | 24+ | Última versión estable |
| SQL Server | 2019+ | 2022 |
| PostgreSQL | 14+ | 16+ |
| Oracle | 19c+ | 21c+ |
| Redis | 7+ | 7.2+ |

> [!TIP]
> Nota de Arquitectura: SCRIPE evita deliberadamente frameworks en fase 'alfa' o de vanguardia experimental. Cada tecnología elegida tiene un respaldo corporativo masivo, asegurando soporte para los próximos 15 años.

---

## See Also

- [Arquitectura de la Plataforma](../../commercial-docs/11-platform)
- [Requisitos de Sistema e Infraestructura](../../commercial-docs/11-platform)


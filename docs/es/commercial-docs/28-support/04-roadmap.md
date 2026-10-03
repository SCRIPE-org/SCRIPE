# Hoja de Ruta de Ingeniería

Una visión general transparente de nuestras iniciativas arquitectónicas estratégicas, los próximos módulos de características y los hitos de ingeniería.

SCRIPE evoluciona continuamente. Nuestra hoja de ruta de ingeniería es pública, predecible y se centra agresivamente en la eliminación de código repetitivo (boilerplate) para equipos de desarrollo empresariales masivos.

## La Época Actual

| Módulo / Capacidad | Alcance y Patrón Arquitectónico | Estado del Lanzamiento |
| --- | --- | --- |
| Monolito Modular con Clean Architecture | Diseño Guiado por el Dominio (DDD) con límites transaccionales estrictos | Listo para Producción (v1.0) |
| Multiinquilino y Aislamiento de Datos | Estrategias de columna discriminadora y base de datos independiente | Listo para Producción (v1.0) |
| Soporte para Múltiples Motores de BD | Proveedores EF Core para PostgreSQL, SQL Server y SQLite | Listo para Producción (v1.0) |
| Control de Acceso Basado en Roles (RBAC) | Permisos granulares, roles personalizados y herencia jerárquica | Listo para Producción (v1.0) |
| Internacionalización Completa (i18n) | 7 idiomas (EN, AR, DE, ES, FR, RU, ZH) con compatibilidad nativa RTL | Listo para Producción (v1.0) |
| Registro de Auditoría y Flujo de Seguridad | Registro inmutable de solo adición con capacidades de exportación | Listo para Producción (v1.0) |
| Motor de Cumplimiento Normativo | RGPD, CCPA, inventario RAT, gestión automatizada de DSR y consentimientos | Listo para Producción (v1.0) |
| Motor de Facturación y Suscripciones | Ediciones, planes de inquilino, suscripciones de usuario y facturación | Listo para Producción (v1.0) |
| Sistema de Complementos Dinámico | Arquitectura extensible de iframe aislado con puente de tokens de acceso | Listo para Producción (v1.0) |
| Tareas Automatizadas en Segundo Plano | Descubrimiento automático agnóstico del proveedor (Native, Hangfire, Quartz) | Listo para Producción (v1.0) |

## Ingeniería Activa

| Iniciativa | Alcance Técnico | Hito Objetivo |
| --- | --- | --- |
| Entrega de Mensajes con Broker Distribuido | Integración de RabbitMQ y Kafka reemplazando el bus interno en microservicios | Q3 2026 |
| SSO Empresarial y Sincronización SCIM | Aprovisionamiento automatizado de usuarios y grupos vía Okta, Azure AD y Google | Q3 2026 |
| Pasarela de Esquema Unificado GraphQL | Capa federada GraphQL que abarca todos los módulos de contexto delimitado | Q4 2026 |

## El Próximo Horizonte

| Iniciativa Horizonte | Enfoque Arquitectónico | Entrega Prevista |
| --- | --- | --- |
| Replicación Multirregión Activo-Activo | Topologías distribuidas sin maestro con enrutamiento geográfico de inquilinos | Horizonte 2027 |
| Automatización de Flujos con Inteligencia Artificial | Agentes LLM para análisis de DSR y enrutamiento automático de soporte | Horizonte 2027 |
| SDKs Móviles Nativos | Librerías React Native y Flutter para aplicaciones móviles de marca blanca | Horizonte 2027 |
| Malla de Servicios Zero-Trust | mTLS y verificación automatizada de identidades de servicios con SPIFFE/SPIRE | Horizonte 2027 |
| Integración de Almacén de Eventos Event Sourcing | Libro mayor inmutable de alto rendimiento para reconstrucción total de estado | Horizonte 2027 |
| Verificación Descentralizada de Credenciales | Soporte W3C Verifiable Credentials para acreditaciones de entrenadores y personal | Horizonte 2027 |

## Cadencia de Lanzamiento Predecible

| Nivel de Cadencia | Alcance de Cambios | Frecuencia |
| --- | --- | --- |
| Lanzamientos de Parches (x.y.Z) | Corrección de errores, parches de seguridad, mejoras leves de interfaz y docs | Semanal / Según necesidad |
| Lanzamientos Menores (x.Y.0) | Nuevos módulos, funcionalidades compatibles y mejoras de plataforma | Mensual |
| Lanzamientos Mayores (X.0.0) | Evoluciones arquitectónicas, actualización de frameworks y cambios de esquema | Anual |

## La Visión Arquitectónica a Largo Plazo

No perseguimos tendencias. Nuestra hoja de ruta se centra exclusivamente en multiplicar el ROI de nuestros socios empresariales automatizando la complejidad arquitectónica y ampliando el catálogo de dominios empresariales preconstruidos.

### zap Generación de Módulos impulsada por Gen-AI

Genere Contextos Delimitados completos (full-stack) simplemente describiendo el dominio en lenguaje natural.

### globe Región Múltiple Activo-Activo

Arquitecturas soportadas de forma nativa para topologías de bases de datos distribuidas globalmente y sin nodos maestros (masterless).

### layers Arquitectura Dinámica de Plugins

Cargue DLLs de C# precompiladas y componentes de React en tiempo de ejecución sin reiniciar el proceso anfitrión.

> [!TIP]
> ¿Tiene un requisito crítico? Los titulares de licencias Enterprise determinan nuestras prioridades de backlog. Comuníquese con el equipo de arquitectura.

---

## See Also

- [Preguntas Frecuentes (FAQ)](../../commercial-docs/28-support)
- [¿Por qué elegir SCRIPE?](../../commercial-docs/20-why-scripe)


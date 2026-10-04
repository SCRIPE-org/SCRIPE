# Catálogo de Módulos Empresariales

Un directorio completo de los Contextos Delimitados (Bounded Contexts) empresariales preconstruidos y listos para producción incluidos dentro de la plataforma SCRIPE.

SCRIPE se envía con una biblioteca masiva de Contextos Delimitados preprobados y de grado empresarial. Desde el primer día, usted posee la madurez operativa de una aplicación SaaS de 5 años de antigüedad.

## La Fundación Central (Core)

La capa Fundacional proporciona lo absoluto no negociable: el Proveedor de Identidad, estrategias de resolución de múltiples inquilinos, abstracciones de contexto de EF Core y el despachador SCRIPE mediator centralizado. Es el lecho de roca sólido sobre el cual escala toda su aplicación.

| Módulo | Descripción | Capacidades Clave |
| --- | --- | --- |
| Identidad y Autenticación | Autenticación completa y gestión de usuarios | JWT, 2FA, gestión de sesiones, seguimiento de dispositivos, login social |
| Multitenencia | Aislamiento de inquilinos y organización jerárquica | Aislamiento a nivel de fila, inquilinos padre/hijo, ajustes por inquilino, marca blanca |
| Roles y Permisos | Control de acceso de grano fino | RBAC, restricciones a nivel de campo, categorías de permisos, clonación de roles |
| Sistema de Auditoría | Seguimiento exhaustivo de la actividad | Canalización de 4 fuentes: API, cambios de entidad, eventos de seguridad, operaciones de negocio |
| Sistema de Menús | Gestión dinámica de la navegación | Árbol autorreferenciado, anulaciones por inquilino, visibilidad basada en roles |
| Grupos de Usuarios | Asignación masiva (batch) de roles y restricciones | RBAC basado en grupos, restricciones a nivel de campo, gestión de miembros, grupos con ámbito de inquilino |
| Derechos | Control de acceso a funciones basado en ediciones y gestión de planes | Funciones, ediciones, suscripciones, sobreescrituras, aplicación de cuotas, implementaciones versionadas, alcance de revendedores |

## Comunicación y Webhooks

| Módulo | Descripción | Capacidades Clave |
| --- | --- | --- |
| Notificaciones | Notificaciones push en tiempo real | SignalR WebSockets, unión automática por inquilino, marcar leído/no leído, interfaz de campana |
| Sistema de Correo Electrónico | Canalización de correo transaccional | Envío basado en colas, plantillas Scriban, reintento con retroceso, SMTP/SendGrid |
| Webhooks | Integraciones impulsadas por eventos | Firmado HMAC-SHA256, reintento exponencial, gestión de suscripciones, catálogo de eventos |
| Plantillas de Mensajes | Renderizado de mensajes bilingües | Sintaxis Scriban, vista previa de variables, 6 plantillas integradas, entidad bilingüe |

## Datos y Auditoría

| Módulo | Descripción | Capacidades Clave |
| --- | --- | --- |
| Carga de Archivos | Manejo seguro de archivos | Canalización de procesamiento de imágenes, listo para escaneo de virus, almacenamiento con ámbito de inquilino, 4 backends |
| Descarga y Exportación | Exportación de datos y entrega de archivos | Descargas reanudables (Rango), almacenamiento en caché ETag, basado en sesiones, prevención de Path Traversal |
| Papelera de Reciclaje | Gestión de eliminación suave (soft-delete) | Restauración con dependencias, purga programada, restauración en cascada, políticas por entidad |
| Gestión de Usuarios | Operaciones administrativas de usuarios | 27 endpoints, operaciones masivas (bulk), operaciones empresariales, reglas de administración protegidas |

## Lógica de Negocio Acelerada

SCRIPE no es un cascarón vacío; es un ecosistema empresarial en funcionamiento desde el primer día. Utilice nuestros módulos de negocio existentes —como Gestión de Usuarios, Registro de Auditoría y Notificaciones— como puntos de partida inmediatos, o clónelos para construir características propietarias rápidamente.

> [!TIP]
> La capa de abstracción de bases de datos de SCRIPE admite PostgreSQL, SQL Server y SQLite de forma nativa sin cambios en el código.

### users Gestión de Identidad y Acceso (IAM)

Controle los permisos granulares basados en roles, los tiempos de vida de los JWT y las sincronizaciones de directorios.

### boxes Módulo de Seguimiento de Activos

Mapee inventarios jerárquicos complejos y rastree los cambios de estado a través de eventos de dominio estrictamente aplicados.

### bar-chart Motor de Facturación

Genere facturas en PDF, gestione localidades fiscales e intégrese con Stripe o pasarelas de pago personalizadas.

### building Módulo CRM Headless

Gestione jerarquías organizativas, relaciones con clientes y atributos personalizados con una arquitectura CRM totalmente impulsada por API.

### briefcase Módulo de Proyectos y Flujo de Trabajo

Gestione máquinas de estado complejas y flujos de trabajo de aprobación organizativa de múltiples pasos.

### book Módulo de Integración Propietario

Un entorno de pruebas (sandbox) prístino que utiliza exactamente los mismos límites de Arquitectura Limpia para albergar su lógica industrial única.

## Aislamiento Criptográfico de Módulos

Cada módulo del catálogo está estrictamente aislado. El módulo de Notificaciones no comparte ningún estado con el módulo de Gestión de Usuarios. Se comunican puramente a través de eventos asíncronos, lo que garantiza que una falla catastrófica en un dominio nunca se extienda en cascada a otro.

<!-- Add a New Module in Seconds -->
```bash
# Scaffold a complete module with SCRIPE CLI
scripe new-module --name "ProjectManagement"

# This generates:
# ├── Backend
# │   ├── Domain/       → Entities, interfaces, domain events
# │   ├── Application/  → Commands, queries, validators
# │   └── Infrastructure/ → Repos, EF config, DI
# ├── Frontend
# │   ├── domain/       → Zod schemas, repository interfaces
# │   ├── data/         → API repos, mappers, DTOs
# │   └── presentation/ → Views, ViewModels, components
# └── Auto-registered in DI and module registry
```

---

## See Also

- [Arquitectura de la Plataforma](../../commercial-docs/21-platform)
- [El Stack Tecnológico Empresarial](../../commercial-docs/21-platform)


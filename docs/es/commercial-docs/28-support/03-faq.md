# Preguntas Frecuentes (FAQ)

Preguntas frecuentes sobre SCRIPE.

Respuestas a las preguntas más frecuentes sobre la arquitectura, las licencias, el despliegue y las capacidades de SCRIPE.

## General

### ¿Qué es SCRIPE?

SCRIPE es una plataforma ERP modular de grado empresarial construida con .NET 10 y Vite + TanStack Router. Proporciona una base lista para producción con Arquitectura Limpia, multitenencia, control de acceso basado en roles, capacidades en tiempo real y un catálogo creciente de módulos comerciales, todo desde una única base de código que admite implementaciones de monolito, puerta de enlace (gateway) y microservicios.

### ¿Para quién está diseñado SCRIPE?

SCRIPE está diseñado para equipos de desarrollo y organizaciones que necesitan lanzar aplicaciones empresariales rápidamente sin sacrificar la calidad arquitectónica. Ya sea que sea una startup que busca una base escalable, una empresa de software (software house) que entrega proyectos a clientes o una empresa que moderniza sistemas heredados, SCRIPE elimina meses de código repetitivo fundacional (boilerplate) para que pueda concentrarse en la lógica de negocio.

### ¿En qué se diferencia SCRIPE de otras plataformas ERP?

A diferencia de los sistemas ERP tradicionales que lo bloquean en flujos de trabajo rígidos, SCRIPE le brinda acceso completo al código fuente con principios de Arquitectura Limpia. Obtiene un verdadero aislamiento de módulos (cada módulo puede extraerse a su propio microservicio), multitenencia incorporada con aislamiento de datos a nivel de fila, 4 proveedores de bases de datos, i18n en 7 idiomas con soporte completo RTL y características de seguridad empresarial como el modelo de seguridad de 8 capas, todo diseñado para ser extendido, no solo configurado.

### ¿Para qué industrias es adecuado SCRIPE?

SCRIPE es independiente de la industria por diseño. Su arquitectura modular le permite crear soluciones para atención médica, finanzas, manufactura, logística, educación, gobierno, comercio minorista, bienes raíces y más. La plataforma central proporciona la infraestructura común (autenticación, tenencia, auditoría, permisos), mientras que los módulos específicos del negocio se pueden agregar o crear a medida siguiendo los patrones establecidos.

### ¿Cuánto tiempo se tarda en empezar?

Puede tener SCRIPE funcionando localmente en menos de 15 minutos. Clone el repositorio, configure su conexión a la base de datos (SQL Server, Oracle, PostgreSQL o SQLite), ejecute las migraciones e inicie el servidor de desarrollo. La herramienta scripe-cli acelera aún más el desarrollo mediante la generación (scaffolding) de nuevos módulos, entidades y código repetitivo en segundos. La mayoría de los equipos son productivos durante el primer día.

## Técnico

### ¿Qué stack tecnológico utiliza SCRIPE?

El backend está construido con ASP.NET Core (.NET 10) con Entity Framework Core, SCRIPE mediator (CQRS) y FluentValidation. El frontend utiliza Vite + TanStack Router con TypeScript, TanStack Query, Zustand y un sistema de diseño personalizado construido sobre Radix UI. Las características en tiempo real están impulsadas por SignalR WebSockets, y la plataforma admite la contenedorización con Docker para el despliegue.

### ¿Puede SCRIPE escalar de monolito a microservicios?

Sí, este es un principio de diseño central. SCRIPE utiliza límites estrictos de módulos sin importaciones entre módulos. Cada módulo sigue la Arquitectura Limpia con sus propias capas de dominio, datos y presentación. Puede comenzar como un monolito por simplicidad, pasar a una topología de puerta de enlace (gateway) para separar el frontend del backend y, eventualmente, extraer módulos individuales en microservicios independientes, todo sin refactorizar su código.

### ¿Qué bases de datos son compatibles?

SCRIPE admite 3 proveedores de bases de datos a través de Entity Framework Core: SQL Server, Oracle y PostgreSQL. Cambiar de proveedor solo requiere un cambio de configuración. Además, la configuración Database.Mode controla el aislamiento de la base de datos: el modo 'Single' coloca todas las tablas de los módulos en una base de datos compartida, mientras que el modo 'Multi' (predeterminado) permite que cada módulo tenga su propia base de datos con cadenas de conexión separadas e incluso proveedores diferentes. Cada proveedor tiene su propio conjunto de migraciones, y la plataforma maneja las peculiaridades específicas del proveedor de forma transparente.

### ¿Podemos personalizar y ampliar los módulos de SCRIPE?

Absolutamente. Recibe acceso completo al código fuente, y cada módulo sigue el patrón SOLID View/ViewModel con una clara separación de preocupaciones (separation of concerns). Puede modificar los módulos existentes, extenderlos con nuevas características o crear módulos completamente nuevos utilizando la herramienta de generación de estructura scripe-cli. El principio Abierto/Cerrado (Open/Closed) garantiza que pueda ampliar el comportamiento mediante composición sin modificar el framework central.

### ¿Cómo maneja SCRIPE las migraciones de bases de datos en diferentes proveedores?

Cada proveedor de base de datos tiene su propia carpeta de migración dedicada administrada por EF Core. Al agregar o modificar entidades, genera migraciones específicas del proveedor que tienen en cuenta los tipos de datos y las restricciones de cada base de datos. La plataforma incluye utilidades de migración y la CLI puede generar migraciones para todos los proveedores configurados simultáneamente, lo que garantiza la coherencia en todos los entornos.

| Base de Datos | Estado | Notas |
| --- | --- | --- |
| Oracle | ✅ Totalmente compatible | Objetivo principal, listo para producción |
| PostgreSQL | ✅ Totalmente compatible | Proveedor completo de EF Core |
| SQL Server | ✅ Totalmente compatible | Paridad completa de características |
| MySQL | 🔄 Planificado | Solicitud de la comunidad, en hoja de ruta |
| SQLite | ⚙️ Solo Desarrollo | Para desarrollo local y pruebas |

## Licenciamiento

### ¿Qué opciones de licencia hay disponibles?

SCRIPE ofrece niveles de licencia flexibles diseñados para escalar con su organización. Las opciones incluyen una licencia Starter para equipos pequeños y proyectos individuales, una licencia Professional para empresas en crecimiento con funciones avanzadas y una licencia Enterprise con implementaciones ilimitadas, soporte prioritario y SLAs personalizados. Todas las licencias incluyen acceso completo al código fuente y el derecho a utilizar SCRIPE en producción.

### ¿Existe un modelo de precios por asiento (per-seat) o por usuario?

No. SCRIPE utiliza un modelo de licencia por proyecto, no por asiento. Esto significa que su equipo de desarrollo y los usuarios finales son ilimitados. Usted paga por el nivel de licencia en función de las características y el nivel de soporte, no por la cantidad de desarrolladores o usuarios de la aplicación. Esto hace que SCRIPE sea particularmente rentable para organizaciones con equipos grandes o recuentos altos de usuarios.

### ¿Podemos utilizar SCRIPE para varios proyectos de clientes?

Esto depende de su nivel de licencia. La licencia Starter cubre un solo proyecto, mientras que las licencias Professional y Enterprise admiten múltiples implementaciones. El nivel Enterprise proporciona implementaciones de proyectos ilimitadas, por lo que es ideal para empresas de software (software houses) y firmas de consultoría que crean soluciones para múltiples clientes. Cada despliegue se puede personalizar de forma independiente.

### ¿Existe un período de prueba o evaluación?

Sí. SCRIPE ofrece un período de evaluación de 30 días con acceso completo a las funciones, la documentación y el soporte de la comunidad de la plataforma. Durante la prueba, puede crear una prueba de concepto (PoC), explorar la arquitectura y evaluar si SCRIPE se adapta a sus requisitos técnicos. No se requiere tarjeta de crédito para iniciar la evaluación.

### ¿Cuál es la vía de actualización entre los niveles de licencia?

Puede actualizar su nivel de licencia en cualquier momento pagando la diferencia entre su nivel actual y el nuevo. Las actualizaciones son inmediatas: recibirá acceso a funciones adicionales, canales de soporte y derechos de implementación tan pronto como se procese la actualización. No hay penalizaciones ni períodos de bloqueo (lock-in). Las rebajas (downgrades) se gestionan en el momento de la renovación.

## Seguridad

### ¿Cómo maneja SCRIPE los requisitos de residencia de datos?

SCRIPE es autohospedado (self-hosted), lo que significa que usted tiene el control total sobre dónde residen sus datos. Despliegue en su propia infraestructura: en las instalaciones (on-premises), en su región de nube preferida (AWS, Azure, GCP) o en un centro de datos privado. El sistema multitenencia admite la configuración por inquilino, por lo que puede incluso alojar diferentes inquilinos en diferentes regiones para cumplir con GDPR, HIPAA o las regulaciones locales de soberanía de datos.

### ¿Qué capacidades de auditoría proporciona SCRIPE?

SCRIPE captura eventos de auditoría desde 4 fuentes: registros de solicitudes HTTP (cada llamada de API con tiempos y códigos de respuesta), seguimiento de cambios de entidades (quién cambió qué, cuándo, con instantáneas del antes/después), eventos de seguridad (intentos de inicio de sesión, cambios de contraseña, modificaciones de permisos) y registros de operaciones comerciales. Todos los datos de auditoría se pueden transmitir en tiempo real a través de SignalR, exportar a CSV/Excel y admiten políticas de retención configurables.

### ¿Es compatible SCRIPE con SSO y proveedores de identidad externos?

SCRIPE incluye un sistema de autenticación basado en JWT integrado con soporte para autenticación de dos factores (2FA), gestión de sesiones y políticas de contraseñas configurables. La arquitectura está diseñada para integrarse con proveedores de identidad externos (OAuth2, OIDC, SAML) a través de middleware de autenticación estándar de ASP.NET Core. Los clientes Enterprise también pueden integrarse con Active Directory, Azure AD u Okta para el inicio de sesión único (SSO).

## Soporte

### ¿Con qué frecuencia se actualiza SCRIPE?

SCRIPE sigue una cadencia de lanzamiento regular con actualizaciones menores cada 2 a 4 semanas y versiones mayores alineadas con los ciclos de versiones de .NET y Vite + TanStack Router. Cada versión incluye registros de cambios detallados (changelogs), guías de migración y notas de retrocompatibilidad. Los parches de seguridad se publican según sea necesario, normalmente en un plazo de 48 horas tras la divulgación de la vulnerabilidad. Los clientes de Enterprise reciben acceso anticipado a los candidatos de lanzamiento (release candidates).

### ¿Cómo maneja SCRIPE los cambios importantes (breaking changes)?

Los cambios importantes se minimizan mediante la adherencia de SCRIPE al principio Abierto/Cerrado (Open/Closed): las nuevas características se agregan mediante extensión, no mediante modificación. Cuando los cambios importantes son inevitables (como en las actualizaciones principales de frameworks), se documentan claramente con guías de migración paso a paso, scripts de migración automatizados cuando sea posible y un período de obsolescencia (deprecation) de al menos un ciclo de versión principal. Los clientes Enterprise reciben asistencia dedicada para la migración.

### ¿Podemos obtener ayuda para migrar desde un sistema existente?

Sí. Los titulares de licencias Professional y Enterprise tienen acceso a servicios de consultoría de migración. El equipo de SCRIPE puede ayudar con la planificación de la migración de datos, el mapeo de esquemas, los scripts ETL y las estrategias de transición en fases (phased cutover). Para migraciones complejas, hay soporte de ingeniería dedicado disponible para acelerar la transición y minimizar el tiempo de inactividad. Los recursos de la comunidad y las guías de migración también están disponibles para migraciones de autoservicio.

> [!TIP]
> ¿Tiene alguna pregunta que no esté cubierta aquí? Póngase en contacto con nuestro equipo en support@scripe.dev o únase a la comunidad de Discord para obtener asistencia en tiempo real.

---

## See Also

- [Guía de Despliegue Empresarial](../../commercial-docs/28-support)
- [Hoja de Ruta de Ingeniería](../../commercial-docs/28-support)


# Licenciamiento Comercial y ROI

Estructuras de licencias transparentes, predecibles y escalables diseñadas tanto para fundadores técnicos como para entidades corporativas masivas.

A diferencia de los modelos SaaS que penalizan su crecimiento con facturación por puesto (per-seat), SCRIPE proporciona previsibilidad fiscal absoluta. Está adquiriendo derechos perpetuos sobre la propiedad intelectual de la arquitectura central, lo que le permite construir y escalar infinitamente.

## Propiedad de runtime e independencia de licencia

El despacho de solicitudes del backend y la proyección de DTO están implementados con código propio de SCRIPE. Las compilaciones de producción no dependen de claves Lucky Penny ni de validación de licencia en runtime para los caminos de mediador o mapeo.

| Área | Reemplazo propiedad de SCRIPE | Efecto en producción |
| --- | --- | --- |
| Despacho de solicitudes | ScripeMediator con delegados cacheados y comportamientos ordenados | Sin riesgo de clave de licencia de mediador externo ni de política del paquete |
| Mapeo DTO | Reglas explícitas de mapeo más EncryptedIdMapper | Formas de respuesta auditables e IDs cifrados preservados |
| Scaffolding CLI | Las plantillas emiten namespaces del mediador SCRIPE y reglas de mapeo | Los módulos nuevos no reintroducen los paquetes eliminados |
| Operaciones | Sin verificaciones phone-home en estos caminos centrales | Despliegues offline, aislados y empresariales más seguros |

## Niveles Estratégicos de Despliegue

Elija el nivel exacto que se alinee con su pista de despegue actual y la escala empresarial proyectada.

| Licencia | Descripción | Incluye |
| --- | --- | --- |
| Desarrollador (Developer) | Un solo desarrollador, proyectos ilimitados | Código fuente, actualizaciones por 1 año, soporte comunitario |
| Equipo (Team) | Hasta 10 desarrolladores, una sola organización | Todo en Desarrollador + soporte prioritario por correo electrónico |
| Empresarial (Enterprise) | Desarrolladores ilimitados, organizaciones ilimitadas | Todo en Equipo + SLA personalizado, capacitación in situ |
| OEM | Redistribución como parte de su producto | Todo en Empresarial + derechos de marca blanca (white-label) |

## Comparación de Niveles de Licencia

| Característica | Desarrollador | Equipo | Empresarial | OEM |
| --- | --- | --- | --- | --- |
| Acceso al código fuente | ✓ | ✓ | ✓ | ✓ |
| Uso comercial | ✓ | ✓ | ✓ | ✓ |
| Actualizaciones y parches | 1 año | 1 año | Perpetuo | Perpetuo |
| Canales de soporte | Comunidad | Correo (24h) | Dedicado (4h) | SLA Personalizado |
| Desarrollo a medida | ✗ | ✗ | Disponible | Incluido |
| Derechos de marca blanca | ✗ | ✗ | ✗ | ✓ |
| Asistencia de despliegue | Solo Documentación | 1 sesión | Ilimitada | Ilimitada |
| Capacitación | Solo Documentación | 2 sesiones | In situ | Programa personalizado |
| Garantía de SLA | ✗ | 99.5% | 99.9% | 99.99% |
| Límite de inquilinos | 3 | Ilimitados | Ilimitados | Ilimitados |

## Propiedad Absoluta del Código

Usted no alquila SCRIPE; es suyo. Recibe el código fuente completo, no ofuscado, de TypeScript y C#. Es libre legalmente de auditar, modificar, bifurcar (fork) e incrustar el framework directamente en sus ofertas SaaS comerciales propietarias.

- Código fuente completo para el backend (.NET 10) y el frontend (Next.js 16)
- Sin ofuscación, sin bibliotecas solo compiladas
- Historial completo de Git para comprender las decisiones de diseño
- Libertad para modificar, extender y personalizar todo
- Sin comprobaciones de licencia en tiempo de ejecución ni mecanismos de 'phone-home'
- Despliegue en cualquier lugar sin dependencia de un servidor de licencias

## Entrega Arquitectónica Continua

Cada licencia incluye 12 meses completos de acceso directo a nuestro repositorio privado de GitHub. Recibe continuos refinamientos arquitectónicos, correcciones de errores semanales y actualizaciones masivas de versiones (por ejemplo, la migración a .NET 10) de forma totalmente gratuita durante este período.

| Acción | Proceso | Cronograma |
| --- | --- | --- |
| Renovación anual | Automática o manual a través del portal | 30 días antes del vencimiento |
| Mejora de nivel (Upgrade) | Crédito prorrateado aplicado | Activación inmediata |
| Añadir desarrolladores | Ajuste por puesto (per-seat) | Mismo día hábil |
| Descuento por volumen | 25+ puestos | Contacte a ventas para cotización |

## Términos Comerciales Claros

- Licencia de respaldo perpetua para la versión al vencimiento de la renovación
- Garantía de devolución de dinero de 30 días en la primera compra
- Sin dependencia de un único proveedor: usted es dueño de sus datos y personalizaciones
- Derechos de transferencia disponibles para adquisiciones de empresas
- Descuentos educativos y para organizaciones sin fines de lucro disponibles

## Diferenciación de Planes Impulsada por Derechos

El módulo de Derechos integrado de SCRIPE impulsa la diferenciación real de planes detrás de cada nivel de licencia. Las ediciones definen qué funciones incluye cada plan, las suscripciones vinculan a los inquilinos con los planes y las sobreescrituras permiten acuerdos personalizados, todo aplicado automáticamente a nivel de API.

### layers Agrupación de Funciones Basada en Ediciones

Defina planes con nombre (Básico, Pro, Enterprise) que agrupan valores de funciones booleanos, numéricos y de cadena. La edición suscrita de cada inquilino determina automáticamente su acceso a las funciones.

### refresh-cw Ciclo de Vida Completo de la Suscripción

Asigne, mejore, baje de plan, suspenda y renueve las suscripciones de los inquilinos con un seguimiento de auditoría completo. Admite pruebas, complementos y comportamiento de expiración automático.

### sliders Sobreescrituras por Inquilino

Personalice los valores de las funciones para inquilinos individuales independientemente de su plan. Perfecto para acuerdos empresariales, promociones o pruebas beta, con registros de auditoría completos.

### git-branch Control de Versiones e Implementación

Cree versiones de edición con instantáneas de funciones e impleméntelas mediante estrategias de implementación inmediata, canary o programada sin interrumpir a los inquilinos existentes.

> [!TIP]
> El módulo de Derechos se integra directamente en la pipeline de AstraFlow mediator: los comandos que implementan IRequireFeature son controlados automáticamente por los valores de las funciones resueltas del inquilino. No se necesita middleware personalizado.

> [!TIP]
> Acción Ejecutiva: Si no está seguro de qué nivel se ajusta a su hoja de ruta de 3 años, comuníquese con nuestro equipo de ingeniería de ventas para una evaluación personalizada de riesgos arquitectónicos.

---

## See Also

- [Análisis Ejecutivo de ROI y TCO](../../commercial-docs/17-pricing)
- [SLA Empresariales y Soporte](../../commercial-docs/17-pricing)


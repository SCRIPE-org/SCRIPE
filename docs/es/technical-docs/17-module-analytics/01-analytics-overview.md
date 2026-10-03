# Analítica de Ingresos e Inteligencia de Negocio

Seguimiento de MRR/ARR, análisis de cohortes, modelos de predicción de bajas y puntuación de salud de clientes.

Transforme los datos operativos de reservas y suscripciones en conclusiones estratégicas para la toma de decisiones directivas.

> [!NOTE]
> **Métricas BI sin Herramientas Externas**
> 
> Instantáneas automáticas nocturnas que generan informes precisos sin sobrecargar la base de datos de producción.

## ¿Qué es la Base de Eventos de Analítica?

Un evento métrico es un hecho inmutable con nombre, módulo de origen, entidad opcional, marca UTC y valor. Los eventos se registran en modo append-only y se agregan diariamente para lecturas ultrarrápidas.

### chart Solo Adición (Append-Only)

Hechos inmutables registrados una sola vez que nunca se modifican ni eliminan desde la interfaz.

### shield Ámbito de Inquilino Aislado

Todos los eventos e indicadores están protegidos por el filtro global de aislamiento de inquilinos.

### refresh Proyección Diaria Operativa

Los eventos se compilan automáticamente en agregados diarios para alimentar cuadros de mando sin consultas masivas.

### check Registro Idempotente Seguro

Claves de idempotencia que evitan duplicaciones en caso de reenvío accidental de eventos.

## Modelo de Datos de Eventos

Estructura que almacena identificador de inquilino, módulo emisor, fecha y valor. Las métricas diarias consolidan recuentos y sumas por fecha.

## Captura de Eventos en Proceso

Los módulos invocan IAnalyticsRecorder en su propia transacción para registrar y consolidar datos de forma atómica.

## Aislamiento Estricto de Métricas

El flujo de datos y las proyecciones están estrictamente circunscritos al inquilino correspondiente.

## Permisos y Acceso

Requiere únicamente el permiso analytics-events.view para la consulta visual de métricas e historiales.

---

## See Also

- [Gestión del Trabajo y Tareas](../../technical-docs/16-module-work-management)
- [Colaboración Intermódulos en Detalle](../../architecture/cross-module-collaboration)


# Resumen de Derechos

Un motor de derechos completo de nivel empresarial que transforma su plataforma en un producto SaaS diferenciado con ediciones, suscripciones y control de funciones por inquilino.

Deje de codificar (hardcoding) las comprobaciones de planes en su código. El módulo de Derechos de SCRIPE proporciona un motor de control de funciones (feature gating) de pila completa a nivel de API que aplica automáticamente lo que cada inquilino puede y no puede hacer, según su edición suscrita, sobreescrituras activas y contadores de cuota en tiempo real.

## ¿Por qué Derechos Integrados?

La mayoría de las plataformas SaaS añaden feature flags (indicadores de funciones) como una idea de último momento. SCRIPE integra los derechos directamente en la pipeline CQRS a través de la interfaz IRequireFeature, lo que significa que cada comando puede ser controlado automáticamente sin una sola línea de middleware personalizado.

### layers Ediciones (Planes)

Paquetes de funciones con nombre como Básico, Pro, Enterprise que definen lo que incluye cada plan.

### refresh-cw Ciclo de Vida de Suscripciones

Asigne, mejore, baje de plan, suspenda y renueve las suscripciones de los inquilinos con registros de auditoría completos.

### key Catálogo de Funciones

Tipos de funciones Booleanas, Numéricas y de Cadena (String) con valores predeterminados del sistema y extensibilidad personalizada.

### sliders Sobreescrituras por Inquilino

Personalice cualquier valor de función para inquilinos individuales: perfecto para acuerdos empresariales o accesos beta.

### bar-chart Aplicación de Cuotas

Las funciones numéricas con entidades QuotaCounter se aplican automáticamente a nivel de la pipeline.

### git-branch Versionado e Implementación

Implemente cambios en las ediciones mediante estrategias de implementación inmediata, canary o programada.

## Cómo Funciona

Cada comando de API que implementa IRequireFeature es interceptado por la pipeline FeatureCheckBehavior. El sistema resuelve los valores de las funciones efectivas del inquilino (sobreescrituras → edición → predeterminados) y permite la ejecución o devuelve una respuesta clara de 'función deshabilitada'.

**Entitlements Resolution Flow**

```mermaid
graph LR
    req["API Request"]
    pipe(["AstraFlow Mediator Pipeline"])
    check(["IRequireFeature Check"])
    resolve{{"Resolve Tenant Features"}}
    allow(["Execute ✓"])
    deny["Feature Disabled ✗"]
    req --> pipe
    pipe --> check
    check --> resolve
    resolve -->|"Allowed"| allow
    resolve -->|"Blocked"| deny
```

## Prioridad de Resolución

Cuando el sistema resuelve un valor de función para un inquilino, verifica las fuentes en estricto orden de prioridad. Gana la primera fuente que proporciona un valor.

| Prioridad | Fuente | Caso de Uso |
| --- | --- | --- |
| 1 (Más alta) | Sobreescritura del Inquilino | Acuerdos empresariales personalizados, promociones, pruebas beta |
| 2 | Suscripción Activa → Edición | Acceso a funciones estándar basado en el plan |
| 3 | Suscripciones Complementarias (Add-ons) | Paquetes de funciones opcionales comprados por separado |
| 4 (Más baja) | Valor Predeterminado de la Función | Fallback cuando no se aplica ninguna otra fuente |

## Valor Comercial

| Desafío | Sin SCRIPE | Con Derechos de SCRIPE |
| --- | --- | --- |
| Diferenciación de planes | Comprobaciones if/else hardcodeadas dispersas por todas partes | Control automático a nivel de pipeline por edición |
| Acuerdos personalizados empresariales | Implementaciones de código para cada caso especial | Sobreescrituras por inquilino vía API en segundos |
| Límites de uso | Conteo y validación manuales | Aplicación automática de QuotaCounter |
| Cambios de plan | Migraciones de bases de datos arriesgadas | Upgrade/Downgrade en tiempo real con análisis de impacto |
| Lanzamiento de funciones | Implementaciones masivas que ponen en riesgo a todos los inquilinos | Estrategias de implementación canary y programadas |

> [!TIP]
> El módulo de Derechos está completamente integrado en la pipeline de AstraFlow mediator. Los comandos que implementan IRequireFeature se controlan automáticamente: su lógica de negocio se mantiene limpia y enfocada.

---

## See Also

- [Ediciones y Planes](../../commercial-docs/19-modules/entitlements)
- [Gestión de Funciones (Features)](../../commercial-docs/19-modules/entitlements)
- [Licenciamiento Comercial y ROI](../../commercial-docs/17-pricing)


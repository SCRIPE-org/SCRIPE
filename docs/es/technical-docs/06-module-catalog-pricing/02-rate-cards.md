# Listas de Tarifas y Matrices Multidivisa

Tarificación base por hora, libros de divisas, factores estacionales y tramos de volumen.

Las listas de tarifas fijan el precio unitario estándar de pistas, sesiones de entrenamiento y alquileres.

> [!TIP]
> **Libros de Tarifas Multidivisa**
> 
> Soporte de monedas locales con conversión automática o precios fijos específicos por región.

## Arquitectura de Matriz de Tarifas

Configuración de tarifas base, recargos de fin de semana y ajustes en festivos.

## Tarifas Unitarias y Tramos

Configuración detallada por horas, medias horas y días para cada activo.

## APIs de Listas de Tarifas

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/pricing/rate-cards` | Listar tarifas activas por instalación y tipo de recurso | Bearer JWT | `pricing.ratecards.view` |
| `POST` | `/api/v1/pricing/rate-cards` | Crear nueva lista de tarifas con calendario de precios | Bearer JWT | `pricing.ratecards.create` |

---

## See Also

- [Catálogo y Motor de Precios Dinámico](../../technical-docs/06-module-catalog-pricing)
- [Reglas Dinámicas y Recargos](../../technical-docs/06-module-catalog-pricing)
- [Cotizaciones Criptográficas y Checkout](../../technical-docs/06-module-catalog-pricing)


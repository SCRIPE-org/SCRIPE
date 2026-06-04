# Catálogo de Apps

Búsqueda en el catálogo de aplicaciones, categorías, instalación y calificaciones de usuarios.

El subsistema del catálogo muestra los listados activos. Soporta la agrupación por categorías, búsqueda de texto, instalación y opiniones.

## Endpoints del Catálogo

Los endpoints del catálogo están gestionados por AppCatalogController, AppCategoryController y AppReviewController.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/marketplace/catalog` | Obtiene el catálogo activo con paginación, búsqueda y filtros | AdminOnly | `marketplace.catalog.view` |
| `GET` | `/api/v1/marketplace/catalog/{id}` | Obtiene detalles completos, precios, capturas y opiniones de la aplicación | AdminOnly | `marketplace.catalog.view` |
| `GET` | `/api/v1/marketplace/categories` | Lista categorías activas para el filtrado del catálogo | AdminOnly | `marketplace.catalog.view` |
| `POST` | `/api/v1/marketplace/catalog/{id}/install` | Inicia la instalación de la aplicación y actualización de derechos | AdminOnly | `marketplace.catalog.install` |
| `POST` | `/api/v1/marketplace/catalog/{id}/uninstall` | Inicia la desinstalación y limpieza de dependencias | AdminOnly | `marketplace.catalog.uninstall` |
| `POST` | `/api/v1/marketplace/catalog/{id}/reviews` | Añade calificación y opinión para un listado de aplicación | AdminOnly | `marketplace.reviews.create` |
| `POST` | `/api/v1/marketplace/catalog/reviews/{reviewId}/reply` | Permite a los desarrolladores responder a las opiniones | AdminOnly | `marketplace.reviews.reply` |

## Flujo de Instalación

La instalación de la aplicación sigue una secuencia de verificación de varios pasos.

### Step 1: Filtro de Derechos

El sistema verifica las ediciones de suscripción del inquilino para confirmar si se permiten integraciones personalizadas.

### Step 2: Validación de Pago

Si la aplicación es de pago, se verifica la licencia o se redirige a la sesión de pago antes de activarla.

### Step 3: Activación del Inquilino

La aplicación se marca como activa para el inquilino, activando eventos webhook para configurar el entorno.

---

## See Also

- [Resumen del Mercado](../../technical-docs/09-modules/marketplace)
- [Envíos de Apps](../../technical-docs/09-modules/marketplace)
- [Finanzas del Mercado](../../technical-docs/09-modules/marketplace)


# Envíos de Apps

Configuración del perfil del desarrollador, creación de listados y flujo de revisión.

Los desarrolladores externos pueden registrarse, configurar perfiles y enviar listados de aplicaciones para revisión.

## Endpoints de Envío

La gestión de desarrolladores y envíos está controlada por DeveloperProfileController y AppSubmissionController.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/marketplace/developers/profile` | Crea o actualiza los datos del desarrollador | AdminOnly | `marketplace.developers.profile` |
| `POST` | `/api/v1/marketplace/submissions` | Crea una nueva solicitud de aplicación y sube recursos | AdminOnly | `marketplace.listings.create` |
| `GET` | `/api/v1/marketplace/submissions` | Obtiene el historial de solicitudes del desarrollador | AdminOnly | `marketplace.listings.view` |
| `POST` | `/api/v1/marketplace/submissions/{id}/approve` | Endpoint de administrador para aprobar y publicar la aplicación | AdminOnly | `marketplace.listings.approve` |
| `POST` | `/api/v1/marketplace/submissions/{id}/reject` | Endpoint de administrador para rechazar la aplicación con comentarios | AdminOnly | `marketplace.listings.approve` |

## Ciclo de vida del Envío

Todas las solicitudes pasan por un pipeline de revisión seguro.

### Step 1: Registro de Desarrollador

El desarrollador crea un perfil, configura datos de pago y entornos de prueba.

### Step 2: Creación del Listado

El desarrollador define el nombre, descripción, precios, capturas y datos de seguridad.

### Step 3: Revisión en Sandbox

Los administradores de SCRIPE prueban la integración en un entorno sandbox seguro para validar la seguridad.

### Step 4: Publicación en el Catálogo

Tras la aprobación, el sistema publica la aplicación en el catálogo global.

---

## See Also

- [Resumen del Mercado](../../technical-docs/09-modules/marketplace)
- [Catálogo de Apps](../../technical-docs/09-modules/marketplace)
- [Finanzas del Mercado](../../technical-docs/09-modules/marketplace)


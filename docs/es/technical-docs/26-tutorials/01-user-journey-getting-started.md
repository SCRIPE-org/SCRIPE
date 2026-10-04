# Configuración del Desarrollador a Incorporación Empresarial

Guía completa desde el uso de SCRIPE CLI y herramientas de desarrollo hasta la configuración del primer inquilino y marca corporativa.

Bienvenido al viaje de desarrollo a producción de SCRIPE. Este tutorial le guía en la configuración local, inspección de OpenAPI y creación de su primer inquilino.

> [!TIP]
> **Pila de Desarrollo Empresarial**
> 
> Todos los servicios de SCRIPE cuentan con aislamiento multi-inquilino estricto, autorización zero-trust y auditoría inmutable.

## Paso 1: CLI de Desarrollador e Inicio Local

Inicialice infraestructura local con Docker, cargue datos de prueba y arranque servicios frontend y backend.

<!-- Terminal -->
```bash
# 1. Clone the repository and initialize environment configurations
git clone https://github.com/scripe/scripe.git && cd scripe

# 2. Run developer bootstrap to spin up PostgreSQL, Redis, MinIO & RabbitMQ
scripe dev init --with-infrastructure

# 3. Apply baseline database schema migrations across all modular monolith layers
scripe dev db migrate

# 4. Start frontend and backend concurrently with hot reloading
scripe dev start
```

## Paso 2: Swagger, API Playground y Herramientas CLI

Aproveche las utilidades de desarrollo que incluyen Swagger, esquemas OpenAPI y sondas de salud.

### Terminal CLI para Desarrolladores

Herramienta de línea de comandos para migraciones, datos de prueba e inspección de inquilinos.

### Code Interfaz Swagger UI

Documentación interactiva OpenAPI 3.0 para todos los endpoints REST.

### Activity Sondas de Salud

Verificaciones exhaustivas de estado para PostgreSQL, Redis y RabbitMQ.

<!-- Health Verification Probe -->
```bash
# Inspect cluster readiness and individual component health
curl -X GET http://localhost:5000/health/ready

# Response:
# {
#   "status": "Healthy",
#   "totalDuration": "00:00:00.0124",
#   "entries": {
#     "postgres": { "status": "Healthy", "duration": "00:00:00.003" },
#     "redis": { "status": "Healthy", "duration": "00:00:00.001" },
#     "rabbitmq": { "status": "Healthy", "duration": "00:00:00.002" },
#     "minio": { "status": "Healthy", "duration": "00:00:00.004" }
#   }
# }
```

## Paso 3: Primer Acceso Super-Admin y MFA

Inicie sesión con credenciales por defecto y configure la autenticación multifactor obligatoria.

> [!WARNING]
> **Requisito de Seguridad**
> 
> Las cuentas de superadministrador requieren registro TOTP antes de acceder a la configuración del inquilino.

<!-- SuperAdmin Initial Setup CLI -->
```bash
# Create or verify the root SuperAdmin identity with mandatory MFA
scripe admin create \
  --email="superadmin@scripe.internal" \
  --role="PlatformSuperAdmin" \
  --require-mfa=true
```

## Requisito Previo: Crear Ediciones Comerciales y Matriz de Funciones

Antes de aprovisionar cualquier inquilino, el módulo de Derechos requiere al menos una definición de Edición. Una Edición establece los flags de funciones contractuales, límites de cuotas y precios de facturación. Un inquilino no puede existir sin una referencia de Edición.

<!-- Create Commercial Edition (POST /api/v1/entitlements/editions) -->
```json
{
  "name": "Enterprise Athletics Tier",
  "slug": "enterprise-athletics",
  "description": "Full access to multi-campus venue operations, dynamic surge pricing, double-entry ledger, and workforce HRMS.",
  "monthlyPrice": 599.00,
  "annualPrice": 5990.00,
  "currency": "USD",
  "features": [
    { "key": "venue.operations", "isEnabled": true },
    { "key": "catalog.pricing", "isEnabled": true },
    { "key": "finance.ledger", "isEnabled": true },
    { "key": "hrms.workforce", "isEnabled": true },
    { "key": "customfields.encrypted", "isEnabled": true },
    { "key": "compliance.dsr", "isEnabled": true }
  ],
  "quotas": {
    "maxVenues": 50,
    "maxCoaches": 500,
    "maxMonthlyBookings": 50000,
    "storageGb": 500
  }
}
```

<!-- Edition Response Output (Copy editionId for Step 4) -->
```json
{
  "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "name": "Enterprise Athletics Tier",
  "slug": "enterprise-athletics",
  "status": "Active",
  "createdAt": "2026-10-03T12:00:00Z"
}
```

## Paso 4: Aprovisionar Organización e Inquilino

Cree su inquilino raíz, configure rutas slug, dominios personalizados y límites de aislamiento.

<!-- Tenant Provisioning Payload (POST /api/v1/tenancy/tenants) -->
```json
{
  "name": "Acme Athletics Worldwide",
  "identifier": "acme-athletics",
  "customDomain": "portal.acmeathletics.com",
  "editionId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "adminEmail": "director@acmeathletics.com",
  "timeZone": "America/New_York",
  "currency": "USD",
  "isolationMode": "SharedDatabaseTenantSchema"
}
```

## Paso 5: Establecimiento de la Jerarquía Organizacional de 5 Niveles

Estructure la gobernanza operativa del inquilino en Organización, Unidades de Negocio, Departamentos, Centros de Costos y Equipos mediante el módulo Organization Core.

<!-- Organization Core Topology (POST /api/v1/organization-core/topology) -->
```json
{
  "organization": {
    "name": "Acme Global Sports Corporation",
    "businessUnits": [
      {
        "name": "North American Athletics",
        "code": "BU-NA",
        "departments": [
          {
            "name": "East Coast Facilities",
            "costCenters": [
              {
                "code": "CC-NY-ARENA",
                "budgetAmount": 1500000.00,
                "teams": [
                  { "name": "Facility Maintenance Team", "leadEmail": "ops.lead@acmeathletics.com" },
                  { "name": "Coaching & Training Staff", "leadEmail": "coaching.head@acmeathletics.com" }
                ]
              }
            ]
          }
        ]
      }
    ]
  }
}
```

## Paso 6: Identidad Visual y Personalización de Inicio de Sesión

Aplique logotipos corporativos, tokens de color personalizados y publique diseños de inicio de sesión con el generador de temas integrado.

<!-- Tenant Studio Branding (PUT /api/v1/tenancy/branding) -->
```json
{
  "primaryColorHex": "#0ea5e9",
  "accentColorHex": "#f59e0b",
  "logoLightUrl": "https://assets.acmeathletics.com/brand/logo-light.svg",
  "logoDarkUrl": "https://assets.acmeathletics.com/brand/logo-dark.svg",
  "fontFamily": "Inter, system-ui, sans-serif",
  "borderRadius": "0.5rem",
  "loginLayout": "SplitPanelWithHeroImage",
  "customCssTokens": {
    "--brand-gradient": "linear-gradient(135deg, #0ea5e9 0%, #3b82f6 100%)"
  }
}
```

---

## See Also

- [Inicio Rápido](../../technical-docs/01-get-started)
- [Autenticación](../../technical-docs/03-module-identity)
- [Multitenencia (Multi-Tenancy)](../../technical-docs/03-module-identity)
- [Configuración de Plataforma Enterprise (appsettings.json)](../../technical-docs/23-infrastructure)


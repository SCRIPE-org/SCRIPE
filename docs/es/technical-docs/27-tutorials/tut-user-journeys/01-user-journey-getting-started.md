# Viaje de Primeros Pasos

Recorrido de extremo a extremo desde el clon inicial del repositorio hasta el despliegue de infraestructura multitenant y el inicio de sesión en SCRIPE Studio.

Experimente un tutorial completo para inicializar el ecosistema SCRIPE, verificar comprobaciones de salud y aprovisionar su primer inquilino.

> [!TIP]
> **Nota de inicio rápido**
> 
> Asegúrese de que Docker Desktop esté en ejecución antes de iniciar los servicios de infraestructura de desarrollo.

## Paso 1: CLI de desarrollador y arranque local de la plataforma

Clone el repositorio, inicie PostgreSQL, Redis, MinIO, RabbitMQ e inicie servidores de desarrollo.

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

## Paso 2: Exploración de Swagger, API Playground y herramientas CLI

Acceda a la documentación de Swagger, compruebe las sondas de preparación del clúster e interactúe con la suite CLI.

### Terminal CLI de SCRIPE

Herramientas potentes de línea de comandos para generación de módulos, migraciones y flujos de trabajo.

### Code Swagger y OpenAPI

Explorador interactivo de API REST que detalla endpoints, autenticación y esquemas de solicitud.

### Activity Sondas de preparación

Monitoreo en vivo del estado de disponibilidad de PostgreSQL, Redis, RabbitMQ y MinIO.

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

## Paso 3: Primer inicio de sesión de Super-Admin y configuración de seguridad

Cree o autentique la cuenta del superadministrador raíz de la plataforma con autenticación de dos factores obligatoria.

> [!WARNING]
> **Requisito de seguridad MFA**
> 
> Los roles de SuperAdmin requieren estrictamente verificación de contraseña de un solo uso (TOTP) para todas las acciones de escritura.

<!-- SuperAdmin Initial Setup CLI -->
```bash
# Create or verify the root SuperAdmin identity with mandatory MFA
scripe admin create \
  --email="superadmin@scripe.internal" \
  --role="PlatformSuperAdmin" \
  --require-mfa=true
```

## Requisito previo: Definición de ediciones y derechos

Establezca ediciones comerciales, puertas de características y cuotas de recursos mediante el módulo Entitlements.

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

## Paso 4: Aprovisionamiento multiinquilino y enlace de dominio

Aprovisione organizaciones inquilinas, asigne niveles comerciales, configure subdominios y aísle esquemas de datos.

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

## Paso 5: Jerarquía organizacional de 5 niveles

Modele unidades de negocio, sucursales regionales, departamentos, centros de costes y equipos en Organization Core.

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

## Paso 6: Personalización de marca visual y login de Studio

Personalice paletas de colores, tipografía, logotipos de la organización y diseños de paneles de autenticación.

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


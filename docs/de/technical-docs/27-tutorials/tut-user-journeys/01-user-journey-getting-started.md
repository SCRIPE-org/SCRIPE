# Erste-Schritte-Reise

Vollständige Reise vom initialen Klonen des Repositorys bis zum Hochfahren der mandantenfähigen Infrastruktur und der Anmeldung im SCRIPE Studio.

Erleben Sie eine umfassende Anleitung zum Bootstrapping des gesamten SCRIPE-Ökosystems, zur Überprüfung von Health-Checks und zur Bereitstellung Ihres ersten Mandanten.

> [!TIP]
> **Schnellstarthinweis**
> 
> Stellen Sie sicher, dass Docker Desktop ausgeführt wird, bevor Sie Entwicklerinfrastruktur-Dienste starten.

## Schritt 1: Entwickler-CLI & lokaler Plattform-Boot

Klonen Sie das Repository, starten Sie PostgreSQL, Redis, MinIO, RabbitMQ und starten Sie Entwicklungsserver.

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

## Schritt 2: Erkundung von Swagger, API-Playground & CLI-Tools

Greifen Sie auf Swagger-Dokumentation zu, überprüfen Sie Cluster-Bereitschaftstests und interagieren Sie mit der CLI-Toolsuite.

### Terminal SCRIPE CLI

Leistungsstarke Befehlszeilentools für Modulgenerierung, Migrationen und Entwickler-Workflows.

### Code Swagger & OpenAPI

Interaktiver REST-API-Explorer mit detaillierten Endpunkten, Authentifizierung und Anforderungsschemata.

### Activity Bereitschaftsproben

Echtzeit-Zustandsüberwachung von PostgreSQL, Redis, RabbitMQ und MinIO-Verfügbarkeit.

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

## Schritt 3: Super-Admin Erst-Login & Sicherheitseinrichtung

Erstellen oder authentifizieren Sie das Root-Plattform-Super-Administrator-Konto mit obligatorischer Zwei-Faktor-Authentifizierung.

> [!WARNING]
> **MFA-Sicherheitsanforderung**
> 
> Plattform-SuperAdmin-Rollen erfordern zwingend eine zeitbasierte Einmalkennwort-Verifizierung (TOTP) für alle Schreibaktionen.

<!-- SuperAdmin Initial Setup CLI -->
```bash
# Create or verify the root SuperAdmin identity with mandatory MFA
scripe admin create \
  --email="superadmin@scripe.internal" \
  --role="PlatformSuperAdmin" \
  --require-mfa=true
```

## Voraussetzung: Definition von Editionen & Berechtigungen

Legen Sie kommerzielle Editionen, Feature-Gates und Ressourcenkontingentbeschränkungen über das Entitlements-Modul fest.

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

## Schritt 4: Multi-Tenant-Bereitstellung & Domänenbindung

Stellen Sie Mandantenorganisationen bereit, weisen Sie kommerzielle Stufen zu, konfigurieren Sie Subdomains und isolieren Sie Datenschemata.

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

## Schritt 5: 5-stufige Organisationshierarchie

Modellieren Sie Geschäftseinheiten, regionale Zweigstellen, Abteilungen, Kostenstellen und Teams im Organization Core.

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

## Schritt 6: Visuelles Branding & Studio-Login-Anpassung

Passen Sie Farbpaletten, Typografie, Organisationslogos und Split-Panel-Layouts für die Authentifizierung an.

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

- [Schnellstart](../../technical-docs/01-get-started)
- [Authentifizierung](../../technical-docs/03-module-identity)
- [Mandantenfähigkeit (Multi-Tenancy)](../../technical-docs/03-module-identity)
- [Enterprise-Plattformkonfiguration (appsettings.json)](../../technical-docs/23-infrastructure)


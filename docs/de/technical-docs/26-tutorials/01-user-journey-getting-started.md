# Entwickler-Setup bis Enterprise-Onboarding

Vollständige Anleitung von der SCRIPE CLI und Entwicklertools bis zur ersten Mandantenkonfiguration und Firmen-Branding.

Willkommen zur SCRIPE Entwickler-Reise. Dieses Tutorial führt Sie durch die Einrichtung der lokalen Umgebung, OpenAPI-Inspektion und Mandantenkonfiguration.

> [!TIP]
> **Enterprise Entwickler-Stack**
> 
> Alle SCRIPE-Dienste bieten strikte Mandantentrennung, Zero-Trust-Autorisierung und unveränderliche Überwachungsprotokolle.

## Schritt 1: Entwickler-CLI & lokaler Plattform-Start

Initialisieren Sie die lokale Infrastruktur mit Docker, setzen Sie Testdaten und starten Sie Frontend- und Backend-Dienste.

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

## Schritt 2: Swagger, API-Playground & CLI-Tools

Nutzen Sie Entwickler-Dienstprogramme wie Swagger-Dokumentation, OpenAPI-Schemas und Health-Checks.

### Terminal Entwickler-CLI

Leistungsfähiges Kommandozeilen-Tool für Migrationen, Seeding und Mandanteninspektion.

### Code Swagger UI

Interaktive OpenAPI 3.0-Dokumentation für alle REST-Endpunkte.

### Activity Integritätsprüfungen

Detaillierte Liveness- und Readiness-Prüfungen für PostgreSQL, Redis und RabbitMQ.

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

## Schritt 3: Erste Super-Admin-Anmeldung & MFA

Melden Sie sich mit Standard-Anmeldedaten an und richten Sie die obligatorische Multi-Faktor-Authentifizierung ein.

> [!WARNING]
> **Sicherheitsanforderung**
> 
> Super-Admin-Konten erfordern zwingend TOTP-Authentifizierung vor dem Zugriff auf Mandanteneinstellungen.

<!-- SuperAdmin Initial Setup CLI -->
```bash
# Create or verify the root SuperAdmin identity with mandatory MFA
scripe admin create \
  --email="superadmin@scripe.internal" \
  --role="PlatformSuperAdmin" \
  --require-mfa=true
```

## Voraussetzung: Kommerzielle Editionen & Feature-Matrix erstellen

Bevor ein Mandant bereitgestellt werden kann, erfordert das Entitlements-Modul mindestens eine Editionsdefinition. Eine Edition legt die vertraglichen Feature-Flags, Quotenbeschränkungen und Abrechnungspreise fest. Ein Mandant kann ohne Editionsreferenz nicht existieren.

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

## Schritt 4: Bereitstellung von Organisation & Mandant

Erstellen Sie Ihren Root-Mandanten, konfigurieren Sie URL-Slugs, benutzerdefinierte Domains und Isolationsgrenzen.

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

## Schritt 5: Einrichtung der 5-stufigen Organisationshierarchie

Strukturieren Sie die operative Governance des Mandanten in Organisation, Geschäftsbereiche, Abteilungen, Kostenstellen und Teams mithilfe des Organization Core-Moduls.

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

Wenden Sie Unternehmenslogos und Farbtokens an und veröffentlichen Sie benutzerdefinierte Login-Seitenlayouts über den integrierten Studio Theme Builder.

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


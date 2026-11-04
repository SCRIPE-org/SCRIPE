# Parcours de Démarrage

Parcours de bout en bout depuis le clonage initial du dépôt jusqu'au démarrage de l'infrastructure multi-tenant et la connexion à SCRIPE Studio.

Découvrez un guide pas à pas complet pour démarrer l'écosystème SCRIPE, vérifier les sondes de santé et provisionner votre premier locataire.

> [!TIP]
> **Note de démarrage rapide**
> 
> Assurez-vous que Docker Desktop fonctionne avant de lancer les services d'infrastructure de développement.

## Étape 1 : CLI de développement et démarrage local

Clonez le dépôt, démarrez PostgreSQL, Redis, MinIO, RabbitMQ et lancez les serveurs de développement.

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

## Étape 2 : Découverte de Swagger, du Playground API et de la CLI

Consultez la documentation Swagger, vérifiez les sondes de préparation du cluster et utilisez les outils de la CLI.

### Terminal CLI SCRIPE

Outils puissants en ligne de commande pour la génération de modules, migrations et flux de travail.

### Code Swagger & OpenAPI

Explorateur d'API REST interactif détaillant les endpoints, l'authentification et les schémas de requête.

### Activity Sondes de préparation

Surveillance de l'état de santé en temps réel de PostgreSQL, Redis, RabbitMQ et MinIO.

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

## Étape 3 : Première connexion Super-Admin et sécurité

Créez ou authentifiez le compte super-administrateur racine avec authentification à deux facteurs obligatoire.

> [!WARNING]
> **Exigence de sécurité MFA**
> 
> Les rôles SuperAdmin nécessitent obligatoirement la validation par mot de passe à usage unique (TOTP) pour les écritures.

<!-- SuperAdmin Initial Setup CLI -->
```bash
# Create or verify the root SuperAdmin identity with mandatory MFA
scripe admin create \
  --email="superadmin@scripe.internal" \
  --role="PlatformSuperAdmin" \
  --require-mfa=true
```

## Prérequis : Définition des éditions et des droits

Définissez des éditions commerciales, restrictions de fonctionnalités et quotas via le module Entitlements.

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

## Étape 4 : Provisionnement multi-tenant et domaine personnalisé

Provisionnez des organisations locataires, attribuez des niveaux commerciaux, configurez les sous-domaines et isolez les schémas.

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

## Étape 5 : Hiérarchie organisationnelle à 5 niveaux

Modélisez unités opérationnelles, agences régionales, départements, centres de coûts et équipes dans Organization Core.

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

## Étape 6 : Personnalisation visuelle et écran de connexion Studio

Personnalisez palettes de couleurs, typographie, logos d'organisation et mises en page divisées d'authentification.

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

- [Démarrage Rapide](../../technical-docs/01-get-started)
- [Authentification](../../technical-docs/03-module-identity)
- [Multi-locataire (Multi-Tenancy)](../../technical-docs/03-module-identity)
- [Configuration de la Plateforme Entreprise (appsettings.json)](../../technical-docs/23-infrastructure)


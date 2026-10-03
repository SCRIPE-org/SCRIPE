# Configuration Développeur à l'Intégration Entreprise

Guide complet depuis l'utilisation de SCRIPE CLI et des outils dev jusqu'à la configuration du premier tenant et de la marque.

Bienvenue dans l'aventure SCRIPE du développement à la production. Ce tutoriel détaille la configuration locale, l'exploration OpenAPI et l'initialisation de votre premier tenant.

> [!TIP]
> **Stack Développeur Entreprise**
> 
> Tous les services SCRIPE intègrent nativement le multi-tenant strict, l'autorisation zero-trust et l'audit immuable.

## Étape 1 : CLI Développeur & Lancement Local

Initialisez l'infrastructure locale avec Docker, injectez les données de test et démarrez les services frontend et backend.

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

## Étape 2 : Swagger, API Playground & Outils CLI

Exploitez les outils de développement : documentation Swagger, schémas OpenAPI et sondes de santé.

### Terminal CLI Développeur

Outil en ligne de commande pour les migrations, le seeding et l'inspection des tenants.

### Code Swagger UI

Documentation interactive OpenAPI 3.0 pour l'ensemble des points d'accès REST.

### Activity Sondes de Santé

Vérifications approfondies de disponibilité pour PostgreSQL, Redis et RabbitMQ.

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

## Étape 3 : Première Connexion Super-Admin & MFA

Connectez-vous avec les identifiants par défaut et configurez l'authentification multifacteur obligatoire.

> [!WARNING]
> **Exigence de Sécurité**
> 
> Les comptes super-administrateur requièrent impérativement un enregistrement TOTP avant d'accéder aux paramètres du tenant.

<!-- SuperAdmin Initial Setup CLI -->
```bash
# Create or verify the root SuperAdmin identity with mandatory MFA
scripe admin create \
  --email="superadmin@scripe.internal" \
  --role="PlatformSuperAdmin" \
  --require-mfa=true
```

## Prérequis : Créer les Éditions Commerciales et la Matrice de Fonctionnalités

Avant d'allouer un locataire, le module Entitlements requiert au moins une définition d'Édition. Une Édition établit les fonctionnalités contractuelles, les limites de quotas et la tarification. Un locataire ne peut exister sans rattachement à une Édition.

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

## Étape 4 : Déploiement de l'Organisation & du Tenant

Créez votre tenant racine, configurez les slugs d'URL, les domaines personnalisés et les frontières d'isolation.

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

## Étape 5 : Mise en Place de la Hiérarchie Organisationnelle à 5 Niveaux

Structurez la gouvernance opérationnelle du locataire en Organisation, Unités Commerciales, Départements, Centres de Coûts et Équipes via le module Organization Core.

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

## Étape 6: Personnalisation Graphique et Studio de Connexion

Appliquez les logos de l'entreprise, les palettes de couleurs et publiez des mises en page de connexion personnalisées grâce au générateur Studio.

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


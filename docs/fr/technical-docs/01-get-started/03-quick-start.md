# Démarrage Rapide

Faites fonctionner NEXORA localement en moins de 5 minutes avec le backend, le frontend et les étapes de vérification.

Ce guide vous accompagne dans le démarrage du serveur API backend et du serveur de développement frontend, puis dans la vérification de leur bon fonctionnement.

## Démarrer le Backend

### Step 1: Restaurer les Dépendances

Restaurez tous les packages NuGet pour la solution.

```bash
cd NEXORA-Backend
dotnet restore
```

### Step 2: Appliquer les Migrations

Exécutez les migrations Entity Framework pour créer ou mettre à jour le schéma de la base de données.

<!-- Apply migrations -->
```bash
dotnet ef database update \
  -p src/Modules/Identity/Identity.Infrastructure \
  -s src/Host/API
```

### Step 3: Exécuter le Serveur API

Démarrez le serveur API backend sur https://localhost:5001.

```bash
dotnet run --project src/Host/API
```

> [!TIP]
> Le serveur API démarrera sur https://localhost:5001 par défaut. L'interface Swagger est disponible sur /swagger en mode développement.

## Démarrer le Frontend

### Step 1: Installer les Dépendances

Installez toutes les dépendances npm en utilisant pnpm pour une installation plus rapide et économe en espace disque.

```bash
cd NEXORA-Frontend
pnpm install
```

### Step 2: Configurer l'Environnement

Créez un fichier .env.local avec l'URL de l'API et le nom de l'application.

<!-- .env.local -->
```bash
# .env.local
NEXT_PUBLIC_API_URL=https://localhost:5001
NEXT_PUBLIC_APP_NAME=NEXORA
```

### Step 3: Démarrer le Serveur de Développement

Démarrez le serveur de développement Next.js sur http://localhost:3000.

```bash
pnpm dev
```

## Identifiants par Défaut

| Role | Email | Password | Permissions |
| --- | --- | --- | --- |
| Super Admin | admin@nexora.com | Admin@123 | Full system access, all modules |
| Tenant Admin | tenant@nexora.com | Tenant@123 | Scoped to tenant, manage users |
| Regular User | user@nexora.com | User@123 | Read-only, limited actions |

> [!CAUTION]
> Modifiez ces mots de passe immédiatement en production ! Les identifiants par défaut sont générés par la migration de la base de données et ne doivent être utilisés que pour le développement local.

## Vérifier l'Installation

Une fois que les deux serveurs sont en cours d'exécution, vérifiez l'installation à l'aide de ces tests.

#### Health Check

```bash
curl https://localhost:5001/health
# Expected: {"status":"Healthy","results":{...}}
```

#### Swagger

```bash
# Open in browser:
# https://localhost:5001/swagger

# All 18 controllers should appear with documented endpoints
```

#### Login Test

```bash
curl -X POST https://localhost:5001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@nexora.com","password":"Admin@123"}'

# Expected: { "accessToken": "...", "refreshToken": "..." }
```

## NEXORA CLI

L'outil NEXORA CLI (nexora-cli) fournit des commandes de scaffolding pour générer des modules, des entités, des commandes, des requêtes, etc. Il suit automatiquement les conventions d'architecture du projet.

<!-- NEXORA CLI Commands -->
```bash
# Automatically create a 3-project backend module and frontend route
nexora new-module Inventory

# Scaffold 26 full-stack files (Controllers, Handlers, ViewModels, Zod schemas, Views)
nexora new-feature Inventory Product -p "Name:string:required:max(100),Price:decimal:required,CategoryId:FK:Category:required"

# Generate EF migrations across 3 Databases (SqlServer, Oracle, PostgreSql) simultaneously
nexora db add-migration Initial -m Inventory

# Auto-detect your configured Database provider and update it
nexora db update -m Inventory

# Auto-generate TypeScript models and API clients from Swagger
nexora sync-api https://localhost:5001/swagger/v1/swagger.json -m inventory

# Build the entire platform
nexora build all
```

---

## See Also

- [Prérequis](../../technical-docs/01-get-started)
- [Structure du Projet](../../technical-docs/01-get-started)


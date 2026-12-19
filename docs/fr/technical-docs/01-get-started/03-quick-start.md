# Démarrage Rapide

Faites fonctionner SCRIPE localement en moins de 5 minutes avec le backend, le frontend et les étapes de vérification.

Ce guide vous accompagne dans le démarrage du serveur API backend et du serveur de développement frontend, puis dans la vérification de leur bon fonctionnement.

## Démarrer le Backend

### Step 1: Restaurer les Dépendances

Restaurez tous les packages NuGet pour la solution.

```bash
cd SCRIPE-Backend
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

Démarrez le serveur API backend sur https://localhost:5035.

```bash
dotnet run --project src/Host/API
```

> [!TIP]
> Le serveur API démarrera sur https://localhost:5035 par défaut. L'interface Swagger est disponible sur /swagger en mode développement.

## Démarrer le Frontend

### Step 1: Installer les Dépendances

Installez toutes les dépendances npm en utilisant pnpm pour une installation plus rapide et économe en espace disque.

```bash
cd SCRIPE-Frontend
pnpm install
```

### Step 2: Configurer l'Environnement

Créez un fichier .env.local avec l'URL de l'API et le nom de l'application.

<!-- .env.local -->
```bash
# .env.local
VITE_API_URL=http://localhost:5035/api
VITE_APP_NAME=SCRIPE
```

### Step 3: Démarrer le Serveur de Développement

Démarrez le serveur de développement Vite + TanStack Router sur http://localhost:3000.

```bash
pnpm dev
```

## Identifiants par Défaut

| Role | Email | Password | Permissions |
| --- | --- | --- | --- |
| Super Admin | admin@scripe.com | Admin@123 | Full system access, all modules |
| Tenant Admin | tenant@scripe.com | Tenant@123 | Scoped to tenant, manage users |
| Regular User | user@scripe.com | User@123 | Read-only, limited actions |

> [!CAUTION]
> Modifiez ces mots de passe immédiatement en production ! Les identifiants par défaut sont générés par la migration de la base de données et ne doivent être utilisés que pour le développement local.

## Vérifier l'Installation

Une fois que les deux serveurs sont en cours d'exécution, vérifiez l'installation à l'aide de ces tests.

#### Health Check

```bash
curl https://localhost:5035/health
# Expected: {"status":"Healthy","results":{...}}
```

#### Swagger

```bash
# Open in browser:
# https://localhost:5035/swagger

# All 18 controllers should appear with documented endpoints
```

#### Login Test

```bash
curl -X POST https://localhost:5035/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@scripe.com","password":"Admin@123"}'

# Expected: { "accessToken": "...", "refreshToken": "..." }
```

## SCRIPE CLI

L'outil SCRIPE CLI (scripe-cli) fournit des commandes de scaffolding pour générer des modules, des entités, des commandes, des requêtes, etc. Il suit automatiquement les conventions d'architecture du projet.

<!-- SCRIPE CLI Commands -->
```bash
# Automatically create a 3-project backend module and frontend route
scripe new-module Inventory

# Scaffold 26 full-stack files (Controllers, Handlers, ViewModels, Zod schemas, Views)
scripe new-feature Inventory Product -p "Name:string:required:max(100),Price:decimal:required,CategoryId:FK:Category:required"

# Generate EF migrations across 3 Databases (SqlServer, Oracle, PostgreSql) simultaneously
scripe db add-migration Initial -m Inventory

# Auto-detect your configured Database provider and update it
scripe db update -m Inventory

# Auto-generate TypeScript models and API clients from Swagger
scripe sync-api https://localhost:5035/swagger/v1/swagger.json -m inventory

# Build the entire platform
scripe build all
```

---

## See Also

- [Prérequis](../../technical-docs/01-get-started)
- [Structure du Projet](../../technical-docs/01-get-started)


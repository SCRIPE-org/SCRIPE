# L'Outil SCRIPE CLI

Générateur productif via 79 modèles de scaffolding, commandes de multi-base de données et inter-câblage automatique.

La CLI Node.js propriétaire de SCRIPE résout le problème de répétition inhérent aux architectures propres. Elle conçoit des modules full-stack complets qui traversent de React à SQL.

## Commandes de Scaffolding de Base

Les opérations pivots qui produisent le volume principal de la base de code.

### Génération de Modules : new-module

Crée des partitions logiques isolées DDD en Backend (Application, Domain, Infrastructure) et le squelette en Frontend simultanément.

<!-- New Module Command -->
```bash
$ scripe new-module <name> [options]

# Options:
# --backend-only          Generate only the backend module
# --frontend-only         Generate only the frontend module
# --entity <name>         Custom name for the first entity
# --with-no-entity        Create bare skeleton without initial CRUD entity
# --no-cache              Skip Redis cache integration on queries/commands
# --no-cleaner-bg-service Skip soft-delete cleanup background job generation
```

<!-- Generated Frontend Module Structure -->
```typescript
src/modules/{kebab-name}/
├── di.ts                           # DI container (wires all sub-modules)
├── index.ts                        # Public barrel exports
└── {sub-module-name}/
    ├── index.ts                    # Sub-module barrel
    ├── locales/                    # Sub-module-owned translations
    │   ├── {sub-module-name}.en.ts
    │   ├── {sub-module-name}.ar.ts
    │   └── index.ts
    └── src/
        ├── domain/
        │   ├── entities/{Entity}.ts
        │   └── interfaces/
        │       └── I{Entity}Repository.ts
        ├── data/
        │   ├── models/{Entity}Model.ts
        │   ├── mappers/{Entity}Mapper.ts
        │   └── repositories/{Entity}Repository.ts
        └── presentation/
            ├── viewmodels/use{Entity}ViewModel.ts
            └── views/{Entity}ListView.tsx
```

### Génération de Fonctionnalités : new-feature

Crée 26 fichiers parfaitement reliés pour des opérations CRUD (APIs, Interfaces REST, Handlers AstraFlow mediator, Zod) en utilisant un DSL.

<!-- New Feature Command -->
```bash
$ scripe new-feature <module> <entity> -p <properties> [options]

# Options:
# -p, --properties <props>  (Required) Property definitions string
# --backend-only            Generate only backend files
# --frontend-only           Generate only frontend files
# --no-controller           Skip REST controller generation
# --no-cache                Skip cache integration
# --no-cleaner-bg-service   Skip adding entity to soft-delete cleanup job

# Example: E-commerce Invoice
$ scripe new-feature Products Invoice \
  -p "Title:string:required:max(200),Amount:decimal:required:min(0),Status:enum(Draft|Sent|Paid):required"
```

### Outils de Destruction (Rollback)

Permet de revenir en arrière instantanément si vous n'êtes pas satisfait d'un module généré en nettoyant proprement les références.

<!-- Destructive Commands -->
```bash
# Remove a full module and aggressively rollback ALL auto-wiring safely
$ scripe remove-module Products --confirm

# Remove a specific feature/entity and rollback its DI and permissions
$ scripe remove-feature Products Invoice --confirm

# Auto-detect the most recent scaffolding and obliterate it
$ scripe remove-module --last --confirm
```

### Générateurs de Services d'Arrière-plan

Intègre des classes et squelettes pour la file d'attente de tches Hangfire.

<!-- Background Job Tooling -->
```bash
# Automatically generate and wire a Soft-Delete Cleanup Job (provider-agnostic)
$ scripe add-bg-service Products

$ scripe remove-bg-service Products
```

## Syntaxe DSL pour Définir les Propriétés

Via le paramètre -p, un simple format texte compile les classes C# en même temps que les validateurs React côté client.

> [!NOTE]
> Règles de Syntaxe : NomPropriété:Type[:Modificateur1][:Modificateur2]

| C# Type | TypeScript | Zod Schema | Form Input |
| --- | --- | --- | --- |
| string | string | z.string() | text |
| int | number | z.number().int() | number |
| decimal | number | z.number() | number |
| bool | boolean | z.boolean() | switch |
| datetime | Date | z.coerce.date() | date |
| guid | string | z.string().uuid() | text |

| Modifier / Special Type | Effect | Example Usage |
| --- | --- | --- |
| Foreign Key (FK) | Generates Guid mapping + selects UI | ClientId:FK:Client:required |
| Enum | Generates C# enum + TS Union | Status:enum(Draft|Paid):required:default(Draft) |
| maxLength(N) | Maximum string length constraint | Code:string:maxLength(10) |
| email | Email validation | Email:string:required:email |
| Type[] | Generates Arrays | Tags:string[]? |

## 79 Modèles Immuables (Templates)

Plutôt que d'écrire des architectures standards à la main, la CLI impose une architecture propre (Clean Architecture) pure grâce à 79 modèles Handlebars précis répartis sur 54 fichiers backend et 25 configurations frontend, garantissant ainsi la qualité.

| Backend Templates (54 Files) | Purpose |
| --- | --- |
| [Entity.cs.hbs] | Domain Object Base Class |
| [EntityCommands.cs.hbs] | AstraFlow mediator Create/Update/Delete Records |
| [CreateEntityCommandHandler.cs.hbs] | Create specific handler |
| [EntityQueries.cs.hbs] | AstraFlow mediator Query Records |
| [GetEntitiesQueryHandler.cs.hbs] | List Handler |
| [EntityController.cs.hbs] | REST API Controller |
| [DbContext.cs.hbs] | Full Database EF Core Context |
| ApplicationDI.cs.hbs / InfrastructureDI.cs.hbs | Dependency Injection Layers |
| en.json.hbs / ar.json.hbs | Localization dictionaries |

| Frontend Templates (25 Files) | Purpose |
| --- | --- |
| [di.ts.hbs] | Frontend Module DI Container |
| [page.tsx.hbs] | Next.js App Router Page wrapper |
| [Entity.ts.hbs] | Comprehensive Zod Entity Schema |
| [EntityModel.ts.hbs] | API DTO Typings |
| [EntityMapper.ts.hbs] | DTO ↔ Entity mapper logic |
| [useEntityViewModel.ts.hbs] | TanStack React Query controller payload |
| [EntityListView.tsx.hbs] | SOLID-compliant Pure UI React Component |

## Défense Automatisée en Profondeur

Les contrôleurs générés par CLI naissent sécurisés, incluant automatiquement les balises de permissions RBAC.

| Security Feature | Attribute / Tool | Effect |
| --- | --- | --- |
| Authorization | [Authorize] | Force JWT Bearer on endpoints |
| Rate Limiting | [EnableRateLimiting("per-user")] | Sliding window 100 req/min limit |
| Role Guards | [AdminOnly] | Controller level route protection |
| Granular Permissions | [PermissionRequired("...")] | Claim/Policy checks per-endpoint |
| Query Limits | Math.Min(pageSize, 100) | Guards against memory exhaustion queries |

## Cblage Automatique (Auto-Wiring)

La véritable valeur de l'outil : écrire le code est simple, l'insérer dans l'écosystème de 1000 fichiers sans erreur l'est moins. La CLI gère les enregistrements cruciaux :

- Injection directe de GUID dans les solutions .sln.
- Inscriptions à l'intérieur de Program.cs.
- Extension des chaînes de connexion dans appsettings.json.
- Création des alias DNS réseau dans docker-compose.yml.
- Création des constantes React d'autorisations (permissions.ts).
- Ancrage des routes Server-Routing dans Next.js.
- Mise à jour des mandataires proxy d'environnement.

> [!TIP]
> L'annulation d'une création récure parfaitement les cblages de manière indolore.

## Synchronisation de la Base de Données et de l'API

Commandes haut-niveau liant les couches physiques des infrastructures C# et React.

- Encapsule les exécutions complexes d'Entity Framework pour manipuler et migrer 3 dialectes SQL différents sans heurt.
- Consomme à la volée le Swagger (OpenAPI) distant et écrit les contrats de types TypeScript Zod automatiquement.

<!-- Database Migration Commands -->
```bash
# Generate migration for all 3 providers (SqlServer, Oracle, PostgreSql)
$ scripe db add-migration Initial -m CRM

# Generate migration for a specific provider only
$ scripe db add-migration Initial -m CRM -p SqlServer

# Apply migrations (auto-detects provider from appsettings.json)
$ scripe db update -m CRM

# Override provider for update
$ scripe db update -m CRM -p Oracle

# Remove last migration from all 3 providers
$ scripe db remove-migration -m CRM

# Remove last migration from a specific provider only
$ scripe db remove-migration -m CRM -p SqlServer

# Rebuild frontend schemas to mirror live Backend structure
$ scripe sync-api https://localhost:5001/swagger/v1/swagger.json -m crm
```

## Configuration Globale CLI

S'appuie sur le fichier scripe.config.json à la racine du monorepo pour découvrir les chemins cibles.

<!-- scripe.config.json -->
```json
{
  "backend": {
    "root": "./SCRIPE-Backend",
    "solutionFile": "SCRIPE-Backend.sln",
    "modulesDir": "src/Modules",
    "hostDir": "src/Host/API",
    "coreDir": "src/Core"
  },
  "frontend": {
    "root": "./SCRIPE-Frontend",
    "modulesDir": "src/modules",
    "appDir": "src/app",
    "coreDir": "src/core",
    "localesDir": "src/core/locales"
  },
  "defaults": {
    "targetFramework": "net10.0",
    "languages": ["en", "ar"]
  }
}
```

## Mutations Intelligentes des Noms

Traite une variable et la pluralise, la transforme en PascalCase, kebab-case et en constante SNAKE_CASE infailliblement.

| Variant | Example (InvoiceItem) | Usage |
| --- | --- | --- |
| name | InvoiceItem | C# classes, PascalCase structures |
| namePlural | InvoiceItems | Collections, API Controllers |
| camelName | invoiceItem | TypeScript endpoints/variables |
| camelNamePlural | invoiceItems | React Query models |
| kebabName | invoice-item | File names, URLs |
| kebabNamePlural | invoice-items | Browser Route paths |
| snakeName | invoice_item | Database columns |
| snakeNamePlural | invoice_items | Database tables |
| upperSnakeName | INVOICE_ITEM | Environment variables, constants |

### Outils Utilitaires d'Écosystème

Démarre les environnements Node.js et les projets .NET en simultané depuis une invite de commande unique.

<!-- Utility Build Trees -->
```bash
# Fast installation trees targeting specific ecosystems
$ scripe install all        # Both CLI and Frontend via npm/pnpm
$ scripe install frontend   # Only Frontend

# Fast compilation targets
$ scripe build all          # Typescript CLI -> dotnet build -> pnpm build
$ scripe build backend      # dotnet build 

# Local Server Proxies
$ scripe dev frontend       # Next.js Server
$ scripe dev backend        # Kestrel .NET Engine
```

## Référence Complète des Commandes (v4.0)

L'interface CLI SCRIPE propose 123 commandes réparties dans 10 catégories distinctes, couvrant tous les aspects du cycle de vie du développement et des opérations. Ci-dessous se trouve le tableau de référence complet.

| Category | Key Commands | Scope & Actions |
| --- | --- | --- |
| Scaffolding | new-module, new-feature, new-event, new-spec, new-validator, new-enum, new-middleware, new-hook, new-component, new-page, new-dto, new-mapper, new-repository, new-service, new-seeder, new-test, new-controller, new-job, new-integration-test, scaffold | Generate full-stack domain layers, controllers, viewmodels, database migrations, and clean architecture contracts. |
| Database | db add-migration, db update, db remove-migration, db seed, db reset, db status, db backup | Run migrations across SqlServer/Oracle/PostgreSql, seed development/production data, reset tables, or schedule backups. |
| Development | dev frontend, dev backend, dev all | Start hot-reloaded development hosts for Kestrel and Next.js concurrently. |
| Building | build backend, build frontend, build all, build cli | Compile specific parts of the modular monolith and build the CLI from source. |
| Testing | test, test backend, test frontend, e2e | Execute unit and integration tests, run coverage, or trigger Playwright E2E browser tests. |
| Code Quality | lint, format, validate-locales, arch-check | Enforce linting/formatting rules, sync translations parity, or execute deep architecture audits. |
| Docker | docker up, docker down, docker build, docker logs, docker status | Orchestrate local containerized services (Redis, RabbitMQ, Gateway). |
| Security | env init, env validate, secrets generate, audit | Scaffold environment variables, check appsettings, generate cryptography keys, and audit package vulnerabilities. |
| Diagnostics | info, doctor, list, clean | Analyze system prerequisites, inspect registered modules/routes/permissions, and prune bin/obj/cache folders. |
| Ecosystem | trace, benchmark, changelog, publish, config | Inspect OpenTelemetry logs, execute k6 load tests, generate release changelogs, and manage config options. |

---

## See Also

- [Migrations de Bases de Données d'Entreprise](../../technical-docs/07-infrastructure)
- [Outils Déterministes Survitaminés](../../commercial-docs/15-developer)


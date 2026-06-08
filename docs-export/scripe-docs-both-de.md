# SCRIPE Documentation

---

## Part I -- Technical

---

# Übersicht

Einführung in die Architektur, Funktionen und den Technologie-Stack der SCRIPE Enterprise Plattform.

SCRIPE ist eine produktionsbereite Enterprise-Plattform, die mit einer modularen Monolith-Architektur entwickelt wurde. Sie bietet alles, was Sie zum Erstellen skalierbarer Geschäftsanwendungen benötigen: Authentifizierung, Autorisierung, Mandantenfähigkeit (Multi-Tenancy), Audit-Protokollierung, Echtzeitereignisse und ein umfassendes Admin-Panel – alles sofort einsatzbereit. Die Plattform läuft als einzelne Binärdatei, die als Monolith bereitgestellt oder ohne Codeänderungen in Microservices zerlegt werden kann.

### layers Modularer Monolith

Isolierte Module mit klaren Grenzen – unabhängig entwickeln, testen und bereitstellen. Gleiche Binärdatei, flexibles Deployment.

### zap CQRS + AstraFlow mediator

Trennung von Befehlen und Abfragen mit einer 6-stufigen Pipeline: Logging, Stream-Logging, Validierung, Feature-Gating, Webhook-Dispatching und Caching.

### shield Enterprise-Sicherheit

Einheitliche richtlinienbasierte Zugriffskontrolle (PBAC), die RBAC, GBAC und ABAC vereint. Inklusive 2FA, Einschränkungen auf Feldebene, Rate Limiting, Sitzungsmanagement und unveränderlichen Audit-Trails.

### users Mandantenfähigkeit

Mandantenisolierung auf Zeilenebene mit globalen Abfragefiltern von EF Core. Mandantenspezifische Einstellungen, Branding und Datenbereiche.

### database Flexible Datenbank

Wechseln Sie zwischen SQL Server, PostgreSQL oder Oracle. Betreiben Sie alle Module in einer gemeinsamen Datenbank (Single-Modus) oder geben Sie jedem Modul eine eigene Datenbank (Multi-Modus) — gesteuert über eine einzige Konfigurationsoption.

### rocket Flexibles Deployment

Bereitstellung als Monolith, Microservices oder Hybrid über eine einzige Umgebungsvariable (MODULE_NAME).

### key Enterprise SSO & Identity Provider

Nativer OIDC/OAuth2 Identity Provider für echtes Single Sign-On in Ihrem gesamten Ökosystem. Agieren Sie als primärer IDP (wie Keycloak), der externe Client-Anwendungen nahtlos verwaltet.

## Architektur-Topologie

SCRIPE arbeitet in drei Deployment-Modi, die vollständig durch eine einzige Umgebungsvariable gesteuert werden. Dieselbe kompilierte Binärdatei kann als Monolith (alle Module), als Microservice (einzelnes Modul) oder als API-Gateway (YARP-Proxy) ausgeführt werden.

**System Architecture**

```mermaid
graph TD
    client(["Client (Next.js 16)"])
    gateway(["API Gateway (YARP)"])
    host["Host Layer — Program.cs"]
    middleware{{"29 Middleware Pipeline"}}
    controllers["18 REST Controllers"]
    cqrs(["AstraFlow mediator CQRS + 6 Behaviors"])
    domain(["Domain Layer — 15 Entities"])
    infra["Infrastructure — Multi-DB + Cache"]
    client --> gateway
    gateway --> host
    host --> middleware
    middleware --> controllers
    controllers --> cqrs
    cqrs --> domain
    domain --> infra
```

## Deployment-Modi

Die Umgebungsvariable MODULE_NAME bestimmt, welche Module beim Start geladen werden. Wenn sie leer ist, werden alle Module registriert (Monolith-Modus). Wenn ein Modulname angegeben ist, wird nur dieses Modul geladen (Microservice-Modus). Wenn sie auf 'Gateway' gesetzt ist, wird der YARP-Reverse-Proxy aktiviert.

| Environment Variable | Mode | What Loads | Use Case |
| --- | --- | --- | --- |
| (empty / unset) | Monolith | All modules register | Development, small deployments |
| MODULE_NAME=Gateway | Gateway | YARP proxy only, no modules | Microservice router |
| MODULE_NAME=Identity | Microservice | Identity module only | Independent scaling |
| MODULE_NAME=Inventory | Microservice | Inventory module only | Independent scaling |
| MODULE_NAME=Orders | Microservice | Orders module only | Independent scaling |

<!-- Program.cs — Deployment Detection -->
<!-- highlight lines: 1, 2, 3 -->
```csharp
var moduleName = Environment.GetEnvironmentVariable("MODULE_NAME") ?? "";
var isMonolith = string.IsNullOrEmpty(moduleName);
var isGateway = moduleName.Equals("Gateway", StringComparison.OrdinalIgnoreCase);

// Gate each module behind a simple check:
if (isMonolith || moduleName.Equals("Identity", StringComparison.OrdinalIgnoreCase))
{
    handlerAssemblies.Add(typeof(Identity.Application.DependencyInjection));
    builder.Services.AddIdentityModule(builder.Configuration);
}
```

## Technologie-Stack

| Layer | Technology | Version | Purpose |
| --- | --- | --- | --- |
| Backend Framework | .NET | 10 | Core runtime and SDK |
| API Style | ASP.NET Core Web API | 10 | REST controllers with Swagger |
| CQRS | AstraFlow mediator | 12+ | Command/Query separation |
| Validation | FluentValidation | 11+ | Request validation pipeline |
| ORM | Entity Framework Core | 10 | Multi-database O/R mapping |
| Caching | IMemoryCache + Redis | — | L1/L2 cache layers |
| Real-time | SignalR | 10 | WebSocket hubs for live data |
| Background Jobs | Hangfire | 1.8+ | Recurring and fire-and-forget jobs |
| Frontend Framework | Next.js | 16 (App Router) | Server/Client hybrid rendering |
| UI Library | Shadcn/ui + Radix | — | Accessible component primitives |
| State Management | TanStack Query + Zustand | v5 / v5 | Server state + client state |
| Styling | Tailwind CSS + CSS Modules | 4 | Utility-first with scoped styles |
| Localization | Custom LanguageProvider | — | 7-language RTL/LTR support |

## Reihenfolge der Service-Registrierung

Die Reihenfolge der Service-Registrierung in der Program.cs ist architektonisch von Bedeutung. Eine Änderung der Reihenfolge kann zu Laufzeitfehlern führen. Die Kerninfrastruktur muss vor den Modulen registriert werden, und AstraFlow mediator benötigt zuerst die Assembly-Marker der Module.

| Order | Registration | Size | Purpose |
| --- | --- | --- | --- |
| 1 | AddInfrastructureServices | 11KB | Serilog, API versioning, controllers, JSON options |
| 2 | AddCorsConfiguration | 5KB | Dev vs Production CORS policies |
| 3 | AddRateLimitingConfiguration | 13KB | DDoS prevention, per-IP, login rate limits |
| 4 | AddSwaggerConfiguration | 8KB | OpenAPI documentation |
| 5 | AddScripeObservability | 8KB | OpenTelemetry tracing + metrics |
| 6 | AddCoreInfrastructure | 11KB | ICurrentUser, Audit, Cache, DI container |
| 7 | AddBlobStorage | 2KB | Local / Azure / S3 / MinIO storage |
| 8 | AddIdentityModule | Module | Identity-specific services |
| 9 | AddCoreApplication | 2KB | AstraFlow mediator + Behaviors + Domain Events |
| 10 | AddHealthCheckConfiguration | 2KB | Health endpoints |
| 11 | AddBackgroundJobsConfiguration | 9KB | Hangfire + recurring jobs |
| 12 | AddSignalRConfiguration | 2KB | Real-time WebSocket hubs |
| 13 | AddGatewayConfiguration | 4KB | YARP reverse proxy (Gateway mode only) |

> [!WARNING]
> Ändern Sie NICHT die Reihenfolge der Service-Registrierungen in der Program.cs. AddCoreInfrastructure muss vor den Modulen stehen (sie hängen von ICurrentUser ab) und AddCoreApplication muss nach den Modulen stehen (AstraFlow mediator benötigt deren Assemblies).

## Umgebungsprofile

| Environment | Config File | Features |
| --- | --- | --- |
| Development |  | Swagger enabled, verbose logging, UserSecrets |
| Production | appsettings.json | HSTS, minimal logging, no Swagger |
| Oracle |  | Oracle provider configuration |
| PostgreSQL |  | PostgreSQL provider configuration |

<!-- Secrets Provider Chain (highest wins) -->
```text
Priority (highest wins):
  1. UserSecrets          (Development only)
  2. Environment Variables (prefix: SCRIPE_)
  3. appsettings.Secrets.json (optional)
  4. appsettings.json         (base)
```

> [!TIP]
> Es werden nur Umgebungsvariablen geladen, die mit SCRIPE_ beginnen. Beispielsweise überschreibt SCRIPE_ConnectionStrings__DefaultConnection den Connection String. Doppelte Unterstriche (__) repräsentieren Verschachtelungen in der JSON-Konfiguration.

---

## See Also

- [Voraussetzungen](../../technical-docs/01-get-started)
- [Schnellstart](../../technical-docs/01-get-started)
- [Architektur-Übersicht](../../technical-docs/02-architecture)



---

# Voraussetzungen

Erforderliche Tools, Datenbank-Setup und Umgebungskonfiguration für die Entwicklung.

Bevor Sie mit der Entwicklung von SCRIPE beginnen, stellen Sie sicher, dass auf Ihrem Entwicklungsrechner die erforderlichen Tools installiert sind. Diese Seite behandelt genaue Versionsanforderungen, Datenbankunterstützung, Schritt-für-Schritt-Einrichtung und den Docker-Schnellstart.

## Erforderliche Tools

| Tool | Minimum Version | Recommended | Purpose |
| --- | --- | --- | --- |
| .NET SDK | 10.0 | 10.0.x (latest) | Backend compilation and runtime |
| Node.js | 20 LTS | 22 LTS | Frontend build tooling |
| pnpm | 9.0 | 9.x (latest) | Fast, disk-efficient package manager |
| Git | 2.40 | 2.45+ | Version control |
| Docker | 24.0 | 27.x | Containerized development (optional) |
| Visual Studio / Rider | 2025 | Latest | Backend IDE |
| VS Code | 1.90+ | Latest | Frontend IDE |

## Datenbankunterstützung

SCRIPE unterstützt standardmäßig drei Datenbankanbieter: SQL Server, PostgreSQL und Oracle. Der Anbieter wird über Database.Provider in der appsettings.json konfiguriert. Zusätzlich steuert die Einstellung Database.Mode die Datenbankisolierung: 'Single' legt alle Modultabellen in eine gemeinsame Datenbank, während 'Multi' (Standard) jedem Modul eine eigene Datenbank mit separaten Verbindungszeichenfolgen ermöglicht.

| Database | Version | Connection String Key | EF Provider |
| --- | --- | --- | --- |
| SQL Server | 2019+ | DefaultConnection |  |
| PostgreSQL | 14+ | DefaultConnection |  |
| Oracle | 19c+ | DefaultConnection | Oracle.EntityFrameworkCore |
| SQLite | 3.x | DefaultConnection |  |

> [!TIP]
> Für die lokale Entwicklung ist SQL Server mit Docker das schnellste Setup. Verwenden Sie die untenstehende Docker Compose-Datei, um SQL Server und Redis in Sekundenschnelle zu starten.

## Umgebung einrichten

### Step 1: Tool-Versionen überprüfen

Stellen Sie sicher, dass alle erforderlichen Tools installiert sind und die Mindestversionsanforderungen erfüllen.

<!-- Verify installations -->
```bash
dotnet --version
node --version
pnpm --version
```

### Step 2: Repository klonen

Klonen Sie das Monorepo mit Git-Submodulen für Backend und Frontend.

<!-- Clone with submodules -->
```bash
git clone https://github.com/seifmoustafa/SCRIPE.git
cd SCRIPE
git submodule update --init --recursive
```

### Step 3: Connection String konfigurieren

Aktualisieren Sie den Datenbank-Connection-String, damit er auf Ihre lokale Datenbankinstanz verweist.

<!-- appsettings.Development.json -->
```json
// appsettings.Development.json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=SCRIPE;Trusted_Connection=true;TrustServerCertificate=true;"
  },
  "DatabaseProvider": "SqlServer"
}
```

### Step 4: Backend-Setup

Stellen Sie die NuGet-Pakete wieder her und wenden Sie Entity Framework-Migrationen an, um das Datenbankschema zu erstellen.

<!-- Backend setup -->
```bash
cd SCRIPE-Backend
dotnet restore
dotnet ef database update -p src/Modules/Identity/Identity.Infrastructure -s src/Host/API
```

### Step 5: Frontend-Setup

Installieren Sie die npm-Abhängigkeiten und erstellen Sie Ihre lokale Umgebungskonfigurationsdatei.

<!-- Frontend setup -->
```bash
cd SCRIPE-Frontend
pnpm install
cp .env.example .env.local
```

## Docker Schnellstart

<!-- docker-compose.yml (development) -->
```yaml
version: '3.8'
services:
  scripe-db:
    image: mcr.microsoft.com/mssql/server:2022-latest
    environment:
      ACCEPT_EULA: "Y"
      SA_PASSWORD: "YourStrong@Passw0rd"
    ports:
      - "1433:1433"
    volumes:
      - scripe-data:/var/opt/mssql

  scripe-redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  scripe-api:
    build:
      context: ./SCRIPE-Backend
      dockerfile: Dockerfile
    environment:
      ConnectionStrings__DefaultConnection: "Server=scripe-db;Database=SCRIPE;User=sa;Password=YourStrong@Passw0rd;TrustServerCertificate=true"
      DatabaseProvider: "SqlServer"
    ports:
      - "5000:5000"
    depends_on:
      - scripe-db
      - scripe-redis

volumes:
  scripe-data:
```

> [!NOTE]
> Die obige Docker Compose-Datei richtet SQL Server 2022 und Redis 7 für die lokale Entwicklung ein. Der Service scripe-api wird aus dem Backend-Dockerfile erstellt und verbindet sich automatisch mit beiden Diensten.

---

## See Also

- [Übersicht](../../technical-docs/01-get-started)
- [Schnellstart](../../technical-docs/01-get-started)



---

# Schnellstart

Bringen Sie SCRIPE in unter 5 Minuten lokal zum Laufen – mit Backend, Frontend und Überprüfungsschritten.

Dieser Leitfaden führt Sie durch das Starten des Backend-API-Servers und des Frontend-Entwicklungsservers und überprüft anschließend, ob alles mit Health-Checks und API-Tests funktioniert.

## Backend starten

### Step 1: Abhängigkeiten wiederherstellen

Stellen Sie alle NuGet-Pakete für die Solution wieder her.

```bash
cd SCRIPE-Backend
dotnet restore
```

### Step 2: Migrationen anwenden

Führen Sie Entity Framework-Migrationen aus, um das Datenbankschema zu erstellen oder zu aktualisieren.

<!-- Apply migrations -->
```bash
dotnet ef database update \
  -p src/Modules/Identity/Identity.Infrastructure \
  -s src/Host/API
```

### Step 3: API-Server ausführen

Starten Sie den Backend-API-Server auf https://localhost:5001.

```bash
dotnet run --project src/Host/API
```

> [!TIP]
> Der API-Server startet standardmäßig auf https://localhost:5001. Die Swagger-UI ist im Entwicklungsmodus unter /swagger verfügbar.

## Frontend starten

### Step 1: Abhängigkeiten installieren

Installieren Sie alle npm-Abhängigkeiten mit pnpm für eine schnellere, speichereffizientere Installation.

```bash
cd SCRIPE-Frontend
pnpm install
```

### Step 2: Umgebung konfigurieren

Erstellen Sie eine .env.local-Datei mit der API-URL und dem App-Namen.

<!-- .env.local -->
```bash
# .env.local
NEXT_PUBLIC_API_URL=https://localhost:5001
NEXT_PUBLIC_APP_NAME=SCRIPE
```

### Step 3: Dev-Server starten

Starten Sie den Next.js-Entwicklungsserver auf http://localhost:3000.

```bash
pnpm dev
```

## Standard-Zugangsdaten

| Role | Email | Password | Permissions |
| --- | --- | --- | --- |
| Super Admin | admin@scripe.org | P@ssw0rd | Full system access, all modules |
| Tenant Admin | tenant@scripe.org | Tenant@123 | Scoped to tenant, manage users |
| Regular User | user@scripe.org | User@123 | Read-only, limited actions |

> [!CAUTION]
> Ändern Sie diese Passwörter in der Produktion sofort! Die Standard-Zugangsdaten werden durch die Datenbankmigration erstellt und sollten nur für die lokale Entwicklung verwendet werden.

## Installation überprüfen

Sobald beide Server laufen, überprüfen Sie die Installation mit diesen Tests.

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
  -d '{"email":"admin@scripe.org","password":"P@ssw0rd"}'

# Expected: { "accessToken": "...", "refreshToken": "..." }
```

## SCRIPE CLI

Die SCRIPE CLI (scripe-cli) bietet Scaffolding-Befehle, um Module, Entitäten, Befehle, Abfragen und mehr zu generieren. Sie folgt automatisch den Architekturkonventionen des Projekts.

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
scripe sync-api https://localhost:5001/swagger/v1/swagger.json -m inventory

# Build the entire platform
scripe build all
```

---

## See Also

- [Voraussetzungen](../../technical-docs/01-get-started)
- [Projektstruktur](../../technical-docs/01-get-started)



---

# Projektstruktur

Vollständiges Verzeichnislayout des SCRIPE-Monorepos – Root, Backend, Frontend und Modul-Aufbau.

SCRIPE ist als Git-Submodul-Monorepo organisiert und besteht aus drei Hauptteilen: dem Root-Repository, dem Backend-Submodul und dem Frontend-Submodul. Das Verständnis dieser Struktur ist entscheidend für die Navigation durch den Code.

## Root Monorepo

<!-- SCRIPE/ (Root Monorepo) -->
```text
SCRIPE/
├── SCRIPE-Backend/          # .NET 10 Backend (Git Submodule)
├── SCRIPE-Frontend/         # Next.js 16 Frontend (Git Submodule)
├── tools/scripe-cli/        # CLI scaffolding tool
├── docs/                    # Technical documentation (67 files)
├── docs-commercial/         # Commercial documentation (25 files)
├── .gitmodules              # Submodule configuration
└── README.md                # Root README
```

## Backend-Struktur

<!-- SCRIPE-Backend/ Structure -->
```text
SCRIPE-Backend/
├── src/
│   ├── Host/
│   │   └── API/
│   │       ├── Program.cs              # 30 lines — Entry point & extension wiring
│   │       ├── Controllers/            # 18 REST controllers
│   │       ├── Extensions/             # Middleware, CORS, YARP
│   │       └── Middleware/             # Request logging, audit
│   │
│   ├── Core/
│   │   ├── Core.Application/           # AstraFlow mediator, Behaviors, CQRS
│   │   ├── Core.Domain/                # Base entities, Result<T>
│   │   └── Core.Infrastructure/        # DI, Caching, Events, Blob
│   │
│   └── Modules/
│       └── Identity/
│           ├── Identity.Domain/         # 15 entities, Zod-like specs
│           ├── Identity.Application/    # Commands, Queries, DTOs
│           └── Identity.Infrastructure/ # EF DbContext, Repos
│
├── tests/
│   ├── Unit/                           # xUnit unit tests
│   ├── Integration/                    # API integration tests
│   └── Architecture/                   # ArchTest conventions
│
└── docs/                               # Backend-specific docs
```

## Frontend-Struktur

<!-- SCRIPE-Frontend/ Structure -->
```text
SCRIPE-Frontend/
├── src/
│   ├── app/                            # Next.js App Router (connectors only)
│   │   ├── (auth)/                     # Auth pages (login, register)
│   │   ├── (modules)/                  # Module pages (admin, docs, etc.)
│   │   └── layout.tsx                  # Root layout with providers
│   │
│   ├── core/                           # Shared infrastructure
│   │   ├── ui/                         # Shadcn components (Button, Input, etc.)
│   │   ├── providers/                  # LanguageProvider, MainProvider
│   │   ├── store/                      # Zustand stores (Auth, UI, Toast)
│   │   ├── network/                    # API client, interceptors
│   │   ├── locales/                    # i18n dictionaries (7 languages)
│   │   └── common/                     # Result<T>, errors, constants
│   │
│   └── modules/                        # Feature modules (isolated)
│       ├── auth/                       # Authentication module
│       ├── admin/                      # Admin panel + sub-modules
│       │   ├── dashboard/              # Dashboard stats
│       │   ├── user-management/        # User CRUD
│       │   ├── role-management/        # Role + permissions
│       │   └── tenant-management/      # Multi-tenant admin
│       ├── home/                       # Home/landing page
│       └── docs/                       # Documentation portal (this)
│
└── public/                             # Static assets
```

## Anatomie eines Moduls

Jedes Frontend-Modul folgt einer identischen Struktur. Diese Konsistenz macht es einfach, in jedem Modul zu navigieren, sobald man eines verstanden hat. Jede Ebene hat strenge Zuständigkeiten und Importregeln.

| Directory | Layer | Contents | Imports Allowed |
| --- | --- | --- | --- |
| domain/entities/ | Domain | Zod schemas, business rules | External packages only |
| domain/interfaces/ | Domain | Repository contracts | Domain entities |
| data/models/ | Data | API DTOs (raw API shapes) | @core/network |
| data/mappers/ | Data | DTO ↔ Entity mapping | Domain + Data models |
| data/repositories/ | Data | Interface implementations | @core/network, mappers |
| presentation/viewmodels/ | Presentation | React hooks with logic | Domain interfaces, TanStack Query |
| presentation/views/ | Presentation | Pure UI (<60 lines) | ViewModels, components |
| presentation/components/ | Presentation | Reusable section UI | @core/ui, own module only |
| di.ts | Root | DI container for module | Repositories, services |
| index.ts | Root | Public API exports | Views, entities |

| Erlaubte Importe | Verbotene Importe |
| --- | --- |
| ✅ @core/* — Shared infrastructure | ❌ @modules/{other}/* — NEVER import from other modules |
| ✅ @modules/{self}/* — Own module files | ❌ ../../modules/{other}/ — Relative paths to other modules |
| ✅ External npm packages | ❌ Embedding other module entities directly |

> [!WARNING]
> Modulgrenzen sind absolut verpflichtend. Module DÜRFEN NICHT voneinander importieren. Wenn Code geteilt werden muss, muss er nach @core/ verschoben werden. Modulübergreifende Daten werden nur über Routenparameter (URL) oder gemeinsame IDs übergeben.

---

## See Also

- [Übersicht](../../technical-docs/01-get-started)
- [Modul-System](../../technical-docs/02-architecture)



---

# Architektur-Übersicht

Clean-Architecture-Schichten, Backend-Pipeline, Frontend-SOLID-Fluss und Modulgrenzen.

SCRIPE folgt einer strikten Clean Architecture mit vier Schichten: Presentation, Application, Domain und Infrastructure. Die Dependency Rule stellt sicher, dass innere Schichten nie von äußeren abhängen. Dieses Muster gilt konsistent für Backend und Frontend.

## Clean Architecture Schichten

**Clean Architecture Layers**

```mermaid
graph TD
    presentation(["Presentation Layer — Next.js Views + ViewModels"])
    application(["Application Layer — CQRS Commands/Queries + Behaviors"])
    domain{{"Domain Layer — Entities + Interfaces + Specifications"}}
    infrastructure["Infrastructure Layer — EF Core + Repos + External Services"]
    presentation -->|"Depends on"| application
    application -->|"Depends on"| domain
    infrastructure -->|"Implements"| domain
```

| Layer | Responsibility | Key Technologies | Dependency Rule |
| --- | --- | --- | --- |
| Presentation | UI rendering, user interaction, routing | Next.js 16, React, Shadcn/ui | → Application only |
| Application | Use cases, orchestration, validation | AstraFlow mediator, FluentValidation, explicit DTO mapping | → Domain only |
| Domain | Business rules, entities, interfaces | Pure C# / TypeScript, no dependencies | → Nothing (innermost) |
| Infrastructure | Data access, external APIs, caching | EF Core, Redis, SignalR, Hangfire | → Domain (implements interfaces) |

## Backend-Architektur

Das Backend folgt einer Request-Pipeline-Architektur, bei der jede HTTP-Anfrage durch Middleware, Controller, AstraFlow mediator-Verhaltensweisen (Behaviors) und schließlich den CQRS-Handler fließt. Dies gewährleistet konsistente Validierung, Auditierung und Fehlerbehandlung.

**Backend Request Pipeline**

```mermaid
graph LR
    request["HTTP Request"]
    middleware(["Middleware Stack"])
    controller(["Controller"])
    astraflow(["AstraFlow mediator Send"])
    validation{{"Validation"}}
    audit(["Audit Behavior"])
    handler(["CQRS Handler"])
    response(["Result<T>"])
    request --> middleware
    middleware --> controller
    controller --> astraflow
    astraflow --> validation
    validation --> audit
    audit --> handler
    handler --> response
```

## Frontend-Architektur

Das Frontend verwendet ein SOLID View/ViewModel-Muster, bei dem Views reine Benutzeroberflächen sind (kein State, keine Logik) und ViewModels die gesamte Geschäftslogik enthalten. Das Connector-Muster trennt das Next.js-Routing (Server Components) von der Anwendungslogik (Client Components).

**Frontend SOLID Architecture**

```mermaid
graph LR
    page["page.tsx (Connector)"]
    view(["View (Pure UI)"])
    vm(["ViewModel (Logic)"])
    repo{{"Repository"}}
    api["API Service"]
    page -->|"renders"| view
    view -->|"uses hook"| vm
    vm -->|"calls"| repo
    repo -->|"fetches"| api
```

## Modulgrenzen

Module sind isolierte Inseln. Sie können nicht voneinander importieren. Dies ermöglicht unabhängige Entwicklung, isolierte Fehler und die Möglichkeit, Module in separate Repositories auszulagern.

| Mit Modulgrenzen | Ohne Modulgrenzen |
| --- | --- |
| ✅ Clear dependency graph | ❌ Spaghetti imports across modules |
| ✅ Isolated failures — one module crash doesn't affect others | ❌ Breaking one module breaks all |
| ✅ Easy extraction to separate repository or microservice | ❌ Cannot extract to separate repo |
| ✅ Team autonomy — parallel development | ❌ Merge conflicts everywhere |
| ✅ Incremental builds and tests | ❌ Full rebuild on any change |

## Modulübergreifende Kommunikation

| Pattern | When to Use | Example |
| --- | --- | --- |
| URL Navigation | Module A links to Module B's page | Link href={`/vendor/${vendorId}`} |
| Shared IDs Only | Store reference ID without embedding entity | assignedVendorId: z.string().uuid() |
| Core Event Bus | React to events across modules (future) | eventBus.emit('employee:created', data) |
| Core Shared Kernel | Reusable utilities needed by many modules | Move to @core/ namespace |

> [!NOTE]
> Das Event-Bus-Muster ist für zukünftige Releases geplant. Derzeit kommunizieren Module ausschließlich über URL-Navigation und gemeinsame IDs.

---

## See Also

- [Backend-Architektur](../../technical-docs/02-architecture)
- [Frontend-Architektur](../../technical-docs/02-architecture)
- [Modul-System](../../technical-docs/02-architecture)



---

# Backend-Architektur

Anatomie der Program.cs, Middleware-Pipeline, DI-Service-Map, Modulregistrierungsmuster und Controller-Katalog.

Das SCRIPE-Backend ist ein .NET 10 Modular Monolith mit 30 Zeilen in der Program.cs, die die Startup-Konfiguration an dedizierte Erweiterungen delegieren. Diese Seite zerlegt jede Schicht der Backend-Architektur.

## Anatomie der Program.cs

Die Program.cs ist der Einstiegspunkt und das Verdrahtungszentrum der Anwendung. Sie erkennt den Deployment-Modus, registriert Services in einer bestimmten Reihenfolge und baut die Middleware-Pipeline auf. Die Datei folgt einer klaren 5-Abschnitts-Struktur.

<!-- Program.cs — Simplified Architecture (30 lines) -->
<!-- highlight lines: 4, 5, 6, 17, 18, 19, 20 -->
```csharp
var builder = WebApplication.CreateBuilder(args);

// ─── 1. Environment Detection ───────────────────────────
var moduleName = Environment.GetEnvironmentVariable("MODULE_NAME") ?? "";
var isMonolith = string.IsNullOrEmpty(moduleName);
var isGateway = moduleName.Equals("Gateway", StringComparison.OrdinalIgnoreCase);

// ─── 2. Core Infrastructure (must come first) ───────────
builder.Services.AddInfrastructureServices(builder.Configuration);
builder.Services.AddCorsConfiguration(builder.Configuration);
builder.Services.AddRateLimitingConfiguration();
builder.Services.AddCoreInfrastructure(builder.Configuration);

// ─── 3. Module Registration (guarded by mode) ───────────
var handlerAssemblies = new List<Assembly>();
if (isMonolith || moduleName == "Identity")
{
    handlerAssemblies.Add(typeof(Identity.Application.DependencyInjection));
    builder.Services.AddIdentityModule(builder.Configuration);
}

// ─── 4. Application Layer (needs module assemblies) ─────
builder.Services.AddCoreApplication(handlerAssemblies);

// ─── 5. Build & Configure Pipeline ─────────────────────
var app = builder.Build();
app.UseMiddleware<RequestLoggingMiddleware>();
app.UseMiddleware<AuditableMiddleware>();
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.Run();
```

## Middleware-Pipeline

Die Middleware-Pipeline verarbeitet jede HTTP-Anfrage in einer bestimmten Reihenfolge. Jede Middleware kann die Pipeline kurzschließen (z. B. Rate Limiter gibt 429 zurück, Auth gibt 401 zurück). Die Reihenfolge ist entscheidend – Änderungen können die Sicherheit beeinträchtigen.

**Middleware Pipeline (Order Matters)**

```mermaid
graph TD
    cors["1. CORS"]
    hsts["2. HSTS (Production)"]
    exception["3. Exception Handler"]
    ratelimit{{"4. Rate Limiter"}}
    reqlog(["5. Request Logging"])
    static["6. Static Files"]
    auth(["7. Authentication"])
    authz(["8. Authorization"])
    caching(["9. Response Caching"])
    compress(["10. Compression (Brotli+Gzip)"])
    cors --> hsts
    hsts --> exception
    exception --> ratelimit
    ratelimit --> reqlog
    reqlog --> static
    static --> auth
    auth --> authz
    authz --> caching
    caching --> compress
```

## DI Service Map

Die folgende Tabelle zeigt alle wichtigen Service-Schnittstellen, ihre Implementierungen, Lebensdauern und wo sie registriert sind. Das Verständnis dieser Map ist für das Debugging und die Erweiterung des Systems unerlässlich.

| Service Interface | Implementation | Lifetime | Registered In |
| --- | --- | --- | --- |
| ICurrentUser | CurrentUser | Scoped | CoreInfrastructure |
| IApiService | ApiService | Scoped | CoreInfrastructure |
| IAuditService | AuditService | Scoped | CoreInfrastructure |
| ICacheService | MemoryCacheService / RedisCacheService | Singleton | CoreInfrastructure |
| IEmailService | SmtpEmailService | Scoped | CoreInfrastructure |
| IBlobStorageService | LocalBlobStorage / AzureBlobStorage | Singleton | BlobStorage |
| IAdminRepository | AdminRepository | Scoped | IdentityModule |
| IUserRepository | UserRepository | Scoped | IdentityModule |
| IRoleRepository | RoleRepository | Scoped | IdentityModule |
| ITenantRepository | TenantRepository | Scoped | IdentityModule |
| IMenuRepository | MenuRepository | Scoped | IdentityModule |

## Modul-Registrierungsmuster

Jedes neue Modul folgt dem gleichen DI-Registrierungsmuster. Die Erweiterungsmethode AddXxxModule() registriert den DbContext des Moduls, Repositories, Services und den Modul-Registrierungsmarker.

<!-- Identity Module — DependencyInjection.cs Pattern -->
<!-- highlight lines: 8, 27, 28, 29, 37 -->
```csharp
public static class DependencyInjection
{
    public static IServiceCollection AddIdentityModule(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        // 1. DbContext registration (multi-provider)
        services.AddDbContext<IdentityDbContext>(options =>
        {
            var provider = configuration["DatabaseProvider"];
            switch (provider)
            {
                case "SqlServer":
                    options.UseSqlServer(connectionString);
                    break;
                case "PostgreSQL":
                    options.UseNpgsql(connectionString);
                    break;
                case "Oracle":
                    options.UseOracle(connectionString);
                    break;
            }
        });

        // 2. Repository registrations
        services.AddScoped<IAdminRepository, AdminRepository>();
        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<IRoleRepository, RoleRepository>();

        // 3. Module-specific services
        services.AddScoped<IPermissionService, PermissionService>();
        services.AddScoped<IJwtService, JwtService>();

        // 4. Module registration (for runtime introspection)
        services.AddSingleton<IModuleRegistration, IdentityModuleRegistration>();

        return services;
    }
}
```

## Controller

| Controller | Base Route | Endpoints | Auth Required |
| --- | --- | --- | --- |
| AuthController | /api/v1/auth | Login, Refresh, Logout, Verify2FA | Partial |
| AdminController | /api/v1/admin | CRUD + Block + Impersonate | Yes |
| UserController | /api/v1/users | CRUD + Profile + Avatar | Yes |
| RoleController | /api/v1/roles | CRUD + Assign Permissions | Yes |
| TenantController | /api/v1/tenants | CRUD + Settings + Logo | Yes |
| PermissionController | /api/v1/permissions | List + Categories + Assign | Yes |
| MenuController | /api/v1/menus | CRUD + Reorder + Tree | Yes |
| AuditController | /api/v1/audit | Search + Export + Stream | Yes |
| DashboardController | /api/v1/dashboard | Stats + Charts + Feed | Yes |
| FileController | /api/v1/files | Upload + Download + Delete | Yes |
| RecycleBinController | /api/v1/recycle-bin | List + Restore + Purge | Yes |
| NotificationController | /api/v1/notifications | List + Read + Settings | Yes |
| SettingsController | /api/v1/settings | Get + Update + Reset | Yes |
| HealthController | /health | Liveness + Readiness | No |

> [!TIP]
> Alle Controller erben von einem Basis-ApiController, der eine standardisierte Result<T>-Antwortzuordnung bietet. Controller sollten schlank sein – sie validieren nur das Request-Modell und delegieren an AstraFlow mediator.

---

## See Also

- [Architektur-Übersicht](../../technical-docs/02-architecture)
- [CQRS-Muster](../../technical-docs/02-architecture)
- [Datenfluss](../../technical-docs/02-architecture)



---

# Frontend-Architektur

SOLID View/ViewModel-Muster, Modulstruktur und das Connector-Muster für die Next.js-Integration.

Das SCRIPE-Frontend basiert auf Next.js 16 (App Router) und folgt einem strengen SOLID View/ViewModel-Muster. Jede Seite besteht aus einer reinen UI-View, die die gesamte Logik an ViewModel-Hooks delegiert. Diese Trennung gewährleistet Testbarkeit, Wiederverwendbarkeit und Wartbarkeit.

## SOLID View/ViewModel-Muster

Das SOLID-Muster stellt sicher, dass jeder Teil der Benutzeroberfläche eine einzige Verantwortung hat. Views rendern JSX, ViewModels verwalten Zustand und Logik, und Components bieten wiederverwendbare UI-Abschnitte.

| Principle | Application in SCRIPE |
| --- | --- |
| S — Single Responsibility | Each ViewModel handles ONE concern (filter, stats, table) |
| O — Open/Closed | Base hooks extended via composition, not modification |
| L — Liskov Substitution | All ViewModels return consistent typed interfaces |
| I — Interface Segregation | Components receive only the props they need |
| D — Dependency Inversion | Views depend on ViewModel interfaces, not implementations |

## View-Regeln

| Eine View SOLLTE | Eine View SOLLTE NICHT |
| --- | --- |
| ✅ Max ~60 lines of JSX | ❌ No business logic in views |
| ✅ Zero useState, zero useEffect | ❌ No API calls or data transformations |
| ✅ Only destructures props from ViewModel | ❌ No direct state management |
| ✅ Returns JSX with component composition | ❌ No inline styles with logic |
| ✅ Imports section components for layout | ❌ No conditional data fetching |

### View-Beispiel

<!-- UserManagementView.tsx — Pure UI View -->
<!-- highlight lines: 4, 8, 9, 10 -->
```typescript
'use client';

export function UserManagementView() {
  const vm = useUserManagementViewModel();

  return (
    <div>
      <h1>{vm.title}</h1>
      <FilterSection {...vm.filters} />
      <StatisticsSection {...vm.statistics} />
      <GenericCrudView {...vm.table} columns={vm.columns} />
    </div>
  );
}
// ~15 lines. Views are this short. Always.
```

## ViewModel-Regeln

ViewModels sind React-Hooks, die die gesamte Geschäftslogik enthalten. Sie setzen sich aus abschnittsspezifischen ViewModels zusammen (Statistiken, Filter, Tabelle) und geben typisierte Schnittstellen zurück, die von Views konsumiert werden.

<!-- useUserManagementViewModel.ts — Orchestrator -->
<!-- highlight lines: 3, 4, 5, 6, 9 -->
```typescript
export function useUserManagementViewModel() {
  // Compose section ViewModels (Single Responsibility)
  const statistics = useStatisticsViewModel();
  const filters = useFilterViewModel();
  const table = useCrudViewModel(crudConfig);
  const blockAction = useBlockUserAction();

  // Columns defined HERE, not in View or Component
  const columns = useMemo(() => [
    column.index("No"),
    column.text("name", "Name"),
    column.text("email", "Email"),
    column.status("status", "Status", statusMap),
    column.switch("block", "Block", blockAction),
    column.date("createdAt", "Created", { locale: "en-GB" }),
  ], [blockAction]);

  return {
    title: t("userManagement.title"),
    statistics,
    filters,
    table,
    columns,
  };
}
```

## Modul-Dateistruktur

<!-- Standard Frontend Module Structure -->
```text
module/
├── di.ts                     # Module DI Container
├── index.ts                  # Public API exports
└── src/
    ├── domain/               # Business Logic (Pure TypeScript)
    │   ├── entities/         # Zod schemas + business rules
    │   └── interfaces/       # Repository contracts
    │
    ├── data/                 # Data Access Layer
    │   ├── models/           # API DTOs (raw response shapes)
    │   ├── mappers/          # DTO ↔ Entity transformations
    │   └── repositories/     # Interface implementations
    │
    └── presentation/         # UI Layer (SOLID Pattern)
        ├── viewmodels/       # Section ViewModels + Orchestrator
        ├── views/            # Pure UI Pages (~60 lines max)
        └── components/       # Section Components
```

## Connector-Muster

Das Connector-Muster trennt Next.js App Router-Seiten (Server Components) von Modul-Views (Client Components). Seiten in src/app/ sind dünne Konnektoren, die Modul-Views importieren und rendern. Sie verarbeiten nur Routing, Metadaten und URL-Parameter.

#### page.tsx (Server Connector)

```typescript
// src/app/(modules)/admin/user-management/page.tsx
import { Metadata } from 'next';
import { UserManagementView } from '@modules/admin/user-management';

export const metadata: Metadata = {
  title: 'User Management | SCRIPE',
};

export default function Page() {
  return <UserManagementView />;
}
// That's it. Server component. No logic. Just connects.
```

#### View.tsx (Client Component)

```typescript
// src/modules/admin/user-management/src/presentation/views/UserManagementView.tsx
'use client';

export function UserManagementView() {
  const vm = useUserManagementViewModel();
  // ... pure JSX composition
}
```

> [!WARNING]
> Legen Sie NIEMALS Geschäftslogik, Datenabrufe, Formulare oder State-Management in Dateien unter src/app/ ab. Dies sind Server Components, die nur Routen mit Modul-Views verbinden.

---

## See Also

- [Architektur-Übersicht](../../technical-docs/02-architecture)
- [SOLID View/ViewModel](../../technical-docs/02-architecture)
- [State Management](../../technical-docs/02-architecture)



---

# CQRS-Muster

Trennung von Befehlen und Abfragen (CQRS) mit AstraFlow mediator-Pipeline, Behaviors, Validierung und Caching.

SCRIPE verwendet das CQRS-Muster (Command Query Responsibility Segregation), um Lese- und Schreibvorgänge zu trennen. Befehle (Commands) ändern den Zustand und durchlaufen Validierungs- und Audit-Behaviors. Abfragen (Queries) lesen den Zustand und können Caching nutzen. AstraFlow mediator fungiert als Vermittler zwischen Controllern und Handlern.

## Was ist CQRS?

CQRS trennt Ihre Anwendung in zwei Seiten: Befehle (Schreibvorgänge) und Abfragen (Lesevorgänge). Jede Seite kann unabhängig optimiert werden – Befehle konzentrieren sich auf Datenintegrität und Validierung, während Abfragen auf Leistung und Caching fokussiert sind.

| Befehlsseite (Schreiben) | Abfrageseite (Lesen) |
| --- | --- |
|  Commands CHANGE state (Create, Update, Delete) |  Queries READ state (Get, List, Search) |
|  Always return Result<T> or Result<Unit> |  Return domain entities or DTOs |
|  Go through validation + audit behaviors |  Skip audit behavior (read-only) |
|  Invalidate related caches on success |  Can leverage caching |
|  Named: CreateXxxCommand, UpdateXxxCommand |  Named: GetXxxQuery, ListXxxQuery |

## AstraFlow mediator-Pipeline

**AstraFlow mediator Pipeline (5 Behaviors)**

```mermaid
graph TD
    send(["ISender.Send(command)"])
    logging(["1. LoggingBehavior"])
    validation{{"2. ValidationBehavior"}}
    feature{{"3. FeatureCheckBehavior"}}
    webhook(["4. WebhookDispatchBehavior"])
    cache(["5. CachingBehavior"])
    handler(["CommandHandler.Handle()"])
    result(["Result<T>"])
    send --> logging
    logging --> validation
    validation -->|"Valid"| feature
    feature -->|"Allowed"| webhook
    webhook --> cache
    cache -->|"Cache miss / mutation"| handler
    handler --> result
```

### Validierungs-Behavior

<!-- ValidationBehavior.cs -->
<!-- highlight lines: 11, 22, 23 -->
```csharp
public class ValidationBehavior<TRequest, TResponse>
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : AstraFlow.Mediator.IRequest<TResponse>
{
    private readonly IEnumerable<IValidator<TRequest>> _validators;

    public async Task<TResponse> Handle(TRequest request,
        RequestHandlerDelegate<TResponse> next, CancellationToken ct)
    {
        if (!_validators.Any()) return await next();

        var context = new ValidationContext<TRequest>(request);
        var results = await Task.WhenAll(
            _validators.Select(v => v.ValidateAsync(context, ct)));

        var failures = results
            .SelectMany(r => r.Errors)
            .Where(f => f != null)
            .ToList();

        if (failures.Count != 0)
            throw new ValidationException(failures);

        return await next();
    }
}
```

## Befehls-Beispiel (Command)

#### Command

```csharp
public record CreateAdminCommand(
    string Name,
    string Email,
    string Password,
    Guid? TenantId
) : ICommand<AdminResponse>;
```

#### Validator

```csharp
public class CreateAdminCommandValidator
    : AbstractValidator<CreateAdminCommand>
{
    public CreateAdminCommandValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Name is required")
            .MaximumLength(100);

        RuleFor(x => x.Email)
            .NotEmpty()
            .EmailAddress()
            .WithMessage("Valid email is required");

        RuleFor(x => x.Password)
            .MinimumLength(8)
            .Matches("[A-Z]").WithMessage("Must contain uppercase")
            .Matches("[0-9]").WithMessage("Must contain digit")
            .Matches("[^a-zA-Z0-9]").WithMessage("Must contain special char");
    }
}
```

#### Handler

```csharp
public class CreateAdminCommandHandler
    : ICommandHandler<CreateAdminCommand, AdminResponse>
{
    private readonly IAdminRepository _repo;
    private readonly IPasswordHasher _hasher;
    private readonly AstraFlow.Mapper.IMapper _mapper;

    public async Task<Result<AdminResponse>> Handle(
        CreateAdminCommand request, CancellationToken ct)
    {
        // 1. Check for duplicates
        var existing = await _repo.GetByEmailAsync(request.Email);
        if (existing != null)
            return Result<AdminResponse>.Failure("Email already exists");

        // 2. Create domain entity
        var admin = Admin.Create(
            request.Name,
            request.Email,
            _hasher.Hash(request.Password),
            request.TenantId);

        // 3. Persist
        await _repo.AddAsync(admin, ct);

        // 4. Map & return
        return Result<AdminResponse>.Success(
            _mapper.Map<AdminResponse>(admin));
    }
}
```

## Abfrage-Beispiel (Query)

<!-- GetAdminByIdQuery + Handler -->
<!-- highlight lines: 15, 16, 17, 24 -->
```csharp
// Query
public record GetAdminByIdQuery(Guid Id) : IQuery<AdminDetailResponse>;

// Handler
public class GetAdminByIdQueryHandler
    : IQueryHandler<GetAdminByIdQuery, AdminDetailResponse>
{
    private readonly IAdminRepository _repo;
    private readonly AstraFlow.Mapper.IMapper _mapper;
    private readonly ICacheService _cache;

    public async Task<Result<AdminDetailResponse>> Handle(
        GetAdminByIdQuery request, CancellationToken ct)
    {
        var cacheKey = $"admin:{request.Id}";
        var cached = await _cache.GetAsync<AdminDetailResponse>(cacheKey);
        if (cached != null) return Result.Success(cached);

        var admin = await _repo.GetByIdWithDetailsAsync(request.Id, ct);
        if (admin == null)
            return Result<AdminDetailResponse>.Failure("Admin not found");

        var response = _mapper.Map<AdminDetailResponse>(admin);
        await _cache.SetAsync(cacheKey, response, TimeSpan.FromMinutes(5));

        return Result<AdminDetailResponse>.Success(response);
    }
}
```

> [!TIP]
> Abfragen können serverseitiges Caching verwenden, um die Datenbank nicht bei jeder Anfrage zu belasten. Der Cache-Schlüssel sollte alle Abfrageparameter enthalten, um Eindeutigkeit zu gewährleisten. Der Cache wird nach erfolgreichen verwandten Befehlen automatisch invalidiert.

---

## See Also

- [Backend-Architektur](../../technical-docs/02-architecture)
- [Datenfluss](../../technical-docs/02-architecture)



---

# Modul-System

Regeln zur Modulisolierung, Backend-/Frontend-Templates, Modul-Registry und modulübergreifende Kommunikation.

SCRIPE verwendet ein strenges Modulsystem, bei dem jedes Modul eine isolierte Insel mit klaren Grenzen ist. Module können nicht voneinander importieren – sie kommunizieren nur über URLs, gemeinsame IDs oder den Core-Event-Bus. Dies sichert Unabhängigkeit, Testbarkeit und die Möglichkeit zur Auslagerung.

## Regeln zur Modulisolierung

| Erlaubte Importe | Verbotene Importe |
| --- | --- |
| ✅ @core/* — Shared infrastructure (Result, API client, UI) | ❌ @modules/{other}/* — NEVER import from other modules |
| ✅ @modules/{self}/* — Own module files only | ❌ ../../../modules/{other}/ — Relative paths to other modules |
| ✅ External npm packages (React, TanStack Query, etc.) | ❌ Embedding another module's entity or component |

## Backend-Modul Template

Jedes Backend-Modul folgt dem DDD (Domain-Driven Design) mit drei Projekten: Domain, Application und Infrastructure. Die Domain ist reines C# ohne externe Abhängigkeiten.

<!-- Backend Module Template -->
```text
src/Modules/{ModuleName}/
├── {Module}.Domain/
│   ├── Entities/              # Domain entities (DDD)
│   ├── Interfaces/            # Repository contracts
│   ├── Specifications/        # Query specifications
│   ├── Events/                # Domain events
│   └── Enums/                 # Module-specific enums
│
├── {Module}.Application/
│   ├── Commands/              # CQRS write operations
│   │   ├── Create{Entity}/
│   │   │   ├── Create{Entity}Command.cs
│   │   │   ├── Create{Entity}CommandValidator.cs
│   │   │   └── Create{Entity}CommandHandler.cs
│   │   └── Update{Entity}/
│   ├── Queries/               # CQRS read operations
│   │   ├── Get{Entity}ById/
│   │   └── List{Entities}/
│   ├── DTOs/                  # Data transfer objects
│   ├── Mappings/              # Explicit DTO mapping rules
│   └── DependencyInjection.cs # Assembly marker
│
└── {Module}.Infrastructure/
    ├── Persistence/
    │   ├── {Module}DbContext.cs
    │   ├── Configurations/     # EF entity configs
    │   ├── Repositories/       # Interface implementations
    │   └── Migrations/         # EF migrations
    ├── Services/               # External service adapters
    └── DependencyInjection.cs  # Service registration
```

## Frontend-Modul Template

<!-- Frontend Module Template -->
```text
src/modules/{module-name}/
├── di.ts                     # Module DI Container
├── index.ts                  # Public API (Views, entities)
└── src/
    ├── domain/
    │   ├── entities/         # Zod schemas + domain logic
    │   └── interfaces/       # Repository contracts
    ├── data/
    │   ├── models/           # API DTOs (raw shapes)
    │   ├── mappers/          # DTO ↔ Entity transforms
    │   └── repositories/     # API implementations
    └── presentation/
        ├── viewmodels/       # React hooks (all logic)
        ├── views/            # Pure UI (<60 lines)
        └── components/       # Section UI components
```

## Modul-Registry

Die Modul-Registry verfolgt alle aktiven Module zur Laufzeit. Sie wird während des Anwendungsstarts gefüllt, wenn die IModuleRegistration-Implementierung jedes Moduls aufgelöst und registriert wird.

| Module | Type | Backend | Frontend | Description |
| --- | --- | --- | --- | --- |
| Identity | Core | ✅ | ✅ | Authentication, users, roles, tenants |
| Admin | Feature | — | ✅ | Admin panel with dashboard |
| Dashboard | Sub-module | ✅ (via Identity) | ✅ | KPIs, charts, activity feed |
| User Management | Sub-module | ✅ (via Identity) | ✅ | User CRUD operations |
| Role Management | Sub-module | ✅ (via Identity) | ✅ | Role + permission assignment |
| Tenant Management | Sub-module | ✅ (via Identity) | ✅ | Multi-tenant administration |
| Docs | Feature | — | ✅ | Documentation portal |
| Home | Feature | — | ✅ | Landing page |
| Inventory (Planned) | Core | ✅ | ✅ | Product and stock management |
| Orders (Planned) | Core | ✅ | ✅ | Order processing pipeline |

## Modulübergreifende Kommunikationsmuster

### Step 1: Muster 1: URL-Navigation

Navigieren Sie über Standard-URL-Links zur Seite eines anderen Moduls. Keine Importe erforderlich.

```typescript
// In HR module — link to Vendor details via URL
import Link from 'next/link';

<Link href={`/vendor/${employee.assignedVendorId}`}>
  View Assigned Vendor
</Link>
```

### Step 2: Muster 2: Nur gemeinsame IDs

Speichern Sie nur die Entitäts-ID des fremden Moduls. Betten Sie niemals die gesamte Entität ein.

```typescript
// ✅ Store ONLY the vendor ID, not the whole entity
const EmployeeSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  assignedVendorId: z.string().uuid().optional(), // Just the ID
});

// ❌ DON'T embed the entire Vendor entity
// vendor: VendorSchema  ← This creates coupling!
```

### Step 3: Muster 3: Core Event Bus

Veröffentlichen und Abonnieren von Ereignissen über einen gemeinsamen Event-Bus in @core/. (Zukünftiges Muster).

```typescript
// Core Event Bus (future pattern)
eventBus.emit("employee:created", { id: "123", name: "John" });

// Subscribing in another module
eventBus.on("employee:created", (data) => {
  // React to employee creation without importing HR module
});
```

> [!WARNING]
> Modulgrenzen sind absolut verbindlich. Wenn Sie Code zwischen Modulen teilen müssen, MUSS dieser in @core/ abgelegt werden. Jeder Import aus @modules/{other}/ ist ein Verstoß und wird beim Code-Review abgelehnt.

---

## See Also

- [Architektur-Übersicht](../../technical-docs/02-architecture)
- [Projektstruktur](../../technical-docs/01-get-started)



---

# SOLID View/ViewModel

Seitentyp-Szenarien: CRUD-Listen, Dashboards, Profile, Einstellungen, Wizards und Berichts-Generatoren.

Das SOLID View/ViewModel-Muster ist für alle Seiten in src/modules/ obligatorisch. Dieser Leitfaden behandelt 7 Seitentyp-Szenarien mit ihren genauen Verzeichnisstrukturen, ViewModel-Mustern und Codebeispielen.

## Angewandte SOLID-Prinzipien

| Principle | Meaning | Application |
| --- | --- | --- |
| S — Single Responsibility | One reason to change | Each ViewModel handles ONE concern (stats, filters, table) |
| O — Open/Closed | Open for extension, closed for modification | Base hooks extended via composition, never modified |
| L — Liskov Substitution | Subtypes must be substitutable | All ViewModels return consistent typed interfaces |
| I — Interface Segregation | No client forced to depend on unused interfaces | Components receive only the props they need |
| D — Dependency Inversion | Depend on abstractions | Views depend on ViewModel hook interfaces, not implementations |

## Seitentyp-Szenarien

Wählen Sie das Szenario, das zu Ihrem Seitentyp passt. Jedes bietet eine bewährte Struktur, die Konsistenz in der gesamten Anwendung gewährleistet.

### Szenario 1: CRUD-Listenseite

Verwendung für die Verwaltung von Entitätssammlungen (Benutzer, Produkte, Bestellungen). Der Orchestrator setzt sich aus ViewModels für Statistiken, Filter und Tabelle zusammen.

<!-- CRUD List Page Structure -->
```text
user-management/src/presentation/
├── views/
│   └── UserManagementView.tsx      # ~60 lines, pure composition
├── viewmodels/
│   ├── useUserManagementViewModel.ts    # Orchestrator
│   ├── useStatisticsViewModel.ts        # Stats logic
│   ├── useFilterViewModel.ts            # Filter state
│   └── useBlockUserAction.ts            # Row action
└── components/
    ├── StatisticsSection.tsx       # Stats UI
    └── FilterSection.tsx           # Filter UI
```

### Szenario 2: Dashboard / Analytics

Verwendung für KPIs, Diagramme und Metriken. Jeder Diagramm- oder Kartenbereich erhält ein eigenes ViewModel mit Zeitraumauswahl und Datentransformation.

<!-- Dashboard Page Structure -->
```text
dashboard/src/presentation/
├── views/
│   └── DashboardView.tsx           # ~60 lines
├── viewmodels/
│   ├── useDashboardViewModel.ts    # Orchestrator
│   ├── useKPIViewModel.ts          # KPI cards
│   ├── useChartViewModel.ts        # Chart data + period
│   └── useRecentActivityViewModel.ts
└── components/
    ├── KPICards.tsx
    ├── SalesChart.tsx
    └── RecentActivityTable.tsx
```

### Szenario 3: Detail- / Profilseite

Verwendung für die Anzeige einer einzelnen Entität mit Tabs und Abschnitten. Der Orchestrator ruft die Hauptentität ab und stellt die Tab-ViewModels zusammen.

<!-- Profile Orchestrator ViewModel -->
<!-- highlight lines: 9, 10, 11 -->
```typescript
export function useUserProfileViewModel(userId: string) {
  const [activeTab, setActiveTab] = useState("activity");

  const { data: user, isLoading, error } = useQuery({
    queryKey: ["user", userId],
    queryFn: () => userRepository.getById(userId),
  });

  const header = useProfileHeaderViewModel(user);
  const activity = useActivityTabViewModel(userId);
  const settings = useSettingsTabViewModel(userId);

  return {
    user, isLoading, error,
    activeTab, setActiveTab,
    tabs: [
      { id: "activity", label: t("profile.tabs.activity") },
      { id: "settings", label: t("profile.tabs.settings") },
    ],
    header, activity, settings,
  };
}
```

### Szenario 4: Einstellungsseite

Verwendung für mehrere unabhängig speicherbare Formularabschnitte. Jeder Einstellungsbereich erhält ein eigenes ViewModel mit Formularstatus und Speichermutation.

### Szenario 5: Wizard / Mehrstufiges Formular

Verwendung für komplexe mehrstufige Abläufe wie Onboarding oder Checkout. Das Wizard-ViewModel koordiniert die Schritt-Navigation, Validierungs-Gates und die gemeinsame Übermittlung.

<!-- Wizard ViewModel Pattern -->
<!-- highlight lines: 5, 6, 7, 9 -->
```typescript
export function useOnboardingViewModel() {
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 3;

  const step1 = useStep1ViewModel();
  const step2 = useStep2ViewModel();
  const step3 = useStep3ViewModel();

  const canGoNext = useMemo(() => {
    if (currentStep === 1) return step1.form.formState.isValid;
    if (currentStep === 2) return step2.form.formState.isValid;
    return true;
  }, [currentStep, step1, step2]);

  const { mutate: submitAll, isPending: isSubmitting } = useMutation({
    mutationFn: async () => {
      const combined = {
        ...step1.form.getValues(),
        ...step2.form.getValues(),
        ...step3.form.getValues(),
      };
      return onboardingRepository.complete(combined);
    },
  });

  return {
    currentStep, totalSteps,
    canGoNext, canGoPrev: currentStep > 1,
    goNext: () => setCurrentStep(s => Math.min(s + 1, totalSteps)),
    goPrev: () => setCurrentStep(s => Math.max(s - 1, 1)),
    step1, step2, step3,
    isSubmitting, submitAll,
  };
}
```

## Goldene Regeln

1. Views are pure UI — No state, no logic, no mutations
2. ViewModels handle ALL logic — State, mutations, computed values
3. One ViewModel per concern — Statistics, Filters, Table = separate hooks
4. Orchestrator composes — Main ViewModel composes section ViewModels
5. Columns defined in ViewModel — Not in View or Component
6. Max ~60 lines per View — If longer, extract section components
7. No JSX in ViewModels — ViewModels return data, not UI

> [!WARNING]
> Anti-Pattern: Direkte Verwendung von useState, useEffect oder useQuery in einer View-Komponente. SÄMTLICHER Status und Logik müssen in ViewModels leben. Views dienen ausschließlich der UI-Zusammenstellung.

---

## See Also

- [Frontend-Architektur](../../technical-docs/02-architecture)
- [State Management](../../technical-docs/02-architecture)



---

# State Management

TanStack Query für Server-State, Zustand für globalen UI-State und LanguageProvider für Lokalisierung.

SCRIPE verwendet drei Tools zur Zustandsverwaltung, jedes für eine bestimmte Kategorie: TanStack Query für Serverdaten (API-Ergebnisse), Zustand für den globalen UI-State (Auth, Sidebar, Theme) und useState für komponentenlokalen State (Formulare, Toggles).

## Entscheidungsmatrix

| Question | Answer: YES → Use | Example |
| --- | --- | --- |
| Does it come from an API? | TanStack Query v5 | Employee list, audit logs, dashboard stats |
| Does the whole app need it? | Zustand | Auth state, sidebar, theme, toasts |
| Is it for this component only? | useState | Form inputs, modal open/close, toggles |
| Does it need persistence? | Zustand with persist middleware | Auth token, language preference |
| Does it need caching/refetch? | TanStack Query | Any server data with stale-while-revalidate |

## TanStack Query (Server State)

Verwenden Sie TanStack Query für alle Daten, die von der API kommen. Es verarbeitet automatisch Caching, Refetching im Hintergrund, Paginierung, optimistische Updates und die Deduplizierung von Anfragen.

<!-- TanStack Query — ViewModel Pattern -->
<!-- highlight lines: 2, 15, 36 -->
```typescript
// Key factory for consistent cache keys
export const employeeKeys = {
  all: ["employees"] as const,
  list: (filters: { page: number; search: string }) =>
    [...employeeKeys.all, "list", filters] as const,
  detail: (id: string) =>
    [...employeeKeys.all, "detail", id] as const,
};

// Query hook
export function useEmployees(filters: { page: number; search: string }) {
  const repo = container.employeeRepository;

  return useQuery({
    queryKey: employeeKeys.list(filters),
    queryFn: async () => {
      const result = await repo.getAll(filters);
      if (result.isErr()) throw result.error;
      return result.value;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Mutation hook (auto-invalidates cache)
export function useCreateEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateEmployeeInput) => {
      const result = await container.employeeRepository.create(data);
      if (result.isErr()) throw result.error;
      return result.value;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.all });
    },
  });
}
```

## Zustand (Globaler UI-State)

Verwenden Sie Zustand für globalen UI-Status, der über Komponenten hinweg geteilt werden muss, aber nicht vom Server stammt. Es gibt genau 3 zugelassene Stores.

| Store | Purpose | Persistence | Location |
| --- | --- | --- | --- |
| useAuthStore | User session, tokens, permissions | localStorage (persist) | @core/store/useAuthStore |
| useUIStore | Sidebar, theme, mobile menu | None | @core/store/useUIStore |
| useToastStore | Toast notification queue | None | @core/store/useToastStore |

<!-- Auth Store — Zustand with persist -->
<!-- highlight lines: 2, 17, 18, 19, 20 -->
```typescript
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      login: (user, token) => set({
        user, token, isAuthenticated: true,
      }),

      logout: () => set({
        user: null, token: null, isAuthenticated: false,
      }),
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        token: state.token,
        user: state.user,
      }),
    }
  )
);
```

## Anti-Patterns

|  DO |  DON'T |
| --- | --- |
| ✅ Use TanStack Query for ALL server data | ❌ DON'T put server data in Zustand |
| ✅ Access Zustand stores directly where needed | ❌ DON'T prop-drill global state through 5+ components |
| ✅ Use useState for component-local state | ❌ DON'T use useEffect+fetch for API calls |
| ✅ Let TanStack Query handle caching & refetching | ❌ DON'T create manual cache invalidation |
| ✅ Use key factories for consistent cache keys | ❌ DON'T mix concerns in a single hook |

## Lokalisierung (LanguageProvider)

Die Lokalisierung nutzt einen benutzerdefinierten LanguageProvider mit localStorage-Persistenz sowie ein modulbezogenes Gebietsschemasystem. Gemeinsame Schlüssel (~1.156) befinden sich in core/locales/. Modulspezifische Schlüssel befinden sich im Verzeichnis locales/ jedes Moduls und werden zur Erstellungzeit über module-registry.ts eifrig importiert, um seitenweise Laden ohne Flackern zu ermöglichen.

| Feature | Implementation | Details |
| --- | --- | --- |
| Language Switching | LanguageProvider context | Cookie/localStorage, NOT URL-based |
| RTL/LTR Support | Auto-set dir + lang on <html> | Arabic: RTL, all others: LTR |
| Font Classes | font-arabic / font-english on <body> | Auto-applied on switch |
| Dot-Notation Keys | t('common.save') | Nested dictionary access |
| Interpolation | t('errors.minLength', { min: 5 }) | {{min}} placeholder replacement |
| SSR Fallback | Returns key itself during SSR | Graceful degradation |

> [!WARNING]
> Verwenden Sie KEINE [locale]-Ordner in src/app/! Die Lokalisierung wird über den LanguageProvider-Context und nicht über dateibasiertes Routing abgewickelt. Kein next-intl, kein next-i18next, keine URL-basierte Sprache (/en/, /de/).

---

## See Also

- [Frontend-Architektur](../../technical-docs/02-architecture)
- [SOLID View/ViewModel](../../technical-docs/02-architecture)



---

# Datenfluss

End-to-End Datenflussdiagramme: Abfrage, Mutation, Backend-Pipeline, Fehlerbehandlung und Caching-Strategie.

Das Verständnis des Datenflusses durch SCRIPE ist entscheidend für das Debugging und die Erweiterung des Systems. Diese Seite verfolgt die Daten von einem Klick in der Benutzeroberfläche bis zur Datenbank und zurück.

## Abfrage-Fluss (Lesen)

Wenn ein Benutzer Daten betrachtet (z. B. das Öffnen der Benutzerseite), beginnt der Fluss bei der View, geht durch das ViewModel, TanStack Query, das Repository, den API-Service und schließlich die Backend-API.

**Full Query Flow — Frontend to Database**

```mermaid
graph LR
    view(["View (UI)"])
    vm(["ViewModel"])
    tq(["TanStack Query"])
    repo{{"Repository"}}
    api["API Service"]
    backend["Backend API"]
    view -->|"uses hook"| vm
    vm -->|"useQuery"| tq
    tq -->|"queryFn"| repo
    repo -->|"GET"| api
    api -->|"HTTP"| backend
```

## Mutations-Fluss (Schreiben)

**Full Mutation Flow — User Action to Cache Invalidation**

```mermaid
graph LR
    action["User Action"]
    vm2(["ViewModel"])
    mutation(["useMutation"])
    repo2{{"Repository"}}
    api2["POST/PUT/DELETE"]
    invalidate(["Invalidate Queries"])
    action -->|"onClick"| vm2
    vm2 -->|"mutate()"| mutation
    mutation -->|"mutationFn"| repo2
    repo2 -->|"HTTP"| api2
    api2 -->|"onSuccess"| invalidate
```

## Backend-Request-Pipeline

Jede Backend-Anfrage durchläuft 10 Middleware-Komponenten und 3 AstraFlow mediator-Pipeline-Behaviors, bevor sie den Handler erreicht. Dies gewährleistet konsistente Protokollierung, Authentifizierung, Autorisierung, Validierung und Auditierung.

**Backend Request Lifecycle**

```mermaid
graph TD
    http["HTTP Request"]
    cors2(["CORS Middleware"])
    rate{{"Rate Limiter"}}
    auth2(["JWT Authentication"])
    authz2(["Authorization"])
    reqlog(["Request Logger"])
    ctrl(["Controller → AstraFlow mediator.Send()"])
    val{{"ValidationBehavior"}}
    featcheck["FeatureCheckBehavior"]
    cache(["CachingBehavior"])
    handler2(["Handler → Repository → DbContext"])
    resp(["Result<T> → JSON Response"])
    http --> cors2
    cors2 --> rate
    rate --> auth2
    auth2 --> authz2
    authz2 --> reqlog
    reqlog --> ctrl
    ctrl --> val
    val --> featcheck
    featcheck --> cache
    cache --> handler2
    handler2 --> resp
```

## Fehlerbehandlung

Fehler werden auf mehreren Ebenen behandelt. Jede Fehlerquelle hat einen spezifischen Handler, Antwortcode und eine Frontend-Behandlungsstrategie.

| Error Source | Handler | Response Code | Frontend Handling |
| --- | --- | --- | --- |
| Validation failure | ValidationBehavior throws ValidationException | 400 Bad Request | Form field errors via Result.errors[] |
| Auth failure (no token) | JWT Middleware rejects | 401 Unauthorized | Redirect to /login |
| Auth failure (forbidden) | Authorization policy rejects | 403 Forbidden | Show permission error |
| Entity not found | Handler returns Result.Failure() | 404 Not Found | Show 404 page |
| Rate limit exceeded | Rate Limiter middleware | 429 Too Many Requests | Show retry message |
| Unhandled exception | Global exception handler | 500 Internal Server Error | Show generic error |
| Concurrency conflict | EF Core throws DbUpdateConcurrencyException | 409 Conflict | Retry with refresh |

## Caching-Strategie

Das Backend verwendet eine zweistufige Caching-Strategie: L1 (in-process IMemoryCache) und L2 (verteiltes Redis). Das Frontend nutzt den integrierten Cache von TanStack Query mit konfigurierbarer staleTime.

**Two-Level Caching Strategy**

```mermaid
graph TD
    req2["Query Request"]
    l1(["L1: IMemoryCache (in-process)"])
    l2(["L2: Redis (distributed)"])
    db["Database Query"]
    store(["Store in L1 + L2"])
    req2 -->|"Check L1"| l1
    l1 -->|"Miss → Check L2"| l2
    l2 -->|"Miss → Query DB"| db
    db -->|"Cache result"| store
```

> [!TIP]
> Setzen Sie die staleTime auf 5 Minuten für Daten, die sich selten ändern (Rollen, Berechtigungen). Verwenden Sie 0 für Daten, die sich häufig ändern (Audit-Logs, Benachrichtigungen). Invalidieren Sie immer verwandte Abfragen nach erfolgreichen Mutationen.

---

## See Also

- [CQRS-Muster](../../technical-docs/02-architecture)
- [Backend-Architektur](../../technical-docs/02-architecture)



---

# Domain Model

Entitätsvererbungshierarchie, AuditableEntity, ITenantAwareEntity, Soft-Delete-Lebenszyklus, Repository-Abstraktionen und globale Abfragefilter.

Das Domain-Modell von SCRIPE folgt einer strengen Vererbungshierarchie, bei der alle Geschäftsentitäten von AuditableEntity erben, die Audit-Felder und Soft-Delete-Unterstützung bietet. Mandantenspezifische Entitäten implementieren zusätzlich ITenantAwareEntity für eine automatische Isolierung auf Zeilenebene.

## Entitätsvererbungshierarchie

Alle Domain-Entitäten folgen einer dreistufigen Vererbungskette: IEntity (Marker-Interface) → Entity<TId> (Identität + Gleichheit + Domain-Events) → AuditableEntity (Audit-Felder + Soft-Delete). Entitäten, die zu einem bestimmten Mandanten gehören, implementieren zudem die Schnittstelle ITenantAwareEntity.

**Entity Inheritance Hierarchy**

```mermaid
graph TD
    ientity(["IEntity"])
    %% ientity: Marker interface — Id property
    entity(["Entity<TId>"])
    %% entity: Base class — Id, Equals, GetHashCode
    auditable(["AuditableEntity"])
    %% auditable: Adds CreatedBy, CreatedAt, ModifiedBy, ModifiedAt, IsDeleted, DeletedAt, DeletedBy
    tenant{{"ITenantAwareEntity"}}
    %% tenant: Interface — TenantId for multi-tenancy
    ientity -->|"implements"| entity
    entity -->|"extends"| auditable
    auditable -.->|"may implement"| tenant
```

### IEntity-Schnittstelle

<!-- Core.Domain/Primitives/IEntity.cs -->
```csharp
/// <summary>
/// Marker interface for all domain entities.
/// Used for generic constraints in repositories and services.
/// </summary>
public interface IEntity
{
    /// <summary>
    /// Unique identifier for the entity.
    /// </summary>
    Guid Id { get; }
}
```

### Basisklasse Entity<TId>

Die Basisklasse Entity<TId> bietet Identitätsgleichheit, Hashcode-Generierung und Unterstützung für Domain-Events.

<!-- Core.Domain/Primitives/Entity.cs -->
```csharp
/// <summary>
/// Base class for all domain entities.
/// Provides identity, equality, and domain event support.
/// </summary>
public abstract class Entity<TId> : IEntity where TId : notnull
{
    public TId Id { get; protected init; }

    // ─── Domain Events ──────────────────────────────
    private readonly List<IDomainEvent> _domainEvents = new();
    public IReadOnlyList<IDomainEvent> DomainEvents => _domainEvents.AsReadOnly();

    public void RaiseDomainEvent(IDomainEvent domainEvent)
        => _domainEvents.Add(domainEvent);

    public void ClearDomainEvents()
        => _domainEvents.Clear();

    // ─── Equality ───────────────────────────────────
    public override bool Equals(object? obj)
    {
        if (obj is not Entity<TId> other) return false;
        if (ReferenceEquals(this, other)) return true;
        return Id.Equals(other.Id);
    }

    public override int GetHashCode() => Id.GetHashCode();

    public static bool operator ==(Entity<TId>? left, Entity<TId>? right)
        => Equals(left, right);

    public static bool operator !=(Entity<TId>? left, Entity<TId>? right)
        => !Equals(left, right);

    // Implicit IEntity.Id
    Guid IEntity.Id => Id is Guid guid ? guid : throw new InvalidOperationException();
}
```

> [!NOTE]
> Domain-Events, die über RaiseDomainEvent() ausgelöst werden, werden vom OutboxInterceptor während SaveChanges gesammelt und in derselben Transaktion persistiert.

## AuditableEntity

AuditableEntity fügt der Basis-Entity 7 Audit- und Soft-Delete-Felder hinzu. Diese Felder werden automatisch vom AuditableEntityInterceptor ausgefüllt – Sie setzen sie niemals manuell.

<!-- Core.Domain/Primitives/AuditableEntity.cs -->
```csharp
/// <summary>
/// Base class for entities that need audit tracking and soft-delete.
/// All CRUD entities should inherit from this class.
/// </summary>
public abstract class AuditableEntity : Entity<Guid>
{
    // ─── Audit Fields ───────────────────────────────
    public string? CreatedBy { get; set; }
    public DateTime CreatedAt { get; set; }
    public string? ModifiedBy { get; set; }
    public DateTime? ModifiedAt { get; set; }

    // ─── Soft Delete ────────────────────────────────
    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? DeletedBy { get; set; }
}
```

| Field | Type | Set By | Purpose |
| --- | --- | --- | --- |
| CreatedBy | string? | AuditableEntityInterceptor | User ID who created the entity |
| CreatedAt | DateTime | AuditableEntityInterceptor | Timestamp of creation (UTC) |
| ModifiedBy | string? | AuditableEntityInterceptor | User ID who last modified |
| ModifiedAt | DateTime? | AuditableEntityInterceptor | Timestamp of last modification (UTC) |
| IsDeleted | bool | SoftDeleteBehavior | Soft-delete flag (entity hidden from queries) |
| DeletedAt | DateTime? | SoftDeleteBehavior | Timestamp of soft deletion (UTC) |
| DeletedBy | string? | SoftDeleteBehavior | User ID who soft-deleted the entity |

## ITenantAwareEntity

Entitäten, die ITenantAwareEntity implementieren, werden über globale Abfragefilter von EF Core automatisch auf den aktuellen Mandanten beschränkt.

<!-- Core.Domain/Abstractions/ITenantAwareEntity.cs -->
```csharp
/// <summary>
/// Interface for entities that belong to a specific tenant.
/// EF Core global query filter automatically scopes queries:
///   modelBuilder.Entity<T>().HasQueryFilter(e => e.TenantId == currentTenantId);
/// </summary>
public interface ITenantAwareEntity
{
    /// <summary>
    /// Foreign key to the Tenant that owns this entity.
    /// Automatically set by TenantContextMiddleware on creation.
    /// </summary>
    Guid TenantId { get; set; }
}
```

> [!WARNING]
> Umgehen Sie die Mandantenisolierung niemals ohne ausdrückliche Autorisierung. Die Verwendung von IgnoreQueryFilters() entfernt ALLE Filter, einschließlich des Mandantenbereichs.

## Soft-Delete-Lebenszyklus

Alle Entitäten verwenden Soft-Delete über das IsDeleted-Flag. Ein DELETE-Endpunkt wandelt die Anforderung in ein Soft-Delete um. Die Entität bleibt in der Datenbank, ist aber verborgen.

**Soft-Delete Lifecycle**

```mermaid
graph LR
    active(["Active Entity"])
    softdel{{"Soft Deleted"}}
    %% softdel: IsDeleted=true, hidden from queries
    bin(["Recycle Bin"])
    %% bin: Visible via IgnoreQueryFilters()
    restore(["Restored"])
    %% restore: IsDeleted=false, cascade restore
    purge["Purged"]
    %% purge: Permanently deleted from DB
    active -->|"DELETE endpoint"| softdel
    softdel -->|"appears in"| bin
    bin -->|"Restore action"| restore
    bin -->|"Purge action"| purge
    restore -->|"back to normal"| active
```

<!-- AuditableEntityInterceptor — Soft Delete Handling -->
<!-- highlight lines: 22, 23, 24, 25, 26 -->
```csharp
// In SaveChangesInterceptor — automatically set audit fields
public override ValueTask<InterceptionResult<int>> SavingChangesAsync(
    DbContextEventData eventData,
    InterceptionResult<int> result,
    CancellationToken ct = default)
{
    var context = eventData.Context!;
    foreach (var entry in context.ChangeTracker.Entries<AuditableEntity>())
    {
        switch (entry.State)
        {
            case EntityState.Added:
                entry.Entity.CreatedBy = _currentUser.GetUserId();
                entry.Entity.CreatedAt = DateTime.UtcNow;
                break;

            case EntityState.Modified:
                entry.Entity.ModifiedBy = _currentUser.GetUserId();
                entry.Entity.ModifiedAt = DateTime.UtcNow;
                break;

            case EntityState.Deleted:
                // Convert hard delete → soft delete
                entry.State = EntityState.Modified;
                entry.Entity.IsDeleted = true;
                entry.Entity.DeletedAt = DateTime.UtcNow;
                entry.Entity.DeletedBy = _currentUser.GetUserId();
                break;
        }
    }
    return base.SavingChangesAsync(eventData, result, ct);
}
```

## Repository-Abstraktionen

SCRIPE definiert drei Repository-Schnittstellen: IReadRepository<T> für Abfragen, IWriteRepository<T> für Mutationen und IRepository<T>, das beide mit einer SaveChangesAsync-Methode kombiniert.

#### IReadRepository

<!-- Core.Domain/Abstractions/IReadRepository.cs -->
```csharp
public interface IReadRepository<TEntity> where TEntity : class, IEntity
{
    Task<TEntity?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<IReadOnlyList<TEntity>> GetAllAsync(CancellationToken ct = default);
    Task<PagedResult<TEntity>> GetPagedAsync(
        int page, int pageSize,
        Expression<Func<TEntity, bool>>? filter = null,
        CancellationToken ct = default);
    Task<bool> ExistsAsync(Guid id, CancellationToken ct = default);
    Task<int> CountAsync(
        Expression<Func<TEntity, bool>>? filter = null,
        CancellationToken ct = default);
}
```

#### IWriteRepository

<!-- Core.Domain/Abstractions/IWriteRepository.cs -->
```csharp
public interface IWriteRepository<TEntity> where TEntity : class, IEntity
{
    Task<TEntity> AddAsync(TEntity entity, CancellationToken ct = default);
    Task AddRangeAsync(IEnumerable<TEntity> entities, CancellationToken ct = default);
    void Update(TEntity entity);
    void Remove(TEntity entity);
    void RemoveRange(IEnumerable<TEntity> entities);
}
```

#### IRepository (Combined)

<!-- Core.Domain/Abstractions/IRepository.cs -->
```csharp
/// <summary>
/// Combined read/write repository with Unit of Work.
/// Most modules use this interface directly.
/// </summary>
public interface IRepository<TEntity> :
    IReadRepository<TEntity>,
    IWriteRepository<TEntity>
    where TEntity : class, IEntity
{
    /// <summary>
    /// Save all tracked changes to the database.
    /// </summary>
    Task<int> SaveChangesAsync(CancellationToken ct = default);
}
```

## Register der konkreten Entitäten

| Entity | Inherits | Tenant-Scoped | Module | Repository |
| --- | --- | --- | --- | --- |
| Admin | AuditableEntity | ✅ Yes | Identity | IAdminRepository |
| User | AuditableEntity | ✅ Yes | Identity | IUserRepository |
| Role | AuditableEntity | ✅ Yes | Identity | IRoleRepository |
| Permission | AuditableEntity | ❌ No | Identity | IPermissionRepository |
| Tenant | AuditableEntity | ❌ No (self-ref) | Identity | ITenantRepository |
| TenantSettings | Entity<Guid> | ✅ Yes | Identity | — |
| MenuItem | AuditableEntity | ❌ No | Identity | IMenuItemRepository |
| AuditLog | Entity<Guid> | ✅ Yes | Core | IAuditLogRepository |
| Notification | AuditableEntity | ✅ Yes | Core | INotificationRepository |
| SentEmailLog | Entity<Guid> | ✅ Yes | Core | ISentEmailLogRepository |
| MessageTemplate | AuditableEntity | ❌ No | Core | IMessageTemplateRepository |
| WebhookSubscription | AuditableEntity | ✅ Yes | Core | IWebhookRepository |
| RefreshToken | Entity<Guid> | ❌ No | Identity | IRefreshTokenRepository |
| OtpCode | Entity<Guid> | ❌ No | Identity | IOtpCodeRepository |
| RolePermission | AuditableEntity | ❌ No | Identity | IRolePermissionRepository |
| RoleMenuItem | Entity<Guid> | ❌ No | Identity | IRoleMenuItemRepository |
| TenantPermission | AuditableEntity | ✅ Yes | Identity | ITenantPermissionRepository |
| TenantMenuOverride | Entity<Guid> | ✅ Yes | Identity | ITenantMenuOverrideRepository |

## Globale Abfragefilter (Query Filters)

Globale EF Core-Abfragefilter werden auf jede Entität angewendet, die von AuditableEntity erbt (Soft-Delete-Filter) und ITenantAwareEntity implementiert (Mandanten-Isolationsfilter).

<!-- DbContext — Global Query Filters -->
<!-- highlight lines: 7, 8, 9, 10, 11, 12, 17, 18 -->
```csharp
protected override void OnModelCreating(ModelBuilder modelBuilder)
{
    // Apply to ALL entities inheriting AuditableEntity
    foreach (var entityType in modelBuilder.Model.GetEntityTypes())
    {
        // 1. Soft-delete filter — hides IsDeleted=true entities
        if (typeof(AuditableEntity).IsAssignableFrom(entityType.ClrType))
        {
            var parameter = Expression.Parameter(entityType.ClrType, "e");
            var prop = Expression.Property(parameter, nameof(AuditableEntity.IsDeleted));
            var filter = Expression.Lambda(Expression.Not(prop), parameter);
            modelBuilder.Entity(entityType.ClrType).HasQueryFilter(filter);
        }

        // 2. Tenant isolation filter — scopes to current tenant
        if (typeof(ITenantAwareEntity).IsAssignableFrom(entityType.ClrType))
        {
            // Adds: WHERE TenantId = @currentTenantId
            // Applied automatically via IDataScopeService
        }
    }
}
```

> [!TIP]
> Verwenden Sie IgnoreQueryFilters() nur bei Papierkorb-Operationen und mandantenübergreifenden Abfragen durch SuperAdmins. Kombinieren Sie es immer mit einem expliziten Mandantenfilter.

## Best Practices

| ✅ DO | ❌ DON'T |
| --- | --- |
| ✅ Inherit from AuditableEntity for all business entities | ❌ Never hard-delete entities — always soft-delete via AuditableEntity |
| ✅ Use Guid IDs for all entities | ❌ Never inject DbContext into domain entities |
| ✅ Implement ITenantAwareEntity for tenant-scoped data | ❌ Never skip ITenantAwareEntity for tenant-specific data |
| ✅ Keep entities pure — no infrastructure dependencies | ❌ Never put business logic in repositories |
| ✅ Use domain events instead of calling services directly | ❌ Never call external services from entity methods |
| ✅ Define repositories as interfaces in Domain layer | ❌ Never use auto-increment IDs (Guid only) |

---

## See Also

- [Backend-Architektur](../../technical-docs/02-architecture)
- [CQRS-Muster](../../technical-docs/02-architecture)
- [Datenfluss](../../technical-docs/02-architecture)



---

# Domain Events

IDomainEvent-Schnittstelle, Outbox-Pattern, OutboxInterceptor, OutboxProcessor und zuverlässige Ereignisübermittlung.

Domain-Events repräsentieren signifikante Vorkommnisse in der Geschäftsdomäne. SCRIPE verwendet das Outbox-Pattern, um eine zuverlässige Übermittlung zu garantieren.

## IDomainEvent-Schnittstelle

Alle Domain-Events implementieren die IDomainEvent-Schnittstelle, die von AstraFlow mediators INotification erbt. Dies ermöglicht In-Process-Pub/Sub.

<!-- Core.Domain/Events/IDomainEvent.cs -->
```csharp
/// <summary>
/// Marker interface for domain events. Enables event-driven architecture.
/// Domain events stay domain-pure; the Application layer wraps them for dispatch.
/// </summary>
public interface IDomainEvent
{
    DateTime OccurredOn { get; }
    Guid EventId { get; }
}

public abstract record DomainEvent : IDomainEvent
{
    public DateTime OccurredOn { get; } = DateTime.UtcNow;
    public Guid EventId { get; } = Guid.NewGuid();
}
```

## Veröffentlichungs- & Behandlungsfluss

Domain-Events folgen einem 6-stufigen Lebenszyklus: Entität löst Event aus, OutboxInterceptor fängt es ab, wird als OutboxMessage persistiert, OutboxProcessor ruft es ab und veröffentlicht es via AstraFlow mediator.

**Domain Event Flow**

```mermaid
graph LR
    entity(["Entity.RaiseDomainEvent()"])
    interceptor{{"OutboxInterceptor"}}
    %% interceptor: Captures events before SaveChanges
    outbox(["OutboxMessage Table"])
    %% outbox: Persisted in same transaction
    processor(["OutboxProcessor"])
    %% processor: Background job, polls every 5s
    mediator(["AstraFlow mediator Publish"])
    handler(["IDomainEventHandler<T>"])
    %% handler: One or more handlers
    entity -->|"SaveChanges"| interceptor
    interceptor -->|"same DB transaction"| outbox
    outbox -->|"polls unprocessed"| processor
    processor -->|"deserialize & publish"| mediator
    mediator -->|"fan-out"| handler
```

### IDomainEventPublisher

#### Interface

<!-- IDomainEventPublisher.cs -->
```csharp
/// <summary>
/// Abstraction for publishing domain events.
/// Default implementation uses AstraFlow mediator for in-process pub/sub.
/// </summary>
public interface IDomainEventPublisher
{
    Task PublishAsync<TEvent>(TEvent domainEvent, CancellationToken ct = default)
        where TEvent : IDomainEvent;
    Task PublishAllAsync(IEnumerable<IDomainEvent> events, CancellationToken ct = default);
}
```

#### AstraFlow mediator Implementation

<!-- ScripeDomainEventPublisher.cs -->
```csharp
public class ScripeDomainEventPublisher : IDomainEventPublisher
{
    private readonly IPublisher _publisher;

    public ScripeDomainEventPublisher(IPublisher publisher)
        => _publisher = publisher;

    public async Task PublishAsync<TEvent>(TEvent domainEvent, CancellationToken ct)
        where TEvent : IDomainEvent
    {
        var notification = new DomainEventNotification<TEvent>(domainEvent);
        await _publisher.Publish(notification, ct);
    }

    public async Task PublishAllAsync(IEnumerable<IDomainEvent> events, CancellationToken ct)
    {
        foreach (var domainEvent in events)
        {
            var notificationType = typeof(DomainEventNotification<>)
                .MakeGenericType(domainEvent.GetType());
            var notification = Activator.CreateInstance(notificationType, domainEvent);
            if (notification != null)
                await _publisher.Publish(notification, ct);
        }
    }
}
```

#### Handler Interface

<!-- IDomainEventHandler.cs -->
```csharp
/// <summary>
/// Handler for domain events. Implement this to react to domain events.
/// Multiple handlers can subscribe to the same event type.
/// </summary>
public interface IDomainEventHandler<TEvent> :
    INotificationHandler<DomainEventNotification<TEvent>>
    where TEvent : IDomainEvent
{ }
```

## Outbox-Pattern

Das Outbox-Pattern löst das Dual-Write-Problem: Wie man atomar die Datenbank aktualisiert UND ein Ereignis veröffentlicht.

> [!WARNING]
> Das Outbox-Pattern bietet eine At-Least-Once-Zustellung, keine Exactly-Once. Event-Handler müssen idempotent sein.

### OutboxMessage Entität

<!-- Core.Infrastructure/Outbox/OutboxMessage.cs -->
```csharp
/// <summary>
/// Represents a domain event persisted in the outbox table.
/// Ensures reliable event delivery even if the app crashes after SaveChanges.
/// </summary>
public class OutboxMessage
{
    public Guid Id { get; set; }
    public string Type { get; set; } = string.Empty;     // Full type name
    public string Content { get; set; } = string.Empty;  // JSON-serialized event
    public DateTime OccurredOnUtc { get; set; }
    public DateTime? ProcessedOnUtc { get; set; }         // null = unprocessed
    public string? Error { get; set; }                    // Error message if failed
    public int RetryCount { get; set; }                   // Number of processing attempts
}
```

### OutboxInterceptor

Der OutboxInterceptor sammelt alle Domain-Events von getrackten Entitäten, serialisiert sie und fügt sie demselben Datenbankkontext hinzu.

<!-- Core.Infrastructure/Outbox/OutboxInterceptor.cs -->
<!-- highlight lines: 16, 17, 18, 19, 29, 30, 31, 32, 33, 34, 37 -->
```csharp
/// <summary>
/// EF Core SaveChanges interceptor that captures domain events
/// and persists them to the Outbox table in the SAME transaction.
/// This guarantees atomicity: entity changes + events are committed together.
/// </summary>
public class OutboxInterceptor : SaveChangesInterceptor
{
    public override async ValueTask<InterceptionResult<int>> SavingChangesAsync(
        DbContextEventData eventData,
        InterceptionResult<int> result,
        CancellationToken ct = default)
    {
        var context = eventData.Context!;

        // 1. Collect all domain events from tracked entities
        var entities = context.ChangeTracker
            .Entries<Entity<Guid>>()
            .Where(e => e.Entity.DomainEvents.Any())
            .ToList();

        var domainEvents = entities
            .SelectMany(e => e.Entity.DomainEvents)
            .ToList();

        // 2. Clear events from entities (prevent re-processing)
        entities.ForEach(e => e.Entity.ClearDomainEvents());

        // 3. Convert domain events → OutboxMessages
        var outboxMessages = domainEvents.Select(evt => new OutboxMessage
        {
            Id = Guid.NewGuid(),
            Type = evt.GetType().AssemblyQualifiedName!,
            Content = JsonSerializer.Serialize(evt, evt.GetType()),
            OccurredOnUtc = DateTime.UtcNow,
        });

        // 4. Add to outbox table (same transaction as entity changes)
        await context.Set<OutboxMessage>().AddRangeAsync(outboxMessages, ct);

        return await base.SavingChangesAsync(eventData, result, ct);
    }
}
```

### OutboxProcessor

Ein BackgroundService, der die OutboxMessage-Tabelle alle 5 Sekunden nach unverarbeiteten Nachrichten abfragt.

<!-- Core.Infrastructure/Outbox/OutboxProcessor.cs — Simplified -->
<!-- highlight lines: 16, 17, 18, 19, 20, 31, 34 -->
```csharp
/// <summary>
/// Background service that polls the Outbox table for unprocessed messages
/// and publishes them via AstraFlow mediator. Runs every 5 seconds.
/// </summary>
public class OutboxProcessor : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        while (!ct.IsCancellationRequested)
        {
            using var scope = _serviceScopeFactory.CreateScope();
            var dbContext = scope.ServiceProvider.GetRequiredService<OutboxDbContext>();
            var publisher = scope.ServiceProvider.GetRequiredService<IDomainEventPublisher>();

            // 1. Get unprocessed messages (batch of 20)
            var messages = await dbContext.OutboxMessages
                .Where(m => m.ProcessedOnUtc == null)
                .OrderBy(m => m.OccurredOnUtc)
                .Take(20)
                .ToListAsync(ct);

            foreach (var message in messages)
            {
                try
                {
                    // 2. Deserialize event
                    var type = Type.GetType(message.Type)!;
                    var domainEvent = (IDomainEvent)JsonSerializer
                        .Deserialize(message.Content, type)!;

                    // 3. Publish via AstraFlow mediator
                    await publisher.PublishAsync(domainEvent, ct);

                    // 4. Mark as processed
                    message.ProcessedOnUtc = DateTime.UtcNow;
                }
                catch (Exception ex)
                {
                    message.Error = ex.Message;
                    message.RetryCount++;
                }
            }

            await dbContext.SaveChangesAsync(ct);
            await Task.Delay(TimeSpan.FromSeconds(5), ct);
        }
    }
}
```

### Outbox Cleanup Job

Ein wiederkehrender Hangfire-Job läuft täglich, um verarbeitete Outbox-Nachrichten zu löschen, die älter als 7 Tage sind.

<!-- OutboxCleanupJob.cs -->
```csharp
/// <summary>
/// Recurring job that deletes processed outbox messages older than 7 days.
/// Runs daily at 2:00 AM UTC via Hangfire.
/// </summary>
public class OutboxCleanupJob : RecurringJobBase
{
    public override string JobId => "outbox-cleanup";
    public override string CronExpression => "0 2 * * *"; // Daily at 2 AM

    public override async Task ExecuteAsync(CancellationToken ct)
    {
        var cutoff = DateTime.UtcNow.AddDays(-7);
        var deleted = await _dbContext.OutboxMessages
            .Where(m => m.ProcessedOnUtc != null && m.ProcessedOnUtc < cutoff)
            .ExecuteDeleteAsync(ct);

        _logger.LogInformation("Cleaned up {Count} outbox messages", deleted);
    }
}
```

## Outbox Architektur-Zusammenfassung

| Component | File | Responsibility |
| --- | --- | --- |
| OutboxMessage | Outbox/OutboxMessage.cs | Entity representing a persisted domain event |
| OutboxInterceptor | Outbox/OutboxInterceptor.cs | EF interceptor — captures events in same transaction |
| OutboxDbContext | Outbox/OutboxDbContext.cs | Dedicated DbContext for the outbox table |
| OutboxProcessor | Outbox/OutboxProcessor.cs | Background service — polls and publishes events |
| OutboxCleanupJob | Outbox/OutboxCleanupJob.cs | Hangfire recurring job — cleans processed messages |
| IDomainEventPublisher | Events/IDomainEventPublisher.cs | Abstraction for publishing domain events |
| ScripeDomainEventPublisher | Events/ScripeDomainEventPublisher.cs | In-process pub/sub via AstraFlow mediator |
| DomainEventNotification | Events/DomainEventNotification.cs | Wrapper to bridge IDomainEvent → INotification |

## Erstellen benutzerdefinierter Domain-Events

Folgen Sie diesen 3 Schritten, um ein neues Domain-Event hinzuzufügen.

### Step 1: 1. Event definieren

Erstellen Sie einen Record, der IDomainEvent implementiert.

<!-- Identity.Domain/Events/AdminCreatedEvent.cs -->
```csharp
// 1. Define the event
public record AdminCreatedEvent(
    Guid AdminId,
    string Email,
    string TenantId
) : IDomainEvent;
```

### Step 2: 2. Aus dem Command Handler auslösen

Rufen Sie entity.RaiseDomainEvent() auf, dann SaveChangesAsync.

<!-- CreateAdminCommandHandler.cs -->
```csharp
// 2. Raise the event from entity/command handler
public class CreateAdminCommandHandler : ICommandHandler<CreateAdminCommand, Guid>
{
    public async Task<Result<Guid>> Handle(CreateAdminCommand command, CancellationToken ct)
    {
        var admin = new Admin { /* ... */ };
        await _repository.AddAsync(admin, ct);

        // Raise domain event
        admin.RaiseDomainEvent(new AdminCreatedEvent(
            admin.Id, admin.Email, admin.TenantId.ToString()
        ));

        await _repository.SaveChangesAsync(ct);
        // OutboxInterceptor captures the event automatically!
        return Result.Success(admin.Id);
    }
}
```

### Step 3: 3. Event-Handler erstellen

Implementieren Sie INotificationHandler<DomainEventNotification>.

<!-- SendWelcomeEmailOnAdminCreated.cs -->
```csharp
// 3. Handle the event (one or more handlers)
public class SendWelcomeEmailOnAdminCreated
    : INotificationHandler<DomainEventNotification>
{
    public async Task Handle(DomainEventNotification notification, CancellationToken ct)
    {
        if (notification.DomainEvent is not AdminCreatedEvent evt) return;

        await _emailService.SendAsync(new EmailMessage
        {
            To = evt.Email,
            Template = "welcome-admin",
            Variables = new { Name = evt.Email }
        });
    }
}
```

## Zuverlässigkeitsgarantien

| ✅ Mit Outbox-Pattern | ❌ Ohne Outbox-Pattern |
| --- | --- |
| ✅ Events persisted in same DB transaction as entity changes | ❌ Events published in-memory — lost if app crashes |
| ✅ Survives application crashes — events are in the database | ❌ No guarantee of delivery after SaveChanges |
| ✅ At-least-once delivery guaranteed | ❌ Race condition: DB saved but event publish fails |
| ✅ Automatic retry with configurable retry count | ❌ No retry mechanism for failed handlers |
| ✅ Cleanup job removes old processed messages | ❌ No auditing of which events were processed |
| ✅ Events processed in order (by OccurredOnUtc) | ❌ Order not guaranteed in async scenarios |

---

## See Also

- [Domain Model](../../technical-docs/02-architecture)
- [CQRS-Pipeline](../../technical-docs/02-architecture)
- [Backend-Architektur](../../technical-docs/02-architecture)



---

# CQRS-Pipeline

SCRIPE-Mediator-Pipeline-Behaviors: LoggingBehavior, ValidationBehavior, FeatureCheckBehavior, WebhookDispatchBehavior, CachingBehavior, Result-Pattern und vollständiger Command/Query-Katalog.

Jeder Command und jede Query in SCRIPE läuft durch eine konfigurierbare SCRIPE-Mediator-Pipeline mit 5 integrierten Behaviors: LoggingBehavior, ValidationBehavior, FeatureCheckBehavior, WebhookDispatchBehavior und CachingBehavior. Die Reihenfolge wird über appsettings oder Umgebungsvariablen gesteuert und beim Start validiert.

## Pipeline-Übersicht

Die Standardreihenfolge ist Logging -> Validation -> FeatureCheck -> WebhookDispatch -> Caching -> Handler. Validierung und Feature-Prüfung laufen bewusst vor dem Cache-Lookup, während Cache-Invalidierung nach erfolgreichen Mutationen vor dem Webhook-Versand entrollt.

**AstraFlow mediator Pipeline — Request Lifecycle**

```mermaid
graph LR
    controller["Controller"]
    %% controller: API endpoint entry
    mediator(["ISender.Send()"])
    logging(["LoggingBehavior"])
    %% logging: Structured request logging
    validation{{"ValidationBehavior"}}
    %% validation: FluentValidation rules
    feature{{"FeatureCheckBehavior"}}
    %% feature: Edition feature gates
    webhook(["WebhookDispatchBehavior"])
    %% webhook: Post-handler webhook dispatch
    caching(["CachingBehavior"])
    %% caching: Cache hit/miss and post-handler invalidation
    handler(["Command/Query Handler"])
    %% handler: Business logic
    result(["Result<T>"])
    %% result: Success or error
    controller --> mediator
    mediator -->|"1st behavior"| logging
    logging -->|"2nd behavior"| validation
    validation -->|"if valid"| feature
    feature -->|"if enabled"| webhook
    webhook -->|"pre-handler pass"| caching
    caching -->|"cache miss / mutation"| handler
    handler --> result
```

## Trennung von Command vs Query

CQRS trennt Schreibvorgänge (Commands) von Lesevorgängen (Queries).

| Commands (Schreiben) | Queries (Lesen) |
| --- | --- |
| ✅ Modify state (Create, Update, Delete) |  Read-only — never modify state |
| ✅ Return Result<T> with success value or error |  Return Result<T> with data or error |
| ✅ Validated by FluentValidation |  May use caching (CachingBehavior) |
| ✅ Trigger domain events |  No side effects |
| ✅ Invalidate caches |  May use IDataScopeService for tenant filtering |
| ✅ Logged with full request body |  Optimized with AsNoTracking() |
| ✅ Example: CreateAdminCommand, DeleteUserCommand |  Example: GetAdminsQuery, GetTenantByIdQuery |

## Result-Muster (Result Pattern)

Alle Handler geben Result<T> zurück, anstatt Exceptions für erwartete Fehler auszulösen.

<!-- Core.Application/Common/Result.cs -->
```csharp
/// <summary>
/// Discriminated union for operation results.
/// Eliminates exceptions for expected failure cases.
/// </summary>
public class Result<T>
{
    public bool IsSuccess { get; }
    public bool IsFailure => !IsSuccess;
    public T Value { get; }           // Only valid when IsSuccess
    public AppError Error { get; }     // Only valid when IsFailure

    // Factory methods
    public static Result<T> Success(T value) => new(value);
    public static Result<T> Failure(AppError error) => new(error);

    // Implicit conversions
    public static implicit operator Result<T>(T value) => Success(value);
    public static implicit operator Result<T>(AppError error) => Failure(error);
}

/// <summary>
/// Structured error with code, message, and optional details.
/// </summary>
public record AppError(
    string Code,           // e.g., "Admin.NotFound"
    string Message,        // e.g., "Admin with ID {id} was not found"
    object? Details = null  // Optional additional context
);
```

<!-- Controller — Pattern matching on Result -->
```csharp
[HttpGet("{id}")]
public async Task<IActionResult> GetAdmin(string id)
{
    var result = await _sender.Send(new GetAdminByIdQuery(id));

    return result.IsSuccess
        ? Ok(result.Value)         // 200 with data
        : NotFound(new {            // 404 with error
            error = result.Error.Message
        });
}
```

## ValidationBehavior

ValidationBehavior läuft direkt nach dem Logging. Es sammelt alle IValidator<TRequest>-Validatoren, gibt strukturierte Result-Fehler für ungültige Requests zurück und verhindert, dass ungültige Requests Handler oder Cache erreichen.

<!-- Core.Application/Behaviors/ValidationBehavior.cs -->
<!-- highlight lines: 20, 21, 25, 26, 27, 28, 29, 32, 33, 34, 35, 38 -->
```csharp
/// <summary>
/// AstraFlow mediator pipeline behavior that runs FluentValidation validators
/// BEFORE the request handler executes.
/// If validation fails, returns Result.Failure without hitting the handler.
/// </summary>
public class ValidationBehavior<TRequest, TResponse>
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : AstraFlow.Mediator.IRequest<TResponse>
{
    private readonly IEnumerable<IValidator<TRequest>> _validators;

    public ValidationBehavior(IEnumerable<IValidator<TRequest>> validators)
        => _validators = validators;

    public async Task<TResponse> Handle(
        TRequest request,
        RequestHandlerDelegate<TResponse> next,
        CancellationToken ct)
    {
        if (!_validators.Any())
            return await next(); // No validators registered

        var context = new ValidationContext<TRequest>(request);

        var failures = _validators
            .Select(v => v.Validate(context))
            .SelectMany(result => result.Errors)
            .Where(failure => failure != null)
            .ToList();

        if (failures.Any())
        {
            // Return validation error without executing handler
            var errors = failures.Select(f => new {
                Field = f.PropertyName,
                Message = f.ErrorMessage
            });
            throw new ValidationException(failures);
        }

        return await next(); // All valid — proceed to handler
    }
}
```

### Beispiele für Validatoren

#### CreateAdminValidator

<!-- CreateAdminCommandValidator.cs -->
```csharp
public class CreateAdminCommandValidator
    : AbstractValidator<CreateAdminCommand>
{
    public CreateAdminCommandValidator(IAdminRepository repo)
    {
        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("Email is required")
            .EmailAddress().WithMessage("Invalid email format")
            .MustAsync(async (email, ct) =>
                !await repo.EmailExistsAsync(email, ct))
            .WithMessage("Email already in use");

        RuleFor(x => x.FirstName)
            .NotEmpty().WithMessage("First name is required")
            .MaximumLength(100);

        RuleFor(x => x.Password)
            .NotEmpty()
            .MinimumLength(8)
            .Matches("[A-Z]").WithMessage("Must contain uppercase")
            .Matches("[a-z]").WithMessage("Must contain lowercase")
            .Matches("[0-9]").WithMessage("Must contain digit")
            .Matches("[^a-zA-Z0-9]").WithMessage("Must contain special char");
    }
}
```

#### AdminLoginValidator

<!-- AdminLoginCommandValidator.cs -->
```csharp
public class AdminLoginCommandValidator
    : AbstractValidator<AdminLoginCommand>
{
    public AdminLoginCommandValidator()
    {
        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("Email is required")
            .EmailAddress();

        RuleFor(x => x.Password)
            .NotEmpty().WithMessage("Password is required");
    }
}
```

#### CreateTenantValidator

<!-- CreateTenantCommandValidator.cs -->
```csharp
public class CreateTenantCommandValidator
    : AbstractValidator<CreateTenantCommand>
{
    public CreateTenantCommandValidator(ITenantRepository repo)
    {
        RuleFor(x => x.Name)
            .NotEmpty()
            .MaximumLength(200)
            .MustAsync(async (name, ct) =>
                !await repo.NameExistsAsync(name, ct))
            .WithMessage("Tenant name already exists");

        RuleFor(x => x.Slug)
            .NotEmpty()
            .Matches("^[a-z0-9-]+$")
            .WithMessage("Slug must be lowercase alphanumeric with dashes");
    }
}
```

## LoggingBehavior

Protokolliert jede AstraFlow mediator-Anfrage mit Benutzer-ID, Mandanten-ID, Request-Typ und Ausführungszeit.

<!-- Core.Application/Behaviors/LoggingBehavior.cs -->
<!-- highlight lines: 28, 29, 30, 31, 32 -->
```csharp
/// <summary>
/// Pipeline behavior that logs every AstraFlow mediator request with timing.
/// Logs: request type, user ID, tenant ID, execution time, and outcome.
/// Warns if execution exceeds 500ms threshold.
/// </summary>
public class LoggingBehavior<TRequest, TResponse>
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : AstraFlow.Mediator.IRequest<TResponse>
{
    public async Task<TResponse> Handle(
        TRequest request,
        RequestHandlerDelegate<TResponse> next,
        CancellationToken ct)
    {
        var requestName = typeof(TRequest).Name;
        var userId = _currentUser.GetUserId();
        var tenantId = _currentUser.GetTenantId();

        _logger.LogInformation(
            "Handling {RequestName} | User: {UserId} | Tenant: {TenantId}",
            requestName, userId, tenantId);

        var stopwatch = Stopwatch.StartNew();
        var response = await next();
        stopwatch.Stop();

        var elapsed = stopwatch.ElapsedMilliseconds;

        if (elapsed > 500) // Slow request warning
        {
            _logger.LogWarning(
                "SLOW: {RequestName} took {ElapsedMs}ms | User: {UserId}",
                requestName, elapsed, userId);
        }
        else
        {
            _logger.LogInformation(
                "Completed {RequestName} in {ElapsedMs}ms",
                requestName, elapsed);
        }

        return response;
    }
}
```

## CachingBehavior

Überprüft den Cache auf vorhandene Ergebnisse für ICacheable-Abfragen, bevor der Handler ausgeführt wird.

<!-- Core.Application/Behaviors/CachingBehavior.cs -->
<!-- highlight lines: 18, 19, 22, 23, 33, 34, 35, 36 -->
```csharp
/// <summary>
/// Pipeline behavior that caches query results.
/// Queries opt-in by implementing ICacheable interface.
/// Supports both MemoryCache and Redis via ICacheService.
/// </summary>
public class CachingBehavior<TRequest, TResponse>
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : AstraFlow.Mediator.IRequest<TResponse>
{
    private readonly ICacheService _cache;

    public async Task<TResponse> Handle(
        TRequest request,
        RequestHandlerDelegate<TResponse> next,
        CancellationToken ct)
    {
        // Only cache requests that implement ICacheable
        if (request is not ICacheable cacheable)
            return await next();

        var cacheKey = cacheable.CacheKey;
        var cached = await _cache.GetAsync<TResponse>(cacheKey, ct);

        if (cached is not null)
        {
            _logger.LogDebug("Cache HIT: {CacheKey}", cacheKey);
            return cached;
        }

        _logger.LogDebug("Cache MISS: {CacheKey}", cacheKey);
        var response = await next();

        await _cache.SetAsync(
            cacheKey,
            response,
            cacheable.CacheDuration ?? TimeSpan.FromMinutes(5),
            ct);

        return response;
    }
}

/// <summary>
/// Implement this interface on queries to enable caching.
/// </summary>
public interface ICacheable
{
    string CacheKey { get; }
    TimeSpan? CacheDuration => null; // Default: 5 minutes
}
```

## Katalog der Commands & Queries

Die folgende Tabelle listet jeden Befehl, jede Abfrage und jeden Validator im System auf.

| Category | Commands | Queries | Validators |
| --- | --- | --- | --- |
| Admin Management | Create, Update, Delete, SetActive, BulkActivate, BulkDeactivate, BulkDelete, ChangePassword, ResetPassword | GetAdmins, GetAdminById, GetCurrentAdmin, GetAdminRoles, MySecurityLog, MySessions | CreateAdminValidator, AssignRoleValidator |
| Admin Auth | Login, RefreshToken, Logout, UpdateProfile, ChangePassword, UploadAvatar, RemoveAvatar | GetCurrentAdmin | AdminLoginValidator |
| User Management | Update, Delete, SetActive, Unlock, BulkActivate, BulkDeactivate, BulkDelete, BulkAll variants | GetUsers, GetUserById, GetCurrentUser | RegisterUserValidator, UserLoginValidator |
| User Auth | Login, Register, ExternalLogin, RefreshToken, Logout, VerifyEmail, VerifyPhone, SendVerification, RequestPasswordReset, ResetPassword | GetCurrentUser | — |
| 2FA (Admin & User) | Enable2FA, Confirm2FA, Disable2FA, RegenerateBackupCodes | — (part of auth flow) | — |
| Roles | Create, Update, Delete, AssignPermissions, Clone, SyncScopes | GetRoles, GetRoleById, GetRolePermissions, MyTenantRoles, MyTenantAvailablePermissions | CreateRoleValidator |
| Tenants | Create, Update, Delete, UpdateSettings, UpdateMySettings | GetTenants, GetById, Hierarchy, Children, MyChildren, Settings, Stats, Admins, Roles, Permissions | CreateTenantValidator |
| Permissions | — (seeded at startup) | GetAll, GetMyPermissions, GetById, GetCategories, AvailableForTenantCreation | — |
| Menus | Create, Update, Delete, Reorder, SetRoleVisibility, SetTenantOverride | GetAllMenuItems, GetMyMenu, GetMyOverrides | — |
| Impersonation | Impersonate, StopImpersonation, TransferAdmin, TransferProtection | — | — |
| Emails | SendManual, SendBulk, Cancel, Resend | EmailQueries (list, stats), SearchRecipients | SendManualEmailValidator |
| Webhooks | Subscribe, Update, Delete, Test | GetSubscriptions | — |
| Notifications | Send (via service), MarkAsRead, MarkAllAsRead, Delete | GetNotifications, GetUnreadCount, SearchTargets | — |
| Message Templates | Create, Update, Delete | GetAll, GetById, Preview, Render | CreateValidator, UpdateValidator |
| Dashboard | — (read-only) | Summary, LoginActivity, RecentChanges, EventDistribution, SecurityEvents, TopBlockedIPs | — |
| Dashboard Export | ExportOverview, ExportAnalytics, ExportSecurity | — | — |
| RecycleBin | Restore, Purge | GetDeletedItems | — |
| Audit | — (auto-captured) | Search, Export | — |

## Pipeline-Registrierung

Behaviors werden in AddCoreApplication() registriert.

<!-- Core.Application/DependencyInjection.cs -->
<!-- highlight lines: 4, 5, 8, 9, 12, 15, 16 -->
```csharp
public static IServiceCollection AddCoreApplication(
    this IServiceCollection services,
    IConfiguration? configuration = null,
    params Type[] handlerAssemblyMarkerTypes)
{
    var mediatorOptions = configuration?
        .GetSection(MediatorOptions.SectionName)
        .Get<MediatorOptions>() ?? new MediatorOptions();

    services.AddScripeMediator(
        validateRequestCoverage: mediatorOptions.ValidateRequestHandlerCoverage,
        assemblyMarkerTypes: handlerAssemblyMarkerTypes);

    RegisterConfiguredPipelineBehaviors(services, mediatorOptions);

    foreach (var markerType in handlerAssemblyMarkerTypes)
        services.AddValidatorsFromAssemblyContaining(markerType);

    return services;
}
```

> [!TIP]
> Die Standardsicherheitsprüfung lehnt Pipeline-Reihenfolgen ab, in denen Caching vor Validation oder FeatureCheck läuft. Deaktiviere Mediator__EnforceSecurityPipelineOrder nur, wenn du das Risiko vollständig kontrollierst.

---

## See Also

- [CQRS-Muster](../../technical-docs/02-architecture)
- [Domain Events](../../technical-docs/02-architecture)
- [Backend-Architektur](../../technical-docs/02-architecture)



---

# Dependency Injection (DI)

Program.cs Registrierungsablauf, Modul-DI-Muster, Service Discovery, Core + Identity Service Maps, Lebenszyklus-Regeln und YARP Gateway.

SCRIPE verwendet den in .NET integrierten Dependency-Injection-Container mit einem strukturierten Registrierungsmuster.

## DI-Registrierungsarchitektur

Die Program.cs folgt einer strengen 4-Phasen-Registrierungsreihenfolge: (1) Kerninfrastruktur, (2) CORS & Rate Limiting, (3) Module, (4) Application Layer (AstraFlow mediator).

**Dependency Injection Registration Flow**

```mermaid
graph TD
    program(["Program.cs"])
    %% program: Entry point — orchestrates all registrations
    core-infra(["AddCoreInfrastructure()"])
    %% core-infra: Core services: cache, blob, audit, etc.
    core-app(["AddCoreApplication()"])
    %% core-app: AstraFlow mediator, behaviors, validators
    identity(["AddIdentityModule()"])
    %% identity: Repositories, services, DbContext
    cors["AddCorsConfiguration()"]
    rate["AddRateLimitingConfiguration()"]
    bg{{"AddBackgroundJobsConfiguration()"}}
    signalr["AddSignalRConfiguration()"]
    program -->|"1st"| core-infra
    program --> cors
    program --> rate
    program -->|"Module"| identity
    program -->|"after modules"| core-app
    program --> bg
    program --> signalr
```

## Modul-Registrierungsmuster

Jedes Modul stellt eine Erweiterungsmethode AddXxxModule() bereit, die all seine Services registriert.

<!-- Program.cs — Module Registration Pattern -->
<!-- highlight lines: 4, 5, 6, 17, 18, 19, 20 -->
```csharp
var builder = WebApplication.CreateBuilder(args);

// ─── Environment Detection ─────────────────────────────
var moduleName = Environment.GetEnvironmentVariable("MODULE_NAME") ?? "";
var isMonolith = string.IsNullOrEmpty(moduleName);
var isGateway = moduleName.Equals("Gateway", StringComparison.OrdinalIgnoreCase);

// ─── Core Infrastructure (always registered) ───────────
builder.Services.AddInfrastructureServices(builder.Configuration);
builder.Services.AddCorsConfiguration(builder.Configuration);
builder.Services.AddRateLimitingConfiguration();
builder.Services.AddCoreInfrastructure(builder.Configuration);

// ─── Module Registration (conditional) ──────────────────
var mediatorAssemblies = new List<Type>();

if (isMonolith || moduleName == "Identity")
{
    mediatorAssemblies.Add(typeof(Identity.Application.DependencyInjection));
    builder.Services.AddIdentityModule(builder.Configuration);
}

// Future modules follow same pattern:
// if (isMonolith || moduleName == "Inventory")
// {
//     mediatorAssemblies.Add(typeof(Inventory.Application.DependencyInjection));
//     builder.Services.AddInventoryModule(builder.Configuration);
// }

// ─── Application Layer (needs all module assemblies) ────
builder.Services.AddCoreApplication(mediatorAssemblies.ToArray());
```

> [!NOTE]
> Im Monolith-Modus werden ALLE Module geladen. Im Microservice-Modus läuft jedes Modul als eigenständiger Prozess.

## Module Controller Feature Provider

Filtert, welche Controller beim Start basierend auf MODULE_NAME geladen werden.

<!-- ModuleControllerFeatureProvider.cs -->
<!-- highlight lines: 16, 17, 19, 20 -->
```csharp
/// <summary>
/// Custom controller feature provider that filters controllers
/// based on the MODULE_NAME environment variable.
/// In monolith mode: all controllers are loaded.
/// In microservice mode: only controllers with matching [BelongsToModule] are loaded.
/// </summary>
public class ModuleControllerFeatureProvider : ControllerFeatureProvider
{
    private readonly string? _moduleName;

    protected override bool IsController(TypeInfo typeInfo)
    {
        if (!base.IsController(typeInfo))
            return false;

        if (string.IsNullOrEmpty(_moduleName))
            return true; // Monolith: load all

        var attr = typeInfo.GetCustomAttribute<BelongsToModuleAttribute>();
        return attr?.ModuleName == _moduleName;
    }
}

/// <summary>
/// Attribute to tag controllers with their owning module.
/// </summary>
[AttributeUsage(AttributeTargets.Class)]
public class BelongsToModuleAttribute : Attribute
{
    public string ModuleName { get; }
    public BelongsToModuleAttribute(string moduleName)
        => ModuleName = moduleName;
}

// Usage on controllers:
// [BelongsToModule("Identity")]
// public class AdminsController : ControllerBase { }
```

## Service Discovery

Konfigurationsbasierte Service Discovery zur Auflösung von Dienstnamen in URLs.

<!-- ConfigServiceDiscovery.cs -->
```csharp
/// <summary>
/// Discovers service URLs from appsettings.json configuration.
/// Used in microservice mode to route requests between services.
/// </summary>
public class ConfigServiceDiscovery : IServiceDiscovery
{
    private readonly ServiceDiscoveryOptions _options;

    public Task<string> GetServiceUrlAsync(string serviceName)
    {
        if (_options.Services.TryGetValue(serviceName, out var url))
            return Task.FromResult(url);

        throw new InvalidOperationException(
            $"Service '{serviceName}' not registered in ServiceDiscovery config");
    }
}

/// <summary>
/// Configuration for service discovery.
/// </summary>
public class ServiceDiscoveryOptions
{
    public const string SectionName = "ServiceDiscovery";
    public Dictionary<string, string> Services { get; set; } = new();
}
```

<!-- appsettings.json — Service Discovery -->
```json
{
  "ServiceDiscovery": {
    "Services": {
      "Identity": "https://identity-service:5001",
      "Inventory": "https://inventory-service:5002",
      "Gateway": "https://gateway:5000"
    }
  }
}
```

## Core Infrastructure Services

Von AddCoreInfrastructure() registriert und für alle Module verfügbar.

| Interface | Implementation | Lifetime | Purpose |
| --- | --- | --- | --- |
| ICacheService | MemoryCacheService | Singleton | In-memory caching (default) |
| ICacheService | RedisCacheService | Singleton | Distributed caching (production) |
| IBlobStorage | LocalBlobStorage | Singleton | Local file system storage |
| IBlobStorage | AzureBlobStorage | Singleton | Azure Blob Storage |
| IBlobStorage | AwsS3BlobStorage | Singleton | AWS S3 storage |
| IBlobStorage | MinIOBlobStorage | Singleton | MinIO self-hosted storage |
| IAuditService | AuditService | Scoped | Audit log creation and streaming |
| INotificationService | NotificationService | Scoped | Real-time notifications via SignalR |
| IEmailSender | SmtpEmailSender | Scoped | SMTP email sending |
| IEmailSender | DevEmailSender | Scoped | Development: logs emails to console |
| IEmailQueue | EmailQueue | Singleton | In-memory Channel<T> queue |
| IEmailQueue | HangfireEmailQueue | Singleton | Persistent Hangfire queue |
| IFileService | FileService | Scoped | General file management |
| IImageService | ImageService | Scoped | Image resize, validate, process |
| IDownloadService | DownloadService | Scoped | Resumable downloads with Range/ETag |
| IUploadService | UploadService | Scoped | File upload with validation |
| IExportService | CsvExportService | Scoped | CSV data export |
| IExportService | ExcelExportService | Scoped | Excel data export |
| IExportService | PdfExportService | Scoped | PDF data export |
| IWebhookService | WebhookService | Scoped | Webhook event delivery |
| IBackgroundJobService | HangfireBackgroundJobService | Scoped | Enqueue/schedule background jobs |
| IFeatureFlagService | FeatureFlagService | Scoped | Feature flag evaluation |
| IIdEncryptionService | IdEncryptionService | Singleton | External ID obfuscation |
| IDataScopeService | DataScopeService | Scoped | Tenant data scoping |
| ICurrentUser | CurrentUserService | Scoped | JWT claims extraction |

## Identity Module Services

Registriert Repository-Schnittstellen und Service-Schnittstellen (Scoped).

| Interface | Implementation | Purpose |
| --- | --- | --- |
| IAdminRepository | AdminRepository | Admin CRUD operations |
| IUserRepository | UserRepository | User CRUD operations |
| IRoleRepository | RoleRepository | Role management |
| IPermissionRepository | PermissionRepository | Permission queries |
| ITenantRepository | TenantRepository | Tenant CRUD + hierarchy |
| IMenuItemRepository | MenuItemRepository | Menu tree operations |
| IRefreshTokenRepository | RefreshTokenRepository | JWT refresh token storage |
| IOtpCodeRepository | OtpCodeRepository | One-time password codes |
| IRolePermissionRepository | RolePermissionRepository | Role-permission mappings |
| IRoleMenuItemRepository | RoleMenuItemRepository | Role-menu visibility |
| ITenantPermissionRepository | TenantPermissionRepository | Tenant permission overrides |
| ITenantMenuOverrideRepository | TenantMenuOverrideRepository | Tenant menu overrides |
| IRecycleBinRepository | RecycleBinRepository | Soft-deleted entity operations |
| IMessageTemplateRepository | MessageTemplateRepository | Email/notification templates |
| ISentEmailLogRepository | SentEmailLogRepository | Email delivery logs |
| IWebhookRepository | WebhookRepository | Webhook subscriptions |
| IJwtService | JwtService | JWT token generation & validation |
| IOtpService | OtpService | OTP code generation & verification |
| ITfaService | TfaService | Two-factor authentication |
| IExternalAuthService | ExternalAuthService | Google/Facebook/Apple/MS auth |
| IAdminSecurityService | AdminSecurityService | Admin protection & transfer |
| ITenantGuardianService | TenantGuardianService | Tenant hierarchy validation |
| ITenantQuotaService | TenantQuotaService | Tenant resource quotas |
| ITenantPasswordValidator | TenantPasswordValidator | Tenant-level password policies |

## Regeln zur Lebensdauer von Services

| Singleton Lifetime | Scoped Lifetime |
| --- | --- |
| ✅ One instance for entire application lifetime |  One instance per HTTP request |
| ✅ Use for: cache, blob storage, encryption, queues |  Use for: repositories, DbContext, current user |
| ✅ Must be thread-safe |  Automatically disposed at end of request |
| ✅ Cannot inject Scoped services |  Can inject other Scoped and Singleton services |
| ✅ Example: ICacheService, IBlobStorage, IIdEncryptionService |  Example: IAdminRepository, ICurrentUser, IAuditService |

## YARP Gateway-Konfiguration

Das Gateway routet Anfragen an Backend-Microservices basierend auf dem URL-Präfix.

<!-- GatewayConfiguration.cs — YARP Reverse Proxy -->
```csharp
/// <summary>
/// Configures YARP (Yet Another Reverse Proxy) for the API Gateway.
/// Routes requests to appropriate microservices based on path prefix.
/// Only active when MODULE_NAME=Gateway.
/// </summary>
public static class GatewayConfiguration
{
    public static IServiceCollection AddGatewayConfiguration(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        services.AddReverseProxy()
            .LoadFromConfig(configuration.GetSection("ReverseProxy"));

        return services;
    }

    public static WebApplication UseGatewayConfiguration(
        this WebApplication app)
    {
        app.MapReverseProxy();
        return app;
    }
}
```

<!-- appsettings.json — YARP Route Configuration -->
```json
{
  "ReverseProxy": {
    "Routes": {
      "identity-route": {
        "ClusterId": "identity-cluster",
        "Match": { "Path": "/api/v1/auth/{**catch-all}" }
      },
      "admin-route": {
        "ClusterId": "identity-cluster",
        "Match": { "Path": "/api/v1/admins/{**catch-all}" }
      }
    },
    "Clusters": {
      "identity-cluster": {
        "Destinations": {
          "destination1": {
            "Address": "https://identity-service:5001"
          }
        }
      }
    }
  }
}
```

## DI Best Practices

1. Register interfaces in Domain/Application layers, implementations in Infrastructure
2. Use Scoped lifetime for anything that accesses DbContext or HttpContext
3. Use Singleton lifetime for stateless or thread-safe services only
4. Never inject Scoped services into Singleton services (captive dependency)
5. Use IServiceScopeFactory in Singleton services that need Scoped dependencies
6. Keep DependencyInjection.cs in each module as the single registration point
7. Use MODULE_NAME environment variable to control which modules are loaded
8. Register AstraFlow mediator assemblies from each active module for handler discovery
9. Use [BelongsToModule] on every controller for microservice compatibility
10. Test DI registration at startup to catch missing dependencies early

> [!TIP]
> Achten Sie auf Captive Dependencies (wenn ein Singleton einen Scoped-Service injiziert).

---

## See Also

- [Backend-Architektur](../../technical-docs/02-architecture)
- [CQRS-Pipeline](../../technical-docs/02-architecture)
- [Domain Model](../../technical-docs/02-architecture)



---

# Authentifizierung

Duale Authentifizierung (Admin + User), JWT-Tokens, 2FA mit Backup-Codes und mandantenbezogene Passwortrichtlinien.

SCRIPE bietet ein sicheres Authentifizierungssystem mit JWT-Access-Tokens, Refresh-Token-Rotation und optionaler 2FA.

## Authentifizierungs-Ablauf

**Authentication Flow**

```mermaid
graph TD
    login["POST /auth/login"]
    route(["Route Decision"])
    %% route: Check tenantId & isPlatformAdmin flags
    caseA(["Case A: Tenant-Scoped"])
    %% caseA: tenantId provided → strict domain isolation
    caseAp(["Case A': Platform Admin"])
    %% caseAp: isPlatformAdmin = true → direct platform auth
    caseB{{"Case B: Discovery"}}
    %% caseB: No tenantId → workspace discovery
    validate{{"Validate Credentials + BCrypt"}}
    lockout["Check Lockout (5 attempts / 15 min)"]
    pwExpiry{{"Password Expiry Check"}}
    %% pwExpiry: ITenantPasswordValidator → MustChangePassword
    2fa(["2FA Required?"])
    no2fa(["Issue JWT + Refresh Token"])
    yes2fa(["Issue Temporary 2FA Token"])
    verify2fa["POST /auth/verify-2fa"]
    jwt(["Issue Full JWT + Refresh Token"])
    workspace(["Workspace Picker"])
    %% workspace: Frontend shows workspace list
    login --> route
    route -->|"has tenantId"| caseA
    route -->|"isPlatformAdmin"| caseAp
    route -->|"neither"| caseB
    caseA --> validate
    caseAp --> validate
    caseB -->|"1 match"| validate
    caseB -->|"N matches"| workspace
    workspace -.->|"re-login with tenantId"| login
    validate --> lockout
    lockout --> pwExpiry
    pwExpiry --> 2fa
    2fa -->|"No"| no2fa
    2fa -->|"Yes"| yes2fa
    yes2fa --> verify2fa
    verify2fa --> jwt
```

## 



| Case | Condition | Behavior |
| --- | --- | --- |
| A — Tenant-Scoped | tenantId is provided | Strict domain isolation. Only the admin within that exact tenant is matched. |
| A' — Platform Admin | isPlatformAdmin = true | Bypasses workspace discovery. Looks up admin with TenantId = null (platform-level). Prevents workspace picker infinite loop. |
| B — Discovery | No tenantId, not isPlatformAdmin | Step 1: Check for platform admin (TenantId = null). Step 2: Search all tenants by email. 0 → invalid, 1 → direct login, N → return workspace list. |

> [!NOTE]
> 

## 



## 



> [!WARNING]
> 

## JWT-Token Konfiguration

Kurzlebige Access-Tokens (15 Min.) und langlebige Refresh-Tokens (7 Tage), die bei Nutzung rotiert werden.

| Token Type | Lifetime | Storage | Rotation |
| --- | --- | --- | --- |
| Access Token (JWT) | 15 minutes | Memory / Cookie | Refreshed automatically |
| Refresh Token | 7 days | HttpOnly Cookie | Rotated on each use (one-time) |
| 2FA Temporary Token | 5 minutes | Memory | Discarded after 2FA verification |

<!-- JWT Generation -->
<!-- highlight lines: 3, 4, 5 -->
```csharp
var claims = new[]
{
    new Claim(ClaimTypes.NameIdentifier, admin.Id.ToString()),
    new Claim("TenantId", admin.TenantId.ToString()),
    new Claim("IsSuperAdmin", admin.IsSuperAdmin.ToString()),
    new Claim(ClaimTypes.Role, string.Join(",", roleNames)),
};

var token = new JwtSecurityToken(
    issuer: _config["Jwt:Issuer"],
    audience: _config["Jwt:Audience"],
    claims: claims,
    expires: DateTime.UtcNow.AddMinutes(15),
    signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha256)
);
```

## Duale Authentifizierung (Admin & User)

Getrennte Pipelines für Admin- und User-Authentifizierung mit unterschiedlichen Claims und Rechten.

| Feature | Admin Auth | User Auth |
| --- | --- | --- |
| Controller | AdminAuthController | UserAuthController |
| JWT Claims | TenantId, IsSuperAdmin, Roles | NationalId, Gender, Country |
| 2FA Support | Yes (TOTP + backup codes) | No |
| Register | Created by another admin | Self-registration (POST /user-auth/register) |
| Refresh Token | 7-day rotation | 7-day rotation |
| Rate Limiting | 5 attempts / 15 min lockout | 5 attempts / 15 min lockout |
| Session Management | Revoke individual/all sessions | Basic logout |

## Admin-Entität (Sicherheitsfunktionen)

Sicherheitskritische Felder, die das Kontoverhalten steuern.

| Field | Type | Purpose |
| --- | --- | --- |
| IsSuperAdmin | bool | System-level access, bypasses tenant scoping |
| IsProtected | bool | Cannot be deleted, deactivated, or demoted (Guardian enforced) |
| IsLastSuperAdminInTenant | bool (cached) | Safety flag  blocks deletion/deactivation if true |
| PasswordLastChanged | DateTime? | Checked against TenantSettings.PasswordExpiryDays for rotation enforcement |
| UsernameLastChanged | DateTime? | 30-day cooldown on username changes |
| TwoFactorEnabled | bool | Whether 2FA is active for this admin |
| TwoFactorSecret | string? | Secret key for TOTP generation |
| BackupCodesJson | string? | JSON array of hashed backup codes |
| LastTwoFactorCodeUsed | string? | Anti-replay: last OTP code used |
| LastTwoFactorCodeUsedAt | DateTime? | Anti-replay: timestamp of last OTP use |
| FailedLoginAttempts | int | Counter for lockout threshold |
| LockoutEnd | DateTime? | When lockout expires |

## Zwei-Faktor-Authentifizierung (Deep Dive)

2FA via TOTP mit Anti-Replay-Schutz und Backup-Codes.

<!-- 2FA Anti-Replay Protection -->
<!-- highlight lines: 2, 3, 17, 25, 26 -->
```csharp
// In Verify2FA handler:
if (admin.LastTwoFactorCodeUsed == code &&
    admin.LastTwoFactorCodeUsedAt?.AddMinutes(1) > DateTime.UtcNow)
{
    // Same code used within 1 minute  replay attack!
    return Result.Failure("2FA code already used");
}

// Verify TOTP
var totp = new Totp(Base32Encoding.ToBytes(admin.TwoFactorSecret));
bool isValid = totp.VerifyTotp(code, out _);

// If backup code
if (!isValid && admin.BackupCodesJson != null)
{
    var backupCodes = JsonSerializer.Deserialize<List<string>>(admin.BackupCodesJson);
    var hashedCode = HashHelper.Sha256(code);
    if (backupCodes.Remove(hashedCode))  // One-time use
    {
        admin.BackupCodesJson = JsonSerializer.Serialize(backupCodes);
        isValid = true;
    }
}

// Record for anti-replay
admin.LastTwoFactorCodeUsed = code;
admin.LastTwoFactorCodeUsedAt = DateTime.UtcNow;
```

## Mandantenbezogene Passwortrichtlinie

Die Passwortanforderungen sind pro Mandant über TenantSettings konfigurierbar.

| Setting | Default | Description |
| --- | --- | --- |
| MinPasswordLength | 8 | Minimum characters |
| RequireUppercase | true | Must contain A-Z |
| RequireNumber | true | Must contain 0-9 |
| RequireSpecialCharacter | true | Must contain !@#$%... |
| PasswordExpiryDays | 90 | 0 = never expire |
| LockoutThreshold | 5 | Failed attempts before lockout |
| LockoutDurationMinutes | 30 | Lockout duration |
| Require2FA | false | Force 2FA for all admins in tenant |

## Admin Auth Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admin-auth/login` | [Username + password login] | Public | -- |
| `POST` | `/api/v1/admin-auth/refresh` | [Rotate refresh token] | Refresh Token | -- |
| `POST` | `/api/v1/admin-auth/verify-2fa` | [Verify TOTP code or backup code] | 2FA Token | -- |
| `POST` | `/api/v1/admin-auth/logout` | [Revoke current refresh token] | JWT | -- |
| `GET` | `/api/v1/admin-auth/me` | [Current admin profile + roles] | JWT | -- |
| `POST` | `/api/v1/admin-auth/enable-2fa` | [Generate TOTP secret + QR code] | JWT | -- |
| `POST` | `/api/v1/admin-auth/disable-2fa` | [Disable 2FA (requires current code)] | JWT | -- |
| `POST` | `/api/v1/admin-auth/regenerate-backup-codes` | [Generate new set of backup codes] | JWT | -- |
| `POST` | `/api/v1/passkeys/register-challenge` | [Generate challenge for WebAuthn credential registration] | JWT | -- |
| `POST` | `/api/v1/passkeys/register` | [Verify WebAuthn response and save passkey credentials] | JWT | -- |
| `POST` | `/api/v1/passkeys/login-challenge` | [Generate login challenge for WebAuthn assertion] | Public | -- |
| `POST` | `/api/v1/passkeys/login` | [Verify WebAuthn assertion response and login] | Public | -- |
| `POST` | `/api/v1/qr-login/session` | [Create new QR login session] | Public | -- |
| `GET` | `/api/v1/qr-login/poll/{sessionId}` | [Poll QR session status] | Public | -- |
| `POST` | `/api/v1/magic-link/send` | [Send login magic link email] | Public | -- |
| `POST` | `/api/v1/magic-link/login` | [Authenticate using magic link token] | Public | -- |
| `POST` | `/api/v1/phone-otp/send` | [Send login/verification OTP SMS] | Public | -- |
| `POST` | `/api/v1/phone-otp/login` | [Authenticate using phone OTP] | Public | -- |
| `POST` | `/api/v1/self-service-signup/tenant` | [Initiate self-service tenant signup wizard] | Public | -- |
| `POST` | `/api/v1/account-setup/setup` | [First-time administrator password setup] | Public | -- |
| `GET` | `/api/v1/auth/saml/login` | [Initiate SAML SP-initiated login] | Public | -- |
| `POST` | `/api/v1/auth/saml/acs/{providerId}` | [Assertion Consumer Service (SAML callback)] | Public | -- |
| `GET` | `/api/v1/auth/saml/metadata` | [Export SAML IdP metadata] | Public | -- |

## User Auth Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/register` | [Self-registration] | Public | -- |
| `POST` | `/api/v1/user-auth/login` | [Email/phone + password login] | Public | -- |
| `POST` | `/api/v1/user-auth/refresh` | [Rotate refresh token] | Refresh Token | -- |
| `POST` | `/api/v1/user-auth/logout` | [Revoke current session] | JWT | -- |
| `GET` | `/api/v1/user-auth/me` | [Current user profile] | JWT | -- |
| `POST` | `/api/v1/user-auth/verify-email` | [Verify email via OTP] | Public | -- |
| `POST` | `/api/v1/user-auth/verify-phone` | [Verify phone via OTP] | Public | -- |
| `POST` | `/api/v1/user-auth/forgot-password` | [Send password reset OTP] | Public | -- |
| `POST` | `/api/v1/user-auth/reset-password` | [Reset password with OTP] | Public | -- |

## Rate Limiting

Schutz vor Brute-Force-Angriffen durch Limitierung der Authentifizierungsendpunkte.

| Endpoint | Policy | Limit | Window |
| --- | --- | --- | --- |
| /admin-auth/login | Login | 5 requests | 15 minutes |
| /admin-auth/refresh | Refresh | 10 requests | 1 minute |
| /admin-auth/verify-2fa | 2FA | 5 requests | 5 minutes |
| /user-auth/login | Login | 5 requests | 15 minutes |
| /user-auth/register | Register | 3 requests | 1 hour |
| /user-auth/forgot-password | ForgotPwd | 3 requests | 1 hour |

> [!WARNING]
> Nach 5 fehlgeschlagenen Anmeldeversuchen wird das Konto für 15 Minuten gesperrt.

---

## See Also

- [Rollen & Berechtigungen (RBAC)](../../technical-docs/03-features)
- [Audit-System](../../technical-docs/03-features)
- [Authentifizierung im Detail](../../technical-docs/04-security)



---

# Mandantenfähigkeit (Multi-Tenancy)

Datenisolierung auf Zeilenebene, hierarchische Mandanten, mandantenspezifische Einstellungen, Branding und Bereichsarchitektur.

SCRIPE unterstützt vollständige Mandantenfähigkeit (Multi-Tenancy) mit Datenisolierung auf Zeilenebene.

## Architektur

**Multi-Tenant Data Isolation**

```mermaid
graph TD
    req["Incoming Request"]
    jwt(["Extract TenantId from JWT"])
    filter{{"EF Core Global Query Filter"}}
    db(["SELECT * WHERE TenantId = @tid"])
    req --> jwt
    jwt --> filter
    filter --> db
```

| Isolation Level | Implementation | Use Case |
| --- | --- | --- |
| Row-Level (Current) | EF Core Global Query Filters on TenantId | Single database, all tenants share tables |
| Schema-Level (Planned) | Separate schema per tenant | Higher isolation, same database |
| Database-Level (Planned) | Separate database per tenant | Maximum isolation, regulatory compliance |

## Mandanten-Hierarchie

Mandanten bilden eine Baumstruktur (Parent/Child).

<!-- Tenant.cs  Hierarchy Fields -->
<!-- highlight lines: 9, 11, 14 -->
```csharp
public class Tenant : AuditableEntity<Guid>
{
    [Required] [MaxLength(200)]
    public string Name { get; set; } = null!;

    [Required] [MaxLength(50)]
    public string Code { get; set; } = null!;

    public Guid? ParentTenantId { get; set; }     // Self-ref FK †’ tree

    public int HierarchyLevel { get; set; }        // 0 = root, 1 = child, 2 = grandchild...

    [MaxLength(500)]
    public string HierarchyPath { get; set; } = "/"; // Materialized path: "/root-id/child-id/"

    // Navigation
    public virtual Tenant? ParentTenant { get; set; }
    public virtual ICollection<Tenant> ChildTenants { get; set; } = [];
    public virtual TenantSettings? Settings { get; set; }
}
```

**Tenant Hierarchy Example**

```mermaid
graph TD
    root["ACME Corp (Level 0)"]
    branch1{{"Cairo Branch (Level 1)"}}
    branch2{{"Dubai Branch (Level 1)"}}
    dept1(["HR Department (Level 2)"])
    dept2(["Finance Dept (Level 2)"])
    root -->|"ParentTenantId"| branch1
    root -->|"ParentTenantId"| branch2
    branch1 --> dept1
    branch1 --> dept2
```

## Mandanten-Funktionen

### shield Datenisolierung

Isolierung auf Zeilenebene über globale EF Core-Abfragefilter.

### settings Mandantenspezifische Einstellungen

Unabhängige Konfigurationen für Quotas, Sicherheitsrichtlinien und Audit-Einstellungen.

### image Benutzerdefiniertes Branding

Laden Sie Mandanten-Logos hoch und passen Sie Farben an.

### users Benutzer-Scoping

Benutzer gehören zu einem einzigen Mandanten.

### key Rollen-Scoping

Rollen sind auf den Mandanten beschränkt.

### database Daten-Scoping

Sämtliche Geschäftsdaten werden automatisch dem Mandanten zugeordnet.

## Mandanteneinstellungen (Tenant Settings)

Jeder Mandant hat eine unabhängige Konfigurationsentität.

#### Quota Settings

```csharp
// TenantSettings.cs  Quota Group
public int MaxAdmins { get; set; } = -1;       // -1 = unlimited
public int MaxRoles { get; set; } = -1;
public int MaxSubTenants { get; set; } = -1;
```

#### Security Policy

```csharp
// TenantSettings.cs  Per-Tenant Password Policy
public int MinPasswordLength { get; set; } = 8;
public bool RequireUppercase { get; set; } = true;
public bool RequireNumber { get; set; } = true;
public bool RequireSpecialCharacter { get; set; } = true;
public int PasswordExpiryDays { get; set; } = 90;  // 0 = never

// Lockout Policy
public int LockoutThreshold { get; set; } = 5;     // Failed attempts
public int LockoutDurationMinutes { get; set; } = 30;

// Two-Factor Auth
public bool Require2FA { get; set; } = false;
```

#### Audit Config

```csharp
// TenantSettings.cs  Audit Configuration
public int AuditRetentionDays { get; set; } = 365;  // 0 = forever
public bool AuditEnabled { get; set; } = true;
```

#### Branding

```csharp
// TenantSettings.cs  Custom Branding
public string? LogoUrl { get; set; }           // Tenant logo path
public string? PrimaryColor { get; set; }      // Hex color code
public string? CompanyName { get; set; }       // Display name
```

## Automatische Rollenerstellung

Beim Erstellen eines Mandanten werden automatisch Super-Admin- und Standardrollen angelegt.

| Auto-Created Role | Properties | Permissions |
| --- | --- | --- |
| {CODE}_SUPER_ADMIN | IsTenantSuperAdmin=true, IsPermissionLocked=true, IsDeletable=false, Priority=0 | All permissions granted to the tenant |
| {CODE}_DEFAULT | IsDefaultRole=true, IsDeletable=true, Priority=100 | Basic read-only permissions |

## Cascade-Delete-Schutz

Eine Endpunktprüfung zur Vorhersage der Auswirkungen beim Löschen eines Mandanten.

> [!WARNING]
> Eine Endpunktprüfung zur Vorhersage der Auswirkungen beim Löschen eines Mandanten.

## Berechtigungsvererbung

Ein Kind-Mandant kann niemals mehr Rechte haben als sein Eltern-Mandant.

**Permission Inheritance Flow**

```mermaid
graph TD
    parent(["Parent Tenant (100 permissions)"])
    grant{{"Admin grants 60 permissions to child"}}
    child(["Child Tenant (max 60 permissions)"])
    grant2{{"Child grants 30 to grandchild"}}
    grandchild(["Grandchild (max 30 permissions)"])
    parent --> grant
    grant --> child
    child --> grant2
    grant2 --> grandchild
```

## CRUD-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants` | [Paginated list with search, sorting] | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}` | [Full tenant detail with settings] | tenants.view | -- |
| `POST` | `/api/v1/tenants` | [Create tenant (auto-creates 2 roles)] | tenants.create | -- |
| `PUT` | `/api/v1/tenants/{id}` | [Update name, code, description] | tenants.edit | -- |
| `DELETE` | `/api/v1/tenants/{id}` | [Soft-delete (cascade requires tenants.cascade_delete)] | tenants.delete | -- |
| `PUT` | `/api/v1/tenants/{id}/logo` | [Upload tenant branding logo] | tenants.edit | -- |

## Hierarchie-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/hierarchy` | [Full tree structure with levels] | tenants.view | -- |
| `GET` | `/api/v1/tenants/my-children` | [Direct children of current user's tenant] | tenants.view | -- |
| `GET` | `/api/v1/tenants/my-tenant-and-children` | [Current tenant + children (for admin transfer dialog)] | JWT | -- |
| `GET` | `/api/v1/tenants/{id}/children` | [Sub-tenants tab drill-down] | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/descendant-count` | [Cascade delete warning count] | tenants.delete | -- |

## Einstellungs-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/my-settings` | [Get current user's tenant settings] | JWT | -- |
| `PUT` | `/api/v1/tenants/my-settings` | [Update own tenant settings] | tenants.settings | -- |
| `GET` | `/api/v1/tenants/{id}/settings` | [Admin view of any tenant's settings] | tenants.view | -- |
| `PUT` | `/api/v1/tenants/{id}/settings` | [Admin update of any tenant's settings] | tenants.settings | -- |
| `GET` | `/api/v1/tenants/{id}/stats` | [Dashboard KPI statistics per tenant] | tenants.view | -- |

## Berechtigungs-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/creation-permissions` | [Available permissions for new tenant (filtered by parent)] | tenants.create | -- |
| `GET` | `/api/v1/tenants/{id}/permissions` | [Permission pool for role assignment] | tenants.view | -- |
| `PUT` | `/api/v1/tenants/{id}/permissions` | [Update tenant's permission pool] | tenants.settings | -- |

## Drilldown-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/admins` | [List admins in this tenant] | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/roles` | [List roles in this tenant] | tenants.view | -- |

> [!TIP]
> Mandantenlogos werden über eine Static File Middleware bereitgestellt.

## Domain-Verwaltung

Jeder Mandant kann mehrere Domains besitzen — eine automatisch generierte Subdomain, die bei der Erstellung des Mandanten erstellt wird, sowie optionale benutzerdefinierte Domains, die von Administratoren hinzugefügt werden. Das System unterstützt DNS-basierte Domain-Verifizierung, um den Besitz benutzerdefinierter Domains nachzuweisen, bevor sie aktiv werden. Alle domainbezogenen Konfigurationen sind vollständig in appsettings.json ausgelagert, was nahtloses Rebranding und Multi-Deployment-Setups ermöglicht.

### Domain-Typen

| Type | Created By | Example | Deletable | Auto-Verified |
| --- | --- | --- | --- | --- |
| auto | System (on tenant creation) | {code}.{PlatformDomain} | No | Yes |
| custom | Admin (via API/UI) |  | Yes | No — requires DNS verification |

### Domain-Auflösungsarchitektur

Wenn eine Anfrage eingeht, löst das System den Mandanten auf, indem es den Hostnamen in der TenantDomain-Tabelle nachschlägt. Automatisch generierte Domains (z.B. sofa.scripe.org) sind immer verifiziert und werden sofort aufgelöst. Benutzerdefinierte Domains müssen zuerst die DNS-Verifizierung bestehen. Ein Fallback-Mechanismus mit dem ?code=-Abfrageparameter steht für Entwicklungsumgebungen zur Verfügung, in denen kein DNS konfiguriert ist.

**Domain Resolution Flow**

```mermaid
graph TD
    req["Incoming Request"]
    host(["Extract Host Header / ?domain="])
    lookup{{"Lookup TenantDomain by FQDN"}}
    found(["Domain Found & Verified?"])
    resolve(["Resolve Tenant → Set TenantId"])
    fallback["Fallback: ?code=CODE"]
    req --> host
    host --> lookup
    lookup --> found
    found -->|"Yes"| resolve
    found -->|"No"| fallback
```

### DNS-Verifizierungsablauf

Benutzerdefinierte Domains erfordern eine DNS-Verifizierung zum Eigentumsnachweis. Wenn ein Admin eine benutzerdefinierte Domain hinzufügt, generiert das System einen eindeutigen Verifizierungstoken. Der Admin konfiguriert dann zwei DNS-Einträge: einen CNAME-Eintrag, der die Domain auf das CnameTarget der Plattform verweist, und einen TXT-Eintrag bei {VerificationPrefix}.{domain} mit dem Verifizierungstoken. Nach der Konfiguration löst ein Klick auf 'Verifizieren' eine DNS-Abfrage aus, um beide Einträge zu bestätigen.

**Custom Domain Verification Flow**

```mermaid
graph TD
    add["Admin adds custom domain"]
    token(["System generates verification token"])
    dns{{"Admin configures DNS records"}}
    cname(["CNAME: domain → {CnameTarget}"])
    txt(["TXT: {VerificationPrefix}.{domain}"])
    verify(["Click 'Verify' → DNS lookup"])
    add --> token
    token --> dns
    dns --> cname
    dns --> txt
    cname --> verify
    txt --> verify
```

> [!NOTE]
> Die DNS-Verifizierung ist derzeit ein UI-gesteuerter Prozess, bei dem der Admin auf 'Verifizieren' klickt, um die Prüfung auszulösen. Das Backend-Platzhalter ist bereit für die vollständige DNS-Auflösungsintegration. Automatisch generierte Domains überspringen die Verifizierung vollständig — sie sind immer vertrauenswürdig.

### Konfigurierbarer Plattform-Domain

Jeder domainbezogene Wert ist über den Tenancy-Abschnitt in appsettings.json konfigurierbar. Das bedeutet, dass Sie die gesamte Plattform umbenennen können — Basis-Domain, CNAME-Ziel, Verifizierungspräfix und Token-Präfix ändern — indem Sie einen einzigen Konfigurationsblock bearbeiten. Keine Code-Änderungen erforderlich. Das Backend injiziert TenancySettings über IOptions<T>, und das Frontend erhält das CNAME-Ziel und das Verifizierungspräfix aus der GET /domains API-Antwort.

<!-- appsettings.json — Tenancy Section -->
<!-- highlight lines: 4, 5, 6, 7 -->
```json
// All domain-related values are configurable — zero hardcoded strings.
// Change these when rebranding or deploying to a different domain.
{
  "Tenancy": {
    "PlatformDomain": "scripe.org",       // Auto-subdomains: {code}.scripe.org
    "CnameTarget": "admin.scripe.org",      // DNS instruction: CNAME → this
    "VerificationPrefix": "_scr-verify",// TXT record: _scr-verify.{domain}
    "TokenPrefix": "scr_"                 // Token format: scr_base64...
  }
}
```

<!-- TenancySettings.cs — Configuration POCO -->
<!-- highlight lines: 5, 6, 7, 8 -->
```csharp
public sealed class TenancySettings
{
    public const string SectionName = "Tenancy";

    public string PlatformDomain { get; init; } = "scripe.org";
    public string CnameTarget { get; init; } = "admin.scripe.org";
    public string VerificationPrefix { get; init; } = "_scr-verify";
    public string TokenPrefix { get; init; } = "scr_";
}
```

| Setting | Purpose | Default | Example Override |
| --- | --- | --- | --- |
| PlatformDomain | Base domain for auto-generated tenant subdomains | scripe.org | myapp.io |
| CnameTarget | Target shown in DNS CNAME instructions |  |  |
| VerificationPrefix | TXT record hostname prefix for domain ownership verification | _scr-verify | _myapp-verify |
| TokenPrefix | Prefix for verification token strings | scr_ | ma_ |

> [!TIP]
> Um auf einer völlig anderen Domain bereitzustellen (z.B. myplatform.io statt scripe.org), aktualisieren Sie einfach die 4 Werte in appsettings.json. Alle automatisch generierten Subdomains, DNS-Anweisungen und Verifizierungstokens verwenden automatisch die neuen Werte.

### Domain-API-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/domains` | [List all domains + cnameTarget + verificationPrefix] | tenants.view | -- |
| `POST` | `/api/v1/tenants/{id}/domains` | [Add custom domain (requires feature: Tenancy.CustomDomain.Enabled)] | tenants.update | -- |
| `DELETE` | `/api/v1/tenants/{id}/domains/{domainId}` | [Remove custom domain (auto domains cannot be removed)] | tenants.update | -- |
| `POST` | `/api/v1/tenants/{id}/domains/{domainId}/verify` | [Trigger DNS verification for a custom domain] | tenants.update | -- |
| `PUT` | `/api/v1/tenants/{id}/domains/{domainId}/set-primary` | [Set a domain as the tenant's primary domain] | tenants.update | -- |

---

## See Also

- [Authentifizierung](../../technical-docs/03-features)
- [Rollen & Berechtigungen (RBAC)](../../technical-docs/03-features)



---

# Rollen & Berechtigungen (RBAC)

RBAC-System mit Scope-Override, Einschränkungen auf Feldebene, Anti-Eskalation und mandantenbezogenen Rollen.

Ein umfassendes rollenbasiertes Zugriffskontrollsystem (RBAC) mit feingranularen Berechtigungen.

## Berechtigungshierarchie

**Permission Hierarchy**

```mermaid
graph TD
    super["Super Admin (Full Access)"]
    admin{{"Tenant Admin"}}
    manager(["Manager Roles"])
    user["Regular User Roles"]
    super -->|"Can create"| admin
    admin -->|"Can assign"| manager
    manager -->|"Can manage"| user
```

## Berechtigungssystem

Berechtigungen sind in Kategorien organisiert (Muster: {resource}.{action}).

| Permission Category | Permissions | Format |
| --- | --- | --- |
| Admin Management | Create, Read, Update, Delete, Block, Impersonate | admin.create, admin.read, ... |
| User Management | Create, Read, Update, Delete, Block | users.create, users.read, ... |
| Role Management | Create, Read, Update, Delete, Assign Permissions | roles.create, roles.assign, ... |
| Tenant Management | Create, Read, Update, Delete, Settings, Cascade Delete | tenants.create, tenants.cascade_delete, ... |
| Audit Logs | Read, Export, Stream | audit.read, audit.export, ... |
| Dashboard | View Stats, View Charts, View Feed | dashboard.stats, dashboard.charts, ... |
| Menus | Create, Read, Update, Delete, Reorder | menus.create, menus.reorder, ... |
| Notifications | Read, Create, Settings | notifications.read, notifications.settings, ... |
| Settings | Read, Update, Reset | settings.read, settings.update, ... |
| Recycle Bin | Read, Restore, Purge | recycleBin.read, recycleBin.restore, ... |

## Scope Override (Datenzugriffskontrolle)

Jede RolePermission kann den Standard-Scope einer Berechtigung überschreiben.

<!-- RolePermission.cs  Scope Override & Restricted Fields -->
<!-- highlight lines: 7, 8, 11, 12 -->
```csharp
public class RolePermission : AuditableEntity<Guid>
{
    public Guid RoleId { get; set; }
    public Guid PermissionId { get; set; }

    // Override the permission's default scope for THIS role
    [MaxLength(50)]
    public string? ScopeOverride { get; set; }

    // JSON array of field names hidden for this role
    [MaxLength(2000)]
    public string? RestrictedFieldsJson { get; set; }
    // Example: ["salary", "ssn", "bankAccount"]

    // Navigation
    public virtual Role Role { get; set; } = null!;
    public virtual Permission Permission { get; set; } = null!;
}
```

| Scope Value | Data Access | Use Case |
| --- | --- | --- |
| all | All data across all tenants in hierarchy | Super admin, global reports |
| own_site_children | Data from own tenant + all child tenants | Branch manager overseeing sub-branches |
| own_site | Data from own tenant only | Default for most tenant admins |
| own | Only data created by the current user | Team lead seeing only their entries |

> [!NOTE]
> Jede RolePermission kann den Standard-Scope einer Berechtigung überschreiben.

## Autorisierungs-Pipeline

Richtlinien werden on-the-fly aus Attributen erstellt.

<!-- Authorization Attributes -->
<!-- highlight lines: 3, 4, 5 -->
```csharp
// 4 Authorization Attributes

// 1. Permission-based (with optional scope requirement)
[PermissionRequired("admins.view")]           // Any scope
[PermissionRequired("admins.view", "all")]    // Must have scope "all"

// 2. Admin JWT only
[AdminOnly]

// 3. User JWT only
[UserOnly]

// 4. Either admin or user
[Authenticated]
```

**Permission Resolution Flow**

```mermaid
graph LR
    req["Request"]
    policy(["DynamicPermissionPolicyProvider"])
    handler{{"PermissionAuthorizationHandler"}}
    checker(["PermissionChecker"])
    tenant(["ITenantHierarchyService"])
    result["Allow / Deny"]
    req -->|"[PermissionRequired]"| policy
    policy -->|"Creates policy"| handler
    handler -->|"HasPermission?"| checker
    checker -->|"CanAccessTenant?"| tenant
    tenant --> result
```

## Einschränkungen auf Feldebene (Restricted Fields)

Rollen können den Zugriff auf sensible Felder (wie Gehalt oder SSN) verbergen.

<!-- RestrictedFieldsJson Example -->
<!-- highlight lines: 3, 4, 11, 12, 13 -->
```json
// RolePermission for role "HR_VIEWER" on permission "admins.view"
{
  "scopeOverride": "own_site",
  "restrictedFieldsJson": "["salary", "ssn", "bankAccount", "nationalId"]"
}

// API Response: restricted fields are nullified
{
  "id": "abc-123",
  "name": "John Doe",
  "email": "john@example.com",
  "salary": null,       // Restricted
  "ssn": null,          // Restricted
  "bankAccount": null   // Restricted
}
```

## Rolle klonen (Anti-Eskalation)

Kopiert eine Rolle, lässt aber nur Berechtigungen zu, die der klonende Admin selbst besitzt.

**Clone Role Anti-Escalation**

```mermaid
graph TD
    admin(["Admin (has 40 permissions)"])
    source(["Source Role (has 60 permissions)"])
    intersect{{"Intersection: 40 © 60 = 35"}}
    clone(["Cloned Role (gets 35 permissions)"])
    admin --> intersect
    source --> intersect
    intersect -->|"Only shared permissions"| clone
```

## Rollen-Entitäts-Eigenschaften

System-Flags steuern das Verhalten und den Schutz von Rollen.

| Property | Type | Purpose |
| --- | --- | --- |
| NameEn / NameAr | string | Bilingual display name |
| Code | string | Unique identifier (e.g. ACME_SUPER_ADMIN) |
| TenantId | Guid | Scoped to a specific tenant |
| IsSystem | bool | Seeded role, cannot be modified |
| IsDeletable | bool | System roles are protected from deletion |
| IsPermissionLocked | bool | Super admin roles  permissions cannot be changed |
| IsTenantSuperAdmin | bool | Exactly one per tenant, gets all tenant permissions |
| IsDefaultRole | bool | Automatically assigned to new users/admins |
| Priority | int | Lower = higher priority. Controls role hierarchy. |

## Rollen-API-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles` | [List all roles (data-scope aware)] | roles.view | -- |
| `GET` | `/api/v1/roles/{id}` | [Get role with permissions] | roles.view | -- |
| `GET` | `/api/v1/roles/{id}/admin-count` | [Count admins with this role (delete warning)] | roles.view | -- |
| `GET` | `/api/v1/roles/{id}/permissions` | [Get role's assigned permissions with scopes] | roles.view | -- |
| `POST` | `/api/v1/roles` | [Create new role (with TenantId)] | roles.create | -- |
| `PUT` | `/api/v1/roles/{id}` | [Update role details] | roles.edit | -- |
| `DELETE` | `/api/v1/roles/{id}` | [Delete role (if IsDeletable)] | roles.delete | -- |
| `PUT` | `/api/v1/roles/{id}/permissions` | [Assign permissions with scope overrides] | roles.assign | -- |
| `DELETE` | `/api/v1/roles/{id}/permissions/{permId}` | [Remove single permission from role] | roles.assign | -- |
| `POST` | `/api/v1/roles/{id}/clone` | [Clone role (anti-escalation)] | roles.create | -- |

## Endpunkte des eigenen Mandanten

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles/my-tenant` | [Roles in current user's tenant (from JWT)] | roles.view | -- |
| `GET` | `/api/v1/roles/my-tenant/available-permissions` | [Permissions available for role assignment (filtered by tenant pool)] | roles.assign | -- |
| `POST` | `/api/v1/roles/my-tenant` | [Create role for current tenant] | roles.create | -- |

## Berechtigungs-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/permissions` | [List all permissions grouped by category] | roles.view | -- |
| `GET` | `/api/v1/permissions/categories` | [Get permission category list] | roles.view | -- |
| `GET` | `/api/v1/permissions/flat` | [Flat list of all permissions] | roles.view | -- |

---

## See Also

- [Authentifizierung](../../technical-docs/03-features)
- [Mandantenfähigkeit (Multi-Tenancy)](../../technical-docs/03-features)



---

# Audit-System

4-Quellen-Pipeline, 35+ Ereignistypen, 7 Guardian-Ereignisse, Echtzeit-SignalR und CSV/PDF-Export.

SCRIPE erfasst jede wichtige Aktion im Audit-Log durch AstraFlow mediator, EF Core, Middleware und Services.

## Audit-Architektur

**3-Source Audit Pipeline**

```mermaid
graph TD
    source2{{"EF Core AuditableEntityInterceptor"}}
    source3(["RequestLoggingMiddleware (HTTP)"])
    source4["Explicit IAuditService calls (security events)"]
    service["AuditService"]
    db(["AuditLogs Table"])
    hub(["SignalR AuditHub (real-time)"])
    source2 --> service
    source3 --> service
    source4 --> service
    service --> db
    service -->|"Broadcast"| hub
```

## Ereignistypen (35+ Kategorien)

### Authentifizierungsereignisse

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| LoginSuccess | Successful login | IP, UserAgent, AdminId |
| LoginFailed | Wrong credentials | IP, UserAgent, Username |
| Logout | Token revocation | AdminId, SessionId |
| TokenRefreshed | Refresh token rotation | AdminId, TokenId |
| PasswordChanged | Admin changes password | AdminId, ChangedBy |
| PasswordReset | Admin/OTP password reset | AdminId, Method |
| AccountLocked | Exceeded failed login attempts | AdminId, Duration |

### RBAC-Ereignisse

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| RoleAssigned | Role assigned to admin | AdminId, RoleId, AssignedBy |
| RoleUnassigned | Role removed from admin | AdminId, RoleId, RemovedBy |
| PermissionGranted | Permission added to role | RoleId, PermissionId, Scope |
| PermissionRevoked | Permission removed from role | RoleId, PermissionId |
| ScopeChanged | Scope override modified | RolePermissionId, OldScope, NewScope |
| PrivilegeEscalationAttempt | Admin tried to exceed permissions | AdminId, AttemptedAction, TargetPermission |

### Zwei-Faktor-Ereignisse

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| TwoFactorEnabled | Admin enables 2FA | AdminId |
| TwoFactorDisabled | Admin disables 2FA | AdminId, DisabledBy |
| TwoFactorVerified | Successful 2FA code entry | AdminId |
| BackupCodeUsed | Backup code consumed | AdminId, CodesRemaining |
| BackupCodesRegenerated | New backup codes generated | AdminId |

### Sitzungsereignisse

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| SessionRevoked | Single session termination | AdminId, SessionId, RevokedBy |
| AllSessionsRevoked | All sessions terminated | AdminId, SessionCount |

### Admin-Verwaltungsereignisse

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| AdminCreated | New admin account | AdminId, CreatedBy, TenantId |
| AdminUpdated | Profile modification | AdminId, ChangedFields |
| AdminDeleted | Soft-deleted | AdminId, DeletedBy |
| AdminImpersonation | Admin impersonated another | ImpersonatorId, TargetAdminId |
| AdminStatusChanged | Activated/Deactivated | AdminId, NewStatus, ChangedBy |
| ProfileUpdated | Self-profile update | AdminId, ChangedFields |
| AdminTransferred | Admin transferred between tenants | AdminId, OldTenantId, NewTenantId |

### Bulk-Operationen-Ereignisse

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| BulkAdminDelete | POST /admins/bulk/delete-all | TenantId, Count, ExecutedBy |
| BulkAdminStatusUpdate | POST /admins/bulk/activate-all or deactivate-all | TenantId, Count, NewStatus |
| BulkTenantCascadeDelete | DELETE /tenants/{id} with children | TenantId, DescendantCount |

### Mandantenereignisse

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| TenantCreated | New tenant + auto-roles | TenantId, ParentTenantId, Code |
| TenantUpdated | Settings/details changed | TenantId, ChangedFields |
| TenantDeleted | Soft-deleted | TenantId, DeletedBy, WasCascade |
| TenantPermissionsUpdated | Permission pool modified | TenantId, Added[], Removed[] |

## Guardian-Schutzereignisse

Protokollierte Blockaden gefährlicher Operationen.

| Guardian Event | Blocked Action | Why It's Blocked |
| --- | --- | --- |
| GuardianAdminDeleteBlocked | Deleting last super admin | Tenant would be orphaned with no admin access |
| GuardianTransferBlocked | Transferring last super admin out | Same as above  no admin left in source tenant |
| GuardianDemoteBlocked | Removing super admin role from last holder | Tenant needs at least one super admin |
| GuardianDeactivateBlocked | Deactivating last super admin | All remaining admins need active super admin |
| GuardianRoleDeleteBlocked | Deleting a system/super-admin role | System roles are protected from deletion |
| GuardianRolePermissionBlocked | Modifying locked role's permissions | IsPermissionLocked roles cannot be changed |
| GuardianTenantCreated | N/A (informational) | Logged when tenant auto-roles are created |

> [!WARNING]
> Protokollierte Blockaden gefährlicher Operationen.

## AuditService-Methoden

Spezialisierte asynchrone Protokollierungsmethoden.

<!-- IAuditService Interface -->
<!-- highlight lines: 4, 7, 10, 14, 18 -->
```csharp
public interface IAuditService
{
    // 1. HTTP request logging (called from middleware)
    Task LogRequestAsync(HttpContext context, int statusCode, long durationMs);

    // 2. Authentication events
    Task LogLoginAttemptAsync(string username, bool success, string? ip, string? userAgent);

    // 3. Entity change tracking (called from EF interceptor)
    Task LogEntityChangeAsync(string entityType, string entityId,
        string action, object? oldValues, object? newValues);

    // 4. Security events (Guardian, escalation, 2FA)
    Task LogSecurityEventAsync(string eventType, string description,
        Guid? adminId = null, Dictionary<string, object>? metadata = null);

    // 5. Error logging
    Task LogErrorAsync(Exception ex, string context, Guid? adminId = null);
}
```

## Echtzeit-Übertragung (Broadcasting)

Audit-Ereignisse werden in Echtzeit via SignalR an mandantenspezifische Gruppen übertragen.

<!-- AuditHub  SignalR Broadcasting -->
<!-- highlight lines: 3, 15 -->
```csharp
// In AuditService.BroadcastAuditEventAsync:
await _hubContext.Clients
    .Group($"tenant-{tenantId}")     // Tenant-scoped group
    .SendAsync("ReceiveAuditEvent", new {
        Id = auditLog.Id,
        EventType = auditLog.EventType,
        Description = auditLog.Description,
        Timestamp = auditLog.CreatedAt,
        AdminName = auditLog.AdminName,
        Metadata = auditLog.Metadata
    });

// Also broadcast to super admin global group
await _hubContext.Clients
    .Group("global-audit")
    .SendAsync("ReceiveAuditEvent", auditEvent);
```

## Audit-Export

CSV- und PDF-Export unter Berücksichtigung der Mandantenisolierung.

## Audit-API-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/audit-logs` | [Paginated list with filters (event type, date, admin, tenant)] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/{id}` | [Single log detail with full metadata] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/stats` | [Aggregate statistics by event type] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/export` | [CSV/PDF export of filtered logs] | audit.export | -- |
| `GET` | `/api/v1/audit-logs/event-types` | [List all available event types] | audit.read | -- |
| `DELETE` | `/api/v1/audit-logs/purge` | [Purge logs older than retention period] | audit.purge | -- |

> [!TIP]
> Die Aufbewahrungsfrist ist pro Mandant konfigurierbar.

---

## See Also

- [Authentifizierung](../../technical-docs/03-features)
- [Rollen & Berechtigungen (RBAC)](../../technical-docs/03-features)



---

# Benachrichtigungssystem

Echtzeit-Benachrichtigungen via SignalR mit automatischem Gruppenbeitritt und Historie.

## Architektur

Persistierung in der Datenbank und Push via NotificationHub.

**Notification Flow**

```mermaid
graph TD
    backend["Backend Service"]
    svc(["NotificationService"])
    db(["Database"])
    hub(["NotificationHub"])
    client{{"Browser (SignalR)"}}
    backend -->|"SendNotification(userId, message)"| svc
    svc -->|"Save Notification entity"| db
    svc -->|"SendAsync()"| hub
    hub -->|"Real-time push to user_{userId} group"| client
```

## NotificationHub

SignalR-Hub mit Auto-Join für benutzerspezifische Gruppen.

<!-- NotificationHub.cs -->
```csharp
public class NotificationHub : Hub<INotificationHubClient>
{
    public override async Task OnConnectedAsync()
    {
        var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (userId != null)
        {
            // Auto-join user-specific group
            await Groups.AddToGroupAsync(Context.ConnectionId, $"user_{userId}");
            
            // Push initial unread count
            var count = await _notificationService.GetUnreadCountAsync(Guid.Parse(userId));
            await Clients.Caller.UnreadCountUpdated(count);
        }
    }
}
```

### Auto-Join-Muster

- No client-side group management needed
- Notifications are targeted to specific users
- User can have multiple connections (tabs)  all receive the notification

## Hub-Client-Schnittstelle

<!-- INotificationHubClient.cs -->
```csharp
public interface INotificationHubClient
{
    Task NotificationReceived(NotificationDto notification);
    Task UnreadCountUpdated(int count);
}
```

## NotificationService-Methoden

| Method | Purpose |
| --- | --- |
| SendAsync(userId, title, message) | Create + persist + push via SignalR |
| GetUnreadCountAsync(userId) | Count unread notifications |
| MarkAsReadAsync(notificationId) | Mark single notification as read |
| MarkAllAsReadAsync(userId) | Mark all notifications as read |
| GetPagedAsync(userId, page, size) | Paginated notification list |

## Benachrichtigungs-API-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/notifications` | [List notifications (paginated)] | JWT | -- |
| `GET` | `/api/notifications/unread-count` | [Get unread count] | JWT | -- |
| `PUT` | `/api/notifications/{id}/read` | [Mark as read] | JWT | -- |
| `PUT` | `/api/notifications/read-all` | [Mark all as read] | JWT | -- |
| `DELETE` | `/api/notifications/{id}` | [Delete notification] | JWT | -- |

---

## See Also

- [E-Mail-System](../../technical-docs/03-features)
- [Webhook-System](../../technical-docs/03-features)



---

# E-Mail-System

Steckbare E-Mail-Bereitstellungspipeline mit Queue-Strategien und Hintergrundverarbeitung.

## 



**Email Pipeline**

```mermaid
graph TD
    manual["SendManualEmailCommand"]
    bulk["SendBulkEmailCommand"]
    system["System Events (OTP, Reset)"]
    ieq(["IEmailQueue interface"])
    mq(["EmailQueue (In-memory Channel)"])
    hq(["HangfireEmailQueue (Persistent)"])
    eqw(["EmailQueueWorker (BackgroundService)"])
    esw(["EmailSendingWorker (Hangfire)"])
    smtp{{"SmtpEmailSender (Production)"}}
    dev{{"DevEmailSender (Console log)"}}
    log["SentEmailLog (Audit)"]
    manual --> ieq
    bulk --> ieq
    system --> ieq
    ieq -.-> mq
    ieq -.-> hq
    mq --> eqw
    hq --> esw
    eqw --> smtp
    esw --> smtp
    smtp --> log
    dev --> log
```

## E-Mail-Controller-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/emails/send` | [Send manual email  queued] | JWT | `emails.create` |
| `POST` | `/emails/send-bulk` | [Send to multiple recipients] | JWT | `emails.create` |
| `GET` | `/emails/search-recipients` | [Autocomplete for admin/user selection] | JWT | `emails.view` |
| `GET` | `/emails/sent` | [Paginated sent history (filter: status, date range, search)] | JWT | `emails.view` |
| `GET` | `/emails/{id}` | [Single sent email detail] | JWT | `emails.view` |
| `GET` | `/emails/statistics` | [Totals by status + time-based counts] | JWT | `emails.view` |
| `POST` | `/emails/{id}/resend` | [Re-queue a failed/sent email] | JWT | `emails.create` |
| `DELETE` | `/emails/{id}` | [Cancel pending email (soft-delete)] | JWT | `emails.create` |

## Queue-Implementierungen (InMemory vs. Hangfire)

### 

<!-- EmailQueue.cs -->
```csharp
// Uses System.Threading.Channels for backpressure
private readonly Channel<EmailMessage> _channel = Channel.CreateUnbounded<EmailMessage>();

// Enqueue: non-blocking write
await _channel.Writer.WriteAsync(message);

// Dequeue: blocking read (in BackgroundService loop)
var message = await _channel.Reader.ReadAsync(stoppingToken);
```

### 

<!-- HangfireEmailQueue.cs -->
```csharp
// Enqueues as a Hangfire background job  survives app restarts
BackgroundJob.Enqueue<IEmailSender>(sender => sender.SendEmailAsync(to, subject, body, ...));
```

## 

| Sender | Environment | Behavior |
| --- | --- | --- |
| SmtpEmailSender | Production | Full SMTP delivery via EmailSettings |
| DevEmailSender | Development | Logs email content to console (no actual send) |
| NullEmailSender | Testing | No-op, always succeeds |

> [!NOTE]
> 

## 

<!-- EmailQueueWorker.cs -->
```csharp
// EmailQueueWorker  infinite loop processing
protected override async Task ExecuteAsync(CancellationToken stoppingToken)
{
    while (!stoppingToken.IsCancellationRequested)
    {
        var message = await _emailQueue.DequeueAsync(stoppingToken);
        if (message is null) continue;

        // Scoped service resolution (IEmailSender may be transient)
        using var scope = _serviceProvider.CreateScope();
        var emailSender = scope.ServiceProvider.GetRequiredService<IEmailSender>();

        // Template vs raw email
        if (!string.IsNullOrEmpty(message.TemplateName))
            await emailSender.SendTemplatedEmailAsync(message.To, message.TemplateName, message.TemplateData);
        else
            await emailSender.SendEmailAsync(message.To, message.Subject, message.Body);
    }
}
```

## Fehlerbehandlung & Bereinigung

- On SMTP failure: logged with error, worker continues processing next email
- After failure: 5-second delay before next dequeue (prevents tight error loops)
- ResendEmail endpoint allows re-queuing failed emails
- CancelEmail soft-deletes pending emails before they're processed

## 



- Removes <script> tags
- Removes javascript: URLs in href attributes
- Strips event handlers (onclick, onerror, etc.)

---

## See Also

- [Benachrichtigungssystem](../../technical-docs/03-features)
- [Nachrichtenvorlagen (Message Templates)](../../technical-docs/03-features)



---

# Webhook-System

Ereignisgesteuerte Webhooks mit HMAC-Rotation, Abonnements für Mandantenhierarchien und Circuit Breaker.

## Webhook-Architektur

Externe Integrationen durch Payload-Lieferung mit HMAC-Signatur.

**Webhook Delivery Flow**

```mermaid
graph TD
    event["Domain Event"]
    whs(["WebhookService"])
    db(["Match event †’ active subscriptions"])
    sign(["HMAC-SHA256 Sign Payload"])
    send{{"HTTP POST to subscriber URL"}}
    log(["Log delivery attempt"])
    retry["Retry with exponential backoff"]
    circuit["Circuit breaker if MaxConsecutiveFailures reached"]
    event --> whs
    whs --> db
    db --> sign
    sign --> send
    send -->|"Success"| log
    send -->|"Failure"| retry
    retry -->|"Max retries exceeded"| circuit
```

## WebhookSubscription Entität

<!-- WebhookSubscription Entity -->
<!-- highlight lines: 10, 11, 16, 17, 20, 21 -->
```csharp
public class WebhookSubscription : AuditableEntity<Guid>
{
    [Required] [MaxLength(500)]
    public string Url { get; set; } = null!;            // Delivery URL

    [Required] [MaxLength(100)]
    public string Secret { get; set; } = null!;          // HMAC signing key

    [MaxLength(100)]
    public string? PreviousSecret { get; set; }          // Old key during rotation
    public DateTime? PreviousSecretExpiresAt { get; set; }  // 24h grace

    public bool IsActive { get; set; } = true;           // Circuit breaker toggle

    public string EventsJson { get; set; } = "[]";       // Subscribed events

    public bool IncludeChildren { get; set; } = false;   // Tenant hierarchy events
    public bool PlatformEventsOnly { get; set; } = false; // System-scoped events only

    public int MaxRetries { get; set; } = 5;
    public int MaxConsecutiveFailures { get; set; } = 10; // Auto-disable threshold
    public int ConsecutiveFailures { get; set; } = 0;    // Current failure count

    public Guid TenantId { get; set; }
    public virtual Tenant Tenant { get; set; } = null!;
}
```

## HMAC-Signatur

Verifizierung der Payload durch den Empfänger.

<!-- HMAC Signing & Verification -->
<!-- highlight lines: 8, 9, 10 -->
```csharp
// Server-side: Sign payload
using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(subscription.Secret));
var hash = hmac.ComputeHash(Encoding.UTF8.GetBytes(payload));
var signature = Convert.ToBase64String(hash);

// HTTP Headers sent:
// X-Webhook-Signature: {signature}
// X-Webhook-Signature-Old: {signatureWithOldSecret} During rotation
// X-Webhook-Event: {eventType}
// X-Webhook-Delivery-Id: {deliveryId}

// Receiver: Verify signature
var computedSignature = Convert.ToBase64String(
    new HMACSHA256(Encoding.UTF8.GetBytes(mySecret))
        .ComputeHash(Encoding.UTF8.GetBytes(requestBody))
);
bool isValid = computedSignature == request.Headers["X-Webhook-Signature"];
```

## Secret Rotation (24h Übergangsfrist)

Generiert ein neues Secret, hält das alte für 24h gültig.

**Secret Rotation with 24h Grace Period**

```mermaid
graph LR
    rotate(["POST /webhooks/{id}/rotate-secret"])
    new(["New Secret generated"])
    old{{"Old Secret †’ PreviousSecret"}}
    grace(["PreviousSecretExpiresAt = Now + 24h"])
    dual["Dual-sign payloads (24h)"]
    expire["PreviousSecret = null"]
    rotate --> new
    rotate --> old
    old --> grace
    grace --> dual
    dual -->|"After 24h"| expire
```

## Abonnements für Kind-Mandanten

Ermöglicht das Empfangen von Ereignissen des gesamten Mandantenbaums.

| IncludeChildren | PlatformEventsOnly | Events Received | Use Case |
| --- | --- | --- | --- |
| false (default) | false | Only events from own tenant | Single-site integration |
| true | false | Events from own tenant + all descendants | Parent company monitoring all branches |
| false/true | true | Only system-wide platform events (TenantId=null) | System administrators listening to global configuration changes |

## Circuit Breaker (Auto-Deaktivierung)

Sperrt das Webhook-Ziel nach zu vielen Fehlversuchen.

**Circuit Breaker Flow**

```mermaid
graph TD
    fail{{"Delivery fails"}}
    inc["ConsecutiveFailures++"]
    check(["ConsecutiveFailures >= MaxConsecutiveFailures?"])
    no(["Schedule retry"])
    yes["IsActive = false (auto-disabled)"]
    audit{{"AuditLog: WebhookCircuitBroken"}}
    fail --> inc
    inc --> check
    check -->|"No"| no
    check -->|"Yes"| yes
    yes --> audit
```

## Retry-Richtlinie

Fehlgeschlagene Zustellungen werden mit Exponential Backoff wiederholt.

| Attempt | Delay | Cumulative Wait |
| --- | --- | --- |
| 1st retry | 30 seconds | 30s |
| 2nd retry | 1 minute | 1m 30s |
| 3rd retry | 5 minutes | 6m 30s |
| 4th retry | 30 minutes | 36m 30s |
| 5th retry (final) | 2 hours | 2h 36m 30s |

## Zustellungsprotokolle (Delivery Logs)

Zeichnet den Statuscode, die Antwort und die Dauer auf.

<!-- WebhookDeliveryLog Entity -->
<!-- highlight lines: 5, 6, 9 -->
```csharp
public class WebhookDeliveryLog : AuditableEntity<Guid>
{
    public Guid SubscriptionId { get; set; }
    public string EventType { get; set; } = null!;
    public Guid? EventTenantId { get; set; }     // The tenant context of the event
    public int? StatusCode { get; set; }         // null = connection failed
    public string? ResponseBody { get; set; }    // First 1000 chars
    public string? ErrorMessage { get; set; }
    public int AttemptNumber { get; set; }
    public long DurationMs { get; set; }
    public bool IsSuccess { get; set; }
}
```

## Webhook-Ereignistypen

| Event | Payload | Trigger |
| --- | --- | --- |
| admin.created | Admin details + TenantId | New admin account created |
| admin.updated | Changed fields + old/new values | Admin profile modified |
| admin.deleted | AdminId + DeletedBy | Admin soft-deleted |
| tenant.created | Tenant + auto-created roles | New tenant with settings |
| tenant.updated | Changed settings/details | Tenant settings modified |
| tenant.deleted | TenantId + cascade info | Tenant soft-deleted |
| role.created | Role + initial permissions | New role created |
| role.permissions_changed | Added/Removed lists | Role permissions modified |
| audit.security_event | EventType + metadata | Guardian or security event |

## Abonnement-Verwaltung

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/webhooks` | [List subscriptions (tenant-scoped)] | webhooks.view | -- |
| `GET` | `/api/v1/webhooks/{id}` | [Get subscription detail] | webhooks.view | -- |
| `POST` | `/api/v1/webhooks` | [Create subscription (with IncludeChildren, PlatformEventsOnly, MaxRetries)] | webhooks.create | -- |
| `PUT` | `/api/v1/webhooks/{id}` | [Update subscription URL, events, settings] | webhooks.edit | -- |
| `DELETE` | `/api/v1/webhooks/{id}` | [Delete subscription] | webhooks.delete | -- |

## Betrieb & Monitoring

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/webhooks/{id}/rotate-secret` | [HMAC rotation with 24h grace period] | webhooks.edit | -- |
| `PUT` | `/api/v1/webhooks/{id}/toggle` | [Activate/deactivate subscription] | webhooks.edit | -- |
| `POST` | `/api/v1/webhooks/{id}/test` | [Send test ping payload] | webhooks.edit | -- |
| `GET` | `/api/v1/webhooks/{id}/delivery-logs` | [Paginated delivery history with status filter] | webhooks.view | -- |
| `GET` | `/api/v1/webhooks/available-events` | [Catalog of all subscribable event types] | webhooks.view | -- |

---

## See Also

- [Audit-System](../../technical-docs/03-features)
- [Mandantenfähigkeit (Multi-Tenancy)](../../technical-docs/03-features)



---

# Menü-System

Dynamischer Menübaum mit Berechtigungsfilterung, Mandanten-Scoping und Drag-Drop.

## Menü-Architektur

Selbstreferenzierende Baumstruktur mit 6-stufiger Pipeline-Filterung.

**Menu Architecture**

```mermaid
graph TD
    mi(["MenuItem Entity"])
    tree(["Tree Structure (Self-ref)"])
    perm(["Permission Filtering"])
    tenant{{"Tenant Visibility"}}
    rmi["RoleMenuItem"]
    tmo["TenantMenuOverride"]
    mi -->|"ParentMenuItemId"| tree
    mi -->|"Resource field"| perm
    mi -->|"TenantScopeJson"| tenant
    rmi --> mi
    tmo --> mi
```

## MenuItem Entität

<!-- MenuItem.cs -->
```csharp
public class MenuItem : AuditableEntity<Guid>
{
    [Required] [MaxLength(100)]
    public string Slug { get; set; }           // URL-safe identifier e.g. "user-management"
    
    [Required] [MaxLength(200)]
    public string NameEn { get; set; }         // English display name
    
    [Required] [MaxLength(200)]
    public string NameAr { get; set; }         // Arabic display name (RTL)
    
    [MaxLength(500)]
    public string? Href { get; set; }          // Navigation URL e.g. "/admin/users"
    
    [MaxLength(100)]
    public string? Icon { get; set; }          // Icon identifier e.g. "Users"
    
    public int Order { get; set; }             // Sort position within parent
    
    public Guid? ParentMenuItemId { get; set; } // Self-referencing FK  tree
    
    [MaxLength(100)]
    public string? Resource { get; set; }      // Permission resource e.g. "admins"  checks "admins.view"
    
    [MaxLength(2000)]
    public string? TenantScopeJson { get; set; } // null = all tenants, ["id1","id2"] = specific
    
    [MaxLength(100)]
    public string? FeatureFlag { get; set; }   // Optional feature flag dependency
    
    // Navigation
    public virtual MenuItem? ParentMenuItem { get; set; }
    public virtual ICollection<MenuItem> Children { get; set; } = [];
    public virtual ICollection<RoleMenuItem> RoleMenuItems { get; set; } = [];
}
```

## Menü-API-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/menus` | [Get ALL menu items as admin tree (includes inactive)] | JWT | `menus.view` |
| `GET` | `/menus/my` | [Get filtered menu for current admin (based on permissions & tenant)] | JWT | -- |
| `GET` | `/menus/my/overrides` | [Get current admin's menu overrides] | JWT | -- |
| `POST` | `/menus` | [Create new menu item] | JWT | `menus.create` |
| `PUT` | `/menus/{id}` | [Update menu item] | JWT | `menus.edit` |
| `DELETE` | `/menus/{id}` | [Soft-delete menu item] | JWT | `menus.delete` |
| `PUT` | `/menus/reorder` | [Drag-drop reorder (bulk update Order + ParentMenuItemId)] | JWT | `menus.edit` |
| `PUT` | `/menus/{id}/role-visibility` | [Set which roles can see this item] | JWT | `menus.edit` |
| `POST` | `/menus/overrides` | [Save personal/tenant override] | JWT | -- |
| `DELETE` | `/menus/overrides/{id}` | [Delete override] | JWT | -- |

## Menü-Filter-Pipeline

Sichert ab, dass Admins nur Menüs sehen, auf die sie Zugriff haben.

**Menu Filtering Pipeline**

```mermaid
graph LR
    all["All MenuItems"]
    active(["Filter: IsDeleted = false"])
    tenant(["Filter: TenantScopeJson matches admin's tenant"])
    perm(["Filter: Resource  admin has {resource}.view"])
    role(["Filter: RoleMenuItem IsVisible for admin's roles"])
    override{{"Apply: TenantMenuOverride"}}
    tree(["Build: Tree structure"])
    all --> active
    active --> tenant
    tenant --> perm
    perm --> role
    role --> override
    override --> tree
```

## Override-System

| Scope | Who Sets It | Effect |
| --- | --- | --- |
| MenuOverrideScope.User | Individual admin | Personal menu customization |
| MenuOverrideScope.Tenant | Tenant super admin | All admins in tenant see override |

User-Overrides haben Vorrang vor Tenant-Overrides.

## Drag-Drop Neuordnung

<!-- MenusController.cs -->
```csharp
// PUT /menus/reorder  batch update
// Request body: [{ menuItemId, newOrder, newParentId }, ...]
// Updates both Order AND ParentMenuItemId in a single transaction
// Enables full tree restructuring via drag-drop UI
```

---

## See Also

- [Rollen & Berechtigungen (RBAC)](../../technical-docs/03-features)
- [Benutzerverwaltung](../../technical-docs/03-features)



---

# Papierkorb (Recycle Bin)

Soft-Delete-Management mit Cascade-Restore, Massenoperationen und dauerhafter Löschung.

## Wie Soft-Delete funktioniert

IsDeleted wird auf true gesetzt und der Datensatz via Query-Filter verborgen.

<!-- AuditableEntity.cs -->
```csharp
public abstract class AuditableEntity<TId>
{
    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? DeletedBy { get; set; }  // Admin who deleted
}
```

**Soft-Delete Lifecycle**

```mermaid
graph LR
    delete["Soft Delete"]
    hidden{{"Hidden from normal queries"}}
    rb(["Recycle Bin (IgnoreQueryFilters)"])
    restore(["IsDeleted = false (Visible again)"])
    purge["Hard delete from DB"]
    delete -->|"IsDeleted = true"| hidden
    hidden --> rb
    rb -->|"Restore"| restore
    rb -->|"Purge"| purge
```

## IgnoreQueryFilters Muster

<!-- RecycleBinRepository.cs -->
```csharp
public async Task<List<Tenant>> GetDeletedTenantsAsync(CancellationToken ct)
{
    return await _context.Tenants
        .IgnoreQueryFilters()           // Bypass soft-delete AND tenant filters
        .Where(t => t.IsDeleted)        // Only deleted ones
        .OrderByDescending(t => t.DeletedAt)
        .ToListAsync(ct);
}
```

> [!WARNING]
> Umgeht ALLE globalen Filter. Ein expliziter Mandantenfilter muss hinzugefügt werden.

## Cascade Restore

Verwendet ExecuteUpdateAsync für schnelle Massenwiederherstellungen von Hierarchien.

<!-- RecycleBinRepository.cs -->
```csharp
public async Task CascadeRestoreTenantChildrenAsync(Guid tenantId, CancellationToken ct)
{
    // Bulk restore admins  single SQL UPDATE, no entity loading
    await _context.Admins
        .IgnoreQueryFilters()
        .Where(a => a.TenantId == tenantId && a.IsDeleted)
        .ExecuteUpdateAsync(s => s
            .SetProperty(a => a.IsDeleted, false)
            .SetProperty(a => a.DeletedAt, (DateTime?)null)
            .SetProperty(a => a.DeletedBy, (string?)null), ct);

    // Bulk restore users
    await _context.Users
        .IgnoreQueryFilters()
        .Where(u => u.TenantId == tenantId && u.IsDeleted)
        .ExecuteUpdateAsync(s => s
            .SetProperty(u => u.IsDeleted, false)
            .SetProperty(u => u.DeletedAt, (DateTime?)null)
            .SetProperty(u => u.DeletedBy, (string?)null), ct);

    // Same for Roles, RolePermissions, AdminRoles...
}
```

### ExecuteUpdateAsync vs Traditionelles EF

| Feature | ExecuteUpdateAsync | Traditional EF |
| --- | --- | --- |
| SQL generated | Single UPDATE ... SET ... WHERE | One UPDATE per entity |
| Memory usage | Zero entity loading | All entities loaded to memory |
| Change tracker | Bypassed | Active (overhead) |
| Interceptors | Bypassed | Triggers audit interceptor |
| Speed | O(1) SQL roundtrip | O(n) SQL roundtrips |

> [!NOTE]
> Umgeht den Change Tracker, weshalb Audits manuell geschrieben werden.

## Papierkorb-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/recycle-bin/tenants` | [List deleted tenants] | JWT | `recycle-bin.view` |
| `POST` | `/api/recycle-bin/tenants/{id}/restore` | [Restore tenant + cascade children] | JWT | `recycle-bin.restore` |
| `DELETE` | `/api/recycle-bin/tenants/{id}/purge` | [Permanent hard delete] | JWT | `recycle-bin.purge` |
| `GET` | `/api/recycle-bin/admins` | [List deleted admins] | JWT | `recycle-bin.view` |
| `POST` | `/api/recycle-bin/admins/{id}/restore` | [Restore admin] | JWT | `recycle-bin.restore` |

## Purge vs Restore (Löschen vs Wiederherstellen)

| Action | Reversible? | What Happens |
| --- | --- | --- |
| Restore | Yes (delete again) | Sets IsDeleted = false, entity reappears |
| Purge |  No | Hard DELETE FROM  data gone forever |

> [!CAUTION]
> Purge ist irreversibel (harter DELETE), primär für DSGVO-Compliance.

---

## See Also

- [Benutzerverwaltung](../../technical-docs/03-features)



---

# Benutzerverwaltung

Vollständiger Admin/User-Lebenszyklus, Bulk-Operationen und geschützte Admin-Regeln.

## Admin vs User Modell

Trennung zwischen Plattform-Administratoren und Endbenutzern.

| Aspect | Admin | User |
| --- | --- | --- |
| Entity | Admin (extends AuditableEntity) | User (extends AuditableEntity) |
| Auth Prefix | /api/auth/admin/* | /api/auth/user/* |
| Permissions | Full RBAC, assigned roles | Limited, self-service |
| Can Manage Others | Yes (CRUD admins/users) | No |
| Tenant Scoped | Yes | Yes |
| Has Roles | Yes (many-to-many AdminRole) | No |
| Protected Flag | IsProtected on super admin | No |
| Controller | AdminsController (27 endpoints) | UsersController |

## AdminsController CRUD-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/admins` | [Paginated list (data-scope aware)] | JWT | `admins.view` |
| `GET` | `/admins/{id}` | [Single admin detail] | JWT | `admins.view` |
| `GET` | `/admins/tenant/{tenantId}` | [Admins by specific tenant] | JWT | `admins.view` |
| `GET` | `/admins/my-tenant` | [Admins in caller's tenant] | JWT | `admins.view` |
| `POST` | `/admins` | [Create with explicit TenantId] | JWT | `admins.create` |
| `POST` | `/admins/my-tenant` | [Create for caller's tenant (from JWT)] | JWT | `admins.create` |
| `PUT` | `/admins/{id}` | [Update admin] | JWT | `admins.edit` |
| `DELETE` | `/admins/{id}` | [Soft delete admin] | JWT | `admins.delete` |

## Konto-Operationen

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/admins/{id}/active` | [Activate/deactivate] | JWT | `admins.edit` |
| `PUT` | `/admins/{id}/change-password` | [Change own password] | JWT (Self only) | -- |
| `PUT` | `/admins/{id}/reset-password` | [Super admin resets password] | JWT | `admins.edit` |

## Rollen-Verwaltungs-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/admins/{id}/roles` | [Get assigned roles] | JWT | `admins.view` |
| `POST` | `/admins/{id}/roles/{roleId}` | [Assign single role] | JWT | `admins.edit` |
| `DELETE` | `/admins/{id}/roles/{roleId}` | [Remove single role] | JWT | `admins.edit` |
| `PUT` | `/admins/{id}/roles/sync` | [Nuke & Pave  replace all roles] | JWT | `admins.edit` |

## Bulk-Operationen

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/admins/bulk/activate` | [Activate selected IDs] | JWT | `admins.edit` |
| `POST` | `/admins/bulk/deactivate` | [Deactivate selected IDs] | JWT | `admins.edit` |
| `POST` | `/admins/bulk/delete` | [Delete selected IDs] | JWT | `admins.delete` |
| `POST` | `/admins/bulk/activate-all` | [Activate ALL matching filter] | JWT | `admins.edit` |
| `POST` | `/admins/bulk/deactivate-all` | [Deactivate ALL matching filter] | JWT | `admins.edit` |
| `POST` | `/admins/bulk/delete-all` | [Delete ALL matching filter] | JWT | `admins.delete` |

## Enterprise-Operationen

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/admins/{id}/impersonate` | [Impersonate another admin] | Super admin | -- |
| `POST` | `/admins/{id}/transfer` | [Move admin to different tenant] | Super admin | -- |
| `POST` | `/admins/{id}/transfer-protection` | [Transfer 'protected' flag] | Super admin | -- |

## Geschützte Admin-Regeln

Verhindert das versehentliche Löschen des Hauptadministrators eines Mandanten.

- Each tenant has exactly one protected admin (the super admin who created the tenant)
- Protected flag can be transferred to another admin via TransferProtection
- Protected admins cannot be deleted, deactivated, or have roles removed

**Protected Admin Rules**

```mermaid
graph TD
    pa(["Protected Admin"])
    del["Cannot be Deleted"]
    deact["Cannot be Deactivated"]
    xfer{{"Cannot be Transferred (unless by another protected)"}}
    sr(["Owns Protected Super Admin Role"])
    all(["Gets All Tenant Permissions"])
    pa --> del
    pa --> deact
    pa --> xfer
    pa --> sr
    sr --> all
```

## Nuke & Pave Muster

<!-- AdminsController.cs -->
```csharp
// PUT /admins/{id}/roles/sync
// Replaces ALL existing roles with the provided list
// This is safer than individual add/remove in concurrent scenarios

[HttpPut("{id}/roles/sync")]
public async Task<IActionResult> SyncRoles(string id, [FromBody] SyncRolesCommand command)
{
    // Deletes all AdminRole entries for this admin
    // Re-creates entries for each role in the request
    // Single transaction  no partial states
}
```

> [!TIP]
> Vermeidet Race Conditions bei UI-Checklisten durch vollständiges Ersetzen von Rollen.

---

## See Also

- [Rollen & Berechtigungen (RBAC)](../../technical-docs/03-features)
- [Papierkorb (Recycle Bin)](../../technical-docs/03-features)



---

# Datei-Upload-System

Duale Upload-Pipeline für Bilder und Dokumente mit Validierung und mandantenspezifischem Speicher.

## Upload-Architektur

Getrennte Pfade für Bilder (Zuschneiden/Formatieren) und allgemeine Dateien.

**Upload Architecture**

```mermaid
graph TD
    img["ImageUploadController (Profile photos, logos)"]
    file["UploadsController (General files)"]
    is(["ImageService (Resize, crop, format)"])
    fs(["FileService (Validation, storage)"])
    blob(["IBlobStorage (Local / Azure / S3 / MinIO)"])
    static(["StaticFileMiddleware (Serves from storage)"])
    img --> is
    file --> fs
    is --> fs
    fs --> blob
    blob --> static
```

## Bild-Upload-Pipeline

<!-- ImageService.cs -->
```csharp
public class ImageService : IImageService
{
    public async Task<string> UploadAsync(IFormFile file, ImageUploadOptions options)
    {
        // 1. Validate file type (JPEG, PNG, WebP)
        ValidateImageType(file);
        
        // 2. Validate file size (max configurable, default 5MB)
        ValidateFileSize(file, options.MaxSize);
        
        // 3. Read and process image
        using var image = await Image.LoadAsync(file.OpenReadStream());
        
        // 4. Resize if needed (maintains aspect ratio)
        if (image.Width > options.MaxWidth || image.Height > options.MaxHeight)
        {
            image.Mutate(x => x.Resize(new ResizeOptions
            {
                Size = new Size(options.MaxWidth, options.MaxHeight),
                Mode = ResizeMode.Max
            }));
        }
        
        // 5. Save to storage via IBlobStorage
        var path = $"{options.Folder}/{Guid.NewGuid()}.webp";
        await _blobStorage.UploadAsync(path, imageStream, "image/webp");
        
        return path;
    }
}
```

## Dateivalidierungsregeln

| Rule | Default | Configurable |
| --- | --- | --- |
| Image max size | 5 MB | FileSettings.MaxImageSize |
| Document max size | 25 MB | FileSettings.MaxDocumentSize |
| Allowed image types | JPEG, PNG, WebP, GIF | FileSettings.AllowedImageTypes |
| Allowed document types | PDF, DOCX, XLSX, CSV | FileSettings.AllowedDocumentTypes |
| Image max dimensions | 2048 × 2048 | ImageUploadOptions |

## Allgemeiner Dateiupload

<!-- FileService.cs -->
```csharp
public class FileService : IFileService
{
    public async Task<string> UploadAsync(IFormFile file, string folder)
    {
        // 1. Validate extension against whitelist
        var ext = Path.GetExtension(file.FileName).ToLower();
        if (!_settings.AllowedExtensions.Contains(ext))
            throw new ValidationException($"File type {ext} not allowed");

        // 2. Generate safe filename (GUID prevents collisions / path traversal)
        var safeFileName = $"{Guid.NewGuid()}{ext}";
        var path = Path.Combine(folder, safeFileName);

        // 3. Delegate to blob storage
        await _blobStorage.UploadAsync(path, file.OpenReadStream(), file.ContentType);
        
        return path;
    }
}
```

## Static File Serving

<!-- Program.cs -->
```csharp
// Static file middleware for uploaded files
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(settings.StoragePath),
    RequestPath = "/uploads",
    ServeUnknownFileTypes = false,
    DefaultContentType = "application/octet-stream"
});
```

Bereitstellung über ASP.NET Core StaticFileMiddleware.

## Mandantenbezogener Speicher (Tenant-Scoped Storage)

<!-- Storage Directory Structure -->
```text
uploads/
└── {tenant-id}/
    ├── admins/{admin-id}/profile.webp
    ├── logos/tenant-logo.png
    └── documents/{file-id}.pdf
```

---

## See Also

- [Download- & Export-System](../../technical-docs/03-features)



---

# Download- & Export-System

Authentifizierte Downloads mit Range-Unterstützung, ETag-Caching und Path-Traversal-Schutz.

## Download-Architektur

Unterstützt authentifizierte JWT-Downloads und temporäre sitzungsbasierte URLs.

**Download Architecture**

```mermaid
graph TD
    auth["GET /api/downloads/{filePath} (JWT Required)"]
    session-create["POST /api/downloads/session (Returns sessionId)"]
    session-get{{"GET /api/downloads/session/{sessionId} (No Auth)"}}
    ds(["DownloadService"])
    cache(["Cache: ETag check  304"])
    range(["Range: partial  206"])
    stream(["FileStream: 64KB buffer  200"])
    auth --> ds
    session-create --> session-get
    session-get --> ds
    ds --> cache
    ds --> range
    ds --> stream
```

## Download-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/downloads/{*filePath}` | [Download file (supports Range headers)] | JWT | -- |
| `POST` | `/api/downloads/session` | [Create temp download URL] | JWT | -- |
| `GET` | `/api/downloads/session/{sessionId}` | [Download via session (no auth required)] | Public | -- |

## Fortsetzbare Downloads (Range Headers)

Client kann partielle Inhalte (Byte-Ranges) anfordern.

<!-- DownloadService.cs -->
```csharp
// Parse Range header: "bytes=1024-2048"
private (long? Start, long? End) ParseRangeHeader(long fileSize)
{
    var range = rangeHeader.ToString(); // "bytes=1024-2048"
    var parts = range["bytes=".Length..].Split('-');
    
    long? start = string.IsNullOrEmpty(parts[0]) ? null : long.Parse(parts[0]);
    long? end = string.IsNullOrEmpty(parts[1]) ? null : long.Parse(parts[1]);

    // Handle suffix range (last N bytes): "bytes=-500"  last 500 bytes
    if (!start.HasValue && end.HasValue)
    {
        start = fileSize - end.Value;
        end = fileSize - 1;
    }

    return (start, end);
}
```

<!-- Response with Range -->
```http
HTTP/1.1 206 Partial Content
Content-Range: bytes 1024-2048/10240
Accept-Ranges: bytes
```

## ETag-Caching

<!-- DownloadService.cs -->
```csharp
// Generate deterministic ETag from file metadata
private static string GenerateETag(FileInfo fileInfo)
{
    var data = $"{fileInfo.FullName}|{fileInfo.Length}|{fileInfo.LastWriteTimeUtc:O}";
    var hash = MD5.HashData(System.Text.Encoding.UTF8.GetBytes(data));
    return $"\"{Convert.ToHexString(hash)}\"";
}
```

Gibt 304 Not Modified zurück, wenn die Datei lokal noch aktuell ist.

## Sitzungsbasierte Downloads

Ermöglicht das Teilen von URLs ohne Authentifizierung.

<!-- DownloadService.cs -->
```csharp
public async Task<string> CreateDownloadSessionAsync(string filePath, TimeSpan? expiration, ...)
{
    var sessionId = Guid.NewGuid().ToString("N"); // 32-char hex string
    var exp = expiration ?? TimeSpan.FromHours(1);

    await _cacheService.SetAsync(
        $"download:session:{sessionId}",
        new DownloadSession(filePath, DateTime.UtcNow.Add(exp)),
        exp);

    return sessionId;
}
```

> [!WARNING]
> Download-Sitzungen laufen ab und können nicht erneuert werden.

## Schutz vor Path Traversal

<!-- DownloadService.cs -->
```csharp
private string GetFullPath(string filePath)
{
    var normalizedPath = filePath.Replace("..", "").TrimStart('/', '\\');
    return Path.Combine(_settings.StoragePath ?? "uploads", normalizedPath);
}
```

Entfernt '..'-Sequenzen, um Ausbrüche aus dem Speicherverzeichnis zu verhindern.

## FileStream Konfiguration

<!-- DownloadService.cs -->
```csharp
var stream = new FileStream(
    fullPath,
    FileMode.Open,
    FileAccess.Read,
    FileShare.Read,      // Allow concurrent reads
    bufferSize: 64 * 1024, // 64KB buffer (4Ã default)
    useAsync: true         // Async I/O for non-blocking reads
);
```

---

## See Also

- [Datei-Upload-System](../../technical-docs/03-features)



---

# Nachrichtenvorlagen (Message Templates)

Scriban-basierte zweisprachige Vorlagen für E-Mails und Benachrichtigungen.

## Vorlagen-Architektur

Zentralisierte Verwaltung mit Scriban Engine (Liquid-ähnlich) für Variablen.

**Template Architecture**

```mermaid
graph TD
    ctrl["MessageTemplatesController"]
    crud(["CRUD Operations"])
    preview(["Preview Rendering"])
    itr(["ITemplateRenderer"])
    scriban(["Scriban Engine (Liquid-like)"])
    email{{"EmailService"}}
    notif{{"NotificationService"}}
    webhook{{"WebhookService"}}
    ctrl --> crud
    ctrl --> preview
    preview --> itr
    itr --> scriban
    email --> itr
    notif --> itr
    webhook --> itr
```

## Scriban Template-Syntax

<!-- Scriban Template Syntax -->
```html
<!-- Variable substitution -->
Hello {{ admin.name }},

<!-- Conditional content -->
{{ if admin.is_protected }}
 ï¸ You are the super admin for {{ tenant.name }}.
{{ end }}

<!-- Loops -->
{{ for role in admin.roles }}
  - {{ role.name }}
{{ end }}

<!-- Filters (pipes) -->
Created: {{ created_at | date.to_string "%B %d, %Y" }}
Amount: {{ amount | math.format "0.00" }}
```

## Integrierte Vorlagen (Built-in)

| Template Key | Trigger | Variables |
| --- | --- | --- |
| welcome_admin | Admin creation | admin.name, admin.email, tenant.name, login_url |
| password_reset | Forgot password | admin.name, reset_url, expiry_minutes |
| otp_code | Two-factor auth | admin.name, otp_code, expiry_minutes |
| admin_blocked | Account blocked | admin.name, reason, support_email |
| admin_unblocked | Account unblocked | admin.name, login_url |
| email_verification | Email verification | admin.name, verification_url, expiry_hours |

## MessageTemplate Entität

<!-- MessageTemplate.cs -->
```csharp
public class MessageTemplate : AuditableEntity<Guid>
{
    [Required] [MaxLength(200)]
    public string Key { get; set; }           // Unique identifier e.g. "welcome_admin"
    
    [Required] [MaxLength(200)]
    public string SubjectEn { get; set; }     // English subject line
    
    [Required] [MaxLength(200)]
    public string SubjectAr { get; set; }     // Arabic subject line
    
    [Required]
    public string BodyEn { get; set; }        // English HTML body (Scriban)
    
    [Required]
    public string BodyAr { get; set; }        // Arabic HTML body (Scriban)
    
    public bool IsSystem { get; set; }        // System templates can't be deleted
    
    [MaxLength(2000)]
    public string? PlaceholderSchema { get; set; } // JSON schema of available variables
}
```

## Template Renderer

<!-- TemplateRenderer.cs -->
```csharp
public class TemplateRenderer : ITemplateRenderer
{
    public async Task<string> RenderAsync(string template, object data)
    {
        // Parse Scriban template
        var parsed = Template.Parse(template);
        if (parsed.HasErrors)
            throw new TemplateException(string.Join(", ", parsed.Messages));

        // Create script object from data
        var scriptObject = new ScriptObject();
        scriptObject.Import(data);

        var context = new TemplateContext();
        context.PushGlobal(scriptObject);

        return await parsed.RenderAsync(context);
    }
}
```

## Template-API-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/message-templates` | [List all templates] | JWT | `templates.view` |
| `GET` | `/message-templates/{id}` | [Get template detail] | JWT | `templates.view` |
| `POST` | `/message-templates` | [Create custom template] | JWT | `templates.create` |
| `PUT` | `/message-templates/{id}` | [Update template] | JWT | `templates.edit` |
| `DELETE` | `/message-templates/{id}` | [Delete (non-system only)] | JWT | `templates.delete` |
| `POST` | `/message-templates/{id}/preview` | [Render with sample data] | JWT | `templates.view` |

## Vorschau-Funktion (Preview)

Erlaubt das Rendern von Vorlagen mit Beispieldaten vor dem Versand.

<!-- Preview Request -->
```json
// POST /message-templates/{id}/preview
{
  "data": {
    "admin": { "name": "John Doe", "email": "john@example.com" },
    "tenant": { "name": "ACME Corp" },
    "otp_code": "123456"
  }
}

// Response: rendered HTML body
```

---

## See Also

- [E-Mail-System](../../technical-docs/03-features)
- [Benachrichtigungssystem](../../technical-docs/03-features)



---

# SSO & OAuth Server (Keycloak-Alternative)

Authentifizierungsserver auf Enterprise-Niveau, der Keycloak, Okta und Auth0 ersetzen kann. Native OIDC-Identity-Provider, OAuth-App-Registrierung, PKCE-Durchsetzung und isolierte Mandantenföderationen.

SCRIPE ist nicht nur eine Anwendung; es ist ein Enterprise Identity and Access Management (IAM) Server, der auf OpenIddict basiert. Er funktioniert äquivalent zu Keycloak – als OIDC Relying Party (Client) und als aktiver OAuth2/OIDC-Autorisierungsserver. Mandanten können sich nach außen bei Azure AD/Google authentifizieren oder Systeme von Drittanbietern registrieren, die sich gegen SCRIPE authentifizieren.

## Enterprise IAM Funktionen

### Fingerprint Föderierte Identitätsanbieter (IdP)

Binden Sie externe OIDC/OAuth2-Identitätsanbieter sofort an bestimmte Mandanten. Zero-Code-Integration für Azure AD, Google, Okta, Auth0, AWS Cognito oder andere OIDC-kompatible Systeme.

### KeyRound SCRIPE als Server (OAuth-Apps)

Ersetzen Sie Keycloak. Registrieren Sie Business-Systeme von Drittanbietern direkt in SCRIPE. Erstellen Sie Client-IDs und Secrets, steuern Sie Scopes und stellen Sie Enterprise-Grade JWTs aus, die vom SCRIPE-Identitätsspeicher gestützt werden.

### Shield Strenge PKCE & Sicherheit

Der veraltete Implicit Flow wurde beseitigt. Die gesamte Authentifizierung – intern und extern – wird streng über Proof Key for Code Exchange (PKCE) über Authorization Code Flows durchgesetzt. Geheimnisse gelangen niemals in den Browser.

### Building2 Multi-Tenant IAM-Isolierung

Jeder Mandant ist sein eigener isolierter IAM-Realm. Mandanten verwalten ihre eigenen externen SSO-Anbieter und stellen Zugangsdaten für ihre eigenen OAuth-Anwendungen aus, ohne die globale Root-Infrastruktur zu berühren.

## IAM Setup-Handbuch

SCRIPE als primäres Authentifizierungs-Gateway konfigurieren:

### Step 1: 1. Externen Identity Provider binden

Navigieren Sie zu /settings/identity-providers. Geben Sie Discovery/Authority-URL, Client-ID und Secret aus Azure AD oder Google ein. SCRIPE verhandelt OIDC-Metadaten vollautomatisch.

### Step 2: 2. Automatisches Claim-Mapping

Konfigurieren Sie Scopes (openid, profile, email). SCRIPE mappt externe JWT-Claims (wie preferred_username, picture, given_name) automatisch auf interne Admin-/Nutzerprofile, ohne manuelle Dateneingabe.

### Step 3: 3. IAM-Richtlinien durchsetzen

Legen Sie fest, ob der Anbieter für Admins (Back-Office) oder Nutzer (Front-Office) ist. Identitätsbindungen sind strikt typisiert, was verhindert, dass sich ein externer Nutzer zu einer Admin-Sitzung hochstuft.

### Step 4: 4. Drittanbieter-Apps registrieren

Navigieren Sie zu /settings/oauth-apps, um SCRIPE zum SSO-Anbieter für externe Software (z. B. mobile App oder CRM) zu machen. Definieren Sie Public (SPA) oder Confidential (Backend) Profile.

### Step 5: 5. Jwks Uri & Discovery

Externe Anwendungen leiten ihre Authority einfach auf `https://ihre-scripe-instanz.com`. SCRIPE stellt automatisch die Endpunkte `/.well-known/openid-configuration` und `/.well-known/jwks` bereit.

## IAM Control Center

SCRIPE bietet ein dediziertes IAM-Kontrollzentrum in den Systemeinstellungen für die OIDC-Client-Aggregation und die Server-Emissionskonfiguration.

| Page | URL | Permission | Purpose |
| --- | --- | --- | --- |
| Identity Providers | /settings/identity-providers | identity_providers.view | CRUD management of external IdPs (Azure AD, Google, Okta, etc.) |
| OAuth Applications | /settings/oauth-apps | oauth_apps.view | Register third-party apps that login via SCRIPE as OIDC server |

## OIDC Architektur

Beim Login in SCRIPE über Azure AD agiert SCRIPE als Client. Nutzer werden zu Azure geleitet; SCRIPE akzeptiert den Callback, validiert das externe JWT und stellt dann EIN EIGENES internes JWT aus. Dies entkoppelt die interne Autorisierung vom externen Anbieter vollständig.

1. User navigates to /login — the login page automatically fetches available SSO providers
2. If providers exist, branded SSO buttons appear below the sign-in form with an 'or continue with' divider
3. User clicks a provider button → frontend calls POST /auth/oidc/challenge → gets authorization URL with PKCE parameters
4. PKCE state (code_verifier, state, providerId) is stored in sessionStorage — frontend redirects to the IdP
5. User authenticates at the external IdP (Azure AD, Google, etc.) and grants consent
6. IdP redirects back to /sso/callback?code=...&state=...
7. Callback page retrieves PKCE state from sessionStorage, validates state matches (CSRF protection)
8. Frontend calls POST /auth/oidc/callback with code + codeVerifier → backend exchanges code for user info
9. Backend finds the linked ExternalLogin record → returns the admin/user identity
10. Frontend completes login: stores auth tokens, loads navigation, redirects to dashboard

## Realm (Mandanten) Partitionierung

SCRIPE entspricht dem Realm-Konzept von Keycloak durch Mandantenpartitionen. Identity Provider und OAuth-Apps sind strikt an ihre TenantId gebunden. SuperAdmins verwalten alle Realms über 'Tenant-Welt betreten'.

> [!TIP]
> Im Gegensatz zu einfachen SaaS-Produkten mischt SCRIPE niemals Identitätskonfigurationen. Wenn Mandant A sein Azure AD anbindet, hat Mandant B absolut keinen Einblick in diese Infrastruktur.

---

## See Also

- [Single Sign-On (SSO)](../../technical-docs/04-security)
- [Authentifizierung](../../technical-docs/03-features)



---

# Benutzergruppen (User Groups)

Gruppenbasierte Rollen- und Einschränkungszuweisung mit additivem Merge beim Login.

Skalierbare Verwaltung von Flotten von Administratoren durch gebündelte Berechtigungen.

## Architektur

Enthält Mitglieder, Rollen und Feldeinschränkungen, angebunden an den Mandanten.

**User Group Hierarchy**

```mermaid
graph TD
    tenant["Tenant"]
    group["UserGroup"]
    members["Members (Admins)"]
    roles["Assigned Roles"]
    restrictions["Field Restrictions"]
    jwt["JWT Claims"]
    tenant -->|"owns"| group
    group -->|"AdminUserGroup"| members
    group -->|"UserGroupRole"| roles
    group -->|"UserGroupRestriction"| restrictions
    members -->|"inherits"| jwt
    roles -->|"merge"| jwt
    restrictions -->|"merge"| jwt
```

## Domain-Modell

Junction-Tabellen verbinden Administratoren und Rollen mit der Gruppe.

| Entity | Purpose | Key Fields |
| --- | --- | --- |
| UserGroup | Named container for batch assignments | NameEn, NameAr, Code, TenantId, IsActive, Description |
| AdminUserGroup | Many-to-many junction (Admin ↔ Group) | AdminId, UserGroupId, JoinedAt |
| UserGroupRole | Assigns a Role to a Group | UserGroupId, RoleId |
| UserGroupRestriction | Field-level restriction per permission | UserGroupId, PermissionCode, RestrictedFieldsJson |

<!-- UserGroup.cs — Domain Entity -->
<!-- highlight lines: 1, 12, 13, 17, 18, 19, 20 -->
```csharp
public class UserGroup : AuditableEntity<Guid>, ITenantAwareEntity
{
    [Required, MaxLength(200)]
    public string NameEn { get; set; } = string.Empty;

    [MaxLength(200)]
    public string? NameAr { get; set; }

    [Required, MaxLength(100)]
    public string Code { get; set; } = string.Empty;

    public Guid TenantId { get; set; }
    public bool IsActive { get; set; } = true;

    // Navigation
    public virtual Tenant Tenant { get; set; } = null!;
    public virtual ICollection<AdminUserGroup> Members { get; set; } = [];
    public virtual ICollection<UserGroupRole> Roles { get; set; } = [];
    public virtual ICollection<UserGroupRestriction> Restrictions { get; set; } = [];
}
```

## Funktionsweise beim Login

Die effektiven Berechtigungen sind eine UNION aus direkten und gruppenvererbten Rollen.

**Login → Group Resolution → JWT**

```mermaid
graph LR
    login["Admin Login"]
    direct["Direct Roles"]
    groups["Group Roles + Restrictions"]
    merge["Union/Merge"]
    cache["Cache Prime"]
    jwt["JWT Token"]
    login -->|"AdminRoles"| direct
    login -->|"AdminUserGroups"| groups
    direct --> merge
    groups --> merge
    merge -->|"Effective perms"| cache
    cache --> jwt
```

> [!NOTE]
> Gruppenrollen sind additiv – sie KÖNNEN direkte Zuweisungen niemals entfernen (Deny Wins).

## Mitgliederverwaltung

Das Hinzufügen ist idempotent, das Entfernen betrifft keine direkten Rollen.

| Operation | Method | Behavior |
| --- | --- | --- |
| Add Members | POST /usergroups/{id}/members | Idempotent — duplicates are silently ignored |
| Remove Member | DELETE /usergroups/{id}/members/{adminId} | Removes junction record; admin keeps direct roles |
| List Members | GET /usergroups/{id} | Detail response includes members array with admin metadata |

## Rollenzuweisung

Verwendet das Nuke-and-Pave-Muster für garantierte UI-Synchronisation.

## Feldeinschränkungen (Field Restrictions)

Folgt demselben UNION-Prinzip wie Rollen zur Ausblendung sensibler Felder.

<!-- UserGroupRestriction Example -->
<!-- highlight lines: 3, 4, 11 -->
```json
// Group "Finance Team" restriction for "admins.view" permission
{
  "permissionCode": "admins.view",
  "restrictedFieldsJson": "["salary", "bankAccount", "ssn"]"
}

// At login, these fields are merged with direct role restrictions:
// Direct:   ["salary"]
// Group 1:  ["salary", "bankAccount", "ssn"]
// Group 2:  ["nationalId"]
// Effective: ["salary", "bankAccount", "ssn", "nationalId"]  ← UNION
```

## Cascade-Operationen

Ermöglicht das Massen-Löschen (Soft-Delete) von Administratoren, die an eine Gruppe gebunden sind.

**Cascade Delete Logic with Root Immunity**

```mermaid
graph TD
    trigger["Bulk Delete (Cascade = true)"]
    soft_del_group{{"Soft Delete Selected UserGroups"}}
    find_admins(["Retrieve Assigned Admins"])
    is_protected(["Check: IsProtected Admin?"])
    immune(["Skip (Root Admin Immune)"])
    soft_del_admin["Soft Delete Admin"]
    trigger --> soft_del_group
    soft_del_group --> find_admins
    find_admins --> is_protected
    is_protected -->|"Yes (System Root)"| immune
    is_protected -->|"No (Cascades)"| soft_del_admin
```

> [!NOTE]
> Überspringt automatisch geschützte Admins (Tenant Owner).

## API-Endpunkte (12)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/usergroups` | [Paginated list (SuperAdmin: all tenants)] | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/myTenantGroups` | [Groups for current user's tenant] | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/{id}` | [Full detail with members, roles, restrictions] | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/byTenant/{tenantId}` | [Groups for a specific tenant] | user_groups.view | -- |
| `POST` | `/api/v1/usergroups` | [Create group (specify tenant)] | user_groups.create | -- |
| `POST` | `/api/v1/usergroups/createForMyTenant` | [Create group for JWT tenant] | user_groups.create | -- |
| `PUT` | `/api/v1/usergroups/{id}` | [Update group metadata] | user_groups.update | -- |
| `DELETE` | `/api/v1/usergroups/{id}` | [Soft-delete group] | user_groups.delete | -- |
| `POST` | `/api/v1/usergroups/bulk/activate` | [Bulk activate groups (supports Cascade Admins)] | user_groups.update | -- |
| `POST` | `/api/v1/usergroups/bulk/deactivate` | [Bulk deactivate groups (supports Cascade Admins)] | user_groups.update | -- |
| `POST` | `/api/v1/usergroups/bulk/delete` | [Bulk soft-delete groups (supports Cascade Admins)] | user_groups.delete | -- |
| `POST` | `/api/v1/usergroups/{id}/members` | [Add members (idempotent)] | user_groups.update | -- |
| `DELETE` | `/api/v1/usergroups/{id}/members/{adminId}` | [Remove member] | user_groups.update | -- |
| `PUT` | `/api/v1/usergroups/{id}/roles` | [Set roles (nuke-and-pave)] | user_groups.update | -- |
| `PUT` | `/api/v1/usergroups/{id}/restrictions` | [Set restrictions (nuke-and-pave)] | user_groups.update | -- |

## Frontend-Modul

Standard-CRUD-Listen mit GenericCrudView und 3 Tabs für die Detailverwaltung.

| Route | View | Description |
| --- | --- | --- |
| /user-groups | UserGroupsView | CRUD list with GenericCrudView — search, paginate, create, edit, delete |
| /user-groups/[id] | UserGroupDetailView | 3-tab detail — Members, Roles, Restrictions with mutation support |

> [!NOTE]
> SuperAdmins sehen alle, Tenant-Admins nur die eigenen Gruppen.

---

## See Also

- [Rollen & Berechtigungen (RBAC)](../../technical-docs/03-features)
- [Mandantenfähigkeit (Multi-Tenancy)](../../technical-docs/03-features)
- [Benutzerverwaltung](../../technical-docs/03-features)



---

# Login-Customizer-Studio

Visuelle Anpassung der Anmeldeseite mit 22 Layouts, Design-Tokens, Overlay-/Blur-Steuerung, hellen/dunklen Themes, WCAG AA Barrierefreiheits-Suite und einer sandboxed Live-Vorschau — ganz ohne Code.

Das Login Customizer Studio von SCRIPE ist ein leistungsstarker visueller Editor, der Mandantenadministratoren die vollständige Anpassung der Anmeldeseite ohne Programmierung ermöglicht. Das Studio bietet eine geteilte Oberfläche mit 8 Konfigurationstabs — Erscheinungsbild, Farben, Typografie, Hintergrund, Overlay, Branding-Panel, Barrierefreiheit und Erweitert — sowie eine sandboxed iframe-Vorschau rechts.

## Studio-Übersicht

Das Customizer Studio verwendet eine geteilte Architektur: Das linke Panel enthält 8 tabulierte Konfigurationsabschnitte (Erscheinungsbild, Farben, Typografie, Hintergrund, Overlay, Branding-Panel, Barrierefreiheit, Erweitert), während das rechte Panel ein sandboxed iframe bereitstellt, das die Anmeldeseite mit Live-CSS-Variablen-Injektion via postMessage rendert.

| Component | Description | Technology |
| --- | --- | --- |
| Configuration Panels | Tabbed sidebar with Appearance, Colors, Typography, Overlay controls | React + Zustand |
| Live Preview | Sandboxed iframe with real-time CSS variable injection | iframe + postMessage |
| Device Toggles | Desktop / Tablet / Mobile responsive preview | CSS resize |
| Draft System | All changes are draft until explicit publish | API + optimistic concurrency |

> [!TIP]
> Alle Studio-Änderungen arbeiten im Entwurfsmodus. Die Live-Anmeldeseite wird niemals beeinflusst, bis Sie explizit auf Veröffentlichen klicken.

## 22 Anmelde-Layouts

SCRIPE wird mit 22 produktionsbereiten Anmelde-Layouts in vier Kategorien geliefert: T1 Geteilte Layouts (6) bieten ein dediziertes Branding-Panel, T2 Ganzseitige Layouts (8) nutzen den gesamten Viewport, T3 Zentrierte Layouts (4) bieten kompakte kartenbasierte Designs, T4 Spezial-Layouts (4) bieten filmische und künstlerische Behandlungen.

| # | Layout | Type | Overlay | Branding Panel |
| --- | --- | --- | --- | --- |
| 1 | split-right | Split | ❌ | ✅ |
| 2 | split-left | Split | ❌ | ✅ |
| 3 | centered | Full-page | ❌ | ❌ |
| 4 | branded-full | Full-page | ✅ | ❌ |
| 5 | overlay | Full-page | ✅ | ❌ |
| 6 | simple | Full-page | ❌ | ❌ |
| 7 | magazine | Split | ❌ | ✅ |
| 8 | compact-sidebar | Split | ❌ | ✅ |
| 9 | floating-card | Full-page | ❌ | ❌ |
| 10 | immersive | Full-page | ✅ | ❌ |
| 11 | glass-morphism | Full-page | ✅ | ❌ |
| 12 | corner-card | Full-page | ✅ | ❌ |
| 13 | vertical-split | Split | ❌ | ✅ |
| 14 | diagonal-split | Split | ❌ | ✅ |

> [!NOTE]
> Geteilte Layouts rendern die LoginBranding-Komponente mit unabhängigen Overlay-/Blur-Steuerungen. Ganzseitige Layouts wenden Hintergrund und Overlay auf den gesamten Wrapper an. Zentrierte und Spezial-Layouts haben eigene Rendering-Strategien.

## Design-Token-Pipeline

Das Anpassungssystem basiert auf einer umfassenden Design-Token-Pipeline. Mandanteneinstellungen werden in semantische Tokens transformiert und ins Live-DOM injiziert, einschließlich 23+ barrierefreiheitsspezifischer CSS-Regeln.

**Token Pipeline**

```mermaid
graph LR
    store["Tenant Settings (JSON)"]
    tokens(["Design Tokens (24)"])
    css{{"CSS Variables"}}
    dom(["Live DOM"])
    store --> tokens
    tokens --> css
    css --> dom
```

| Token | CSS Variable | Default | Controlled By |
| --- | --- | --- | --- |
| color.primary | --login-primary | hsl(var(--primary)) | Color picker |
| color.background | --login-bg | hsl(var(--background)) | Background tab |
| color.surface | --login-surface | hsl(var(--card)) | Appearance tab |
| overlay.opacity | --login-overlay-opacity | 0.5 | Overlay slider |
| overlay.color | --login-overlay-color | #000000 | Overlay color picker |
| overlay.blur | --login-overlay-blur | 0px | Overlay blur slider |
| spacing.formWidth | --login-form-width | 420px | Spacing controls |
| spacing.cardPadding | --login-card-padding | 32px | Spacing controls |
| radius.card | --login-radius-card | 16px | Radius slider |
| bg.gradient | --login-bg-gradient | none | Background tab |
| bg.image | --login-bg-image | none | Background upload |

## Hintergrund- & Overlay-Steuerung

Hintergrund- und Overlay-Steuerungen passen sich dem ausgewählten Layout-Typ an.

| Layout Type | Background Image | Overlay Support | Branding Panel |
| --- | --- | --- | --- |
| Full-page (centered, branded-full, overlay, etc.) | On wrapper div | ✅ Where applicable | ❌ |
| Split (split-right, magazine, etc.) | On branding panel only | ✅ On form + branding sections | ✅ Independent controls |

> [!WARNING]
> Bei geteilten Layouts ist das Overlay auf den Formularbereich und das Branding-Panel unabhängig begrenzt. CSS-Variablen mit dem Wert 0 werden korrekt ausgegeben.

## Hell/Dunkel-Theme-Architektur

Der Login Customizer unterstützt unabhängige Konfigurationen für hellen und dunklen Modus. Bei aktiviertem Dunkelmodus wird ein separater Satz CSS-Variablen ausgegeben.

| Feature | Light Mode | Dark Mode |
| --- | --- | --- |
| Color scheme | Default palette | Dark panel overrides |
| Form background | Light surface | Dark surface (--login-dark-form-bg) |
| Text color | Dark text | Light text (--login-dark-text) |
| Input styling | Standard borders | Dark input backgrounds |
| Overlay vars | Standard panel overlay | Separate dark panel overlay vars |

## Branding-Panel

Das Branding-Panel (sichtbar in geteilten Layouts) bietet dedizierte Steuerungen für die Markenseite der Anmeldeseite.

| Setting | CSS Variable | Description |
| --- | --- | --- |
| Logo URL | --login-branding-logo | Tenant logo displayed in branding panel |
| Company Name | --login-branding-name | Company name text |
| Headline | --login-branding-headline | Login page headline text |
| Subtitle | --login-branding-subtitle | Login page subtitle text |
| Background | Inherited from bg tokens | Background image/gradient/color |
| Overlay | --login-panel-overlay-* | Independent overlay on branding panel |

## Entwurf / Veröffentlichen / Zurücksetzen

Das Studio implementiert einen sicheren Entwurf → Vorschau → Veröffentlichen-Workflow mit optimistischer Nebenläufigkeitskontrolle.

**Publish Workflow**

```mermaid
graph TD
    edit["Edit in Studio (Draft)"]
    preview(["Live Preview (iframe)"])
    save{{"Save Draft (API)"}}
    publish(["Publish (version++)"])
    rollback["Rollback (any snapshot)"]
    edit --> preview
    preview --> save
    save --> publish
    publish -->|"If needed"| rollback
```

> [!NOTE]
> Optimistische Nebenläufigkeit verhindert Datenverlust bei gleichzeitiger Bearbeitung. Wenn ein anderer Administrator während Ihrer Bearbeitung veröffentlicht, wird Ihre Veröffentlichung abgelehnt (409).

## Sicherer Modus

Der Sichere Modus ist ein Notfall-Fallback, der alle Mandanten-Branding-Anpassungen umgeht und die Plattform-Standardwerte wiederherstellt.

## Zugriffskontrolle

Die Login-Anpassung folgt dem rollenbasierten Zugriffskontrollmodell von SCRIPE. Das Öffnen des Customizer Studios erfordert die Berechtigung branding.manage.

| Action | System Admin | Tenant Admin (perm) | Regular Admin |
| --- | --- | --- | --- |
| Open Customizer Studio | ✅ | ✅ | ❌ |
| Edit login branding | ✅ | ✅ | ❌ |
| Publish changes | ✅ | ✅ | ❌ |
| Rollback settings | ✅ | ✅ | ❌ |
| Activate safe mode | ✅ | ❌ | ❌ |
| Toggle dark/light | ✅ | ✅ | ✅ |

## Modul-Architektur

Der Login Customizer folgt der standardmäßigen modularen Clean Architecture von SCRIPE mit Domain-, Daten- und Präsentationsschichten, einschließlich AccessibilityPanel für WCAG-Einstellungen und -Profile.

<!-- Module Structure -->
```text
src/modules/system/customization/
├── src/
│   ├── data/              # API services, repositories
│   ├── domain/            # Entities, types, interfaces
│   └── presentation/
│       ├── components/
│       │   ├── StylePanel.tsx        # Main config panels
│       │   ├── LoginPreviewShell.tsx  # Live preview iframe
│       │   └── ...
│       ├── hooks/
│       │   ├── useLoginBrandingTokens.ts  # Token → CSS pipeline
│       │   └── ...
│       └── views/
│           └── CustomizerView.tsx    # Studio layout
```

> [!TIP]
> Die Komponenten BgControls und PresetDots sind absichtlich auf Modulebene definiert (nicht inline), um zu verhindern, dass React Eingabefelder während des Re-Renderings entfernt/neu montiert.

---

## See Also

- [Mandantenfähigkeit (Multi-Tenancy)](../../technical-docs/03-features)
- [Authentifizierung](../../technical-docs/03-features)
- [Theme Marketplace](../../technical-docs/03-features)
- [Multi-Page Branding](../../technical-docs/03-features)
- [Login Page Builder](../../technical-docs/03-features)



---

# Theme Marketplace

40 premium branding packages, 7 categories, 5 pricing tiers, per-page overrides, copy-on-apply snapshot semantics, and a full clean-architecture data layer — all seeded and ready to browse.

The Theme Marketplace is SCRIPE's curated catalog of 40 production-ready branding packages. Each theme is a comprehensive visual identity — not just a color swap — containing 50+ design tokens spanning colors, typography, spacing, overlay, dark mode, branding panel, and per-page overrides for Login, Forgot Password, and Reset Password pages. Themes are stored as structured JSON in the LoginTheme entity, browsable via a full-page gallery with rich filtering, and applied to tenant settings with copy-on-apply snapshot semantics that permanently isolate applied configurations from future marketplace updates.

## Marketplace Architecture

The Theme Marketplace follows a pipeline architecture: backend seeder populates the LoginTheme table with 40 records → API exposes paginated list, detail, and apply endpoints → frontend gallery renders themes with advanced filtering → apply action snapshots the ThemeDataJson into tenant's DraftBrandingJson → publish propagates to LiveBrandingJson. Each layer is fully decoupled.

### Data Flow Pipeline

1. LoginThemeSeeder.cs seeds 40 themes at application startup (upsert-safe). 2. ThemesController exposes GET /themes (list), GET /themes/{id} (detail), POST /themes/{id}/apply (apply). 3. Frontend ThemeMarketplaceService calls the API via IApiService. 4. ThemeMarketplaceMapper converts DTOs to domain entities. 5. ThemeMarketplaceRepository orchestrates services + mappers. 6. useThemeMarketplace hook provides ViewModel state. 7. ThemeGalleryView renders the marketplace UI.

**Theme Marketplace Pipeline**

```mermaid
graph LR
    seeder["LoginThemeSeeder (40 themes)"]
    db(["LoginTheme Table (ThemeDataJson)"])
    api{{"Themes API (list/detail/apply)"}}
    gallery(["ThemeGalleryView (browse + filter)"])
    draft["DraftBrandingJson (copy-on-apply)"]
    seeder --> db
    db --> api
    api --> gallery
    gallery -->|"Apply"| draft
```

### Clean Architecture Layers

The marketplace follows SCRIPE's standard 3-layer module structure: Domain layer (ThemeDetail entity, IThemeMarketplaceRepository, IThemeMarketplaceService interfaces), Data layer (ThemeMarketplaceService, ThemeMarketplaceRepository, ThemeMarketplaceMapper, ThemeMarketplaceTypes models), and Presentation layer (ThemeGalleryView, ThemeManagementView, ThemeDetailModal, ThemeCard, useThemeMarketplace hook).

<!-- Theme Marketplace Module Structure -->
```text
src/modules/system/customization/
├── src/
│   ├── domain/
│   │   ├── entities/ThemeDetail.ts         # Rich domain entity
│   │   └── interfaces/
│   │       ├── IThemeMarketplaceService.ts  # HTTP service contract
│   │       └── IThemeMarketplaceRepository.ts
│   ├── data/
│   │   ├── models/ThemeMarketplaceTypes.ts  # Raw DTOs
│   │   ├── services/ThemeMarketplaceService.ts
│   │   ├── repositories/ThemeMarketplaceRepository.ts
│   │   └── mappers/ThemeMarketplaceMapper.ts
│   └── presentation/
│       ├── views/
│       │   ├── ThemeGalleryView.tsx       # 26KB — Full-page marketplace
│       │   └── ThemeManagementView.tsx    # 12KB — Admin CRUD
│       ├── components/
│       │   ├── ThemeDetailModal.tsx       # 28KB — Detail + preview
│       │   └── ThemeCard.tsx             # Gallery card
│       └── hooks/
│           └── useThemeMarketplace.ts    # ViewModel hook
```

## LoginTheme Entity

Each marketplace theme is stored as a LoginTheme entity in the Identity module's database. The entity extends AuditableEntity, providing soft-delete, audit trail, and optimistic concurrency. The core data is stored in ThemeDataJson — a JSON column containing the full design specification.

### Entity Fields

| Field | Type | Description |
| --- | --- | --- |
| Name | string (unique) | Human-readable theme name (e.g., 'Midnight Aurora') |
| Category | enum | corporate, creative, dark, elegant, luxury, minimal, nature |
| Description | string | Marketing-quality description of the visual identity |
| ThumbnailUrl | string? | Preview image URL for gallery cards |
| PreviewUrl | string? | Full-size preview for the detail modal |
| ThemeDataJson | JSON | Complete design specification (50+ tokens) |
| Tier | enum | Free, Starter, Professional, Enterprise, StandaloneAddon |
| IsSystemTheme | bool | System themes are seeded and cannot be deleted |
| IsActive | bool | Inactive themes hidden from gallery |
| Tags | string? | Comma-separated search tags |
| Version | string | Semantic version (e.g., '1.0.0') |
| Author | string | Creator identifier |
| LikesCount | int | Engagement: how many tenants favorited |
| AppliedCount | int | Usage: how many tenants applied |

## ThemeDataJson Schema (50+ Design Tokens)

The ThemeDataJson column stores a comprehensive JSON object containing every visual parameter needed to fully render a branded login page. The schema is versioned and contains 7 major sections: layout, colors, dark mode colors, typography, spacing, overlay, and branding panel. Each token maps directly to a CSS custom property via the useLoginBrandingTokens pipeline.

### Layout Configuration

Controls the page structure: selectedLayout (one of 22 layout identifiers), loginPosition (left/center/right), formWidth, formMaxWidth, containerPadding, and formAlignment. Layout selection determines which rendering strategy the LoginPage component uses.

### Color System (16 Tokens)

The colors section defines the complete light-mode palette: primaryColor (brand accent), secondaryColor (complementary), backgroundColor (page background), formBackground (form card), textColor (primary text), secondaryTextColor (muted text), inputBackground (form input fields), inputBorderColor, inputTextColor, buttonColor (primary CTA), buttonTextColor, buttonHoverColor, linkColor, linkHoverColor, borderColor (general borders), and accentColor (highlights/badges).

### Dark Mode Color System (10 Tokens)

Independent dark-mode palette: darkEnabled (boolean toggle), darkFormBackground, darkTextColor, darkInputBackground, darkInputBorderColor, darkInputTextColor, darkButtonColor, darkButtonTextColor, darkSecondaryTextColor, and darkBorderColor. These tokens are emitted as --login-dark-* CSS variables and activated via the [data-theme='dark'] selector.

### Typography Configuration (8 Tokens)

Controls all text rendering: fontFamily (Google Fonts name, e.g., 'Playfair Display'), headingFontFamily (optional separate heading font), fontSize (base size in px), headingSize, labelSize, inputFontSize, fontWeight (normal/medium/semibold/bold), and letterSpacing. Fonts are loaded dynamically via the Google Fonts CDN.

### Spacing & Dimensions (6 Tokens)

Controls layout geometry: borderRadius (global border-radius in px), inputBorderRadius, buttonBorderRadius, inputHeight (in px), buttonHeight, and gap (spacing between form elements). These values are emitted as CSS custom properties and applied uniformly across all 22 layouts.

### Overlay & Effects (8 Tokens)

Controls visual effects layered on backgrounds: overlayColor (RGBA), overlayOpacity (0–100%), overlayBlur (0–20px in Gaussian blur), backgroundType ('color', 'gradient', 'image'), backgroundValue (CSS gradient string or image URL), backgroundSize, backgroundPosition, and backgroundRepeat. Overlay settings can be scoped to the form section or branding panel independently.

### Branding Panel Configuration (12 Tokens)

Controls the branding side of split layouts: panelLogo (URL), panelHeadline (heading text), panelSubtitle (subheading text), panelHeadlineColor, panelSubtitleColor, panelBackgroundType, panelBackgroundValue, panelOverlayColor, panelOverlayOpacity, panelOverlayBlur, panelLogoSize (small/medium/large), and panelAlignment (left/center/right). These tokens are only rendered in T1 Split layouts.

| Section | Token Count | CSS Prefix | Controlled By |
| --- | --- | --- | --- |
| Layout | 6 | --login-layout-* | Layout selector tab |
| Colors (Light) | 16 | --login-* | Color picker tab |
| Colors (Dark) | 10 | --login-dark-* | Dark mode panel |
| Typography | 8 | --login-font-* | Typography tab |
| Spacing | 6 | --login-spacing-* | Spacing controls |
| Overlay | 8 | --login-overlay-* | Overlay panel |
| Branding Panel | 12 | --login-panel-* | Branding settings |

## Per-Page Branding Architecture

Each theme can define independent visual overrides for three authentication pages: Login, Forgot Password, and Reset Password. The 'pages' block in ThemeDataJson contains page-specific layout, headline, subtitle, overlay, and background settings that are merged on top of the global design when that page is active. This enables a single theme to present different messaging and visual treatments for different auth flows.

### Pages Block Structure

The 'pages' object in ThemeDataJson contains three optional keys: 'login', 'forgotPassword', and 'resetPassword'. Each key maps to a page override object with fields: selectedLayout, panelHeadline, panelSubtitle, overlayColor, overlayOpacity, backgroundType, backgroundValue, and any other token that should differ from the global configuration.

<!-- Per-Page Override Structure -->
```json
{
  "version": "2.0",
  "selectedLayout": "split-right",
  "primaryColor": "#1e40af",
  "fontFamily": "Inter",
  // ... 50+ global tokens ...
  "pages": {
    "login": {
      "panelHeadline": "Welcome Back",
      "panelSubtitle": "Sign in to continue"
    },
    "forgotPassword": {
      "selectedLayout": "centered",
      "panelHeadline": "Password Recovery",
      "panelSubtitle": "We'll help you get back in",
      "overlayColor": "rgba(30, 64, 175, 0.3)"
    },
    "resetPassword": {
      "panelHeadline": "Create New Password",
      "panelSubtitle": "Choose a strong password"
    }
  }
}
```

### Merge Strategy

When a tenant previews a theme's Forgot Password page, the frontend merges the global design tokens with the forgotPassword override using spread semantics: { ...globalTokens, ...pages.forgotPassword }. This means any token not specified in the page override inherits from the global design — only the explicitly overridden values change. The merge happens in the previewTheme() function in useStudioViewModel.ts.

> [!NOTE]
> Each auth page can have its own layout, headline, subtitle, and overlay without affecting the other pages. The Login page might use a full-image corporate layout while Forgot Password uses a clean centered card — all within the same theme.

## 40-Theme Catalog Overview

SCRIPE ships with 40 meticulously designed branding packages. Each theme is a unique visual identity crafted for a specific market segment or brand aesthetic. Themes span 7 categories, use 30+ different Google Fonts, cover all 22 layouts, and include per-page branding overrides for Login, Forgot Password, and Reset Password.

### Design Diversity Matrix

The 40-theme catalog achieves maximum diversity across multiple axes: each theme uses a unique Google Font pairing, no two themes share the same color palette, all 7 categories are represented, and the layout distribution covers T1 Split (16), T2 Full-Page (12), T3 Centered (6), and T4 Special (6). This ensures every tenant can find a theme that matches their brand identity.

| Layout Family | Theme Count | Percentage |
| --- | --- | --- |
| T1 Split (split-right, split-left, magazine, etc.) | 16 | 40% |
| T2 Full-Page (branded-full, overlay, immersive) | 12 | 30% |
| T3 Centered (centered, floating-card) | 6 | 15% |
| T4 Special (glass-morphism, corner-card) | 6 | 15% |

## 5-Tier Pricing Model

Themes are organized into 5 pricing tiers that align with SCRIPE's edition system. Each tier provides increasing design sophistication and customization depth. Tier enforcement is handled by the theme marketplace frontend — themes from higher tiers display an 'Upgrade Required' badge and disable the Apply button for tenants on lower editions.

| Tier | Themes | Font Complexity | Design Level |
| --- | --- | --- | --- |
| Free | 8 | Standard (Inter, Poppins) | Clean, professional |
| Starter | 8 | Premium (Outfit, Nunito Sans) | Rich palettes, gradients |
| Professional | 10 | Editorial (DM Serif, Sora) | Glass-morphism, multi-tone |
| Enterprise | 8 | Luxury (Cormorant, Italiana) | Cinematic, exclusive dark |
| Standalone Add-on | 6 | Display (Cinzel Decorative) | Botanical, Art Deco, Brutalist |

## 7 Theme Categories

Every theme belongs to exactly one category. Categories enable intuitive gallery browsing and filtering. The distribution ensures broad coverage: Corporate (8), Creative (6), Dark (6), Minimal (5), Elegant (5), Luxury (5), Nature (5).

| Category | Count | Target Market | Design DNA |
| --- | --- | --- | --- |
| Corporate | 8 | Finance, consulting, law | Serif/sans-serif pairs, navy/gray, subtle gradients |
| Creative | 6 | Agencies, startups, tech | Vibrant colors, Poppins/Quicksand, animated gradients |
| Dark | 6 | Dev tools, media, gaming | Deep backgrounds, cyan/amber accents, glass effects |
| Minimal | 5 | Productivity, SaaS | Monochromatic, whitespace, thin borders |
| Elegant | 5 | Beauty, fashion, hospitality | Rose gold, Playfair Display, delicate overlays |
| Luxury | 5 | High-end, private banking | Black/gold, Italiana, full-bleed imagery |
| Nature | 5 | Sustainability, wellness | Forest greens, terracotta, rounded shapes |

## Frontend Component Inventory

The Theme Marketplace frontend consists of 8 purpose-built components spanning 3 pages and 1 modal. Each component follows SCRIPE's presentation-layer patterns using domain entities (never DTOs) and consuming data exclusively through the DI container.

| Component | Size | Purpose |
| --- | --- | --- |
| ThemeGalleryView | 26KB | Full-page marketplace — hero, filters, grid/list, pagination |
| ThemeManagementView | 12KB | Admin CRUD — DataTable with bulk operations |
| ThemeDetailModal | 28KB | Detail preview — feature matrix, apply, like/favorite |
| ThemeCard | ~5KB | Gallery card — palette strip, font preview, engagement |
| ThemeMarketplacePanel | ~4KB | Inline studio panel with quick-apply |

## Theme Application Flow

Applying a marketplace theme follows a 5-step pipeline: 1. User clicks Apply on a theme. 2. Frontend reads the theme's ThemeDataJson. 3. previewTheme() in useStudioViewModel merges the design tokens (including per-page overrides) into the current StudioDraft. 4. The merged draft is saved to the tenant's DraftBrandingJson via PUT /tenants/{id}/settings. 5. Admin publishes the draft to make it live.

### Copy-on-Apply Snapshot Semantics

When a theme is applied, the ThemeDataJson is COPIED into the tenant's DraftBrandingJson — not linked. This means the tenant's branding is permanently isolated from future marketplace updates. If the theme is updated in v2.0, existing tenants who applied v1.0 retain their v1.0 snapshot. This prevents unexpected visual changes to production login pages.

> [!WARNING]
> Copy-on-apply is a deliberate architectural decision. It trades storage efficiency for deployment safety — a critical requirement for enterprise tenants who negotiate specific branding contracts.

### Preview Before Apply

The previewTheme() function in useStudioViewModel.ts performs a non-destructive preview by temporarily injecting theme tokens into the draft state. The preview is displayed in the sandboxed iframe via postMessage CSS variable injection. The draft is NOT saved until the user explicitly confirms the application. Canceling the preview restores the previous draft state.

**Theme Apply Flow**

```mermaid
graph TD
    browse["Browse Gallery"]
    preview(["previewTheme() (non-destructive)"])
    confirm{{"Confirm Apply"}}
    snapshot(["Copy ThemeDataJson to DraftBrandingJson"])
    publish["Publish Draft (version++)"]
    browse --> preview
    preview --> confirm
    confirm --> snapshot
    snapshot --> publish
```

## Backend Seeding Architecture

All 40 themes are seeded at application startup by LoginThemeSeeder.cs. The seeder uses an upsert-safe strategy: it checks for existing themes by Name and only inserts new ones — existing themes are never overwritten. This ensures idempotent deployment across environments.

### Build() Helper Architecture

The seeder uses a fluent Build() helper with ThemeMeta and ThemeDesign records for clean theme definition. ThemeMeta contains name, category, tier, description, author, version, and tags. ThemeDesign contains all 50+ design tokens plus per-page overrides (PageOverrideDesign records for ForgotPassword and ResetPassword). The BuildFullThemeJson() method serializes the ThemeDesign record into the JSON format expected by the frontend.

<!-- LoginThemeSeeder.cs — Build() Helper -->
```csharp
// ThemeMeta: name, category, tier, description, author, version, tags
// ThemeDesign: 50+ tokens + PageOverrideDesign records

private static LoginTheme Build(ThemeMeta meta, ThemeDesign design)
{
    return new LoginTheme
    {
        Name = meta.Name,
        Category = meta.Category,
        Tier = meta.Tier,
        Description = meta.Description,
        Author = meta.Author,
        Version = meta.Version,
        Tags = meta.Tags,
        IsSystemTheme = true,
        IsActive = true,
        ThemeDataJson = BuildFullThemeJson(design),
    };
}
```

### Upsert-Safe Strategy

The seeder queries all existing theme names before processing. For each of the 40 themes, it checks the existing set — if the name exists, the theme is skipped. New themes are added to the DbContext in a single batch and saved with one SaveChangesAsync call. This makes the seeder safe to run repeatedly without duplicating themes or losing manual edits.

## Marketplace Governance

Theme access is controlled by a combination of edition-based tier enforcement and permission-based administrative access. The marketplace respects SCRIPE's multi-tenancy model — themes are globally visible but apply operations are scoped to the current tenant.

| Action | Required Permission | Enforcement |
| --- | --- | --- |
| Browse marketplace | branding.view | Frontend visibility |
| Apply theme | branding.manage | Backend verification |
| Manage themes (CRUD) | themes.manage | System Admin only |
| Like/favorite | branding.view | Per-admin tracking |

## Theme API Endpoints

The theme marketplace exposes endpoints through the existing TenantSettings and Themes controllers. Theme data is served as part of the branding configuration pipeline.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /api/v1/themes | Paginated list with category, tier, search filters |
| GET | /api/v1/themes/{id} | Full detail including ThemeDataJson + counters |
| POST | /api/v1/themes/{id}/apply | Apply to current tenant's draft settings |
| POST | /api/v1/themes/{id}/like | Toggle like/favorite for current admin |
| POST | /api/v1/themes | Create new theme (System Admin) |
| PUT | /api/v1/themes/{id} | Update theme (System Admin) |
| DELETE | /api/v1/themes/{id} | Soft-delete theme (System Admin) |

## Source File Reference

Backend: LoginThemeSeeder.cs (seeder), LoginTheme.cs (entity), ThemeConfiguration.cs (EF config)

Frontend: ThemeGalleryView.tsx, ThemeManagementView.tsx, ThemeDetailModal.tsx, ThemeCard.tsx

Data Layer: ThemeMarketplaceService.ts, ThemeMarketplaceRepository.ts, ThemeMarketplaceMapper.ts, ThemeMarketplaceTypes.ts

Domain Layer: ThemeDetail.ts (entity), IThemeMarketplaceService.ts, IThemeMarketplaceRepository.ts

ViewModel: useThemeMarketplace.ts (gallery state), useStudioViewModel.ts (preview/apply integration)

---

## See Also

- [Login-Customizer-Studio](../../technical-docs/03-features)
- [Multi-Page Branding](../../technical-docs/03-features)
- [Login Page Builder](../../technical-docs/03-features)



---

# Multi-Page Branding

Independent visual customization for Login, Forgot Password, and Reset Password pages — shared design tokens with per-page overrides, isolated preview, and theme integration.

Multi-Page Branding extends SCRIPE's Login Customizer Studio to support independent visual configurations for all three authentication pages: Login, Forgot Password, and Reset Password. Instead of forcing a single visual identity across all auth flows, Multi-Page Branding allows tenants to present context-appropriate messaging, layouts, and visual treatments for each page. A shared global design provides consistency, while per-page overrides enable targeted differentiation — all managed through the same zero-code studio interface.

## Supported Authentication Pages

SCRIPE's authentication system exposes three distinct pages, each serving a different user intent. Multi-Page Branding allows independent customization of all three while maintaining visual consistency through shared design tokens.

| Page | Purpose | Key Messages |
| --- | --- | --- |
| Login | Primary authentication entry | First impression, strong brand statement |
| Forgot Password | Password recovery | Reassuring messaging, trust-building visuals |
| Reset Password | New password creation | Action-oriented, minimal distractions |

Login Page — The primary authentication entry point. Users enter their credentials (email + password) to access the platform. This page receives the most visual attention as it creates the first impression of the tenant's brand.

Forgot Password Page — The password recovery entry point. Users enter their email to receive a reset link. This page benefits from reassuring messaging ('We'll help you get back in') and softer visual treatments that convey trust and care.

Reset Password Page — The password change confirmation page. Users set a new password using the link from their email. This page benefits from action-oriented messaging ('Create your new password') and clear, focused layouts that minimize distraction.

> [!NOTE]
> Each page can independently configure: layout, headline, subtitle, background, overlay, and any design token. Tokens not explicitly overridden inherit from the global configuration — enabling 'configure once, override selectively' workflow.

## State Isolation Model

Multi-Page Branding uses a layered state model. The global StudioDraft contains the base configuration for all pages. Each page has an optional override object (pageOverrides.login, pageOverrides.forgotPassword, pageOverrides.resetPassword) that stores only the tokens that differ from the global. This minimizes storage and simplifies diff tracking.

### Global Layer (Shared Tokens)

The global layer contains all 50+ design tokens: colors, typography, spacing, overlay, dark mode, and branding panel settings. These tokens apply to ALL auth pages by default. The global layer is always defined — it is never empty.

### Page Override Layer (Per-Page Tokens)

Each page's override layer contains ONLY the tokens that differ from the global configuration. For example, if the Forgot Password page has a different headline and subtitle but shares all colors and typography, only panelHeadline and panelSubtitle are stored in the override. Empty fields inherit from the global layer.

**Settings Resolution Chain**

```mermaid
graph TD
    global["Global Settings (50+ tokens)"]
    override(["Per-Page Overrides (pages.forgotPassword.*)"])
    merged(["Merged Result (global + override)"])
    global -->|"Base"| merged
    override -->|"Override"| merged
```

### Runtime Merge Strategy

When the studio switches to a specific page tab, the effective configuration is computed as: effectiveConfig = { ...globalDraft, ...pageOverrides[currentPage] }. This spread-merge ensures that page-specific overrides take precedence while all unspecified tokens fall through to the global values. The merge is performed in the previewTheme() function and in the CSS token emission pipeline.

> [!WARNING]
> The merge is a shallow spread — nested objects (like darkColors or overlay) are replaced entirely, not deep-merged. This is intentional: if a page overrides the overlay, it should control the complete overlay configuration, not inherit partial values from the global.

## Studio Integration — Page Tabs

The Customizer Studio sidebar includes a page tab strip (AuthPageTabs component) that allows switching between Login, Forgot Password, and Reset Password. When the active tab changes, the studio loads the corresponding page override (if any) and merges it with the global draft for preview. The preview iframe navigates to the selected auth page route.

### AuthPageTabs Component

The AuthPageTabs component renders a horizontal tab bar with 3 tabs (Login, Forgot Password, Reset Password). Each tab displays the page name and an optional 'Customized' badge if per-page overrides exist. Clicking a tab updates the activePage state in the studio, triggers a preview refresh, and loads the page-specific sidebar panel settings.

| Tab | Key | Default Active |
| --- | --- | --- |
| Login | login | ✅ Yes (default) |
| Forgot Password | forgotPassword | No |
| Reset Password | resetPassword | No |

### Tab Switching Flow

When a user switches tabs: 1. The activePage state is updated to 'login', 'forgotPassword', or 'resetPassword'. 2. The sidebar panels reload with merged values (global + page override). 3. The preview iframe receives an updated postMessage with the merged CSS variables. 4. The iframe URL changes to the corresponding auth route (e.g., /login-preview, /forgot-password-preview, /reset-password-preview). 5. Any changes made in the sidebar are saved to the page override, not the global draft.

### Per-Page Editing

When a user modifies a setting while a non-login page is active (e.g., Forgot Password), the change is saved to pageOverrides.forgotPassword — not to the global draft. The studio tracks which page is active and routes edits accordingly. This ensures that changing the forgot-password headline does not affect the login page's headline.

### Reset to Global

Each page tab includes a 'Reset to Global' action that removes all per-page overrides for that page, reverting it to the global configuration. This is useful when a tenant wants to undo page-specific customizations and restore visual consistency across all auth pages.

## Theme Marketplace Integration

When a marketplace theme includes per-page overrides (pages.forgotPassword, pages.resetPassword), the previewTheme() function in useStudioViewModel.ts automatically imports those overrides into the studio's pageOverrides state. This means applying a theme with per-page branding instantly populates all three auth pages with the theme's intended visual treatment.

### Page Override Import

The previewTheme() function checks for the 'pages' key in the theme's ThemeDataJson. If found, it extracts the forgotPassword and resetPassword objects and stores them as pageOverrides. If the theme does not include page overrides, the existing pageOverrides are preserved (or cleared, depending on the apply mode).

**Theme Import with Per-Page Merge**

```mermaid
graph TD
    apply["Apply Theme (from marketplace)"]
    global2(["Merge 50+ global tokens to draft"])
    pages{{"Check theme.pages for overrides"}}
    merge(["Merge each page's overrides to draft"])
    apply --> global2
    global2 --> pages
    pages --> merge
```

### Backward Compatibility

Themes without a 'pages' block are fully backward-compatible. The absence of page overrides means all three auth pages use the global design — the same behavior as themes created before the Multi-Page Branding feature. No migration is required for existing themes.

## Data Serialization & Persistence

Per-page overrides are stored in the tenant's DraftBrandingJson alongside the global configuration. The JSON structure contains a top-level 'pageOverrides' object with 'login', 'forgotPassword', and 'resetPassword' keys. Each key maps to a flat token object. On publish, the entire structure (global + pageOverrides) is promoted to LiveBrandingJson.

### Stored JSON Schema

The DraftBrandingJson stores: { selectedLayout, primaryColor, ...(all global tokens), pageOverrides: { login: { panelHeadline, panelSubtitle, ... }, forgotPassword: { selectedLayout, panelHeadline, overlayColor, ... }, resetPassword: { selectedLayout, panelHeadline, ... } } }. Only non-null override tokens are persisted — empty pages are not stored to save space.

<!-- Per-Page Override Structure -->
```json
{
  "version": "2.0",
  "selectedLayout": "split-right",
  "primaryColor": "#1e40af",
  "fontFamily": "Inter",
  "pageOverrides": {
    "login": {
      "panelHeadline": "Welcome Back",
      "panelSubtitle": "Sign in to continue"
    },
    "forgotPassword": {
      "selectedLayout": "centered",
      "panelHeadline": "Password Recovery",
      "panelSubtitle": "We'll help you get back in",
      "overlayColor": "rgba(30, 64, 175, 0.3)"
    },
    "resetPassword": {
      "panelHeadline": "Create New Password",
      "panelSubtitle": "Choose a strong password"
    }
  }
}
```

## Sandboxed Preview Architecture

Each auth page is previewed in the same sandboxed iframe used by the Login Customizer Studio. When the user switches to a different page tab, the preview URL changes to the corresponding auth route, and new CSS variables (merged from global + page override) are injected via postMessage. The preview supports desktop, tablet, and mobile breakpoints for all three pages.

### Preview Isolation

The preview iframe runs in a completely isolated context — separate from the admin panel's authentication state. This prevents the preview from triggering real login/logout actions. The preview pages are purpose-built components that render the auth UI with injected CSS variables but no authentication logic.

## Conflict Prevention & Consistency

Multi-Page Branding includes safeguards to prevent visual inconsistency. When the global design changes (e.g., a new font family), all pages that inherit from the global automatically update — only explicitly overridden tokens remain unchanged. The studio displays a 'Customized' badge on page tabs that have overrides, making it clear which pages have independent configurations.

> [!WARNING]
> When a global token is changed (e.g., primaryColor), pages with overrides that include the same token will NOT update — the override takes precedence. This is intentional. To propagate a global change to overridden pages, use the 'Reset to Global' action on those pages first.

## Source File Reference

Studio: useStudioViewModel.ts (page state, merge logic, previewTheme())

Components: AuthPageTabs.tsx (tab strip), StylePanel.tsx (sidebar with per-page routing)

Types: StudioDraft.ts (pageOverrides interface), ThemeTypes.ts (page override type definitions)

Backend: LoginThemeSeeder.cs (PageOverrideDesign records, BuildFullThemeJson pages serialization)

---

## See Also

- [Theme Marketplace](../../technical-docs/03-features)
- [Login-Customizer-Studio](../../technical-docs/03-features)
- [Login Page Builder](../../technical-docs/03-features)



---

# Login Page Builder

No-code drag-and-drop visual canvas with 3 design modes (Freeform, Grid, Builder), 14 component types, a 12-column responsive grid system, real-time preview sync, and JSON serialization.

The Login Page Builder is SCRIPE's most advanced customization tool — a fully visual, drag-and-drop canvas that allows tenant administrators to build custom login page layouts without writing any code. The builder provides 3 design modes (Freeform, Grid, and Builder), a palette of 14 pre-built component types (from logos and headings to social login buttons and footer links), a responsive 12-column CSS grid system, real-time two-way sync with the preview iframe, and full JSON serialization for persistence. The builder integrates seamlessly with the Login Customizer Studio's design token pipeline, ensuring that builder-created layouts inherit all theme colors, typography, and accessibility settings.

## 3 Canvas Modes

The builder offers three distinct canvas modes, each providing a different level of control over layout positioning. Users can switch between modes at any time — components are preserved during mode switches.

### Freeform Mode

Absolute positioning with pixel-level control. Components can be placed anywhere on the canvas and dragged to exact coordinates. Best for creative, non-standard layouts where design freedom is paramount. Components have x/y position, width, height, and z-index properties.

### Grid Mode (12-Column)

Responsive 12-column CSS grid layout. Components are placed into grid cells with configurable column span (1–12), row positioning, alignment, and gap spacing. The grid ensures consistent, responsive layouts that adapt to desktop, tablet, and mobile breakpoints. This is the recommended mode for enterprise deployments where cross-device consistency is critical.

### Builder Mode

Structured block-based layout with predefined sections. Components are organized into vertical sections (header, body, footer) with automatic stacking and reordering via drag-and-drop. Best for quick layout assembly with predictable, clean results. Builder mode enforces structural constraints — components snap to section boundaries and maintain consistent spacing.

| Mode | Positioning | Grid | Best For |
| --- | --- | --- | --- |
| Freeform | Absolute (x, y) | None | Pixel-perfect creative layouts |
| Grid | Row / Column based | 12-column CSS grid | Responsive enterprise layouts |
| Builder | Section-based | Auto-spaced blocks | Quick structured assembly |

> [!NOTE]
> Grid mode is the default for new configurations. It provides the best balance between design flexibility and responsive consistency. Freeform mode is intended for advanced users who need pixel-perfect control.

## 14 Component Types

The component palette provides 14 pre-built, configurable UI components that can be dragged onto the canvas. Each component has a set of editable properties (text content, styling, behavior) accessible via the Properties Panel when selected.

| Component | Type | Grid Span | Key Properties |
| --- | --- | --- | --- |
| Logo | logo | 2-4 | src, width, height, alignment |
| Heading | heading | 4-12 | text, level (h1-h6), color, weight |
| Body Text | text | 4-12 | content, fontSize, lineHeight |
| Login Form | form | 4-8 | fields, submitLabel, forgotLink |
| Social Login | social | 4-8 | providers[], layout, separator |
| Image | image | 2-12 | src, alt, objectFit, borderRadius |
| Button | button | 2-6 | label, variant, icon, href |
| Card | card | 4-12 | children[], padding, shadow |
| Divider | divider | 4-12 | style (line/dotted/gradient) |
| Spacer | spacer | 12 | height (px) |
| Badge | badge | 2-4 | text, variant, icon |
| Icon | icon | 1-2 | name, size, color |
| Footer | footer | 12 | links[], copyright, alignment |
| Terms Link | terms | 4-8 | tosUrl, privacyUrl, text |

Logo — Displays the tenant's logo image. Properties: src (URL), alt text, width, height, alignment, link URL. Supports SVG, PNG, and WebP formats.

Heading — Large display text for page titles and headlines. Properties: text content, font size, font weight, color, alignment, HTML tag (h1–h6). Supports dynamic variables ({tenantName}).

Form — The login form component containing email/password inputs and submit button. Properties: show labels, show placeholders, input style, button text, remember me checkbox, forgot password link.

Social Login — Pre-built social authentication buttons (Google, Microsoft, Apple, GitHub). Properties: providers (multi-select), layout (horizontal, vertical, icon-only), separator text.

## 12-Column Grid System

The Grid Mode uses a responsive 12-column CSS grid layout. Each component occupies a configurable number of columns (1–12) and rows. The grid supports gap spacing, column alignment (start, center, end, stretch), and row alignment. The grid is fully responsive — column spans can be configured independently for desktop (lg), tablet (md), and mobile (sm) breakpoints.

### Grid Component Properties

Each component in Grid mode has additional grid-specific properties: colSpan (1–12 columns), rowSpan (number of rows), colStart (starting column), rowStart (starting row), alignment (start/center/end/stretch), and responsive overrides (sm/md/lg column spans). These properties are configured via the Properties Panel.

<!-- Grid System Implementation -->
```css
.builder-canvas-grid {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: var(--builder-gap, 16px);
  padding: var(--builder-padding, 24px);
}

.grid-item[data-span="4"]  { grid-column: span 4; }
.grid-item[data-span="6"]  { grid-column: span 6; }
.grid-item[data-span="12"] { grid-column: span 12; }

@media (max-width: 768px) {
  .builder-canvas-grid { grid-template-columns: repeat(4, 1fr); }
  .grid-item { grid-column: span 4 !important; }
}

@media (max-width: 480px) {
  .builder-canvas-grid { grid-template-columns: 1fr; }
}
```

### Responsive Breakpoints

The grid supports 3 breakpoints: Desktop (lg, ≥1024px), Tablet (md, 768–1023px), and Mobile (sm, <768px). Each component can have independent column spans per breakpoint. For example, a logo might span 4 columns on desktop but 12 columns (full width) on mobile. The preview iframe respects these breakpoints when device toggles are used.

| Breakpoint | Screen | Columns | Behavior |
| --- | --- | --- | --- |
| Desktop (lg) | ≥ 1024px | 12 | Full grid — all spans honored |
| Tablet (md) | 768-1023px | 4 | Components collapse to 4-column spans |
| Mobile (sm) | < 480px | 1 | Single column — all components full-width |

### Gap Configuration

The grid gap (spacing between cells) is configurable globally: columnGap and rowGap properties, each accepting pixel values (default: 16px). This ensures consistent spacing across all grid items without manual padding on individual components.

## Drag-and-Drop Architecture

The builder uses @dnd-kit/core (not react-beautiful-dnd) for drag-and-drop interactions. Components are dragged from the palette sidebar and dropped onto the canvas. The DragOverlay renders a ghost preview of the component during drag. Drop zones are highlighted with blue outlines when a draggable component hovers over them.

### Palette → Canvas Flow

1. User drags a component type from the palette sidebar. 2. @dnd-kit creates a DragOverlay with a preview of the component. 3. The canvas renders drop zone indicators (grid cells in Grid mode, free areas in Freeform mode). 4. On drop, a new component instance is created with default properties and added to the builder state. 5. The component is rendered on the canvas at the drop position.

**Drag & Drop Component Lifecycle**

```mermaid
graph TD
    palette2["Component Palette (14 types)"]
    drag(["Drag Start (@dnd-kit/core)"])
    canvas{{"Canvas Drop Zone (collision detection)"}}
    create(["Create Component (defaults + auto-ID)"])
    select["Select Component (Properties Panel)"]
    palette2 --> drag
    drag --> canvas
    canvas --> create
    create --> select
```

### Canvas Reordering

Existing components on the canvas can be reordered by dragging. In Grid mode, components snap to grid cells. In Builder mode, components reorder within their section (header/body/footer). In Freeform mode, components move to the exact drop coordinates.

### Component Selection

Clicking a component on the canvas selects it, displaying a blue selection border and resize handles. The Properties Panel on the right sidebar loads the selected component's editable properties. Pressing Delete/Backspace removes the selected component. Escape deselects.

## Properties Panel

The Properties Panel is a contextual sidebar that appears when a component is selected on the canvas. It displays all editable properties for the selected component type, organized into sections: Content (text, URLs), Layout (width, height, alignment), Style (colors, borders, shadows), and Grid (column span, row span, responsive breakpoints). Changes in the Properties Panel update the canvas in real-time.

### Content Properties

Text inputs for content: headline text, paragraph text, button labels, URLs, alt text. Supports variable interpolation with {variableName} syntax for dynamic tenant data.

### Style Properties

Visual styling controls: color pickers, border radius sliders, shadow toggles, opacity controls, font size selectors. Style properties that overlap with theme tokens (e.g., primaryColor) can be set to 'inherit from theme' to maintain consistency.

### Grid Properties

Grid-specific layout controls (Grid mode only): column span slider (1–12), row span, column start, row start, alignment select, and responsive breakpoint overrides. A visual grid preview shows the component's position within the 12-column grid.

| Property Type | UI Control | Example |
| --- | --- | --- |
| text | Input field | Heading text, button label |
| number | Slider / number input | Width, height, padding |
| color | Color picker | Text color, background |
| select | Dropdown | Text alignment, font weight |
| boolean | Toggle switch | Show shadow, center align |
| image | File picker / URL | Logo src, background image |
| array | List editor | Social providers, footer links |

## Canvas State Management

The builder maintains a flat array of BuilderComponent objects in the StudioDraft. Each component has: id (unique UUID), type (one of 14 types), properties (key-value map), position (x, y for Freeform), gridPosition (col, row, colSpan, rowSpan for Grid), and section (header/body/footer for Builder mode). The entire array is serialized as JSON in the builderComponentsJson field of DraftBrandingJson.

### BuilderComponent Schema

Each BuilderComponent is a serializable object: { id: string, type: ComponentType, props: Record<string, unknown>, position: { x: number, y: number }, gridPosition: { colSpan: number, rowSpan: number, colStart: number, rowStart: number }, section: 'header' | 'body' | 'footer', order: number, responsive: { sm: GridOverride, md: GridOverride } }.

<!-- Builder Component State -->
```typescript
interface BuilderComponent {
  id: string;          // UUID v4
  type: ComponentType; // 'logo' | 'heading' | 'form' | ...
  props: Record<string, unknown>;
  position: { x: number; y: number };
  gridPosition: { colSpan: number; rowSpan: number; colStart: number; rowStart: number };
  section: 'header' | 'body' | 'footer';
  order: number;
  responsive: { sm: GridOverride; md: GridOverride };
}
```

### Undo/Redo Support

The builder maintains a history stack for undo/redo operations. Each action (add, move, resize, delete, property change) pushes a snapshot to the stack. Ctrl+Z undoes the last action, Ctrl+Shift+Z redoes. The history stack has a configurable depth limit (default: 50 actions).

## JSON Serialization & Persistence

The builder state is serialized as a JSON array and stored in the builderComponentsJson field of the tenant's DraftBrandingJson. The canvasMode (freeform/grid/builder) is stored as a separate field. On publish, the builder state is promoted to LiveBrandingJson alongside all other branding tokens.

### Serialized Schema

The stored JSON follows this structure: { canvasMode: 'freeform' | 'grid' | 'builder', gridConfig: { columns: 12, columnGap: 16, rowGap: 16 }, components: [ { id, type, props, position, gridPosition, section, order, responsive } ] }. The schema is versioned for forward compatibility.

<!-- Builder Canvas JSON -->
```json
{
  "canvasMode": "grid",
  "gridConfig": { "columns": 12, "columnGap": 16, "rowGap": 16 },
  "components": [
    {
      "id": "comp-1",
      "type": "logo",
      "props": { "width": 120, "alignment": "center" },
      "gridPosition": { "colSpan": 4, "colStart": 4, "rowStart": 0 }
    },
    {
      "id": "comp-2",
      "type": "heading",
      "props": { "text": "Welcome", "level": "h1" },
      "gridPosition": { "colSpan": 8, "colStart": 2, "rowStart": 1 }
    }
  ]
}
```

### Storage Optimization

Default property values are NOT stored — only properties that differ from the component type's defaults are serialized. This keeps the JSON payload compact (typically 2–5KB for a complex layout with 10+ components).

## Real-Time Preview Sync

Every canvas change is immediately reflected in the sandboxed preview iframe. The builder emits postMessage events containing the current component array and canvas mode. The preview page receives these events, reconstructs the layout, and renders the components with live CSS variable injection from the active theme.

### Two-Way Sync

The sync is bidirectional: canvas changes propagate to preview (via postMessage), and device toggle changes in the preview header propagate back to the builder (updating responsive breakpoint indicators). This ensures the builder canvas accurately reflects how the layout will appear at each breakpoint.

## Security Constraints

The Login Page Builder enforces strict security constraints on user-generated content. All text content is HTML-sanitized before rendering (no script injection). Image URLs are validated to prevent SSRF. The builder canvas runs in a sandboxed iframe with restrictive CSP headers. Custom CSS injection is not supported — styling is controlled exclusively through the design token pipeline.

### Input Sanitization

All text properties (headings, paragraphs, button labels) are sanitized using DOMPurify before rendering in the preview. HTML tags are stripped — only plain text is stored. URLs are validated against a whitelist of allowed protocols (https, http) to prevent javascript: and data: injection.

### Iframe Sandboxing

The preview iframe uses the sandbox attribute with restricted permissions: allow-scripts (for CSS variable injection), allow-same-origin (for postMessage). Forms are non-functional — the preview renders visual-only representations of auth components.

| Threat | Mitigation |
| --- | --- |
| XSS via text props | DOMPurify sanitization — all HTML stripped, plain text only |
| Script injection in URLs | Protocol whitelist: https://, http://, / only. Block javascript:, data: |
| Oversized canvas | Max 50 components per canvas. Max 10KB serialized JSON |
| Cross-tenant access | Canvas state in TenantSettings.DraftBrandingJson — tenant-scoped |
| Concurrent edits | Optimistic concurrency (SettingsVersion). 409 Conflict on stale write |

## Dashboard Theming (Related Feature)

The Dashboard Theming panel in the Customizer Studio allows tenants to configure their admin dashboard's visual defaults. Settings include layout template (8 options), color theme (12 options), theme mode (light/dark/system), default language, and sidebar default state. Dashboard theming uses the same draft/publish workflow as login branding.

### 8 Layout Templates

Default, Navigation, Classic, Compact, Elegant, Floating, Modern, and Minimal. Each template defines the dashboard shell structure: sidebar position, header style, content width, and navigation pattern.

### 12 Color Themes

Default, Zinc, Slate, Stone, Neutral, Red, Rose, Orange, Green, Blue, Violet, and Yellow. Each color theme defines the dashboard's accent color palette applied to the sidebar, headers, buttons, and active states.

### Storage Format

Dashboard settings are stored in the dashboardThemeJson field of DraftBrandingJson as a JSON object: { layoutTemplate, colorTheme, mode, language, sidebarDefaultState }. On publish, the settings are promoted to the tenant's live configuration.

| Setting | Options | Storage |
| --- | --- | --- |
| Layout Template | 8 templates | dashboardThemeJson.layoutTemplate |
| Color Theme | 12 palettes | dashboardThemeJson.colorTheme |
| Theme Mode | Light / Dark / System | dashboardThemeJson.theme |
| Language | EN / AR (RTL auto) | dashboardThemeJson.language |
| Sidebar | Expanded / Collapsed | dashboardThemeJson.sidebarCollapsed |

## Bundle Marketplace (Related Feature)

The Bundle Marketplace allows tenants to save their complete studio configuration (login theme + builder layout + dashboard settings + per-page overrides) as a named bundle, and browse/apply bundles created by other tenants or the system. Bundles are displayed in a dedicated tab within the Theme Gallery.

### Bundle Components

BundleGalleryTab (5.6KB) — Gallery tab with type filters (Login, Dashboard, Complete), search, grid, pagination. BundleCard (12.8KB) — Card with accent preview, pricing tier, metadata. BundleDetailModal (8.5KB) — Full detail with apply button. SaveBundleDialog (7.6KB) — Dialog for saving current studio state as a new bundle.

### Bundle Types

Login Bundle — Contains only login branding (theme tokens + builder layout). Dashboard Bundle — Contains only dashboard settings. Complete Bundle — Contains everything: login branding, builder layout, per-page overrides, dashboard settings, and accessibility configuration. Complete bundles provide one-click full-workspace setup.

| Bundle Type | Includes | Use Case |
| --- | --- | --- |
| Login | Login theme + builder canvas + per-page overrides | Auth-only branding |
| Dashboard | Dashboard layout + color theme + mode | Admin panel theming |
| Complete | Everything: login + builder + dashboard + accessibility | Full platform rebrand |

## Module Architecture

The Login Page Builder follows SCRIPE's standard modular clean architecture. The builder/ directory contains: BuilderCanvas.tsx (main canvas), ComponentPalette.tsx (sidebar palette), PropertiesPanel.tsx (property editor), GridOverlay.tsx (grid visualization), and BuilderToolbar.tsx (mode switcher, undo/redo, zoom controls). State management uses the useBuilderState hook integrated into useStudioViewModel.

<!-- Login Page Builder Components -->
```text
src/modules/system/customization/src/presentation/
├── components/
│   ├── Builder/
│   │   ├── BuilderCanvas.tsx          # Main canvas — mode switching
│   │   ├── ComponentPalette.tsx        # 14-type palette strip
│   │   ├── PropertiesPanel.tsx         # Selected component config
│   │   ├── GridCanvas.tsx             # 12-column grid renderer
│   │   ├── FreeformCanvas.tsx         # Absolute-position renderer
│   │   ├── BuilderModeCanvas.tsx      # Section-based renderer
│   │   ├── GridOverlay.tsx            # Grid visualization
│   │   └── BuilderToolbar.tsx         # Mode switcher, undo/redo, zoom
│   ├── DashboardBuilderTab.tsx         # Dashboard theming controls (61 settings)
│   ├── BundleGalleryTab.tsx           # Bundle marketplace
│   └── ThemeMarketplacePanel.tsx      # Theme quick-apply
├── hooks/
│   └── useBuilderState.ts             # Builder state management
└── viewmodels/
    └── useStudioViewModel.ts          # Master studio state
```

> [!TIP]
> The builder components are intentionally defined as stable, memoized React components to prevent re-renders during drag operations. Each canvas component is wrapped in React.memo with custom equality checks on position and properties.

---

## See Also

- [Login-Customizer-Studio](../../technical-docs/03-features)
- [Theme Marketplace](../../technical-docs/03-features)
- [Multi-Page Branding](../../technical-docs/03-features)



---

# Dashboard-Builder

Server-synchronisierte Admin-Einstellungen mit 4-Schichten-Merge-Engine, 61 konfigurierbaren Einstellungen, FOUC-Prävention, 409-Konfliktlösung und editionsbasierter Feature-Kontrolle.

Der Dashboard-Builder ist SCRIPEs Enterprise-Klasse Admin-Präferenzsystem, das 61 konfigurierbare Dashboard-Einstellungen zwischen Browser und Server synchronisiert. Es verwendet eine 4-Schichten-Merge-Engine (Plattform → Mandant → Admin → Laufzeit) zur Auflösung von Einstellungen mit mandantenbasierter Override-Kontrolle, geräteübergreifender Persistenz über AdminSettingsJson und 5 Edge-Case-Schutzmaßnahmen.

## Systemübersicht

Der Dashboard-Builder bietet einen vollständigen Lebenszyklus für Admin-Einstellungen — von sofortigem Cache-First-Rendering bis hin zur Hintergrund-Serverabstimmung.

| Component | Description | Technology |
| --- | --- | --- |
| 4-Layer Merge Engine | Platform → Tenant → Admin → Runtime settings resolution | React Context + localStorage |
| Server Sync Hook | Bidirectional sync of admin preferences to AdminSettingsJson | Custom React Hook + REST API |
| FOUC Prevention | Optimistic render from cache, silent server reconcile | localStorage + CustomEvent |
| Override Control | Tenant admins control which settings admins can customize | Path-level whitelist |
| Preset System | Pre-built and custom theme presets with marketplace | Database + JSON blobs |
| Edition Gating | Feature visibility controlled by subscription tier | FeatureChecker pipeline |

> [!TIP]
> Einstellungen werden sofort aus dem localStorage-Cache beim Seitenaufruf gerendert. Der Server-Abruf erfolgt im Hintergrund.

## 4-Schichten-Merge-Engine

Einstellungen folgen einer strengen 4-Schichten-Prioritätskette. Jede Schicht kann die vorherige überschreiben, mit optionaler pfadbasierter Zugriffskontrolle auf Mandantenebene.

**Settings Merge Pipeline**

```mermaid
graph LR
    l1["Layer 1: Platform Defaults"]
    l3(["Layer 3: Tenant Defaults"])
    l4{{"Layer 4: Admin Overrides"}}
    final(["Final Applied Settings"])
    l1 -->|"Spread merge"| l3
    l3 -->|"Path-filtered"| l4
    l4 -->|"Applied to DOM"| final
```

| Layer | Source | Persistence | Scope |
| --- | --- | --- | --- |
| 1. Platform Defaults | defaultSettings in settings-provider.tsx | Hardcoded | All users |
| 3. Tenant Defaults | DashboardThemeJson on TenantSettings | Database (tenant) | All admins in tenant |
| 4. Admin Overrides | AdminSettingsJson on Admin | Database (per-admin) | Individual admin |

> [!NOTE]
> Schicht 2 (Editions-Einschränkungen) wird serverseitig über die FeatureCheckBehavior-Pipeline behandelt.

## Server-Sync-Hook

Der useAdminSettingsSync-Hook verwaltet den kompletten Lebenszyklus der Admin-Einstellungen: Erstladen aus dem Cache, verzögertes Flushing, Hintergrund-Server-Abruf und stille Abstimmung.

**Admin Settings Lifecycle**

```mermaid
graph TD
    login["Admin Logs In"]
    cache(["Check localStorage Cache"])
    flush{{"Check PENDING_SETTINGS_FLUSH"}}
    fetch(["GET AdminSettingsJson"])
    reconcile(["Silent Reconcile"])
    change["User Changes Setting"]
    debounce{{"2s Debounce"}}
    save(["PUT to Server"])
    login --> cache
    cache --> flush
    flush --> fetch
    fetch --> reconcile
    change --> debounce
    debounce --> save
```

<!-- useAdminSettingsSync.ts — Usage -->
```typescript
// In DashboardLayout (authenticated layout root):
const { isSettingsReady } = useAdminSettingsSync();

// Shimmer only on first-ever device login (no cache)
if (!isSettingsReady) {
  return <LoadingShimmer />;
}
```

## Edge-Case-Schutzmaßnahmen

Das Sync-System behandelt 5 kritische Edge Cases, die in Enterprise-Umgebungen häufig auftreten.

| Edge Case | Problem | Solution |
| --- | --- | --- |
| FOUC (Flash of Unstyled Content) | Blocking render for server fetch causes visible flash | Optimistic render from localStorage cache; shimmer only on first-ever device |
| Tab Close Data Loss | 2s debounce means last change may be lost | fetch({ keepalive: true }) with JWT in beforeunload handler |
| 409 Concurrency Conflict | Two sessions editing same admin's settings | Field-level last-write-wins merge using changedFieldsSinceLastSync tracker |
| Payload Size Bomb | Large base64 in logoText could overflow 10KB column | 8KB client-side guard with admin-settings-size-error event |
| JWT Expired at Tab Close | beforeunload fetch fails with 401 | Deferred flush via PENDING_SETTINGS_FLUSH localStorage key, flushed on next login |

> [!WARNING]
> Der PENDING_SETTINGS_FLUSH-Schlüssel überlebt absichtlich das Logout, um Einstellungen beim nächsten Login zu flushen.

## Einstellungsreferenz (61 Einstellungen)

Alle 61 Einstellungen sind in 9 Abschnitte organisiert. Jede Einstellung hat einen definierten Typ, Standardwert, DOM-Datenattribut und optionale Editions-Kontrolle.

| Section | Count | Examples | Edition Gate |
| --- | --- | --- | --- |
| Layout & Structure | 7 | layoutTemplate, sidebarPosition, headerStyle | Always |
| Colors & Theme | 16 | colorTheme, gradientDirection, customPrimaryColor | Gradients / CustomColors |
| Typography & Spacing | 5 | fontSize, borderRadius, spacingSize | Always |
| Component Styles | 16 | buttonStyle, inputStyle, tableStyle | ComponentStyles.Enabled |
| Logo & Branding | 5 | logoType, logoAnimation, logoSize | LogoCustomization.Enabled |
| Navigation & UX | 9 | navigationStyle, highContrast, showDetailPanel | Always |
| Toast Configuration | 3 | toastStyle, showToastIcons, toastDuration | ComponentStyles.Enabled |
| Hover Effects | 2 | hoverEffectType, hoverEffectIntensity | HoverEffects.Enabled |

## Admin-Override-Kontrolle

Mandantenadministratoren können steuern, welche Einstellungen einzelne Admins anpassen dürfen.

| Scenario | Settings Page Behavior |
| --- | --- |
| AllowAdminThemeOverride = true, no path filter | Full edit mode (current behavior) |
| AllowAdminThemeOverride = true, with path filter | Mixed mode — editable settings show controls, locked settings show 🔒 badge |
| AllowAdminThemeOverride = false | Full read-only mode — all controls disabled with banner |

## Sicherheitsmodell

Der Dashboard-Builder implementiert Defense-in-Depth-Sicherheit, um Datenlecks zwischen Admins und Payload-Überläufe zu verhindern.

| Threat | Mitigation |
| --- | --- |
| Cross-admin settings leak | AUTH_STORAGE_KEYS_TO_CLEAR wipes all settings on logout |
| Raw theme key leak | clearAllLocalStorage() removes theme and scr_admin_prefs_version explicitly |
| Oversized payload | 8KB client guard + 10KB server column limit |
| Admin modifies locked setting | Server validates keys against AllowedAdminSettingsJson |
| Concurrent 409 conflict | Field-level last-write-wins merge with toast notification |
| Tab-close data loss | fetch({ keepalive: true }) with JWT Authorization header |
| JWT expired at tab close | Deferred flush via PENDING_SETTINGS_FLUSH (survives logout) |

## Architektur & Dateiübersicht

Der Dashboard-Builder ist über 7 Dateien in der Core-Schicht implementiert und folgt SCRIPEs Provider-basiertem Architekturmuster.

<!-- Key Files -->
```text
src/core/providers/
├── useAdminSettingsSync.ts    # Server sync hook (5 edge case protections)
├── settings-provider.tsx      # 4-layer merge engine + field tracking
├── tenant-branding-provider.tsx # Layer 3 sync + override metadata

src/core/config/
├── storage-keys.ts            # Centralized localStorage key definitions
├── api-endpoints.ts           # Dashboard builder API endpoint constants

src/core/ui/layout/
├── dashboard-layout.tsx       # FOUC shimmer gate (layout entry point)

src/modules/auth/core/data/
├── repositories/AuthRepository.ts  # Logout cleanup (raw key removal)
```

> [!TIP]
> Um eine neue Einstellung hinzuzufügen, erweitern Sie die Settings-Schnittstelle und defaultSettings in settings-provider.tsx.

---

## See Also

- [Login-Customizer-Studio](../../technical-docs/03-features)
- [Theme Marketplace](../../technical-docs/03-features)
- [Login Page Builder](../../technical-docs/03-features)



---

# Dashboard Hub (Hub-and-Spoke)

Modulares Tab-Dashboard mit domänensegmentierten Sub-Modulen (Audit, Sicherheit, Analytics), 6-Schichten Clean Architecture pro Modul, ISP-konforme Interfaces, Lazy Loading und berechtigungsgesteuerter Tab-Sichtbarkeit.

Der Dashboard Hub ist SCRIPEs zentrale Operationszentrale — eine Tab-Oberfläche, die vier domänenspezifische Ansichten (Übersicht, Audit, Sicherheit, Analytics) in einem einheitlichen Hub zusammenfasst. Jedes Domänenmodul folgt einer strikten 6-Schichten Clean Architecture (Models → Entities → Interfaces → Services → Repositories → Mappers) mit eigenem DI-Eintrag. Sub-Views werden via React.lazy lazy-loaded und berechtigungsgesteuert.

## Hub-and-Spoke Architektur

Der Dashboard Hub verwendet ein Hub-and-Spoke-Muster, bei dem die DashboardView als zentraler Hub den Tab-Streifen rendert und jeder Tab eine unabhängige, domänenspezifische View (Spoke) lazy-loaded. Der Übersicht-Tab ist inline für sofortiges Rendering. Audit-, Sicherheits- und Analytics-Tabs werden bei Bedarf via React.lazy mit Suspense-Fallbacks geladen.

**Hub-and-Spoke Dashboard Architecture**

```mermaid
graph LR
    hub(["DashboardView (Tabbed Hub)"])
    overview["Overview Tab"]
    audit(["Audit Tab"])
    security{{"Security Tab"}}
    analytics(["Analytics Tab"])
    hub -->|"Inline"| overview
    hub -->|"Lazy-load"| audit
    hub -->|"Lazy-load"| security
    hub -->|"Lazy-load"| analytics
```

| Tab | Module | Load Strategy | Permission Gate |
| --- | --- | --- | --- |
| Overview | dashboard | Inline (always loaded) | None (default tab) |
| Audit | audit | React.lazy + Suspense | audit_logs.view |
| Security | security | React.lazy + Suspense | security.view |
| Analytics | analytics | React.lazy + Suspense | None (visible to all) |

> [!TIP]
> Sub-Views werden erst beim ersten Aktivieren ihres Tabs lazy-loaded. Dies reduziert das initiale Dashboard-Bundle um ~60%.

## Domänensegregation (Interface Segregation Principle)

Zuvor flossen alle Dashboard-Daten durch ein einzelnes DashboardRepository (God Interface) mit 8+ Methoden für Audit, Sicherheit und Analytics. Die refaktorisierte Architektur extrahiert jede Domäne in ein unabhängiges Modul mit eigenem Repository-Interface.

**Before vs After — Interface Segregation**

```mermaid
graph TD
    before{{"Before: DashboardRepository (God Interface — 8 methods)"}}
    after_dash(["After: DashboardRepository (4 overview methods)"])
    after_audit(["After: AuditRepository (5 audit methods)"])
    after_sec(["After: SecurityRepository (4 security methods)"])
    after_analytics(["After: AnalyticsRepository (3 analytics methods)"])
    before -->|"Slimmed"| after_dash
    before -->|"Extracted"| after_audit
    before -->|"Extracted"| after_sec
    before -->|"Extracted"| after_analytics
```

| Module | Entities | Interface | Repository |
| --- | --- | --- | --- |
| Audit | AuditLogEntry, AuditLogDetail, AuditLogPage, AuditFilterParams, AuditAnalyticsSummary, TopAuditUser, ComplianceReport | IAuditRepository | AuditRepository |
| Security | SecurityEvent, BlockedIP, LoginActivityPoint, SecurityChange | ISecurityRepository | SecurityRepository |
| Analytics | AnalyticsSummary, DistributionData, ComparisonDataPoint | IAnalyticsRepository | AnalyticsRepository |
| Dashboard | DashboardSummary, DashboardKPIs (overview only) | IDashboardRepository | DashboardRepository |

> [!NOTE]
> Abwärtskompatible Typ-Aliase werden in DashboardEntities.ts für Legacy-Komponenten beibehalten. Diese Aliase sind mit @deprecated markiert.

## 6-Schichten Clean Architecture

Jedes extrahierte Modul (Audit, Sicherheit, Analytics) implementiert den vollständigen SCRIPE Frontend Clean Architecture Stack. Die 6 Schichten gewährleisten strikte Trennung der Zuständigkeiten.

<!-- 6-Layer Module Structure (per domain) -->
```text
modules/system/{audit|security|analytics}/
├── src/
│   ├── domain/
│   │   ├── entities/     # Rich domain entity classes (getters + computed)
│   │   └── interfaces/   # IService + IRepository contracts
│   ├── data/
│   │   ├── models/       # Raw DTO types (match backend responses)
│   │   ├── mappers/      # DTO ↔ Entity static converters
│   │   ├── services/     # HTTP API calls (via IApiService)
│   │   └── repositories/ # Wraps service → returns domain entities
│   └── presentation/
│       ├── viewmodels/   # React hooks (TanStack Query + repository)
│       ├── views/        # Full-page view components
│       └── components/   # Reusable UI components
```

| Layer | Audit Module | Security Module | Analytics Module |
| --- | --- | --- | --- |
| Models | AuditModels.ts | SecurityModels.ts | AnalyticsModels.ts |
| Entities | AuditEntities.ts | SecurityEntities.ts | AnalyticsEntities.ts |
| Interfaces | IAuditRepository.ts, IAuditService.ts | ISecurityRepository.ts, ISecurityService.ts | IAnalyticsRepository.ts, IAnalyticsService.ts |
| Mapper | AuditMapper.ts | SecurityMapper.ts | AnalyticsMapper.ts |
| Service | AuditService.ts | SecurityService.ts | AnalyticsService.ts |
| Repository | AuditRepository.ts | SecurityRepository.ts | AnalyticsRepository.ts |

## DI-Container Verdrahtung

Alle drei neuen Module sind im SystemContainer (modules/system/di.ts) registriert. Jedes Modul folgt dem Muster: Service → Repository → SystemContainer Interface → Lazy Getter Export.

<!-- modules/system/di.ts — SystemContainer Registration -->
```typescript
export interface SystemContainer {
  // ... existing repositories ...
  auditRepository: IAuditRepository;
  securityRepository: ISecurityRepository;
  analyticsRepository: IAnalyticsRepository;
}

function getSystemContainer(): SystemContainer {
  const apiService = getModuleApiService("IDENTITY");
  const auditService = new AuditService(apiService);
  const securityService = new SecurityService(apiService);
  const analyticsService = new AnalyticsService(apiService);

  return {
    auditRepository: new AuditRepository(auditService),
    securityRepository: new SecurityRepository(securityService),
    analyticsRepository: new AnalyticsRepository(analyticsService),
  };
}

// Lazy getters
export const systemContainer = {
  get auditRepository() { return getSystemContainer().auditRepository; },
  get securityRepository() { return getSystemContainer().securityRepository; },
  get analyticsRepository() { return getSystemContainer().analyticsRepository; },
};
```

> [!TIP]
> Lazy Getter stellen sicher, dass Services und Repositories erst bei erstem Zugriff instanziiert werden.

## ViewModel-Entkopplung

Jeder ViewModel-Hook importiert nun sein dediziertes Repository aus dem DI-Container statt ein gemeinsames Dashboard-Repository zu teilen.

| ViewModel | Before (God Interface) | After (Dedicated Repository) |
| --- | --- | --- |
| useAuditViewModel | dashboardRepository.getAuditLogs() | auditRepository.getLogs() |
| useSecurityDashboardViewModel | dashboardRepository.getSecurityEvents() | securityRepository.getSecurityEvents() |
| useTenantAnalyticsViewModel | dashboardRepository.getSummary() | analyticsRepository.getSummary() |
| useDashboardViewModel | 8 methods (overview + audit + security) | 4 methods (overview only) |

<!-- ViewModel Pattern — useAuditViewModel.ts -->
```typescript
"use client";
import { systemContainer } from "@modules/system/di";
import { useQuery } from "@tanstack/react-query";

export function useAuditViewModel(tenantId: string) {
  const { auditRepository } = systemContainer;

  const logsQuery = useQuery({
    queryKey: ["audit-logs", tenantId, page, pageSize],
    queryFn: () => auditRepository.getLogs(tenantId, params),
  });

  // ... domain-specific audit logic
}
```

## Tab-Hub Implementierung

Die DashboardView-Komponente dient als Hub und rendert eine TabsList mit 4 TabsTrigger-Elementen. Audit- und Sicherheits-Tabs werden bedingt basierend auf den Berechtigungen des aktuellen Admins gerendert.

<!-- DashboardView.tsx — Tabbed Hub with Lazy Loading -->
```typescript
const AuditView = lazy(() => import("../../audit/.../AuditView"));
const SecurityView = lazy(() => import("../../security/.../SecurityDashboardView"));
const AnalyticsView = lazy(() => import("../../analytics/.../TenantAnalyticsView"));

function DashboardView() {
  const [activeTab, setActiveTab] = useState("overview");
  const canViewAudit = usePermission("audit_logs.view");
  const canViewSecurity = usePermission("security.view");

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab}>
      <TabsList>
        <TabsTrigger value="overview">{t("dashboard.tabs.overview")}</TabsTrigger>
        {canViewAudit && <TabsTrigger value="audit">{t("dashboard.tabs.audit")}</TabsTrigger>}
        {canViewSecurity && <TabsTrigger value="security">{t("dashboard.tabs.security")}</TabsTrigger>}
        <TabsTrigger value="analytics">{t("dashboard.tabs.analytics")}</TabsTrigger>
      </TabsList>

      <TabsContent value="overview"><OverviewContent /></TabsContent>
      <TabsContent value="audit"><Suspense fallback={<Skeleton />}><AuditView /></Suspense></TabsContent>
      <TabsContent value="security"><Suspense fallback={<Skeleton />}><SecurityView /></Suspense></TabsContent>
      <TabsContent value="analytics"><Suspense fallback={<Skeleton />}><AnalyticsView /></Suspense></TabsContent>
    </Tabs>
  );
}
```

> [!NOTE]
> Tab-Sichtbarkeit ist im Frontend berechtigungsgesteuert für UX-Zwecke. Backend-Endpunkte erzwingen die tatsächliche Sicherheitsgrenze.

## Mandantenspezifisches Caching

Alle TanStack Query Keys im Hub enthalten die aktuelle tenantId als Partitionsschlüssel. Dies stellt sicher, dass beim Mandantenwechsel alle Dashboard-Daten automatisch invalidiert und neu abgerufen werden.

<!-- Tenant-Partitioned Query Keys -->
```typescript
// CORRECT — query keys include tenantId for cache isolation
queryKey: ["audit-logs", tenantId, page, pageSize, filters]
queryKey: ["security-events", tenantId, severity]
queryKey: ["analytics-summary", tenantId, dateRange]

// WRONG — missing tenantId causes cross-tenant cache pollution
queryKey: ["audit-logs", page, pageSize]
```

## Abwärtskompatibilität

Um Build-Fehler während der Migration zu vermeiden, behält DashboardEntities.ts veraltete Typ-Aliase bei.

<!-- DashboardEntities.ts — Deprecated Aliases -->
```typescript
// Backward-compatible aliases for legacy components
/** @deprecated Use AuditLogPage from audit/domain/entities */
export type AuditLogPage = import("../../audit/...").AuditLogPage;

/** @deprecated Use BlockedIP from security/domain/entities */
export type BlockedIPSummary = import("../../security/...").BlockedIP;

/** @deprecated Use ComparisonDataPoint from analytics/domain/entities */
export type LoginActivityPoint = import("../../analytics/...").ComparisonDataPoint;
```

> [!WARNING]
> Veraltete Aliase sollten in einem zukünftigen Cleanup entfernt werden.

## Quelldatei-Referenz

Der refaktorisierte Dashboard Hub erstreckt sich über 4 Module (Dashboard, Audit, Security, Analytics), jeweils mit eigenem vollständigen 6-Schichten-Stack.

<!-- Source File Map -->
```text
Hub:
  modules/system/dashboard/src/presentation/views/DashboardView.tsx

Audit Module:
  modules/system/audit/src/domain/entities/AuditEntities.ts
  modules/system/audit/src/domain/interfaces/IAuditRepository.ts
  modules/system/audit/src/data/services/AuditService.ts
  modules/system/audit/src/data/repositories/AuditRepository.ts
  modules/system/audit/src/data/mappers/AuditMapper.ts
  modules/system/audit/src/data/models/AuditModels.ts

Security Module:
  modules/system/security/src/domain/entities/SecurityEntities.ts
  modules/system/security/src/domain/interfaces/ISecurityRepository.ts
  modules/system/security/src/data/services/SecurityService.ts
  modules/system/security/src/data/repositories/SecurityRepository.ts

Analytics Module:
  modules/system/analytics/src/domain/entities/AnalyticsEntities.ts
  modules/system/analytics/src/domain/interfaces/IAnalyticsRepository.ts
  modules/system/analytics/src/data/services/AnalyticsService.ts
  modules/system/analytics/src/data/repositories/AnalyticsRepository.ts

DI Container:
  modules/system/di.ts

Locales:
  modules/system/dashboard/locales/dashboard.en.ts
  modules/system/dashboard/locales/dashboard.ar.ts
```

---

## See Also

- [Dashboard-Builder](../../technical-docs/03-features)
- [Audit-System](../../technical-docs/03-features)
- [Enterprise Audit Trail](../../technical-docs/07-infrastructure)



---

# Tenant Context Gate

RequiresTenantContext flag, multi-layer menu visibility defense, drill-down behavior, and impersonation scoping for tenant-only pages.

The Tenant Context Gate is a security mechanism that prevents system admins from accidentally (or intentionally) accessing tenant-scoped pages when they have no active tenant context. Pages like Tenant Plans, User Subscriptions, and the Customizer Studio only make sense within a specific tenant's context – showing them to a system admin with no tenant would either show incorrect data or expose cross-tenant information.

## The Problem

System super-admins have a bypass flag (IsSystemProtectedAdmin) that normally grants them access to all pages. Without a gate, a super-admin with no tenant context could navigate to /tenant-plans and see data from all tenants, or crash the page because no TenantId is available.

## The Solution: RequiresTenantContext

We introduced the RequiresTenantContext boolean flag in the DocNavigationItem schema. When this flag is set to true, the frontend actively checks if the current user has a valid tenantId. If they do not, the item is completely stripped from the navigation menu and the route redirects to the overview page.

## Defense In Depth

The gate operates at three levels:

### 



<!-- GetMyMenuQueryHandler.cs -->
```csharp
// Applied BEFORE system-admin bypass — it's an absolute gate
if (menuItem.RequiresTenantContext && currentUser.EffectiveTenantId == null)
{
    continue; // Exclude this menu item — no tenant context available
}

// System admin bypass is evaluated AFTER RequiresTenantContext
if (currentUser.IsSystemProtectedAdmin)
{
    authorizedItems.Add(menuItem);
    continue;
}
```

### 



### 



<!-- TenantPlansController.cs -->
```csharp
[HttpGet]
[Authorize]
[PermissionRequired("tenant_plans.view")]
public async Task<IActionResult> GetAll(int page = 1, int pageSize = 20)
{
    // Layer 3 fail-safe — controller validates tenant context independently
    var tenantId = _currentUser.EffectiveTenantId;
    if (tenantId == null)
        return Unauthorized("Tenant context required for this endpoint.");

    var result = await _sender.Send(new GetTenantPlansQuery(tenantId.Value, page, pageSize));
    return result.IsSuccess ? Ok(result.Value) : BadRequest(result.Error);
}
```

## Drill-Down and Impersonation

System admins can still access these pages, but only through explicit context-switching mechanisms:

```mermaid
graph TD
    A["System Admin (no TenantId in JWT)"]
    B["Opens Tenant list, clicks 'Drill Down'"]
    C(["Backend adds DrillDownTenantId to JWT context"])
    D(["EffectiveTenantId = DrillDownTenantId ≠ null"])
    E(["RequiresTenantContext pages now accessible"])
    F(["Admin sees tenant data with full permissions"])
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
```

> [!NOTE]
> 

## 



| Mode | Who is the user? | Permissions | TenantId source |
| --- | --- | --- | --- |
| Normal (no context) | System Admin themselves | System admin bypass (all) | null — RequiresTenantContext blocked |
| Drill-Down | System Admin themselves | System admin bypass (all) | DrillDownTenantId from session |
| Impersonation | The impersonated admin | That admin's roles/permissions only | Impersonated admin's TenantId |

## 



- 
- 
- 
- 
- 
- 

## 



<!-- MenuItemSeeder.cs -->
```csharp
new MenuItem
{
    Slug = "my-tenant-module",
    Name = "My Tenant Module",
    Icon = "Building",
    Order = 15,
    ParentSlug = null,
    RequiredPermission = "my_module.view",
    RequiresTenantContext = true,  // ← This is the gate
},
```

> [!TIP]
> 

## 



---

## See Also

- [Tenant Plans](../../technical-docs/09-modules/entitlements)
- [User Subscriptions](../../technical-docs/09-modules/entitlements)
- [Menü-System](../../technical-docs/03-features)



---

# Sicherheitsübersicht

5-Schichten-Verteidigungsstrategie, CORS-Konfiguration, Rate Limiting und Passwortrichtlinien.

SCRIPE implementiert eine Defense-in-Depth-Strategie mit mehreren Sicherheitsprüfungen.

## Verteidigungsschichten

**Security Defense Layers**

```mermaid
graph TD
    l1["Layer 1: Network (CORS + HSTS + Rate Limiting)"]
    l2{{"Layer 2: Authentication (JWT + 2FA + Lockout)"}}
    l3(["Layer 3: Authorization (RBAC + Permissions)"])
    l4(["Layer 4: Data (Tenant Isolation + Encryption)"])
    l5(["Layer 5: Audit (Full Event Logging + Real-time)"])
    l1 --> l2
    l2 --> l3
    l3 --> l4
    l4 --> l5
```

## Sicherheitsfunktionen

### lock JWT-Authentifizierung

Kurzlebige Access-Tokens mit HMAC-SHA256 Signatur.

### shield Zwei-Faktor-Auth (2FA)

TOTP-basiertes 2FA, pro Mandant erzwingbar.

### key RBAC-Berechtigungen

Umfassende PBAC-Durchsetzung für Rollen, Gruppen und Felder.

### clock Rate Limiting

4-stufiger Schutz: DDoS, pro IP, pro Endpunkt und für Authentifizierung.

### eye Audit Logging

Wer, Was, Wann, Wo mit Echtzeit-Broadcasting.

### globe CORS Konfiguration

Strenge Validierung in Produktion, offenes CORS für localhost.

## CORS Konfiguration

Unterscheidet sich zwischen Entwicklungs- und Produktionsumgebungen.

#### Development

```csharp
// Development: Open CORS for local testing
policy.WithOrigins("http://localhost:3000", "https://localhost:3000")
      .AllowAnyMethod()
      .AllowAnyHeader()
      .AllowCredentials();
```

#### Production

```csharp
// Production: Strict CORS with specific origins
var allowedOrigins = configuration
    .GetSection("CorsSettings:AllowedOrigins")
    .Get<string[]>();

policy.WithOrigins(allowedOrigins)
      .WithMethods("GET", "POST", "PUT", "DELETE")
      .WithHeaders("Content-Type", "Authorization")
      .AllowCredentials();
```

## Rate Limiting Richtlinien

| Policy | Limit | Window | Response | Applied To |
| --- | --- | --- | --- | --- |
| DDoS Protection | 1000 req/min | 1 minute | 429 Too Many | Global |
| Per-IP Throttle | 100 req/min | 1 minute | 429 Too Many | Per client IP |
| Login Brute Force | 5 attempts | 15 minutes | 429 + Lockout | /auth/login |
| Password Reset | 3 requests | 1 hour | 429 Too Many | /auth/forgot-password |
| API Write Operations | 30 req/min | 1 minute | 429 Too Many | POST/PUT/DELETE |

## Passwortrichtlinien

| Requirement | Minimum | Details |
| --- | --- | --- |
| Length | 8 characters | Configurable via settings |
| Uppercase | 1 character | A-Z required |
| Lowercase | 1 character | a-z required |
| Digit | 1 digit | 0-9 required |
| Special Character | 1 character | !@#$%^&* required |
| Hashing | BCrypt | Cost factor 12 (default) |

> [!WARNING]
> Überprüfen Sie immer die Sicherheitseinstellungen vor dem Production-Deployment.

---

## See Also

- [Authentifizierung](../../technical-docs/03-features)
- [Rollen & Berechtigungen (RBAC)](../../technical-docs/03-features)



---

# Authentifizierung im Detail

JWT-Lebenszyklus, BCrypt, Account-Lockout, OAuth, OTP und Impersonation.

Tiefer Einblick in alle Authentifizierungsmechanismen von SCRIPE.

## 



**Multi-Workspace Login Routing**

```mermaid
graph TD
    login(["POST /auth/login"])
    route(["Route Decision"])
    %% route: Inspect tenantId & isPlatformAdmin
    caseA(["Case A: Tenant-Scoped"])
    %% caseA: tenantId present → strict isolation
    caseAp(["Case A': Platform Admin"])
    %% caseAp: isPlatformAdmin=true → TenantId=null lookup
    caseB{{"Case B: Discovery"}}
    %% caseB: No tenantId → search all tenants
    found0["0 Matches"]
    %% found0: Invalid credentials
    found1(["1 Match"])
    %% found1: Direct auth for that tenant
    foundN(["N Matches"])
    %% foundN: Return workspace list
    picker(["Workspace Picker (Frontend)"])
    relogin(["Re-login with tenantId"])
    auth(["Authenticate"])
    login --> route
    route -->|"has tenantId"| caseA
    route -->|"isPlatformAdmin"| caseAp
    route -->|"neither"| caseB
    caseA --> auth
    caseAp --> auth
    caseB -->|"no results"| found0
    caseB -->|"exact one"| found1
    caseB -->|"multiple"| foundN
    found1 --> auth
    foundN --> picker
    picker --> relogin
    relogin -.-> caseA
```

| Flag | Type | Purpose |
| --- | --- | --- |
| tenantId | string? | Encrypted tenant ID from workspace selection or domain resolution. Triggers Case A. |
| isPlatformAdmin | boolean | Set to true when user selects 'Platform Administration' workspace. Triggers Case A' to prevent infinite discovery loop. |

> [!TIP]
> 

## JWT Token-Lebenszyklus

Rotierende Refresh-Tokens nach jeder Benutzung.

**JWT Token Lifecycle**

```mermaid
graph LR
    login(["POST /auth/login"])
    validate{{"Validate Credentials"}}
    %% validate: BCrypt verify + account checks
    pwExpiry{{"Password Expiry Check"}}
    %% pwExpiry: ITenantPasswordValidator → MustChangePassword
    issue(["Issue Token Pair"])
    %% issue: Access (15min) + Refresh (7d)
    use(["API Requests"])
    %% use: Bearer token in Authorization header
    expire["Access Token Expires"]
    refresh(["POST /auth/refresh"])
    reissue(["New Token Pair"])
    %% reissue: Old refresh token revoked
    logout["POST /auth/logout"]
    %% logout: Revoke all tokens
    login --> validate
    validate --> pwExpiry
    pwExpiry -->|"not expired"| issue
    issue --> use
    use -->|"after 15min"| expire
    expire --> refresh
    refresh --> reissue
    reissue -.->|"continue"| use
    use --> logout
```

### JWT Token-Struktur

<!-- Access Token Payload (decoded) -->
```json
{
  "sub": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "email": "admin@company.com",
  "given_name": "John",
  "family_name": "Doe",
  "role": "SuperAdmin",
  "permissions": [
    "admins.view", "admins.create", "admins.update",
    "users.view", "users.create", "roles.manage"
  ],
  "tenant_id": "f8e7d6c5-b4a3-2190-fedc-ba0987654321",
  "is_admin": "true",
  "impersonator_id": null,
  "iat": 1708444800,
  "exp": 1708445700,
  "iss": "scripe-api",
  "aud": "scripe-client"
}
```

| Claim | Purpose | Set By |
| --- | --- | --- |
| sub | User/Admin unique ID (Guid) | JwtService |
| email | Email address | JwtService |
| role | Primary role name | JwtService |
| permissions | Array of permission slugs | JwtService (from role) |
| tenant_id | Owning tenant ID | JwtService |
| is_admin | Admin vs User discriminator | JwtService |
| impersonator_id | Original admin ID during impersonation | ImpersonateCommand |
| exp | Expiration (15 min default) | JwtService |

## BCrypt Passwort-Hashing

Konfigurierbarer Work Factor zum Schutz vor Brute-Force.

<!-- Password Hashing Implementation -->
```csharp
// Hash password with BCrypt (work factor = 12)
// ~250ms per hash — intentionally slow to resist brute force
var hashedPassword = BCrypt.Net.BCrypt.HashPassword(
    plainPassword,
    workFactor: 12  // 2^12 = 4,096 iterations
);

// Verify password during login
var isValid = BCrypt.Net.BCrypt.Verify(plainPassword, storedHash);
// Returns true/false — constant-time comparison prevents timing attacks
```

| Work Factor | Iterations | Time per Hash | Use Case |
| --- | --- | --- | --- |
| 10 | 1,024 | ~65ms | Development/testing |
| 11 | 2,048 | ~130ms | Low-security applications |
| 12 (default) | 4,096 | ~250ms | Production (SCRIPE default) |
| 13 | 8,192 | ~500ms | High-security environments |
| 14 | 16,384 | ~1s | Maximum security (very slow) |

## Account-Lockout (Sperre)

5 Minuten Sperre nach 5 Fehlversuchen.

**Account Lockout Flow**

```mermaid
graph TD
    attempt(["Login Attempt"])
    check(["Check Lockout Status"])
    locked["Account Locked"]
    %% locked: Return 423 Locked
    verify{{"Verify Password"}}
    fail["Wrong Password"]
    %% fail: Increment FailedCount
    threshold{{"FailedCount >= 5?"}}
    lock["Lock Account (5 min)"]
    success(["Login Success"])
    %% success: Reset FailedCount
    attempt --> check
    check -->|"is locked"| locked
    check -->|"not locked"| verify
    verify -->|"wrong"| fail
    verify -->|"correct"| success
    fail --> threshold
    threshold -->|"yes"| lock
    threshold -.->|"no"| attempt
```

| Setting | Default Value | Configurable |
| --- | --- | --- |
| Max Failed Attempts | 5 | Yes (appsettings) |
| Lockout Duration | 5 minutes | Yes (appsettings) |
| Lockout on First Failure | No | — |
| Reset Counter on Success | Yes (automatic) | — |
| Admin Can Unlock | Yes (POST /admins/{id}/unlock) | — |

## Zwei-Faktor-Authentifizierung (TOTP)

Kompatibel mit Google Authenticator und Authy.

**2FA Setup & Verification Flow**

```mermaid
graph TD
    enable(["POST /auth/2fa/enable"])
    %% enable: Generate TOTP secret + QR code
    qr(["Display QR Code"])
    %% qr: User scans with authenticator app
    confirm{{"POST /auth/2fa/confirm"}}
    %% confirm: User enters 6-digit code to verify setup
    backup(["Generate Backup Codes"])
    %% backup: 10 one-time-use recovery codes
    active(["2FA Active"])
    login(["Login Attempt"])
    verify{{"POST /auth/2fa/verify"}}
    %% verify: Enter TOTP code or backup code
    granted(["Access Granted"])
    enable --> qr
    qr --> confirm
    confirm --> backup
    backup --> active
    login -->|"if 2FA enabled"| verify
    verify -->|"valid code"| granted
```

<!-- TfaService — TOTP Implementation -->
<!-- highlight lines: 3, 4, 5, 6, 27, 28, 29, 30 -->
```csharp
public class TfaService : ITfaService
{
    private const int SecretLength = 20;     // 160-bit secret
    private const int CodeLength = 6;        // 6-digit TOTP
    private const int TimeStep = 30;         // 30-second window
    private const int BackupCodeCount = 10;  // 10 backup codes

    public TfaSetupResult EnableTfa(string userId)
    {
        // 1. Generate random secret
        var secretBytes = RandomNumberGenerator.GetBytes(SecretLength);
        var secret = Base32Encoding.ToString(secretBytes);

        // 2. Generate QR code URI (otpauth:// format)
        var uri = $"otpauth://totp/SCRIPE:{userId}?secret={secret}&issuer=SCRIPE";

        // 3. Generate backup codes
        var backupCodes = Enumerable.Range(0, BackupCodeCount)
            .Select(_ => GenerateBackupCode())
            .ToList();

        return new TfaSetupResult(secret, uri, backupCodes);
    }

    public bool VerifyCode(string secret, string code)
    {
        // Validate TOTP with ±1 time step tolerance
        var totp = new Totp(Base32Encoding.ToBytes(secret),
            step: TimeStep, totpSize: CodeLength);

        return totp.VerifyTotp(code, out _, new VerificationWindow(1, 1));
    }

    private static string GenerateBackupCode()
        => $"{Random.Shared.Next(10000000, 99999999)}"; // 8-digit
}
```

## 



| Check | Source | Outcome |
| --- | --- | --- |
| PasswordExpiryDays > 0 | TenantSettings | Feature enabled for tenant |
| PasswordLastChanged + ExpiryDays < Now | Admin entity | Password is expired |
| MustChangePassword = true | TokenResponse | Frontend forces redirect to change-password |

> [!NOTE]
> 

## Externe Authentifizierung (OAuth)

Integration von Google, Facebook, Apple, Microsoft.

| Provider | Auth Type | Token Validation | Config Key |
| --- | --- | --- | --- |
| Google | OAuth 2.0 / OpenID Connect | Google TokenInfo API | ExternalAuth:Google:ClientId |
| Facebook | OAuth 2.0 | Facebook Graph API /me | ExternalAuth:Facebook:AppId |
| Apple | Sign in with Apple | Apple public keys + JWT | ExternalAuth:Apple:ServiceId |
| Microsoft | OAuth 2.0 / MSAL | Microsoft Graph API | ExternalAuth:Microsoft:ClientId |

<!-- ExternalAuthService — Provider Validation -->
```csharp
public class ExternalAuthService : IExternalAuthService
{
    public async Task<ExternalUserInfo?> ValidateTokenAsync(
        string provider, string token)
    {
        return provider.ToLower() switch
        {
            "google" => await ValidateGoogleTokenAsync(token),
            "facebook" => await ValidateFacebookTokenAsync(token),
            "apple" => await ValidateAppleTokenAsync(token),
            "microsoft" => await ValidateMicrosoftTokenAsync(token),
            _ => throw new ArgumentException($"Unknown provider: {provider}")
        };
    }
}

// Returned user info for account linking/creation
public record ExternalUserInfo(
    string ProviderId,     // Provider's unique user ID
    string Email,
    string? FirstName,
    string? LastName,
    string? AvatarUrl,
    string Provider        // "google", "facebook", etc.
);
```

## OTP System (Einmalpasswörter)

Für E-Mail-Verifizierung und Passwort-Resets.

| OTP Purpose | Delivery | Length | Expiry | Max Attempts |
| --- | --- | --- | --- | --- |
| Email Verification | Email | 6 digits | 15 minutes | 3 |
| Phone Verification | SMS | 6 digits | 10 minutes | 3 |
| Password Reset | Email | 6 digits | 15 minutes | 3 |
| Rate Limit | Per IP | — | 60 seconds cooldown | 5 per hour |

<!-- OtpService — Code Generation & Verification -->
<!-- highlight lines: 10, 15, 16, 17, 30, 31 -->
```csharp
public class OtpService : IOtpService
{
    public async Task<string> GenerateAsync(
        string userId, OtpPurpose purpose, CancellationToken ct)
    {
        // 1. Invalidate any existing OTP for this user+purpose
        await _repository.InvalidateExistingAsync(userId, purpose, ct);

        // 2. Generate cryptographically random 6-digit code
        var code = RandomNumberGenerator.GetInt32(100000, 999999).ToString();

        // 3. Store hashed code (never store plaintext)
        var otpCode = new OtpCode
        {
            UserId = userId,
            Purpose = purpose,
            CodeHash = BCrypt.Net.BCrypt.HashPassword(code),
            ExpiresAt = DateTime.UtcNow.AddMinutes(15),
            RemainingAttempts = 3
        };

        await _repository.AddAsync(otpCode, ct);
        return code; // Return plaintext to send via email/SMS
    }

    public async Task<bool> VerifyAsync(
        string userId, string code, OtpPurpose purpose, CancellationToken ct)
    {
        var otp = await _repository.GetLatestAsync(userId, purpose, ct);
        if (otp is null || otp.ExpiresAt < DateTime.UtcNow) return false;
        if (otp.RemainingAttempts <= 0) return false;

        var isValid = BCrypt.Net.BCrypt.Verify(code, otp.CodeHash);
        if (!isValid)
        {
            otp.RemainingAttempts--;
            await _repository.SaveChangesAsync(ct);
            return false;
        }

        // Mark as used
        otp.UsedAt = DateTime.UtcNow;
        await _repository.SaveChangesAsync(ct);
        return true;
    }
}
```

## Admin-Impersonation (Identitätsannahme)

Erlaubt SuperAdmins Fehlerbehebung mit angehängtem Audit-Trail.

**Admin Impersonation Flow**

```mermaid
graph LR
    super(["SuperAdmin"])
    impersonate{{"POST /admins/{id}/impersonate"}}
    check["Security Checks"]
    %% check: Can't impersonate protected/superior admins
    token(["Issue Impersonation Token"])
    %% token: Claims of target + impersonator_id claim
    act(["Act as Target Admin"])
    stop(["POST /admins/stop-impersonation"])
    restore(["Restore Original Token"])
    super --> impersonate
    impersonate --> check
    check -->|"allowed"| token
    token --> act
    act --> stop
    stop --> restore
```

> [!CAUTION]
> Alle Aktionen werden der Identität des Impersonators zugeordnet.

## Sitzungsmanagement (Session Management)

Zustandsloses JWT-Modell, Refresh-Tokens in der DB.

| Token | Storage | Lifetime | Rotation |
| --- | --- | --- | --- |
| Access Token | Client memory (not localStorage) | 15 minutes | On refresh |
| Refresh Token | HttpOnly secure cookie or DB | 7 days | Single-use (rotate on use) |
| 2FA Session Token | Temporary in-memory | 5 minutes | One-time use |
| Impersonation Token | Client (replaces access) | Same as access | On stop-impersonation |

> [!TIP]
> Senden Sie Refresh-Tokens als HttpOnly, Secure, SameSite=Strict Cookies.

## SSO Mandantensperr-Gate

Der ExternalLoginCommandHandler enthält jetzt ein Sicherheits-Gate für Mandantensperren. Vor dem Ausstellen eines JWT nach einer SSO/OIDC-Authentifizierung überprüft der Handler den Status des Mandanten des Administrators. Wenn der Mandant gesperrt oder gekündigt ist, wird der Login mit einer lokalisierten Fehlermeldung abgelehnt. Dies verhindert, dass deaktivierte Benutzer die Standard-Loginprüfungen über SSO umgehen.

> [!CAUTION]
> Ohne dieses Gate könnten SSO-Benutzer sich über einen externen IdP (z. B. Google, Azure AD) authentifizieren und ein gültiges SCRIPE-JWT erhalten, selbst wenn ihr Mandant gesperrt oder gekündigt wurde. Diese kritische Sicherheitslücke wurde behoben.

## Passkeys (WebAuthn / FIDO2)

Passkeys bieten einen passwortlosen Authentifizierungsmechanismus unter Verwendung von Public-Key-Kryptographie. Bei der Registrierung generiert der Browser ein Schlüsselpaar aus öffentlichem und privatem Schlüssel, sendet den öffentlichen Schlüssel und die Anmelde-ID an den Server und speichert den privaten Schlüssel sicher im Authentifikator des Geräts. Beim Login stellt der Server eine Challenge, die der Authentifikator mit dem privaten Schlüssel signiert.

<!-- Passkey Registration Response Schema -->
```json
{
  "id": "AR9...xCQ",
  "rawId": "AR9...xCQ",
  "type": "public-key",
  "response": {
    "clientDataJSON": "eyJ0eXBlIjoid2ViYXV0aG4uY3JlYXRlIiwiY2hhbGxlbmdlIjoi...",
    "attestationObject": "o2NmbXRkbm9uZWdhdHRTdG10XGhhdXRoRGF0YVj...",
    "transports": ["internal", "hybrid"]
  }
}
```

## SAML 2.0 Enterprise Föderation

SAML 2.0 ermöglicht Enterprise Single Sign-On (SSO) durch die Föderierung der Authentifizierung zwischen SCRIPE (als Service Provider) und Unternehmens-Identity-Providern (IdP) wie Okta oder Active Directory. Der Handshake nutzt XML-basierte Assertions, die mit X.509-Zertifikaten signiert sind, um die Identität zu überprüfen und Rollen zuzuweisen.

<!-- SAML AuthnRequest Payload Example -->
```xml
<samlp:AuthnRequest xmlns:samlp="urn:oasis:names:tc:SAML:2.0:protocol"
                    ID="_a1b2c3d4-e5f6-7890-abcd-ef1234567890"
                    Version="2.0"
                    IssueInstant="2026-06-04T12:00:00Z"
                    Destination="https://idp.example.com/sso"
                    AssertionConsumerServiceURL="https://scripe.example.com/api/v1/auth/saml/acs/123">
  <saml:Issuer xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion">https://scripe.example.com/sp</saml:Issuer>
  <samlp:NameIDPolicy Format="urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress" AllowCreate="true"/>
</samlp:AuthnRequest>
```

## QR-Code-Login-Handshake

Der QR-Code-Login ermöglicht es Benutzern, sich sofort auf einem Web-Client zu authentifizieren, indem sie einen QR-Code mit ihrer bereits authentifizierten mobilen Anwendung scannen. Der Web-Client pollt den Sitzungsstatus, bis die mobile App die Sitzung bestätigt, indem sie das Sitzungstoken signiert und zusammen mit den aktiven Sitzungsdaten des Benutzers übermittelt.

**QR Login Handshake Flow**

```mermaid
graph TD
    req(["Web Client: POST /qr-login/session"])
    qr(["Render QR Code"])
    %% qr: Contains SessionId & TenantId
    poll{{"Web Client: Poll /qr-login/poll/{sessionId}"}}
    scan(["Mobile App: Scan QR Code"])
    confirm{{"Mobile App: POST /qr-login/confirm"}}
    %% confirm: Submits session signature + user JWT
    ok(["Poll Returns 200 Success"])
    %% ok: Issues new JWT to Web Client
    req --> qr
    qr --> poll
    qr -.-> scan
    scan --> confirm
    confirm --> ok
```

---

## See Also

- [Sicherheitsübersicht](../../technical-docs/04-security)
- [Datenschutz (Data Protection)](../../technical-docs/04-security)
- [API-Sicherheit](../../technical-docs/04-security)
- [Authentifizierung](../../technical-docs/03-features)



---

# Datenschutz (Data Protection)

Mandantenisolierung, Verschlüsselung, Field-Level-Security und DSGVO-Compliance.

SCRIPE schützt Daten auf jeder Ebene, vom Netzwerk bis zur Zeile in der Datenbank.

## Datenisolierung für Mandanten

Alle Abfragen werden über globale Query Filter beschränkt.

**Multi-Layer Tenant Isolation**

```mermaid
graph TD
    req(["Incoming Request"])
    jwt(["JWT tenant_id Claim"])
    %% jwt: Extracted by TenantContextMiddleware
    scope{{"IDataScopeService"}}
    %% scope: Sets current tenant context
    filter(["EF Global Query Filter"])
    %% filter: WHERE TenantId = @currentTenantId
    data(["Tenant-Scoped Data Only"])
    req --> jwt
    jwt --> scope
    scope --> filter
    filter --> data
```

<!-- TenantContextMiddleware.cs -->
<!-- highlight lines: 11, 12, 13, 14 -->
```csharp
/// <summary>
/// Extracts tenant_id from JWT claims and sets it in IDataScopeService.
/// All subsequent DB queries are automatically scoped to this tenant.
/// </summary>
public class TenantContextMiddleware
{
    public async Task InvokeAsync(HttpContext context, IDataScopeService dataScopeService)
    {
        if (context.User.Identity?.IsAuthenticated == true)
        {
            var tenantClaim = context.User.FindFirst("tenant_id");
            if (tenantClaim != null && Guid.TryParse(tenantClaim.Value, out var tenantId))
            {
                dataScopeService.SetCurrentTenant(tenantId);
            }
        }

        await _next(context);
    }
}
```

<!-- DataScopeService — Scoping Mechanism -->
<!-- highlight lines: 10, 11, 12, 13, 14, 15 -->
```csharp
public class DataScopeService : IDataScopeService
{
    private Guid? _currentTenantId;

    public Guid? CurrentTenantId => _currentTenantId;

    public void SetCurrentTenant(Guid tenantId)
        => _currentTenantId = tenantId;

    // Used by EF Core global query filter
    public Expression<Func<T, bool>> GetTenantFilter<T>()
        where T : ITenantAwareEntity
    {
        var tenantId = _currentTenantId
            ?? throw new UnauthorizedAccessException("No tenant context");
        return entity => entity.TenantId == tenantId;
    }
}
```

> [!CAUTION]
> Vorsicht bei der Verwendung von IgnoreQueryFilters() in Bezug auf Datenlecks.

## ID-Verschlüsselung

Maskiert interne Guid-IDs vor externen Benutzern mittels AES-256.

<!-- IdEncryptionService.cs -->
```csharp
/// <summary>
/// Obfuscates internal Guid IDs for external API responses.
/// Prevents enumeration attacks (incrementing IDs to discover resources).
/// Uses AES encryption with a per-tenant key.
/// </summary>
public class IdEncryptionService : IIdEncryptionService
{
    public string Encrypt(Guid id)
    {
        var bytes = id.ToByteArray();
        var encrypted = _aes.Encrypt(bytes);
        return Base64UrlEncoder.Encode(encrypted);
        // Output: "dGhpcyBpcyBhIHRlc3Q" (URL-safe, no padding)
    }

    public Guid Decrypt(string encryptedId)
    {
        var bytes = Base64UrlEncoder.Decode(encryptedId);
        var decrypted = _aes.Decrypt(bytes);
        return new Guid(decrypted);
    }
}
```

## Eingeschränkte Felder (Field-Level Security)

FieldProjectionMiddleware entfernt sensible Felder aus der JSON-Antwort.

<!-- RestrictedFieldsAuthorizationFilter.cs -->
```csharp
/// <summary>
/// ASP.NET Core authorization filter that checks if the current user's role
/// has permission to view specific fields in the response.
/// Fields are configured per-role in the RolePermission entity.
/// </summary>
public class RestrictedFieldsAuthorizationFilter : IAsyncAuthorizationFilter
{
    public async Task OnAuthorizationAsync(AuthorizationFilterContext context)
    {
        var roleId = context.HttpContext.User.FindFirst("role_id")?.Value;
        if (roleId is null) return;

        var restrictedFields = await _rolePermRepo
            .GetRestrictedFieldsAsync(Guid.Parse(roleId));

        if (restrictedFields.Any())
        {
            // Store in HttpContext.Items for response serializer
            context.HttpContext.Items["RestrictedFields"] = restrictedFields;
        }
    }
}

// In response serialization:
// Fields listed in RestrictedFields are replaced with "***" or omitted
```

## Tenant-Aware Services

Verwendet den IDataScopeService für Zugriff auf die Mandanten-ID.

| Service | Purpose | Key Methods |
| --- | --- | --- |
| ITenantGuardianService | Validates tenant hierarchy operations | ValidateHierarchy(), CanAccessChild(), CanCreateSubTenant() |
| ITenantQuotaService | Enforces resource limits per tenant | CheckAdminQuota(), CheckUserQuota(), CheckStorageQuota() |
| ITenantPasswordValidator | Tenant-level password policy enforcement | ValidateAsync() — checks min length, complexity, history |
| IAdminSecurityService | Protected admin operations | IsProtected(), CanTransfer(), ValidateTransfer() |

<!-- TenantGuardianService — Hierarchy Validation -->
<!-- highlight lines: 15, 16, 17, 18, 19 -->
```csharp
public class TenantGuardianService : ITenantGuardianService
{
    /// <summary>
    /// Validates that a tenant operation doesn't violate hierarchy rules:
    /// - Cannot create circular parent references
    /// - Cannot delete a tenant with active children
    /// - Cannot move a tenant under its own descendant
    /// </summary>
    public async Task<Result> ValidateHierarchy(
        Guid tenantId, Guid? newParentId, CancellationToken ct)
    {
        if (newParentId is null) return Result.Success();

        // Check for circular reference
        var ancestors = await GetAllAncestorsAsync(newParentId.Value, ct);
        if (ancestors.Contains(tenantId))
            return Result.Failure(new AppError(
                "Tenant.CircularReference",
                "Cannot set a descendant as parent — circular reference"
            ));

        return Result.Success();
    }
}
```

## Verschlüsselung gespeicherter Daten (Data at Rest)

Datenbankseitiges TDE und ASP.NET Core Data Protection API.

| Data Type | Protection | Where |
| --- | --- | --- |
| Passwords | BCrypt (work factor 12) | Database |
| OTP Codes | BCrypt hashed (never stored plaintext) | Database |
| Refresh Tokens | SHA-256 hashed | Database |
| 2FA Secrets | AES-256 encrypted | Database |
| Backup Codes | BCrypt hashed individually | Database |
| JWT Signing Key | HMAC-SHA256 or RSA key | appsettings (env var in prod) |
| Connection Strings | DPAPI or Azure Key Vault | appsettings / env vars |
| File Uploads | Tenant-scoped paths + ACL | Blob Storage |

## Verschlüsselung bei der Übertragung (Data in Transit)

Ausschließlich TLS 1.2+ mit HSTS-Headern.

- HTTPS enforced via HSTS (Strict-Transport-Security: max-age=31536000)
- TLS 1.2+ required — older protocols rejected
- Certificate pinning supported for mobile clients
- SignalR WebSocket connections use WSS (encrypted WebSocket)
- Inter-service communication uses mTLS in Kubernetes
- Cookie attributes: Secure, HttpOnly, SameSite=Strict

## DSGVO Compliance (GDPR)

Recht auf Löschung, Datenübertragbarkeit und Zustimmungsverwaltung.

### 🗑️ Recht auf Löschung



### 📋 Datenübertragbarkeit



### 🔒 Zustimmungsverwaltung (Consent Management)



### 📊 Audit-Trail für Compliance



### 🏢 Query Filter Scoping



### ⏰ Datenaufbewahrungsrichtlinien



---

## See Also

- [Sicherheitsübersicht](../../technical-docs/04-security)
- [Authentifizierung im Detail](../../technical-docs/04-security)
- [Audit & Compliance](../../technical-docs/04-security)



---

# API-Sicherheit

Rate Limiting, CORS, Input Validierung, CSRF-Schutz und Security Headers.

Mehrere Verteidigungslinien für die Web-API.

## Rate Limiting

4-stufiges Rate Limiting über den in ASP.NET Core integrierten Limiter.

<!-- RateLimitingConfiguration.cs -->
<!-- highlight lines: 8, 9, 14, 15, 23, 24, 32, 33 -->
```csharp
public static IServiceCollection AddRateLimitingConfiguration(
    this IServiceCollection services, IConfiguration configuration)
{
    var settings = configuration.GetSection("RateLimiting").Get<RateLimitingSettings>();
    
    services.AddRateLimiter(options =>
    {
        // 1. Global DDoS ceiling (1000 requests / minute)
        options.AddFixedWindowLimiter("Global", opt => {
            opt.PermitLimit = settings.GlobalLimit;
            opt.Window = TimeSpan.FromMinutes(1);
        });

        // 2. Per-IP general abuse protection (200 requests / minute)
        options.AddPolicy("PerIp", context => {
            var clientIp = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
            return RateLimitPartition.GetFixedWindowLimiter(clientIp, _ => new() {
                PermitLimit = settings.PerIpLimit,
                Window = TimeSpan.FromMinutes(1)
            });
        });

        // 3. Login brute-force protection (10 attempts / 5 minutes)
        options.AddPolicy("Login", context => {
            var clientIp = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
            return RateLimitPartition.GetFixedWindowLimiter($"login:{clientIp}", _ => new() {
                PermitLimit = settings.LoginLimit,
                Window = TimeSpan.FromMinutes(5)
            });
        });

        // 4. General per-user ceiling (300 requests / minute, sliding window)
        options.AddPolicy("per-user", context => {
            var userId = GetPartitionKey(context);
            return RateLimitPartition.GetSlidingWindowLimiter($"user:{userId}", _ => new() {
                PermitLimit = settings.PerUserLimit,
                Window = TimeSpan.FromMinutes(1),
                SegmentsPerWindow = 6
            });
        });
        
        // Additional policies: read-api (200/min), mutation-api (30/min),
        // export-heavy (5/min), webhook (500/min), signup (3/hr),
        // phone-otp-send (3/15m), passkey-auth (5/15m), qr-poll (60/min)
    });
    return services;
}
```

| Policy Name | Window Type | Default Limit | Time Window | Partition Key |
| --- | --- | --- | --- | --- |
| Global | Fixed Window | 1,000 req | 1 minute | Per server |
| PerIp | Fixed Window | 200 req | 1 minute | Client IP |
| Login | Fixed Window | 10 req | 5 minutes | Client IP |
| read-api | Sliding Window | 200 req | 1 minute | User ID / IP |
| mutation-api | Sliding Window | 30 req | 1 minute | User ID / IP |
| per-user | Sliding Window | 300 req | 1 minute | User ID / IP |
| export-heavy | Fixed Window | 5 req | 1 minute | User ID / IP |
| webhook | Sliding Window | 500 req | 1 minute | Client IP |
| signup | Fixed Window | 3 req | 1 hour | Client IP |
| phone-otp-send | Fixed Window | 3 req | 15 minutes | Client IP |
| passkey-auth | Fixed Window | 5 req | 15 minutes | Client IP |
| qr-poll | Sliding Window | 60 req | 1 minute | QR Session ID |

## CORS Konfiguration

Eingeschränkt in der Produktion, offen für localhost-Entwicklung.

#### Development

<!-- CORS — Development Configuration -->
```csharp
// Development: Allow any origin for local testing
policy.WithOrigins(
    "http://localhost:3000",    // Next.js dev
    "http://localhost:5173",    // Vite dev
    "http://localhost:4200"     // Angular dev
)
.AllowAnyMethod()
.AllowAnyHeader()
.AllowCredentials()              // Required for cookies/SignalR
.WithExposedHeaders(
    "Content-Disposition",        // File downloads
    "X-Correlation-Id",           // Request tracing
    "X-Total-Count",              // Pagination
    "X-Request-Id"
);
```

#### Production

<!-- CORS — Production Configuration -->
```csharp
// Production: Whitelist specific origins only
var allowedOrigins = configuration
    .GetSection("Cors:AllowedOrigins")
    .Get<string[]>() ?? Array.Empty<string>();

policy.WithOrigins(allowedOrigins)
    .WithMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
    .WithHeaders(
        "Authorization",
        "Content-Type",
        "X-Correlation-Id",
        "X-CSRF-Token",
        "X-Request-Nonce"
    )
    .AllowCredentials()
    .SetPreflightMaxAge(TimeSpan.FromHours(1));
```

## CSRF-Schutz

Bear-Tokens und SameSite-Cookies schützen vor Cross-Site Request Forgery.

<!-- CsrfMiddleware.cs -->
<!-- highlight lines: 19, 20, 32, 33, 34 -->
```csharp
/// <summary>
/// S0.15: Double-submit cookie pattern for CSRF protection.
/// Cookie: XSRF-TOKEN (NOT httpOnly — frontend JS reads it)
/// Header: X-CSRF-Token (frontend sends cookie value as header)
/// Uses CryptographicOperations.FixedTimeEquals for timing-attack safety.
/// </summary>
public class CsrfMiddleware
{
    public async Task InvokeAsync(HttpContext context)
    {
        // Skip safe methods, unauthenticated, SignalR/OIDC/SAML
        if (SafeMethod || !Authenticated || ExcludedPath)
        {
            EnsureCsrfCookie(context);
            await _next(context);
            return;
        }

        var cookieToken = context.Request.Cookies["XSRF-TOKEN"];
        var headerToken = context.Request.Headers["X-CSRF-Token"]
            .FirstOrDefault();

        if (string.IsNullOrEmpty(cookieToken) ||
            string.IsNullOrEmpty(headerToken))
        {
            // 403 CSRF_VALIDATION_FAILED
            return;
        }

        // Constant-time comparison — prevents timing attacks
        if (!CryptographicOperations.FixedTimeEquals(
            Encoding.UTF8.GetBytes(cookieToken),
            Encoding.UTF8.GetBytes(headerToken)))
        {
            // 403 CSRF_TOKEN_MISMATCH
            return;
        }

        await _next(context);
    }
}
```

## Schutz vor Replay-Angriffen

Einmal-Tokens und Zeitstempel verhindern Replays.

<!-- ReplayProtectionMiddleware.cs -->
<!-- highlight lines: 4, 16, 17, 24, 25, 32, 33 -->
```csharp
/// <summary>
/// P6.3: Request replay protection — MANDATORY on all authenticated mutations.
/// Frontend must send X-Request-Timestamp (epoch ms) + X-Request-Nonce (UUID).
/// Missing headers → 400 MISSING_REPLAY_HEADERS (no gradual rollout).
/// SignalR /hubs/ paths are excluded (library can't inject headers).
/// </summary>
public class ReplayProtectionMiddleware
{
    public async Task InvokeAsync(HttpContext context, ICacheService cache)
    {
        // Skip safe methods, /hubs/ paths, unauthenticated
        var timestamp = context.Request.Headers["X-Request-Timestamp"];
        var nonce = context.Request.Headers["X-Request-Nonce"];

        // MANDATORY — reject if missing
        if (string.IsNullOrEmpty(timestamp) || string.IsNullOrEmpty(nonce))
        {
            // 400 MISSING_REPLAY_HEADERS
            return;
        }

        // Validate timestamp freshness (±5 min clock skew)
        var drift = DateTimeOffset.UtcNow - requestTime;
        if (drift > TimeSpan.FromMinutes(5))
        {
            // 400 STALE_REQUEST
            return;
        }

        // Validate nonce uniqueness (cache TTL = 10 min)
        var exists = await cache.GetAsync<string>($"replay-nonce:{nonce}");
        if (exists is not null)
        {
            // 409 REQUEST_REPLAY_DETECTED
            return;
        }

        await cache.SetAsync(cacheKey, "1", TimeSpan.FromMinutes(10));
        await _next(context);
    }
}
```

## Input-Validierung

Strukturierte Validierungsfehler über FluentValidation in der Pipeline.

| Attack Vector | Protection | Implementation |
| --- | --- | --- |
| SQL Injection | Parameterized queries (EF Core) | All queries go through LINQ → SQL — no raw SQL |
| XSS (Cross-Site Scripting) | HTML sanitization + output encoding | EmailHtmlSanitizer strips dangerous tags/attributes |
| Path Traversal | Path normalization + validation | DownloadService blocks ../ sequences |
| File Upload Attacks | Type, size, dimension validation | ImageService + FileService validate all uploads |
| Mass Assignment | DTO binding — no direct entity binding | Only explicitly mapped fields are accepted |
| JSON Injection | System.Text.Json (safe by default) | No Newtonsoft JsonConvert with TypeNameHandling |
| Backend Input Sanitization | InputSanitizationMiddleware | Strips HTML tags from ALL JSON string values on POST/PUT/PATCH/DELETE |
| Header Injection | ASP.NET Core built-in protection | Framework sanitizes response headers |
| Request Smuggling | Kestrel strict parsing | Rejects ambiguous Content-Length/Transfer-Encoding |

<!-- EmailHtmlSanitizer.cs — XSS Prevention -->
```csharp
/// <summary>
/// Sanitizes HTML content in email bodies to prevent XSS.
/// Uses allowlist approach — only safe tags/attributes permitted.
/// </summary>
public static class EmailHtmlSanitizer
{
    private static readonly HashSet<string> AllowedTags = new()
    {
        "p", "br", "b", "i", "u", "strong", "em", "a", "ul", "ol", "li",
        "h1", "h2", "h3", "h4", "h5", "h6", "table", "tr", "td", "th",
        "span", "div", "img"
    };

    private static readonly HashSet<string> AllowedAttributes = new()
    {
        "href", "src", "alt", "class", "style", "target"
    };

    // Strips all tags/attributes not in allowlists
    // Removes: <script>, onclick=, javascript:, data:, etc.
}
```

## Security Headers

A+ Score Standard: nosniff, DENY, CSP.

| Header | Value | Purpose |
| --- | --- | --- |
| Strict-Transport-Security | max-age=31536000; includeSubDomains | Force HTTPS for 1 year |
| X-Content-Type-Options | nosniff | Prevent MIME-type sniffing |
| X-Frame-Options | DENY | Prevent clickjacking |
| X-XSS-Protection | 1; mode=block | Legacy XSS filter |
| Content-Security-Policy | default-src 'self'; script-src 'self' | Restrict resource origins |
| Referrer-Policy | strict-origin-when-cross-origin | Control referrer leakage |
| Permissions-Policy | camera=(), microphone=(), geolocation=() | Disable unused browser features |
| Cache-Control | no-store, no-cache, must-revalidate | Prevent sensitive data caching |

> [!TIP]
> Testen Sie Ihre Header immer über securityheaders.com.

---

## See Also

- [Sicherheitsübersicht](../../technical-docs/04-security)
- [Authentifizierung im Detail](../../technical-docs/04-security)
- [Middleware-Pipeline](../../technical-docs/04-security)



---

# Middleware-Pipeline

11 Middleware-Komponenten in strikter Ausführungsreihenfolge.

Jede Komponente ist für einen spezifischen Sicherheits- oder Kontext-Task zuständig.

## Pipeline-Übersicht

Der Flow verläuft von oben nach unten. Die Reihenfolge ist heilig.

**Full Middleware Pipeline (Order of Execution)**

```mermaid
graph TD
    m1(["1. ForwardedHeaders"])
    %% m1: Real client IP from proxy
    m2["2. GlobalExceptionMiddleware"]
    %% m2: Catches all unhandled exceptions
    m3["3. Security Headers"]
    %% m3: HSTS, CSP, clickjacking prevention
    m4(["4. CorrelationIdMiddleware"])
    %% m4: Request correlation ID
    m5(["5. ObservabilityMiddleware"])
    %% m5: Distributed tracing & metrics
    m6["6. HTTPS Redirection"]
    %% m6: Redirect HTTP to HTTPS
    m7(["7. Response Compression"])
    %% m7: Brotli/Gzip compression
    m8["8. Request Localization"]
    %% m8: Sets culture info from headers
    m9["9. Static Files"]
    %% m9: Serves physical files
    m10["10. CORS"]
    %% m10: Cross-origin validation
    m11["11. Background Jobs Dashboard"]
    %% m11: Dashboard access control
    m12{{"12. Rate Limiter"}}
    %% m12: Request throttling
    m13(["13. Response Caching"])
    %% m13: Caching GET responses
    m14(["14. CacheHeadersMiddleware"])
    %% m14: ETag freshness check (304)
    m15(["15. CookieAuthMiddleware"])
    %% m15: Injects cookie token to header
    m16(["16. Authentication"])
    %% m16: JWT validation
    m17{{"17. CsrfMiddleware"}}
    %% m17: CSRF double-submit token check
    m18(["18. InputSanitizationMiddleware"])
    %% m18: Strips HTML from JSON values
    m19(["19. Authorization"])
    %% m19: Permission & role checks
    m20{{"20. MustChangePasswordMiddleware"}}
    %% m20: Forces change on temporary pass
    m21{{"21. ReplayProtectionMiddleware"}}
    %% m21: Nonce-based replay prevention
    m22(["22. TenantContextValidation"])
    %% m22: Scopes database to current tenant
    m23(["23. FieldProjectionMiddleware"])
    %% m23: Restricts fields by role
    m24(["24. RequestLoggingMiddleware"])
    %% m24: Logs request metadata with user info
    m25(["25. HealthChecks"])
    %% m25: System health check endpoints
    m26(["26. ETagMiddleware"])
    %% m26: ETag wrapping of controller execution
    m27(["27. Controllers"])
    %% m27: Executes business logic
    m28(["28. Prometheus Metrics"])
    %% m28: Prometheus scraping endpoint
    m29(["29. SignalR Hubs"])
    %% m29: Real-time updates transport
    m30(["30. YARP Gateway"])
    %% m30: Microservice reverse proxy
    m1 --> m2
    m2 --> m3
    m3 --> m4
    m4 --> m5
    m5 --> m6
    m6 --> m7
    m7 --> m8
    m8 --> m9
    m9 --> m10
    m10 --> m11
    m11 --> m12
    m12 --> m13
    m13 --> m14
    m14 --> m15
    m15 --> m16
    m16 --> m17
    m17 --> m18
    m18 --> m19
    m19 --> m20
    m20 --> m21
    m21 --> m22
    m22 --> m23
    m23 --> m24
    m24 --> m25
    m25 --> m26
    m26 --> m27
    m27 --> m28
    m28 --> m29
    m29 --> m30
```

## 1. Global Exception Handler

Fängt ungehandelte Ausnahmen ab und gibt standardisiertes JSON zurück.

<!-- GlobalExceptionMiddleware.cs -->
<!-- highlight lines: 3, 4, 14, 23, 32, 37, 42, 43 -->
```csharp
/// <summary>
/// Top-level exception handler. Catches ALL unhandled exceptions
/// and returns a structured error response instead of exposing stack traces.
/// Must be FIRST in the pipeline to catch errors from all middleware.
/// </summary>
public class GlobalExceptionMiddleware
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (ValidationException ex)
        {
            context.Response.StatusCode = 400;
            await context.Response.WriteAsJsonAsync(new
            {
                type = "ValidationError",
                errors = ex.Errors.Select(e => new { e.PropertyName, e.ErrorMessage })
            });
        }
        catch (UnauthorizedAccessException)
        {
            context.Response.StatusCode = 401;
            await context.Response.WriteAsJsonAsync(new
            {
                type = "Unauthorized",
                message = "Authentication required"
            });
        }
        catch (ForbiddenAccessException ex)
        {
            context.Response.StatusCode = 403;
            await context.Response.WriteAsJsonAsync(new { type = "Forbidden", ex.Message });
        }
        catch (NotFoundException ex)
        {
            context.Response.StatusCode = 404;
            await context.Response.WriteAsJsonAsync(new { type = "NotFound", ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unhandled exception for {Path}", context.Request.Path);
            context.Response.StatusCode = 500;
            await context.Response.WriteAsJsonAsync(new
            {
                type = "InternalError",
                message = _env.IsDevelopment() ? ex.Message : "An error occurred",
                traceId = Activity.Current?.Id ?? context.TraceIdentifier
            });
        }
    }
}
```

## 2. Correlation ID

Für Distributed Tracing und Logs.

<!-- CorrelationIdMiddleware.cs -->
<!-- highlight lines: 15, 16, 18, 19, 21, 22, 23 -->
```csharp
/// <summary>
/// Assigns a unique correlation ID to every request for distributed tracing.
/// If the client sends X-Correlation-Id, it is reused; otherwise generated.
/// The correlation ID is:
///   1. Added to the response header
///   2. Stored in HttpContext.Items
///   3. Added to the logging scope (appears in all log entries)
/// </summary>
public class CorrelationIdMiddleware
{
    private const string HeaderName = "X-Correlation-Id";

    public async Task InvokeAsync(HttpContext context)
    {
        var correlationId = context.Request.Headers[HeaderName].FirstOrDefault()
            ?? Guid.NewGuid().ToString();

        context.Items["CorrelationId"] = correlationId;
        context.Response.Headers[HeaderName] = correlationId;

        using (_logger.BeginScope(new Dictionary<string, object>
        {
            ["CorrelationId"] = correlationId
        }))
        {
            await _next(context);
        }
    }
}
```

## 3. Request Logging

Protokolliert Metadaten; maskiert sensible Routen (wie /login).

<!-- RequestLoggingMiddleware.cs -->
<!-- highlight lines: 10, 25, 26, 27, 31, 32, 33, 34 -->
```csharp
/// <summary>
/// Logs every HTTP request with structured data:
/// Method, Path, StatusCode, Duration, UserId, TenantId, IP, UserAgent.
/// Also creates audit log entries for state-changing requests.
/// </summary>
public class RequestLoggingMiddleware
{
    public async Task InvokeAsync(HttpContext context, IAuditService auditService)
    {
        var stopwatch = Stopwatch.StartNew();
        var originalBody = context.Response.Body;

        try
        {
            await _next(context);
        }
        finally
        {
            stopwatch.Stop();
            var statusCode = context.Response.StatusCode;
            var method = context.Request.Method;
            var path = context.Request.Path;
            var userId = context.User.FindFirst("sub")?.Value;
            var tenantId = context.User.FindFirst("tenant_id")?.Value;

            _logger.LogInformation(
                "{Method} {Path} → {StatusCode} ({Duration}ms) | User:{UserId} Tenant:{TenantId} IP:{IP}",
                method, path, statusCode, stopwatch.ElapsedMilliseconds,
                userId, tenantId, context.Connection.RemoteIpAddress);

            // Create audit entry for non-GET requests
            if (method != "GET" && userId != null)
            {
                await auditService.LogAsync(new AuditEntry
                {
                    Action = $"{method} {path}",
                    UserId = userId,
                    TenantId = tenantId,
                    StatusCode = statusCode,
                    Duration = stopwatch.ElapsedMilliseconds,
                    IpAddress = context.Connection.RemoteIpAddress?.ToString(),
                    UserAgent = context.Request.Headers.UserAgent.ToString()
                });
            }
        }
    }
}
```

## 4. Cookie-to-Bearer Conversion

Projiziert HttpOnly Cookies in den Authorization-Header für das Frontend.

<!-- CookieAuthMiddleware.cs -->
<!-- highlight lines: 14, 15, 17, 18, 20 -->
```csharp
/// <summary>
/// Fallback authentication middleware that reads JWT from HttpOnly cookie
/// when the Authorization header is missing.
/// This supports browser-based flows where cookies are more secure than
/// storing tokens in localStorage.
/// </summary>
public class CookieAuthMiddleware
{
    private const string CookieName = "scripe-auth";

    public async Task InvokeAsync(HttpContext context)
    {
        // Only activate if no Authorization header present
        if (!context.Request.Headers.ContainsKey("Authorization"))
        {
            var token = context.Request.Cookies[CookieName];
            if (!string.IsNullOrEmpty(token))
            {
                // Set Authorization header from cookie
                context.Request.Headers.Authorization = $"Bearer {token}";
            }
        }
        await _next(context);
    }
}
```

## 5. Tenant Context

Extrahiert die tenant_id für IDataScopeService.

> [!NOTE]
> MUSS nach Auth und vor jedem DB-Zugriff ausgeführt werden.

## 7. Field Projection

Löscht aus der Antwort jene Felder, für die der User keine Berechtigung hat.

<!-- FieldProjectionMiddleware.cs -->
<!-- highlight lines: 21, 22, 23, 24, 25 -->
```csharp
/// <summary>
/// Filters response JSON to only include fields the user's role permits.
/// Uses RestrictedFields from role configuration.
/// Runs AFTER the controller has produced the response.
/// </summary>
public class FieldProjectionMiddleware
{
    public async Task InvokeAsync(HttpContext context)
    {
        // Capture the response body
        var originalBodyStream = context.Response.Body;
        using var memoryStream = new MemoryStream();
        context.Response.Body = memoryStream;

        await _next(context);

        // Read the response
        memoryStream.Seek(0, SeekOrigin.Begin);
        var responseBody = await new StreamReader(memoryStream).ReadToEndAsync();

        // Apply field filtering if restricted fields are set
        if (context.Items.TryGetValue("RestrictedFields", out var fields)
            && fields is HashSet<string> restrictedFields)
        {
            responseBody = FilterJsonFields(responseBody, restrictedFields);
        }

        // Write filtered response
        var bytes = Encoding.UTF8.GetBytes(responseBody);
        await originalBodyStream.WriteAsync(bytes);
    }
}
```

## 6. Cache Headers

Setzt No-Cache für APIs und Max-Age für statische Dateien.

<!-- CacheHeadersMiddleware.cs -->
<!-- highlight lines: 13, 14, 17, 21, 22, 23, 24 -->
```csharp
/// <summary>
/// Implements conditional caching with ETag support:
/// 1. Computes ETag (MD5 hash of response body)
/// 2. Handles If-None-Match → returns 304 Not Modified
/// 3. Sets Cache-Control headers based on endpoint configuration
/// </summary>
public class CacheHeadersMiddleware
{
    public async Task InvokeAsync(HttpContext context)
    {
        await _next(context);

        if (context.Request.Method == "GET" &&
            context.Response.StatusCode == 200)
        {
            // Compute ETag from response body
            var etag = ComputeETag(context.Response);
            context.Response.Headers.ETag = etag;

            // Check If-None-Match from client
            var clientETag = context.Request.Headers.IfNoneMatch.FirstOrDefault();
            if (clientETag == etag)
            {
                context.Response.StatusCode = 304; // Not Modified
                context.Response.ContentLength = 0;
                return;
            }
        }
    }
}
```

## Observability Middleware

OpenTelemetry und Prometheus /metrics-Endpunkt.

<!-- ObservabilityMiddleware.cs -->
<!-- highlight lines: 9, 10, 12, 13, 20, 21, 36, 37 -->
```csharp
/// <summary>
/// Enriches distributed traces and metrics for monitoring:
/// 1. Adds custom tags to Activity (OpenTelemetry span)
/// 2. Records request duration histogram
/// 3. Increments request counter by status code
/// </summary>
public class ObservabilityMiddleware
{
    private static readonly Histogram<double> RequestDuration =
        Meters.Default.CreateHistogram<double>("http.request.duration", "ms");

    private static readonly Counter<long> RequestCount =
        Meters.Default.CreateCounter<long>("http.request.count");

    public async Task InvokeAsync(HttpContext context)
    {
        var stopwatch = Stopwatch.StartNew();
        var activity = Activity.Current;

        activity?.SetTag("tenant.id", context.User.FindFirst("tenant_id")?.Value);
        activity?.SetTag("user.id", context.User.FindFirst("sub")?.Value);

        try
        {
            await _next(context);
        }
        finally
        {
            stopwatch.Stop();
            var tags = new TagList
            {
                { "http.method", context.Request.Method },
                { "http.status_code", context.Response.StatusCode },
                { "http.route", context.GetEndpoint()?.DisplayName }
            };

            RequestDuration.Record(stopwatch.Elapsed.TotalMilliseconds, tags);
            RequestCount.Add(1, tags);
        }
    }
}
```

## Registrierungsreihenfolge

Wird in Program.cs definiert.

<!-- Program.cs — Middleware Pipeline Registration -->
<!-- highlight lines: 4, 5, 14, 18, 19, 23, 24, 26, 27 -->
```csharp
var app = builder.Build();

// ─── Middleware Pipeline (ORDER MATTERS!) ───────────────
app.UseForwardedHeadersConfiguration();                // 1. Forwarded headers
app.UseMiddleware<GlobalExceptionMiddleware>();        // 2. Catch all errors
app.UseSecurityConfiguration(configuration);           // 3. Security headers (HSTS, etc.)
app.UseCorrelationId();                                // 4. Request tracing
app.UseObservabilityMiddleware();                      // 5. OpenTelemetry metrics/traces
app.UseResponseCompression();                          // 6. Response compression
app.UseRequestLocalization(locOptions);                // 7. Request localization
app.UseStaticFiles(staticFileOptions);                 // 8. Physical files host
app.UseCorsConfiguration(app.Environment);             // 9. CORS
app.UseBackgroundJobsConfiguration(configuration);      // 10. Hangfire/Quartz dashboard
app.UseRateLimitingConfiguration(configuration);       // 11. Rate limiting
app.UseResponseCaching();                              // 12. Response caching
app.UseMiddleware<CacheHeadersMiddleware>();           // 13. Cache headers
app.UseCookieAuth();                                   // 14. Cookie auth fallback
app.UseAuthentication();                               // 15. JWT authentication
app.UseCsrfProtection();                               // 16. CSRF validation
app.UseInputSanitization();                            // 17. HTML tag striping
app.UseAuthorization();                                // 18. RBAC validation
app.UseMiddleware<MustChangePasswordMiddleware>();     // 19. Force pass change
app.UseReplayProtection();                             // 20. Request replay protection
app.UseTenantContextValidation();                      // 21. Tenant context check
app.UseMiddleware<FieldProjectionMiddleware>();        // 22. Field-level security
app.UseRequestLogging();                               // 23. Request logging (after auth)
app.MapHealthCheckEndpoints();                         // 24. Health checks
app.UseMiddleware<ETagMiddleware>();                   // 25. ETag generation
app.MapControllers();                                  // 26. REST controllers
app.MapPrometheusScrapingEndpoint("/metrics");         // 27. Prometheus metrics
app.MapSignalRHubs();                                  // 28. SignalR hubs
app.UseGatewayConfiguration(configuration);            // 29. YARP Gateway proxy
app.Run();
```

> [!WARNING]
> Ändern Sie diese Reihenfolge niemals leichtfertig.

## Middleware Zusammenfassung

| # | Middleware | Purpose | Short-Circuits? | Scope |
| --- | --- | --- | --- | --- |
| 1 | ForwardedHeaders | Reads client IP from reverse proxy headers | No | All requests |
| 2 | GlobalExceptionMiddleware | Structured error responses | On exception | All requests |
| 3 | Security Headers | HSTS, CSP, clickjacking prevention | No | All requests |
| 4 | CorrelationIdMiddleware | Distributed tracing via X-Correlation-Id | No | All requests |
| 5 | ObservabilityMiddleware | Metrics + OpenTelemetry enrichment | No | All requests |
| 6 | HTTPS Redirection | Forces HTTP to HTTPS redirection | On redirect | Production only |
| 7 | Response Compression | Brotli + Gzip compression | No | All requests |
| 8 | Request Localization | Sets culture info from Accept-Language | No | All requests |
| 9 | Static Files | Serves physical files from /api/files | On file match | Matching paths |
| 10 | CORS | Cross-origin request validation | On invalid origin | Cross-origin |
| 11 | Background Jobs Dashboard | Dashboard UI endpoint access control | On endpoint match | Dashboard path |
| 12 | Rate Limiter | Request throttling | On rate limit exceeded (429) | Configurable |
| 13 | Response Caching | GET query response caching | On cache hit | GET requests |
| 14 | CacheHeadersMiddleware | ETag conditional 304 checks | On cache hit (304) | GET requests |
| 15 | CookieAuthMiddleware | Cookie-to-Bearer fallback token injection | No | Without Auth header |
| 16 | Authentication | JWT token signature validation | No (sets User) | All requests |
| 17 | CsrfMiddleware | Double-submit cookie CSRF validation | On invalid token (403) | Mutations |
| 18 | InputSanitizationMiddleware | Strips HTML tags from JSON string properties | No | POST/PUT/PATCH/DELETE |
| 19 | Authorization | Permission/role checks | On denied (403) | Attributed endpoints |
| 20 | MustChangePasswordMiddleware | Blocks standard requests if mcp claim set | On restriction (403) | Needs password change |
| 21 | ReplayProtectionMiddleware | Nonce-based replay prevention | On duplicate nonce (409) | Mutations with nonce |
| 22 | TenantContextValidation | Scopes database context to current tenant ID | On invalid context (403) | Tenant-scoped |
| 23 | FieldProjectionMiddleware | Filters response fields by role permissions | No | GET responses |
| 24 | RequestLoggingMiddleware | Logs request metadata + audits (after auth) | No | All requests |
| 25 | HealthChecks | System health check endpoints | On match | Matching paths |
| 26 | ETagMiddleware | Computes and sets ETag headers | No | GET requests |
| 27 | Controllers | Executes endpoint business logic | Yes | Endpoint match |
| 28 | Prometheus Metrics | Exposes metrics for scraping | On match | Metrics path |
| 29 | SignalR Hubs | Real-time updates websocket hubs | On match | Hub paths |
| 30 | YARP Gateway | Microservice reverse proxy | On match | Gateway mode only |

---

## See Also

- [API-Sicherheit](../../technical-docs/04-security)
- [Backend-Architektur](../../technical-docs/02-architecture)
- [Authentifizierung im Detail](../../technical-docs/04-security)



---

# Audit & Compliance

Interceptors, Entity-Tracking, SignalR-Streaming und Export.

Ein lückenloses Protokoll jeder Datenänderung und API-Anfrage.

## Audit-Architektur

Drei Schichten: Interceptors, AstraFlow mediator-Behavior, Middleware.

**Audit Log Pipeline**

```mermaid
graph LR
    req(["HTTP Request"])
    logging(["RequestLoggingMiddleware"])
    %% logging: Logs method, path, duration, user
    interceptor{{"AuditableEntityInterceptor"}}
    %% interceptor: Captures entity changes (before/after)
    service(["IAuditService"])
    db(["AuditLog Table"])
    hub(["AuditHub (SignalR)"])
    %% hub: Real-time streaming to dashboard
    req --> logging
    logging --> service
    interceptor --> service
    service -->|"persist"| db
    service -->|"broadcast"| hub
```

## AuditLog Entitäts-Struktur

<!-- AuditLog Entity — Database Schema -->
```csharp
/// <summary>
/// Represents a single audit log entry in the database.
/// Captures WHO did WHAT to WHICH entity, WHEN, and from WHERE.
/// </summary>
public class AuditLog : Entity<Guid>
{
    public string UserId { get; set; }        // Who performed the action
    public string? UserName { get; set; }      // Display name
    public string Action { get; set; }         // CRUD operation type
    public string EntityName { get; set; }     // Entity type (Admin, User, etc.)
    public string? EntityId { get; set; }      // ID of affected entity
    public string? OldValues { get; set; }     // JSON: values before change
    public string? NewValues { get; set; }     // JSON: values after change
    public string? AffectedColumns { get; set; } // JSON: list of changed columns
    public string? IpAddress { get; set; }     // Client IP
    public string? UserAgent { get; set; }     // Browser/client info
    public DateTime Timestamp { get; set; }    // UTC timestamp
    public Guid? TenantId { get; set; }        // Tenant scope
    public string? CorrelationId { get; set; } // Request correlation ID
    public int? StatusCode { get; set; }       // HTTP status code
    public long? Duration { get; set; }        // Request duration (ms)
    public string? RequestPath { get; set; }   // API endpoint path
    public string? RequestMethod { get; set; } // HTTP method
}
```

| Field | Type | Indexed | Purpose |
| --- | --- | --- | --- |
| UserId | string | ✅ | Quick lookup by user |
| Action | string | ✅ | Filter by CRUD type |
| EntityName | string | ✅ | Filter by entity type |
| Timestamp | DateTime | ✅ | Date range queries |
| TenantId | Guid? | ✅ | Tenant isolation |
| CorrelationId | string? | ✅ | Distributed tracing |
| OldValues | string? (JSON) | — | Change tracking |
| NewValues | string? (JSON) | — | Change tracking |

## Entity Change Interceptor

Fängt Added, Modified, Deleted ab und serialisiert sie als JSON.

<!-- AuditableEntityInterceptor — Change Tracking -->
<!-- highlight lines: 13, 17, 18, 19, 20, 33, 34, 35, 36, 37, 38 -->
```csharp
/// <summary>
/// EF Core interceptor that captures entity changes before SaveChanges.
/// For each Modified or Deleted entity, records old/new values.
/// </summary>
public class AuditableEntityInterceptor : SaveChangesInterceptor
{
    public override ValueTask<InterceptionResult<int>> SavingChangesAsync(
        DbContextEventData eventData, InterceptionResult<int> result, CancellationToken ct)
    {
        var context = eventData.Context!;
        var auditEntries = new List<AuditEntry>();

        foreach (var entry in context.ChangeTracker.Entries<AuditableEntity>())
        {
            if (entry.State == EntityState.Unchanged) continue;

            var auditEntry = new AuditEntry
            {
                EntityName = entry.Entity.GetType().Name,
                EntityId = entry.Property("Id").CurrentValue?.ToString(),
                Action = entry.State.ToString(), // Added, Modified, Deleted
                UserId = _currentUser.GetUserId(),
                Timestamp = DateTime.UtcNow,
            };

            foreach (var property in entry.Properties)
            {
                if (entry.State == EntityState.Added)
                {
                    auditEntry.NewValues
                        = property.CurrentValue;
                }
                else if (entry.State == EntityState.Modified && property.IsModified)
                {
                    auditEntry.OldValues
                        = property.OriginalValue;
                    auditEntry.NewValues
                        = property.CurrentValue;
                    auditEntry.AffectedColumns.Add(property.Metadata.Name);
                }
                else if (entry.State == EntityState.Deleted)
                {
                    auditEntry.OldValues
                        = property.OriginalValue;
                }
            }

            auditEntries.Add(auditEntry);
        }

        // Save audit entries via IAuditService
        _auditService.EnqueueAsync(auditEntries);

        return base.SavingChangesAsync(eventData, result, ct);
    }
}
```

## Echtzeit SignalR-Streaming

Verbindungen zu AuditHub ermöglichen Live-Dashboards.

#### AuditHub (Backend)

<!-- AuditHub.cs — SignalR Hub -->
```csharp
/// <summary>
/// SignalR hub for real-time audit log streaming.
/// Clients join tenant-specific groups for scoped updates.
/// </summary>
[Authorize]
public class AuditHub : Hub
{
    public override async Task OnConnectedAsync()
    {
        var tenantId = Context.User?.FindFirst("tenant_id")?.Value;
        if (tenantId != null)
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, tenantId);
        }
        await base.OnConnectedAsync();
    }
}

// In IAuditService — broadcast after persisting
public async Task LogAsync(AuditEntry entry)
{
    await _dbContext.AuditLogs.AddAsync(entry.ToAuditLog());
    await _dbContext.SaveChangesAsync();

    // Broadcast to tenant group in real-time
    await _hubContext.Clients
        .Group(entry.TenantId.ToString())
        .SendAsync("AuditLogCreated", entry.ToDto());
}
```

#### Frontend Listener

<!-- useAuditStream.ts — Frontend Hook -->
```typescript
// Frontend hook for real-time audit log streaming
export function useAuditStream() {
  const [logs, setLogs] = useState<AuditLogDto[]>([]);
  const connection = useSignalR(); // From SignalRProvider

  useEffect(() => {
    connection?.on("AuditLogCreated", (log: AuditLogDto) => {
      setLogs(prev => [log, ...prev].slice(0, 100)); // Keep latest 100
    });

    return () => connection?.off("AuditLogCreated");
  }, [connection]);

  return logs;
}
```

## Exportfunktionen

Unterstützt CSV, Excel und PDF gefiltert nach Mandant.

| Export Format | Service | Features |
| --- | --- | --- |
| CSV | CsvExportService | Lightweight, spreadsheet-compatible, UTF-8 BOM for Excel |
| Excel (.xlsx) | ExcelExportService | Formatted headers, auto-width columns, color-coded rows |
| PDF | PdfExportService | Branded header, summary stats, pagination, A4 landscape |

<!-- ExportService — Common Interface -->
```csharp
public interface IExportService
{
    Task<byte[]> ExportAsync<T>(
        IEnumerable<T> data,
        ExportOptions options,
        CancellationToken ct = default);
}

public class ExportOptions
{
    public string Title { get; set; } = "Export";
    public string[] Columns { get; set; } = Array.Empty<string>();
    public string DateFormat { get; set; } = "yyyy-MM-dd HH:mm:ss";
    public bool IncludeHeaders { get; set; } = true;
    public string? WatermarkText { get; set; }     // PDF only
    public string? BrandingLogoPath { get; set; }   // PDF only
}
```

## Abfrage- & Export-API

Vollständige Such- und Filter-API für Audit-Einträge.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/audit` | Audit-Logs durchsuchen. | Admin + audit.view | -- |
| `GET` | `/api/v1/audit/export?format=csv` | Audit-Logs als CSV exportieren. | Admin + audit.export | -- |
| `GET` | `/api/v1/audit/export?format=excel` | Als Excel-Tabelle exportieren. | Admin + audit.export | -- |
| `GET` | `/api/v1/audit/export?format=pdf` | Als PDF-Dokument exportieren. | Admin + audit.export | -- |

<!-- Search Audit Logs — Query Parameters -->
```json
GET /api/v1/audit?
  userId=a1b2c3d4...
  &action=Modified
  &entityName=Admin
  &from=2026-01-01T00:00:00Z
  &to=2026-02-20T23:59:59Z
  &search=password
  &page=1
  &pageSize=25
  &sortBy=timestamp
  &sortDirection=desc
```

## Compliance-Funktionen

### 📝 Lückenlose Nachverfolgbarkeit



### 🔒 Unveränderliche Logs



### 🏢 Mandantenbezogen (Tenant Scoped)



### 📊 Aufbewahrungsrichtlinie



### 🔍 Durchsuchbar



### 📡 In Echtzeit



---

## See Also

- [Sicherheitsübersicht](../../technical-docs/04-security)
- [Middleware-Pipeline](../../technical-docs/04-security)
- [Datenschutz (Data Protection)](../../technical-docs/04-security)



---

# Single Sign-On (SSO)

OIDC-Authentifizierung, externe Identitätsverknüpfung und OAuth-Apps.

Das SCRIPE-System unterstützt die Authentifizierung über externe Anbieter basierend auf dem OIDC-Protokoll und die Bereitstellung von Anmeldeinformationen über OAuth-Anwendungen. Das System ist auf Mandantenfähigkeit ausgelegt, mit starkem Fokus auf PKCE-Sicherheit.

## How SSO Works

SCRIPE uses the Authorization Code Flow with PKCE (Proof Key for Code Exchange) for SSO. This is the most secure OAuth2 flow, recommended by the OAuth 2.1 specification for all client types.

### Step 1: 1. Provider Discovery

The login page fetches available SSO providers via GET /auth/oidc/providers/admin. Only enabled providers for the current login context (admin/user) are returned.

### Step 2: 2. PKCE Challenge

When the user clicks an SSO button, the frontend calls POST /auth/oidc/challenge. The backend generates a code_verifier, computes the code_challenge (SHA-256), and returns the authorization URL.

### Step 3: 3. IdP Redirect

The frontend stores PKCE state (code_verifier, state, providerId) in sessionStorage, then redirects the user to the external IdP's authorization endpoint.

### Step 4: 4. User Authentication

The user authenticates at the external IdP (Azure AD, Google, Okta, etc.) and grants consent for the requested scopes.

### Step 5: 5. Callback & Token Exchange

The IdP redirects to /sso/callback with an authorization code. The frontend retrieves PKCE state from sessionStorage, validates the state parameter, and calls POST /auth/oidc/callback. The backend exchanges the code for tokens using the code_verifier.

## PKCE Security Model

PKCE prevents authorization code interception attacks by ensuring that only the client that initiated the flow can exchange the code. The code_verifier is never sent over the network — only its SHA-256 hash (code_challenge) is sent during the challenge step.

| Component | Purpose |
| --- | --- |
| code_verifier | Cryptographically random string stored in sessionStorage |
| code_challenge | SHA-256 hash of the code_verifier sent to the IdP |
| state | CSRF protection — verified on callback |
| Authorization Code | One-time code from IdP, exchanged server-side |

## Identity Provider Entity

The IdentityProvider entity stores all OIDC configuration for an external IdP. Each provider is optionally scoped to a tenant (TenantId = null means system-wide).

| Field | Type | Description |
| --- | --- | --- |
| Name | string(100) | Human-readable provider name (e.g., 'Corporate Azure AD') |
| Slug | string(50) | URL-safe identifier, unique per tenant |
| Protocol | string(30) | Authentication protocol: oidc, oauth2, saml (future) |
| TenantId | Guid? | Null = system-wide; set = tenant-specific provider |
| Authority | string(500) | OIDC issuer URL for discovery document |
| ClientId | string(200) | OAuth2 client_id registered with the provider |
| ClientSecretEncrypted | string(500) | AES-encrypted secret, never returned to frontend |
| Scopes | string(1000) | OAuth2 scopes (default: openid profile email) |
| ClaimMappingJson | string(2000) | JSON mapping external claims to SCRIPE claims |
| EnabledForAdmins | bool | Show on admin login page |
| EnabledForUsers | bool | Show on user login page |
| ButtonColor | string(50) | CSS color for branded login button |
| ButtonLabel | string(200) | Custom button text |
| DisplayOrder | int | Sort order on the login page |

## Verknüpfung und Identitätsverarbeitung

Before SSO login works, a SCRIPE admin/user must link their account to the external identity. This creates an ExternalLogin record mapping the provider's subject ID to the SCRIPE account.

1. Admin signs in with username/password
2. Navigates to Profile → Security → External Logins
3. Clicks 'Link External Account' for the desired provider
4. Completes OIDC authentication with the external IdP
5. SCRIPE creates an ExternalLogin record linking the provider identity to the admin
6. From now on, the admin can sign in using the SSO button on the login page

## OAuth Applications

OAuth Applications are third-party apps that authenticate against SCRIPE as an OIDC server. Each app gets a Client ID and Client Secret, with configurable redirect URIs, scopes, and PKCE enforcement.

| Field | Description |
| --- | --- |
| Application Name | Display name for the third-party app |
| Client ID | Auto-generated unique identifier |
| Client Secret | Auto-generated secret (shown only once on creation) |
| Client Type | Confidential (server-side) or Public (SPA/mobile) |
| Redirect URIs | Allowed callback URLs |
| Allowed Scopes | openid, profile, email, roles (configurable) |
| PKCE Required | Enforce Proof Key for Code Exchange |

## Claim Mapping

When an external IdP uses non-standard claim names, the ClaimMappingJson field maps them to SCRIPE's expected claims. If null, standard OIDC claim names (sub, email, name) are used.

```json
{
  "sub": "oid",
  "email": "preferred_username",
  "name": "display_name",
  "given_name": "first_name",
  "family_name": "last_name"
}
```

## Tenant Scoping

Identity Providers are tenant-scoped via the TenantId column. Providers with null TenantId are system-wide (available to all tenants). The backend automatically filters providers by the current admin's tenant context.

> [!NOTE]
> Host admins can manage any tenant's SSO providers by using the 'Enter Tenant World' feature from the Tenants page. This scopes all API calls to the target tenant without needing to log in as that tenant's admin.

## API Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/oidc/providers/admin` | [List SSO providers for admin login] | Public | -- |
| `GET` | `/api/v1/auth/oidc/providers/user` | [List SSO providers for user login] | Public | -- |
| `POST` | `/api/v1/auth/oidc/challenge` | [Generate PKCE authorization URL] | Public | -- |
| `POST` | `/api/v1/auth/oidc/callback` | [Exchange auth code for linked account] | Public | -- |
| `GET` | `/api/v1/IdentityProviders` | [List identity providers (CRUD)] | Required | `identity_providers.view` |
| `POST` | `/api/v1/IdentityProviders` | [Create identity provider] | Required | `identity_providers.create` |
| `PUT` | `/api/v1/IdentityProviders/{id}` | [Update identity provider] | Required | `identity_providers.update` |
| `DELETE` | `/api/v1/IdentityProviders/{id}` | [Delete identity provider] | Required | `identity_providers.delete` |
| `POST` | `/api/v1/IdentityProviders/{id}/test` | [Test OIDC connection] | Required | `identity_providers.update` |
| `GET` | `/api/v1/OAuthApplications` | [List OAuth applications (CRUD)] | Required | `oauth_apps.view` |
| `POST` | `/api/v1/OAuthApplications` | [Create OAuth application] | Required | `oauth_apps.create` |
| `POST` | `/api/v1/OAuthApplications/{id}/regenerate-secret` | [Regenerate client secret] | Required | `oauth_apps.update` |

---

## See Also

- [Authentifizierung im Detail](../../technical-docs/04-security)
- [API-Sicherheit](../../technical-docs/04-security)
- [SSO & OAuth Server (Keycloak-Alternative)](../../technical-docs/03-features)



---

# API-Referenz

Vollständige REST-API-Dokumentation mit Authentifizierung und Beispielen.

Die SCRIPE API ist eine RESTful JSON API, gesichert durch JWT Bearer-Tokens.

## Basis-Informationen

| Property | Value |
| --- | --- |
| Base URL | https://localhost:5001/api/v1 |
| API Versioning | URL path versioning (/api/v1/) |
| Content Type | application/json |
| Authentication | Bearer JWT token in Authorization header |
| Rate Limiting | 100 requests/minute per IP |
| Swagger UI | https://localhost:5001/swagger |

## Authentifizierungs-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/auth/login` | [Authenticate user with email/password] | None | -- |
| `POST` | `/auth/refresh` | [Refresh access token using refresh token] | Refresh Token | -- |
| `POST` | `/auth/logout` | [Invalidate refresh token and end session] | Bearer | -- |
| `POST` | `/auth/verify-2fa` | [Verify two-factor authentication OTP] | Partial | -- |
| `POST` | `/auth/forgot-password` | [Send password reset email] | None | -- |
| `POST` | `/auth/reset-password` | [Reset password with token] | None | -- |
| `GET` | `/auth/me` | [Get current authenticated user] | Bearer | -- |

## Admin-Verwaltungs-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/admin` | [List admins with pagination/search] | admin.read | -- |
| `POST` | `/admin` | [Create a new admin user] | admin.create | -- |
| `GET` | `/admin/{id}` | [Get admin by ID with roles] | admin.read | -- |
| `PUT` | `/admin/{id}` | [Update admin details] | admin.update | -- |
| `DELETE` | `/admin/{id}` | [Soft-delete admin] | admin.delete | -- |
| `PUT` | `/admin/{id}/block` | [Block/unblock admin account] | admin.block | -- |
| `POST` | `/admin/{id}/impersonate` | [Impersonate admin user] | admin.impersonate | -- |

## Benutzer-Verwaltungs-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/users` | [List users (tenant-scoped)] | users.read | -- |
| `POST` | `/users` | [Create user] | users.create | -- |
| `GET` | `/users/{id}` | [Get user details] | users.read | -- |
| `PUT` | `/users/{id}` | [Update user] | users.update | -- |
| `DELETE` | `/users/{id}` | [Soft-delete user] | users.delete | -- |
| `PUT` | `/users/{id}/block` | [Block/unblock user] | users.block | -- |
| `PUT` | `/users/{id}/avatar` | [Upload user avatar] | users.update | -- |

## Rollen- & Berechtigungs-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/roles` | [List roles (tenant-scoped)] | roles.read | -- |
| `POST` | `/roles` | [Create custom role] | roles.create | -- |
| `GET` | `/roles/{id}` | [Get role with permissions] | roles.read | -- |
| `PUT` | `/roles/{id}` | [Update role] | roles.update | -- |
| `PUT` | `/roles/{id}/permissions` | [Assign permissions to role] | roles.assign | -- |
| `DELETE` | `/roles/{id}` | [Delete role] | roles.delete | -- |

## Mandanten-Verwaltungs-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/tenants` | [List tenants] | tenants.read | -- |
| `POST` | `/tenants` | [Create tenant] | tenants.create | -- |
| `GET` | `/tenants/{id}` | [Get tenant details + settings] | tenants.read | -- |
| `PUT` | `/tenants/{id}` | [Update tenant] | tenants.update | -- |
| `PUT` | `/tenants/{id}/logo` | [Upload tenant logo] | tenants.update | -- |
| `PUT` | `/tenants/{id}/settings` | [Update tenant settings] | tenants.settings | -- |

## Weitere Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/dashboard/stats` | [Dashboard KPI statistics] | dashboard.stats | -- |
| `GET` | `/dashboard/charts` | [Chart data (users over time)] | dashboard.charts | -- |
| `GET` | `/audit` | [Search audit logs] | audit.read | -- |
| `GET` | `/audit/export` | [Export audit logs (CSV/PDF)] | audit.export | -- |
| `GET` | `/menus` | [Get menu tree] | menus.read | -- |
| `POST` | `/menus` | [Create menu item] | menus.create | -- |
| `PUT` | `/menus/reorder` | [Reorder menu items] | menus.reorder | -- |
| `GET` | `/notifications` | [List notifications] | Bearer | -- |
| `PUT` | `/notifications/{id}/read` | [Mark notification read] | Bearer | -- |
| `GET` | `/recycle-bin` | [List soft-deleted items] | recycleBin.read | -- |
| `PUT` | `/recycle-bin/{id}/restore` | [Restore deleted item] | recycleBin.restore | -- |
| `GET` | `/health` | [Health check (liveness)] | None | -- |

## Antwort-Format

#### Success Response

```json
{
  "isSuccess": true,
  "data": {
    "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
    "name": "John Doe",
    "email": "john@example.com"
  },
  "message": "Operation completed successfully",
  "statusCode": 200
}
```

#### Error Response

```json
{
  "isSuccess": false,
  "data": null,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Email is already taken" },
    { "field": "password", "message": "Must be at least 8 characters" }
  ],
  "statusCode": 400
}
```

#### Paginated Response

```json
{
  "isSuccess": true,
  "data": {
    "items": [...],
    "totalCount": 250,
    "pageNumber": 1,
    "pageSize": 10,
    "totalPages": 25,
    "hasPreviousPage": false,
    "hasNextPage": true
  },
  "statusCode": 200
}
```

> [!TIP]
> Interaktive API-Dokumentation ist unter /swagger verfügbar.

---

## See Also

- [Authentifizierung](../../technical-docs/03-features)
- [Datenfluss](../../technical-docs/02-architecture)



---

# Authentifizierungs-API (Admin)

Admin-Login, Refresh, Logout, 2FA und Profilverwaltung.

Alle Endpunkte für das Admin-Dashboard nutzen den /api/v1/auth Pfad.

## Basis-Konfiguration

| Setting | Value | Description |
| --- | --- | --- |
| Base URL | /api/v1/auth | All admin auth endpoints |
| Auth Required | Partial | Login/Refresh are public; others require Bearer token |
| Rate Limit | auth policy (10 req / 5 min) | Applied to login and refresh |
| Content-Type | application/json | All request/response bodies |

## Login

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/login` | Gibt Access- und Refresh-Tokens zurück. | None | -- |

#### Request

<!-- POST /api/v1/auth/login — Request Body -->
```json
{
  "email": "admin@company.com",
  "password": "P@ssw0rd123!"
}
```

#### Success Response (200)

<!-- Login Success — Response -->
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4...",
  "expiresIn": 900,
  "tokenType": "Bearer",
  "requiresTwoFactor": false,
  "user": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "email": "admin@company.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "SuperAdmin",
    "avatarUrl": "/uploads/avatars/a1b2c3d4.jpg",
    "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321",
    "tenantName": "Acme Corp"
  }
}
```

#### 2FA Required (200)

<!-- Login — 2FA Required Response -->
```json
{
  "requiresTwoFactor": true,
  "twoFactorSessionToken": "temp_session_abc123...",
  "message": "Two-factor authentication required"
}
// Client must call POST /auth/2fa/verify with session token + TOTP code
```

#### Error Responses

<!-- Login Error Responses -->
```json
// 401 - Invalid credentials
{ "error": "Invalid email or password" }

// 423 - Account locked
{
  "error": "Account is locked",
  "lockoutEnd": "2026-02-20T18:00:00Z",
  "attemptsRemaining": 0
}

// 403 - Account disabled
{ "error": "Account has been deactivated" }

// 429 - Rate limited
{
  "error": "Too many login attempts",
  "retryAfter": 300
}
```

## Refresh Token

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/refresh` | Tauscht ein gültiges Refresh-Token gegen ein neues Token-Paar. | None (uses refresh token) | -- |

#### Request

<!-- POST /api/v1/auth/refresh -->
```json
{
  "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4..."
}
// Note: Refresh token can also be sent via HttpOnly cookie
```

#### Response (200)

<!-- Refresh — New Token Pair -->
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9.new_token...",
  "refreshToken": "bmV3IHJlZnJlc2ggdG9rZW4...",
  "expiresIn": 900
}
// Old refresh token is revoked (single-use rotation)
```

## Logout

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/logout` | Widerruft alle Refresh-Tokens des Nutzers. | Bearer Token | -- |

<!-- POST /api/v1/auth/logout — Response (200) -->
```json
{
  "message": "Logged out successfully"
}
// All refresh tokens for this user are revoked
// Access token remains valid until expiry (15 min max)
```

## Zwei-Faktor-Authentifizierung

TOTP-basiertes 2FA für zusätzliche Sicherheit.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/2fa/enable` | Generiert einen QR-Code für Authenticator-Apps. | Bearer Token | -- |
| `POST` | `/api/v1/auth/2fa/confirm` | Bestätigt das Setup und liefert Backup-Codes. | Bearer Token | -- |
| `POST` | `/api/v1/auth/2fa/verify` | Verifiziert einen TOTP-Code während des Logins. | 2FA Session Token | -- |
| `POST` | `/api/v1/auth/2fa/disable` | Deaktiviert 2FA für das aktuelle Konto. | Bearer Token | -- |
| `POST` | `/api/v1/auth/2fa/backup-codes` | Generiert neue Backup-Codes (alte werden ungültig). | Bearer Token | -- |

#### Enable 2FA

<!-- POST /auth/2fa/enable — Response -->
```json
{
  "secret": "JBSWY3DPEHPK3PXP",
  "qrCodeUri": "otpauth://totp/SCRIPE:admin@company.com?secret=JBSWY3DPEHPK3PXP&issuer=SCRIPE",
  "qrCodeBase64": "data:image/png;base64,iVBOR..."
}
```

#### Confirm 2FA

<!-- POST /auth/2fa/confirm — Request & Response -->
```json
// Request
{ "code": "123456" }

// Response (200)
{
  "backupCodes": [
    "12345678", "23456789", "34567890",
    "45678901", "56789012", "67890123",
    "78901234", "89012345", "90123456", "01234567"
  ],
  "message": "2FA enabled successfully. Save your backup codes!"
}
```

#### Verify 2FA

<!-- POST /auth/2fa/verify — Login Completion -->
```json
// Request
{
  "sessionToken": "temp_session_abc123...",
  "code": "654321"
}

// Response (200) — Same as login success
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "refreshToken": "cmVmcmVzaC10b2tlbg...",
  "expiresIn": 900,
  "user": { ... }
}
```

## Profilverwaltung

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/me` | Holt das Profil des authentifizierten Admins. | Bearer Token | -- |
| `PUT` | `/api/v1/auth/profile` | Aktualisiert Name und Telefonnummer. | Bearer Token | -- |
| `PUT` | `/api/v1/auth/change-password` | Ändert das Passwort. | Bearer Token | -- |
| `POST` | `/api/v1/auth/avatar` | Lädt ein Profilbild hoch (max 2 MB). | Bearer Token | -- |
| `DELETE` | `/api/v1/auth/avatar` | Entfernt das aktuelle Profilbild. | Bearer Token | -- |

#### Get Profile (GET /me)

<!-- GET /auth/me — Response -->
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "email": "admin@company.com",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+1234567890",
  "role": {
    "id": "role-uuid",
    "name": "SuperAdmin"
  },
  "permissions": ["admins.view", "users.view", "roles.manage"],
  "tenant": {
    "id": "tenant-uuid",
    "name": "Acme Corp",
    "logoUrl": "/uploads/tenants/acme-logo.png"
  },
  "avatarUrl": "/uploads/avatars/john.jpg",
  "twoFactorEnabled": true,
  "emailVerified": true,
  "createdAt": "2026-01-15T10:30:00Z",
  "lastLoginAt": "2026-02-20T14:00:00Z"
}
```

#### Update Profile

<!-- PUT /auth/profile — Request -->
```json
{
  "firstName": "Jane",
  "lastName": "Smith",
  "phoneNumber": "+9876543210"
}
```

#### Change Password

<!-- PUT /auth/change-password — Request -->
```json
{
  "currentPassword": "OldP@ss123!",
  "newPassword": "NewP@ss456!",
  "confirmPassword": "NewP@ss456!"
}
```

## Sicherheits-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/security-log` | Zeigt kürzliche Sicherheitsereignisse (Logins etc.) an. | Bearer Token | -- |
| `GET` | `/api/v1/auth/sessions` | Listet alle aktiven Sitzungen (Geräte/IPs). | Bearer Token | -- |
| `DELETE` | `/api/v1/auth/sessions/{id}` | Widerruft eine spezifische Sitzung. | Bearer Token | -- |

> [!TIP]
> Sicherheitslogs werden standardmäßig für 90 Tage aufbewahrt.

---

## See Also

- [User Authentifizierungs-API](../../technical-docs/05-api-reference)
- [Authentifizierung im Detail](../../technical-docs/04-security)
- [Admin-Verwaltungs-API](../../technical-docs/05-api-reference)



---

# User Authentifizierungs-API

User-Registrierung, Verifizierung, OAuth und Passwort-Resets.

API für Endbenutzer (Self-Service) zur Anmeldung und Kontoverwaltung.

## Basis-Konfiguration

| Setting | Value |
| --- | --- |
| Base URL | /api/v1/user-auth |
| Auth Required | Partial (Login, Register, Verify are public) |
| Rate Limit | auth policy (10 req / 5 min) |
| Total Endpoints | 19 |

## Registrierung

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/register` | Registriert ein neues Benutzerkonto. | None | -- |

#### Request

<!-- POST /user-auth/register -->
```json
{
  "email": "user@example.com",
  "password": "SecureP@ss1!",
  "confirmPassword": "SecureP@ss1!",
  "firstName": "Alice",
  "lastName": "Johnson",
  "phoneNumber": "+1234567890",
  "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321"
}
```

#### Response (201)

<!-- Register — Success Response -->
```json
{
  "id": "new-user-uuid",
  "email": "user@example.com",
  "message": "Registration successful. Please verify your email.",
  "requiresEmailVerification": true
}
```

## Login

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/login` | Gibt Access- und Refresh-Tokens zurück. | None | -- |

<!-- POST /user-auth/login — Same structure as admin auth -->
```json
// Request
{ "email": "user@example.com", "password": "SecureP@ss1!" }

// Response (200)
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "refreshToken": "cmVmcmVzaC10b2tlbg...",
  "expiresIn": 900,
  "requiresTwoFactor": false,
  "user": {
    "id": "user-uuid",
    "email": "user@example.com",
    "firstName": "Alice",
    "role": "User",
    "tenantId": "tenant-uuid",
    "emailVerified": true,
    "phoneVerified": false
  }
}
```

## Externe Authentifizierung

Unterstützung für Google, Facebook, Apple und Microsoft OAuth.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/external-login` | Führt den OAuth-Login durch. | None | -- |

#### Google Login

<!-- External Login — Google -->
```json
// Request
{
  "provider": "google",
  "token": "ya29.a0AfH6SMC...",
  "tenantId": "tenant-uuid"
}

// Response (200) — New or existing user
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "refreshToken": "cmVmcmVzaC10b2tlbg...",
  "expiresIn": 900,
  "isNewUser": true,
  "user": {
    "id": "user-uuid",
    "email": "alice@gmail.com",
    "firstName": "Alice",
    "lastName": "Johnson",
    "avatarUrl": "https://lh3.googleusercontent.com/...",
    "provider": "google"
  }
}
```

#### Facebook Login

<!-- External Login — Facebook -->
```json
{
  "provider": "facebook",
  "token": "EAAGm0PX4ZCps...",
  "tenantId": "tenant-uuid"
}
```

#### Apple Login

<!-- External Login — Apple -->
```json
{
  "provider": "apple",
  "token": "eyJraWQiOiI4NkQ4OT...",
  "tenantId": "tenant-uuid"
}
```

## E-Mail- & Telefon-Verifizierung

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/verify-email` | Verifiziert eine E-Mail per 6-stelligem OTP. | None (uses OTP) | -- |
| `POST` | `/api/v1/user-auth/verify-phone` | Verifiziert eine Telefonnummer per SMS-OTP. | None (uses OTP) | -- |
| `POST` | `/api/v1/user-auth/send-verification` | Sendet oder sendet einen Verifizierungscode erneut. | None | -- |

#### Verify Email

<!-- POST /user-auth/verify-email -->
```json
// Request
{
  "email": "user@example.com",
  "code": "123456"
}

// Response (200)
{
  "message": "Email verified successfully",
  "emailVerified": true
}
```

#### Send Verification

<!-- POST /user-auth/send-verification -->
```json
// Request
{
  "email": "user@example.com",
  "type": "email"  // "email" | "phone"
}

// Response (200)
{
  "message": "Verification code sent",
  "expiresIn": 900
}

// Rate limited: max 5 requests per hour per email/phone
```

## Passwort zurücksetzen

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/forgot-password` | Fordert einen Reset-Code an. | None | -- |
| `POST` | `/api/v1/user-auth/reset-password` | Setzt das Passwort per Code zurück. | None (uses OTP) | -- |

#### Forgot Password

<!-- POST /user-auth/forgot-password -->
```json
// Request
{ "email": "user@example.com" }

// Response (200) — Always returns success (prevent email enumeration)
{ "message": "If an account exists, a reset code has been sent" }
```

#### Reset Password

<!-- POST /user-auth/reset-password -->
```json
// Request
{
  "email": "user@example.com",
  "code": "123456",
  "newPassword": "NewSecureP@ss2!",
  "confirmPassword": "NewSecureP@ss2!"
}

// Response (200)
{ "message": "Password reset successfully" }
```

## Token-Management

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/refresh` | Aktualisiert das Token-Paar. | None (uses refresh token) | -- |
| `POST` | `/api/v1/user-auth/logout` | Beendet die Sitzung. | Bearer Token | -- |

## User Zwei-Faktor-Authentifizierung

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/2fa/enable` | Generiert das TOTP-Secret. | Bearer Token | -- |
| `POST` | `/api/v1/user-auth/2fa/confirm` | Bestätigt 2FA. | Bearer Token | -- |
| `POST` | `/api/v1/user-auth/2fa/verify` | Verifiziert den 2FA-Code beim Login. | 2FA Session Token | -- |
| `POST` | `/api/v1/user-auth/2fa/disable` | Deaktiviert 2FA. | Bearer Token | -- |
| `POST` | `/api/v1/user-auth/2fa/backup-codes` | Generiert Backup-Codes. | Bearer Token | -- |

## User-Profil

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/user-auth/me` | Ruft das User-Profil ab. | Bearer Token | -- |
| `PUT` | `/api/v1/user-auth/profile` | Aktualisiert Profildaten. | Bearer Token | -- |
| `PUT` | `/api/v1/user-auth/change-password` | Ändert das Passwort. | Bearer Token | -- |

## Zusammenfassung der Endpunkte

| # | Endpoint | Method | Auth | Rate Limit |
| --- | --- | --- | --- | --- |
| 1 | /user-auth/register | POST | None | global |
| 2 | /user-auth/login | POST | None | auth |
| 3 | /user-auth/external-login | POST | None | auth |
| 4 | /user-auth/refresh | POST | Refresh Token | auth |
| 5 | /user-auth/logout | POST | Bearer | global |
| 6 | /user-auth/verify-email | POST | None | otp |
| 7 | /user-auth/verify-phone | POST | None | otp |
| 8 | /user-auth/send-verification | POST | None | otp |
| 9 | /user-auth/forgot-password | POST | None | otp |
| 10 | /user-auth/reset-password | POST | None | otp |
| 11 | /user-auth/2fa/enable | POST | Bearer | global |
| 12 | /user-auth/2fa/confirm | POST | Bearer | global |
| 13 | /user-auth/2fa/verify | POST | 2FA Session | auth |
| 14 | /user-auth/2fa/disable | POST | Bearer | global |
| 15 | /user-auth/2fa/backup-codes | POST | Bearer | global |
| 16 | /user-auth/me | GET | Bearer | global |
| 17 | /user-auth/profile | PUT | Bearer | global |
| 18 | /user-auth/change-password | PUT | Bearer | global |
| 19 | /user-auth/sessions | GET | Bearer | global |

> [!NOTE]
> Die User-Auth API ist von der Admin-Auth API komplett getrennt.

---

## See Also

- [Authentifizierungs-API (Admin)](../../technical-docs/05-api-reference)
- [Authentifizierung im Detail](../../technical-docs/04-security)
- [Admin-Verwaltungs-API](../../technical-docs/05-api-reference)



---

# Admin-Verwaltungs-API

Admin-CRUD, Konto-Aktionen, Bulk-Operationen und Impersonation.

Lebenszyklusverwaltung für Admin-Konten innerhalb eines Mandanten.

| Setting | Value |
| --- | --- |
| Base URL | /api/v1/admins |
| Auth Required | Yes — Bearer Token + AdminOnly |
| Permission Prefix | admins.* |
| Rate Limit | global (100 req/min) |

## Admin CRUD Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/admins` | Listet Admins mit Paginierung und Filtern. | admins.view | -- |
| `GET` | `/api/v1/admins/{id}` | Holt Details zu einem spezifischen Admin. | admins.view | -- |
| `POST` | `/api/v1/admins` | Erstellt ein neues Admin-Konto. | admins.create | -- |
| `PUT` | `/api/v1/admins/{id}` | Aktualisiert Admin-Daten. | admins.update | -- |
| `DELETE` | `/api/v1/admins/{id}` | Führt ein Soft-Delete für einen Admin durch. | admins.delete | -- |

#### List (GET)

<!-- GET /admins?page=1&pageSize=10&search=john -->
```json
{
  "items": [
    {
      "id": "admin-uuid",
      "email": "admin@acme.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": { "id": "role-uuid", "name": "SuperAdmin" },
      "isActive": true,
      "isBlocked": false,
      "lastLoginAt": "2026-02-20T14:00:00Z",
      "createdAt": "2026-01-01T00:00:00Z"
    }
  ],
  "totalCount": 42,
  "page": 1,
  "pageSize": 10,
  "totalPages": 5
}
```

#### Create (POST)

<!-- POST /admins — Request -->
```json
{
  "email": "newadmin@acme.com",
  "firstName": "Jane",
  "lastName": "Smith",
  "password": "AdminP@ss123!",
  "roleId": "role-uuid",
  "tenantId": "tenant-uuid",
  "phoneNumber": "+1234567890"
}
```

#### Update (PUT)

<!-- PUT /admins/{id} — Request -->
```json
{
  "firstName": "Janet",
  "lastName": "Smith-Jones",
  "roleId": "new-role-uuid",
  "phoneNumber": "+9876543210",
  "isActive": true
}
```

## Konto-Aktionen

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/{id}/activate` | Aktiviert ein Admin-Konto. | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/deactivate` | Deaktiviert ein Konto (verhindert Login). | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/block` | Blockiert ein Konto (sofortiger Ausschluss). | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/unblock` | Hebt eine Blockierung auf. | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/unlock` | Entsperrt ein durch Fehllogins gesperrtes Konto. | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/reset-password` | Setzt das Passwort zwangsweise zurück. | admins.update | -- |

## Bulk-Operationen

Führt Aktionen für mehrere Admins gleichzeitig aus.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/bulk-activate` | Aktiviert mehrere Konten. | admins.update | -- |
| `POST` | `/api/v1/admins/bulk-deactivate` | Deaktiviert mehrere Konten. | admins.update | -- |
| `POST` | `/api/v1/admins/bulk-delete` | Löscht (Soft-Delete) mehrere Konten. | admins.delete | -- |
| `POST` | `/api/v1/admins/bulk-delete-all` | Löscht alle Konten, die dem aktuellen Filter entsprechen. | admins.delete | -- |

#### Bulk by IDs

<!-- POST /admins/bulk-delete — By ID Selection -->
```json
{
  "ids": [
    "admin-uuid-1",
    "admin-uuid-2",
    "admin-uuid-3"
  ]
}

// Response (200)
{ "affected": 3, "message": "3 admins deleted" }
```

#### Bulk All (Filtered)

<!-- POST /admins/bulk-delete-all — Filter-Based -->
```json
// Deletes ALL matching the current filter (scoped to tenant)
{
  "filter": {
    "search": "inactive",
    "isActive": false,
    "roleId": "role-uuid"
  },
  "excludeIds": ["protected-admin-uuid"]
}

// Response (200)
{ "affected": 47, "message": "47 admins deleted" }
```

## Impersonation

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/{id}/impersonate` | Startet die Impersonation eines anderen Admins. | SuperAdmin only | -- |
| `POST` | `/api/v1/admins/stop-impersonation` | Beendet die Impersonation. | Impersonating admin | -- |
| `POST` | `/api/v1/admins/{id}/transfer` | Überträgt die SuperAdmin-Rolle. | SuperAdmin only | -- |
| `POST` | `/api/v1/admins/{id}/protect` | Schaltet den Schutz vor Löschung um. | SuperAdmin only | -- |

> [!WARNING]
> Ein mächtiges Feature, das vollständig im Audit-Log dokumentiert wird.

## Query-Parameter

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| page | int | 1 | Page number (1-based) |
| pageSize | int | 10 | Items per page (max 100) |
| search | string | — | Search in name, email |
| sortBy | string | createdAt | Sort field |
| sortDirection | string | desc | asc or desc |
| isActive | bool? | — | Filter by active status |
| isBlocked | bool? | — | Filter by block status |
| roleId | Guid? | — | Filter by role |

---

## See Also

- [Authentifizierungs-API (Admin)](../../technical-docs/05-api-reference)
- [Rollen- & Berechtigungs-API](../../technical-docs/05-api-reference)
- [Mandanten-Verwaltungs-API](../../technical-docs/05-api-reference)



---

# Mandanten-Verwaltungs-API

Mandanten-CRUD, Hierarchie-Verwaltung, Einstellungen und Logos.

Verwaltung von Mandanten im mehrstufigen Hierarchiebaum.

| Setting | Value |
| --- | --- |
| Base URL | /api/v1/tenants |
| Auth Required | Yes — Bearer Token |
| Permission Prefix | tenants.* |
| Tenant-Scoped | Parent tenant sees children |

## Mandanten CRUD

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants` | Listet Mandanten mit Paginierung. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}` | Holt alle Mandanten-Details. | tenants.view | -- |
| `POST` | `/api/v1/tenants` | Erstellt einen neuen Kind-Mandanten. | tenants.create | -- |
| `PUT` | `/api/v1/tenants/{id}` | Aktualisiert Mandanten-Daten (Name, Slug). | tenants.update | -- |
| `DELETE` | `/api/v1/tenants/{id}` | Führt ein Soft-Delete für den Mandanten durch. | tenants.delete | -- |

#### Get Tenant

<!-- GET /tenants/{id} — Response -->
```json
{
  "id": "tenant-uuid",
  "name": "Acme Corporation",
  "slug": "acme-corp",
  "logoUrl": "/uploads/tenants/acme-logo.png",
  "parentTenantId": null,
  "isActive": true,
  "settings": {
    "allowUserRegistration": true,
    "defaultLanguage": "en",
    "maxAdmins": 50,
    "maxUsers": 1000,
    "maxStorageMB": 5120,
    "passwordPolicy": {
      "minLength": 8,
      "requireUppercase": true,
      "requireDigit": true,
      "requireSpecialChar": true,
      "historyCount": 5
    }
  },
  "statistics": {
    "adminCount": 12,
    "userCount": 342,
    "roleCount": 8,
    "storageUsedMB": 1240
  },
  "createdAt": "2025-06-15T00:00:00Z"
}
```

#### Create Tenant

<!-- POST /tenants — Request -->
```json
{
  "name": "New Branch Office",
  "slug": "branch-office",
  "parentTenantId": "parent-tenant-uuid",
  "settings": {
    "allowUserRegistration": false,
    "defaultLanguage": "ar",
    "maxAdmins": 10,
    "maxUsers": 100
  }
}
```

## Hierarchie & Statistiken

Gibt die Baumstruktur und verknüpfte Ressourcen zurück.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/hierarchy` | Holt den Hierarchiebaum. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/children` | Listet direkte Kind-Mandanten eines bestimmten Mandanten. | tenants.view | -- |
| `GET` | `/api/v1/tenants/my-children` | Listet direkte Kind-Mandanten des aktuellen Mandanten. | Bearer Token | -- |
| `GET` | `/api/v1/tenants/{id}/statistics` | Gibt Statistiken wie Nutzeranzahl und Speicherverbrauch zurück. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/admins` | Listet alle Admins des Mandanten. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/roles` | Listet alle Rollen des Mandanten. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/permissions` | Listet verfügbare Berechtigungen. | tenants.view | -- |

<!-- GET /tenants/hierarchy — Tree Response -->
```json
[
  {
    "id": "root-uuid",
    "name": "Headquarters",
    "slug": "hq",
    "level": 0,
    "children": [
      {
        "id": "branch-1-uuid",
        "name": "East Branch",
        "slug": "east-branch",
        "level": 1,
        "children": [
          {
            "id": "sub-branch-uuid",
            "name": "East Sub-Office",
            "level": 2,
            "children": []
          }
        ]
      },
      {
        "id": "branch-2-uuid",
        "name": "West Branch",
        "slug": "west-branch",
        "level": 1,
        "children": []
      }
    ]
  }
]
```

## Mandanten-Einstellungen

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/settings` | Holt die Konfiguration des Mandanten. | tenants.view | -- |
| `PUT` | `/api/v1/tenants/{id}/settings` | Aktualisiert Limits, Passwortrichtlinien etc. | tenants.update | -- |
| `PUT` | `/api/v1/tenants/my-settings` | Abkürzung zur Aktualisierung des eigenen Mandanten. | Bearer Token | -- |
| `POST` | `/api/v1/tenants/{id}/logo` | Lädt ein Mandanten-Logo hoch. | tenants.update | -- |

> [!NOTE]
> Kind-Mandanten erben standardmäßig die Einstellungen der Eltern.

---

## See Also

- [Admin-Verwaltungs-API](../../technical-docs/05-api-reference)
- [Rollen- & Berechtigungs-API](../../technical-docs/05-api-reference)
- [Datenschutz (Data Protection)](../../technical-docs/04-security)



---

# Rollen- & Berechtigungs-API

Rollen-CRUD, Berechtigungszuweisung und Rechte-Katalog.

Verwaltet das rollenbasierte Zugriffskontrollsystem (RBAC).

## Rollen CRUD

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles` | Listet alle Rollen im aktuellen Mandanten. | roles.view | -- |
| `GET` | `/api/v1/roles/{id}` | Holt Rolle inkl. Berechtigungen. | roles.view | -- |
| `POST` | `/api/v1/roles` | Erstellt eine benutzerdefinierte Rolle. | roles.create | -- |
| `PUT` | `/api/v1/roles/{id}` | Aktualisiert Rollen-Daten. | roles.update | -- |
| `DELETE` | `/api/v1/roles/{id}` | Löscht eine Rolle. | roles.delete | -- |
| `POST` | `/api/v1/roles/{id}/clone` | Klont eine bestehende Rolle. | roles.create | -- |

#### Role Detail

<!-- GET /roles/{id} — Response -->
```json
{
  "id": "role-uuid",
  "name": "Branch Manager",
  "description": "Manager for branch offices",
  "isDefault": false,
  "isSystem": false,
  "adminCount": 5,
  "permissions": [
    {
      "id": "perm-uuid",
      "name": "admins.view",
      "category": "Admin Management",
      "restrictedFields": ["email", "phoneNumber"]
    }
  ],
  "menuItems": [
    { "id": "menu-uuid", "title": "Dashboard", "isVisible": true }
  ],
  "createdAt": "2026-01-01T00:00:00Z"
}
```

#### Create Role

<!-- POST /roles — Request -->
```json
{
  "name": "Content Editor",
  "description": "Can manage content but not users",
  "permissionIds": ["perm-uuid-1", "perm-uuid-2"],
  "menuItemIds": ["menu-uuid-1", "menu-uuid-2"],
  "restrictedFields": {
    "admins.view": ["phoneNumber", "lastLoginAt"],
    "users.view": ["email", "phoneNumber"]
  }
}
```

## Berechtigungs-Zuweisung

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/api/v1/roles/{id}/permissions` | Überschreibt alle Berechtigungen für eine Rolle (Nuke & Pave). | roles.update | -- |
| `GET` | `/api/v1/roles/{id}/permissions` | Holt aktuelle Berechtigungen der Rolle. | roles.view | -- |
| `POST` | `/api/v1/roles/{id}/sync-scopes` | Synchronisiert Berechtigungs-Scopes vom Eltern-Mandanten. | roles.update | -- |

<!-- PUT /roles/{id}/permissions — Assign Permissions -->
```json
// Request: Replace all permissions for this role
{
  "permissionIds": [
    "perm-admins-view",
    "perm-admins-create",
    "perm-users-view",
    "perm-dashboard-view"
  ],
  "restrictedFields": {
    "perm-admins-view": ["email", "phoneNumber", "lastLoginIp"],
    "perm-users-view": ["email"]
  }
}

// Response (200)
{
  "message": "Permissions updated",
  "totalPermissions": 4,
  "restrictedFieldsCount": 2
}
```

## Mandantenbezogene Rollen

Rollen können nur Berechtigungen nutzen, die im Tenant-Scope verfügbar sind.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles/my-tenant-roles` | Listet verfügbare Rollen im eigenen Mandanten. | Bearer Token | -- |
| `GET` | `/api/v1/roles/my-tenant-available-permissions` | Listet verfügbare Berechtigungen für Zuweisungen. | Bearer Token | -- |

## Berechtigungen (Nur Lesen)

Berechtigungen werden direkt aus dem Backend-Code generiert (Seeded).

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/permissions` | Listet alle Berechtigungen nach Kategorie. | permissions.view | -- |
| `GET` | `/api/v1/permissions/my` | Holt effektive Berechtigungen des aktuellen Admins. | Bearer Token | -- |
| `GET` | `/api/v1/permissions/{id}` | Holt eine einzelne Berechtigung. | permissions.view | -- |
| `GET` | `/api/v1/permissions/categories` | Holt alle Berechtigungskategorien. | permissions.view | -- |
| `GET` | `/api/v1/permissions/available-for-tenant` | Verfügbare Berechtigungen zur Vergabe an einen Mandanten. | tenants.create | -- |

<!-- GET /permissions/categories — Response -->
```json
[
  {
    "name": "Admin Management",
    "slug": "admins",
    "permissions": [
      { "id": "p1", "name": "admins.view", "description": "View admin list" },
      { "id": "p2", "name": "admins.create", "description": "Create new admins" },
      { "id": "p3", "name": "admins.update", "description": "Update admin details" },
      { "id": "p4", "name": "admins.delete", "description": "Delete admins" }
    ]
  },
  {
    "name": "User Management",
    "slug": "users",
    "permissions": [
      { "id": "p5", "name": "users.view", "description": "View user list" },
      { "id": "p6", "name": "users.create", "description": "Register users" }
    ]
  }
]
```

> [!NOTE]
> Berechtigungen entstehen automatisch durch [RequirePermission]-Attribute in der API.

---

## See Also

- [Admin-Verwaltungs-API](../../technical-docs/05-api-reference)
- [Mandanten-Verwaltungs-API](../../technical-docs/05-api-reference)
- [Datenschutz (Data Protection)](../../technical-docs/04-security)



---

# User Groups API (Benutzergruppen)

Verwaltung großer Admin-Flotten via Benutzergruppen. Massenoperationen und additive Rollenzuweisungen.

Steuert kollektive Berechtigungen. Änderungen an einer Gruppe wirken sich sofort auf alle Mitglieder aus.

## User Groups CRUD

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/usergroups` | Ruft eine paginierte Liste aller Gruppen ab. | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/myTenantGroups` | Schnellabfrage essentieller Gruppendaten (für Dropdowns). | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/{id}` | Holt detaillierte Gruppeninformationen inkl. Mitglieder, Rollen und Einschränkungen. | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/byTenant/{tenantId}` | Filtert Gruppen direkt nach Mandanten-ID (Nur SuperAdmin). | user_groups.view | -- |
| `POST` | `/api/v1/usergroups` | Erstellt eine neue Gruppe für einen bestimmten Mandanten. | user_groups.create | -- |
| `POST` | `/api/v1/usergroups/createForMyTenant` | Erstellt eine neue Gruppe für den aktiven Mandanten. | user_groups.create | -- |
| `PUT` | `/api/v1/usergroups/{id}` | Aktualisiert Metadaten und führt eine vollständige Synchronisation (Nuke & Pave) der Rollen durch. | user_groups.update | -- |
| `DELETE` | `/api/v1/usergroups/{id}` | Führt ein Soft-Delete für eine Gruppe durch. | user_groups.delete | -- |

#### Group Detail

<!-- GET /usergroups/{id} — Response -->
```json
{
  "id": "group-uuid",
  "nameEn": "Finance Team",
  "nameAr": "فريق المالية",
  "code": "FINANCE_TEAM",
  "tenantId": "tenant-uuid",
  "isActive": true,
  "members": [
    { "adminId": "admin-uuid", "name": "John Doe", "email": "john@example.com" }
  ],
  "roles": [
    { "roleId": "role-uuid", "roleName": "Accountant" }
  ],
  "restrictions": [
    { "permissionCode": "admins.view", "restrictedFields": ["salary", "ssn"] }
  ]
}
```

#### Create Group

<!-- POST /usergroups — Request -->
```json
{
  "nameEn": "Finance Team",
  "nameAr": "فريق المالية",
  "code": "FINANCE_TEAM",
  "tenantId": "tenant-uuid",
  "description": "All finance department admins"
}
```

## Gruppenmitglieder

Verwaltung der Administratoren in einer Gruppe.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/usergroups/{id}/members` | Fügt Admins zur Gruppe hinzu (Idempotent). | user_groups.update | -- |
| `DELETE` | `/api/v1/usergroups/{id}/members/{adminId}` | Entfernt einen Admin aus der Gruppe. | user_groups.update | -- |

## Gruppen-Rollen & Einschränkungen

Steuert, welche Rollen und Feldeinschränkungen die Mitglieder vererbt bekommen.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/api/v1/usergroups/{id}/roles` | Ersetzt alle Rollen-IDs der Gruppe (Nuke & Pave). | user_groups.update | -- |
| `PUT` | `/api/v1/usergroups/{id}/restrictions` | Ersetzt alle Feldeinschränkungen (Nuke & Pave). | user_groups.update | -- |

<!-- PUT /usergroups/{id}/restrictions — Request -->
```json
{
  "restrictions": [
    {
      "permissionCode": "admins.view",
      "restrictedFields": ["salary", "bankAccount", "ssn"]
    },
    {
      "permissionCode": "users.view",
      "restrictedFields": ["email", "phoneNumber"]
    }
  ]
}
```

## Massen- & Cascade-Operationen

Erlaubt das gleichzeitige Bearbeiten tausender Datensätze mit optionaler Auswirkung (Cascade) auf die Mitglieder.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/usergroups/bulk/activate` | Massenaktivierung von Gruppen. | user_groups.update | -- |
| `POST` | `/api/v1/usergroups/bulk/deactivate` | Massendeaktivierung von Gruppen. | user_groups.update | -- |
| `POST` | `/api/v1/usergroups/bulk/delete` | Massenlöschung von Gruppen. | user_groups.delete | -- |

<!-- POST /usergroups/bulk/delete — Request -->
```json
{
  "ids": ["group-uuid-1", "group-uuid-2"],
  "cascadeAdmins": true
}
```

> [!WARNING]
> Cascade-Operationen überspringen geschützte Admins (Tenant Owner) zur Sicherheit.

---

## See Also

- [Rollen- & Berechtigungs-API](../../technical-docs/05-api-reference)
- [Admin-Verwaltungs-API](../../technical-docs/05-api-reference)



---

# Webhook-, E-Mail- & Benachrichtigungs-API

Webhook-Abonnements, E-Mail-Versand, Message-Templates und SignalR-Benachrichtigungen.

Schnittstellen für die Kommunikation nach außen und In-App-Benachrichtigungen.

## Webhooks

Webhooks senden HTTP POST-Anfragen mit signierten Payloads, wenn Systemereignisse eintreten.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/webhooks` | Listet alle Webhooks des aktuellen Mandanten auf. | webhooks.view | -- |
| `POST` | `/api/v1/webhooks` | Erstellt einen neuen Webhook. | webhooks.create | -- |
| `PUT` | `/api/v1/webhooks/{id}` | Aktualisiert Webhook-Daten. | webhooks.update | -- |
| `DELETE` | `/api/v1/webhooks/{id}` | Löscht einen Webhook. | webhooks.delete | -- |
| `POST` | `/api/v1/webhooks/{id}/test` | Sendet ein Test-Ereignis zur Überprüfung der Verbindung. | webhooks.update | -- |

#### Create Webhook

<!-- POST /webhooks — Request -->
```json
{
  "url": "https://api.example.com/webhooks/scripe",
  "secret": "whsec_a1b2c3d4e5f6...",
  "events": [
    "admin.created",
    "admin.updated",
    "admin.deleted",
    "user.registered",
    "tenant.settings_changed"
  ],
  "isActive": true,
  "description": "Sync admin changes to external system"
}
```

#### Webhook Payload

<!-- Webhook Delivery Payload -->
```json
// POST to subscriber URL
{
  "id": "event-uuid",
  "type": "admin.created",
  "timestamp": "2026-02-20T15:30:00Z",
  "tenantId": "tenant-uuid",
  "data": {
    "adminId": "admin-uuid",
    "email": "new-admin@acme.com",
    "firstName": "John",
    "role": "Manager"
  },
  "signature": "sha256=abc123..."
}

// Headers:
// X-Webhook-Signature: sha256=HMAC(secret, body)
// X-Webhook-Id: event-uuid
// X-Webhook-Retry: 0
```

| Event Type | Trigger | Data Fields |
| --- | --- | --- |
| admin.created | New admin registered | adminId, email, role, tenantId |
| admin.updated | Admin profile changed | adminId, changedFields |
| admin.deleted | Admin soft-deleted | adminId, deletedBy |
| admin.blocked | Admin account blocked | adminId, blockedBy, reason |
| user.registered | New user registration | userId, email, tenantId |
| user.verified | Email/phone verified | userId, verificationType |
| tenant.created | New tenant created | tenantId, name, parentId |
| tenant.settings_changed | Tenant settings updated | tenantId, changedSettings |
| role.permissions_changed | Role permissions modified | roleId, addedPerms, removedPerms |
| security.login_failed | Failed login attempt | email, ip, attempts |
| security.account_locked | Account locked out | userId, lockoutEnd |

## E-Mail-System

Verarbeitet Einzel- und Massen-E-Mails asynchron über Hangfire.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/emails` | Listet E-Mails (gesendet, in Warteschlange, fehlgeschlagen). | emails.view | -- |
| `POST` | `/api/v1/emails/send` | Sendet eine E-Mail auf Basis eines Templates. | emails.send | -- |
| `POST` | `/api/v1/emails/send-bulk` | Sendet E-Mails an eine Gruppe von Empfängern. | emails.send | -- |
| `DELETE` | `/api/v1/emails/{id}/cancel` | Bricht eine E-Mail in der Warteschlange ab. | emails.send | -- |
| `POST` | `/api/v1/emails/{id}/resend` | Sendet eine fehlgeschlagene E-Mail erneut. | emails.send | -- |
| `GET` | `/api/v1/emails/stats` | Holt E-Mail-Statistiken. | emails.view | -- |
| `GET` | `/api/v1/emails/search-recipients` | Sucht nach E-Mail-Empfängern im System. | emails.send | -- |

#### Send Email

<!-- POST /emails/send — Request -->
```json
{
  "to": "user@example.com",
  "subject": "Welcome to SCRIPE",
  "templateId": "template-uuid",
  "variables": {
    "name": "Alice Johnson",
    "companyName": "Acme Corp",
    "activationUrl": "https://admin.scripe.dev/activate?token=..."
  },
  "priority": "high",
  "scheduledAt": null
}
```

#### Send Bulk

<!-- POST /emails/send-bulk — Request -->
```json
{
  "templateId": "template-uuid",
  "recipients": [
    {
      "email": "user1@example.com",
      "variables": { "name": "User 1" }
    },
    {
      "email": "user2@example.com",
      "variables": { "name": "User 2" }
    }
  ],
  "filter": {
    "roleId": "role-uuid",
    "isActive": true
  }
}
```

## Nachrichtenvorlagen (Templates)

Scriban-Engine für Variableninterpolation in E-Mails und Benachrichtigungen.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/message-templates` | Listet Nachrichtenvorlagen auf. | templates.view | -- |
| `GET` | `/api/v1/message-templates/{id}` | Holt eine einzelne Vorlage. | templates.view | -- |
| `POST` | `/api/v1/message-templates` | Erstellt eine neue Vorlage. | templates.create | -- |
| `PUT` | `/api/v1/message-templates/{id}` | Aktualisiert eine Vorlage. | templates.update | -- |
| `DELETE` | `/api/v1/message-templates/{id}` | Löscht eine Vorlage. | templates.delete | -- |
| `POST` | `/api/v1/message-templates/{id}/preview` | Rendert eine Vorschau mit Beispieldaten. | templates.view | -- |
| `POST` | `/api/v1/message-templates/{id}/render` | Rendert die finale HTML/Text-Version. | templates.view | -- |

<!-- Message Template Example -->
```json
{
  "id": "template-uuid",
  "name": "welcome-admin",
  "subject": "Welcome to {{companyName}}!",
  "bodyHtml": "<h1>Hello {{name}}</h1><p>Welcome to {{companyName}}...</p>",
  "bodyText": "Hello {{name}}, Welcome to {{companyName}}...",
  "engine": "scriban",
  "variables": ["name", "companyName", "activationUrl"],
  "category": "onboarding",
  "isActive": true
}
// Template engine: Scriban (Liquid-compatible)
// Variables use {{variableName}} syntax
```

## Benachrichtigungen

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/notifications` | Listet In-App-Benachrichtigungen für den aktuellen Nutzer. | Bearer Token | -- |
| `GET` | `/api/v1/notifications/unread-count` | Holt die Anzahl ungelesener Benachrichtigungen. | Bearer Token | -- |
| `PUT` | `/api/v1/notifications/{id}/read` | Markiert eine Benachrichtigung als gelesen. | Bearer Token | -- |
| `PUT` | `/api/v1/notifications/read-all` | Markiert alle als gelesen. | Bearer Token | -- |
| `DELETE` | `/api/v1/notifications/{id}` | Löscht eine Benachrichtigung. | Bearer Token | -- |
| `GET` | `/api/v1/notifications/search-targets` | Sucht nach Zielen für manuelle Benachrichtigungen. | notifications.send | -- |

> [!TIP]
> Benachrichtigungen werden in Echtzeit via WebSockets gepusht.

---

## See Also

- [System-API](../../technical-docs/05-api-reference)
- [Audit & Compliance](../../technical-docs/04-security)
- [Admin-Verwaltungs-API](../../technical-docs/05-api-reference)



---

# System-API

Dashboard-Analytics, Menüs, Papierkorb, Datei-Uploads und System-Health.

Plattformweite Operationen und Metriken.

## Dashboard-Analytics

Echtzeit-KPIs und Trends, isoliert nach Mandant.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/dashboard/summary` | KPI-Zusammenfassung (Nutzer, Logins, Speicher). | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/login-activity` | Login-Aktivität im Zeitverlauf. | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/recent-changes` | Kürzliche Entitäts-Änderungen im System. | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/event-distribution` | Verteilung der Audit-Ereignistypen. | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/security-events` | Sicherheitsvorfälle (Brute-Force etc.). | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/top-blocked-ips` | Am häufigsten blockierte IP-Adressen. | dashboard.view | -- |

#### KPI Summary

<!-- GET /dashboard/summary — Response -->
```json
{
  "totalAdmins": 25,
  "activeAdmins": 22,
  "totalUsers": 1500,
  "activeUsers": 1340,
  "totalTenants": 8,
  "activeTenants": 7,
  "totalRoles": 12,
  "todayLogins": 45,
  "failedLoginsToday": 3,
  "storageUsedMB": 2400,
  "pendingNotifications": 12
}
```

#### Login Activity

<!-- GET /dashboard/login-activity?period=7d -->
```json
{
  "period": "7d",
  "data": [
    { "date": "2026-02-14", "successful": 42, "failed": 2 },
    { "date": "2026-02-15", "successful": 38, "failed": 0 },
    { "date": "2026-02-16", "successful": 55, "failed": 5 },
    { "date": "2026-02-17", "successful": 61, "failed": 1 },
    { "date": "2026-02-18", "successful": 44, "failed": 3 },
    { "date": "2026-02-19", "successful": 50, "failed": 2 },
    { "date": "2026-02-20", "successful": 33, "failed": 0 }
  ]
}
```

#### Security Events

<!-- GET /dashboard/security-events -->
```json
{
  "threats": 12,
  "failedLogins": 15,
  "blockedIPs": 3,
  "suspiciousActivities": 2,
  "events": [
    {
      "type": "brute_force_detected",
      "ip": "192.168.1.100",
      "attempts": 25,
      "timestamp": "2026-02-20T10:15:00Z"
    },
    {
      "type": "account_locked",
      "userId": "user-uuid",
      "email": "user@example.com",
      "timestamp": "2026-02-20T11:30:00Z"
    }
  ]
}
```

## Dashboard-Export

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/dashboard/export/overview` | Exportiert Dashboard-Übersicht (CSV/PDF/Excel). | dashboard.export | -- |
| `GET` | `/api/v1/dashboard/export/analytics` | Exportiert detaillierte Analysedaten. | dashboard.export | -- |
| `GET` | `/api/v1/dashboard/export/security` | Exportiert Sicherheitsvorfälle. | dashboard.export | -- |

| Parameter | Values | Description |
| --- | --- | --- |
| format | csv, excel, pdf | Export file format |
| period | 7d, 30d, 90d, 1y | Date range for data |
| includeCharts | true/false | Include chart images (PDF only) |

## Menüverwaltung

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/menus` | Listet alle Menüpunkte auf. | menus.view | -- |
| `GET` | `/api/v1/menus/my-menu` | Holt das personalisierte Menü des aktuellen Admins. | Bearer Token | -- |
| `POST` | `/api/v1/menus` | Erstellt einen neuen Menüpunkt. | menus.create | -- |
| `PUT` | `/api/v1/menus/{id}` | Aktualisiert Menüdaten. | menus.update | -- |
| `DELETE` | `/api/v1/menus/{id}` | Löscht einen Menüpunkt. | menus.delete | -- |
| `PUT` | `/api/v1/menus/reorder` | Sortiert das Menü neu (Drag & Drop). | menus.update | -- |
| `PUT` | `/api/v1/menus/{id}/role-visibility` | Steuert, welche Rollen den Punkt sehen. | menus.update | -- |
| `PUT` | `/api/v1/menus/{id}/tenant-override` | Überschreibt Menüdaten für einen bestimmten Mandanten. | menus.update | -- |
| `GET` | `/api/v1/menus/my-overrides` | Holt Menü-Overrides des aktuellen Mandanten. | Bearer Token | -- |

<!-- GET /menus/my-menu — Personalized Menu Tree -->
```json
[
  {
    "id": "menu-1",
    "title": "Dashboard",
    "icon": "LayoutDashboard",
    "path": "/dashboard",
    "order": 1,
    "children": []
  },
  {
    "id": "menu-2",
    "title": "User Management",
    "icon": "Users",
    "path": null,
    "order": 2,
    "children": [
      { "id": "menu-3", "title": "Users", "path": "/users", "order": 1 },
      { "id": "menu-4", "title": "Roles", "path": "/roles", "order": 2 }
    ]
  }
]
```

## Papierkorb (Recycle Bin)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/recycle-bin` | Listet weich-gelöschte (soft-deleted) Entitäten. | recyclebin.view | -- |
| `POST` | `/api/v1/recycle-bin/{id}/restore` | Stellt eine Entität wieder her. | recyclebin.restore | -- |
| `DELETE` | `/api/v1/recycle-bin/{id}` | Löscht eine Entität dauerhaft (Purge). | recyclebin.purge | -- |

<!-- GET /recycle-bin — Deleted Items -->
```json
{
  "items": [
    {
      "id": "entity-uuid",
      "entityType": "Admin",
      "displayName": "John Doe (john@acme.com)",
      "deletedBy": "SuperAdmin",
      "deletedAt": "2026-02-19T14:30:00Z",
      "canRestore": true
    }
  ],
  "totalCount": 5
}
```

## Dateiverwaltung

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/files/upload` | Lädt eine Datei hoch. | Bearer Token | -- |
| `GET` | `/api/v1/files/{id}` | Lädt eine Datei herunter. | Bearer Token | -- |
| `DELETE` | `/api/v1/files/{id}` | Löscht eine hochgeladene Datei. | files.delete | -- |

| Constraint | Value |
| --- | --- |
| Max file size | 10 MB (configurable) |
| Max image dimensions | 4096 x 4096 px |
| Allowed image types | jpg, jpeg, png, gif, webp, svg |
| Allowed document types | pdf, doc, docx, xls, xlsx, csv |
| Avatar max size | 2 MB |
| Tenant logo max size | 5 MB |
| Storage providers | Local, Azure Blob, AWS S3, MinIO |

## Systemeinstellungen

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/settings` | Holt globale Systemeinstellungen. | settings.view | -- |
| `PUT` | `/api/v1/settings` | Aktualisiert Systemeinstellungen. | settings.update | -- |
| `POST` | `/api/v1/settings/reset` | Setzt alles auf Werkseinstellungen zurück. | settings.update | -- |

## 

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/health` |  | None | -- |
| `GET` | `/health/ready` | Health-Check für Datenbank, Cache und Storage. | None | -- |

<!-- GET /health — Response -->
```json
{
  "status": "Healthy",
  "totalDuration": "00:00:00.1234567",
  "entries": {
    "database": { "status": "Healthy", "duration": "00:00:00.0521" },
    "cache": { "status": "Healthy", "duration": "00:00:00.0012" },
    "blob-storage": { "status": "Healthy", "duration": "00:00:00.0345" },
    "hangfire": { "status": "Healthy", "duration": "00:00:00.0089" }
  }
}
```

---

## See Also

- [Admin-Verwaltungs-API](../../technical-docs/05-api-reference)
- [Audit & Compliance](../../technical-docs/04-security)
- [Webhook-, E-Mail- & Benachrichtigungs-API](../../technical-docs/05-api-reference)



---

# CRUD-System

useCrudViewModel Hook, GenericCrudView, DataTable und Formularsystem.

Das CRUD-System bietet eine vollständige, wiederverwendbare Lösung für List-/Detail-/Formularseiten.

## Architekturübersicht

**CRUD System Architecture**

```mermaid
graph TD
    view(["GenericCrudView"])
    %% view: Orchestrates table, dialogs, pagination
    datatable(["DataTable"])
    %% datatable: Flexible table with sorting, search, selection
    formDialog(["FormDialog"])
    %% formDialog: Create/Edit form in a dialog
    confirm["ConfirmDialog"]
    %% confirm: Delete/bulk action confirmation
    viewModel{{"useCrudViewModel"}}
    %% viewModel: Hook: all CRUD state & mutations
    repo["ICrudRepository"]
    %% repo: Data access abstraction
    view --> datatable
    view --> formDialog
    view --> confirm
    view -->|"uses"| viewModel
    viewModel -->|"calls"| repo
```

## useCrudViewModel Hook

Kapselt alle CRUD-bezogenen Zustände (Paginierung, Suche, Sortierung).

<!-- useCrudViewModel — Configuration -->
```typescript
interface CrudViewModelConfig<T, TCreate, TUpdate> {
  // Data fetching
  queryKey: string;
  fetchFn: (params: PaginationParams) => Promise<PaginatedResult<T>>;
  
  // Mutations (optional)
  createFn?: (data: TCreate) => Promise<T>;
  updateFn?: (id: string, data: TUpdate) => Promise<T>;
  deleteFn?: (id: string) => Promise<void>;
  
  // Bulk operations (optional)
  bulkDeleteFn?: (ids: string[]) => Promise<void>;
  bulkDeleteAllFn?: (filter: FilterParams, excludeIds: string[]) => Promise<void>;
  bulkActionFn?: (ids: string[], action: string) => Promise<void>;
  
  // Configuration
  defaultPageSize?: number;           // Default: 10
  searchDebounceMs?: number;          // Default: 300
  enableSelection?: boolean;          // Default: false
  enableBulkActions?: boolean;        // Default: false
  enableGlobalFilter?: boolean;       // Default: true
  staleTime?: number;                 // Default: 5 min
  
  // Form configuration
  formSchema?: ZodSchema;             // For validation
  defaultFormValues?: Partial<TCreate>;
  
  // Callbacks
  onCreateSuccess?: (item: T) => void;
  onUpdateSuccess?: (item: T) => void;
  onDeleteSuccess?: () => void;
  onError?: (error: Error) => void;
}
```

<!-- useCrudViewModel — Returned Interface -->
```typescript
interface CrudViewModelReturn<T> {
  // Data
  items: T[];
  totalCount: number;
  isLoading: boolean;
  error: Error | null;
  
  // Pagination
  page: number;
  pageSize: number;
  totalPages: number;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  
  // Search
  search: string;
  setSearch: (search: string) => void;
  debouncedSearch: string;
  
  // Sorting
  sortBy: string;
  sortDirection: 'asc' | 'desc';
  setSorting: (field: string, direction: 'asc' | 'desc') => void;
  
  // Selection
  selectedIds: Set<string>;
  selectAll: boolean;
  toggleSelect: (id: string) => void;
  toggleSelectAll: () => void;
  clearSelection: () => void;
  
  // CRUD operations
  create: UseMutationResult<T, Error, TCreate>;
  update: UseMutationResult<T, Error, { id: string; data: TUpdate }>;
  remove: UseMutationResult<void, Error, string>;
  
  // Dialog state
  isCreateDialogOpen: boolean;
  isEditDialogOpen: boolean;
  isDeleteDialogOpen: boolean;
  editingItem: T | null;
  deletingItem: T | null;
  openCreateDialog: () => void;
  openEditDialog: (item: T) => void;
  openDeleteDialog: (item: T) => void;
  closeDialogs: () => void;
  
  // Bulk
  bulkDelete: () => void;
  bulkAction: (action: string) => void;
}
```

## GenericCrudView Komponente

Orchestrierte DataTable, FormDialog und ConfirmDialog.

<!-- GenericCrudView — Usage Example -->
```tsx
<GenericCrudView
  crud={vm.table}
  columns={vm.columns}
  title={t("admins.title")}
  
  // Optional customization
  createButtonLabel={t("admins.create")}
  searchPlaceholder={t("admins.searchPlaceholder")}
  emptyMessage={t("admins.noData")}
  
  // Form configuration
  createForm={<AdminForm mode="create" />}
  editForm={<AdminForm mode="edit" item={vm.table.editingItem} />}
  
  // Slot components
  headerSlot={<FilterSection {...vm.filters} />}
  beforeTableSlot={<StatisticsSection {...vm.statistics} />}
/>
```

## Spaltensystem

<!-- Column Helper API — All Builder Methods -->
```typescript
const column = createColumnHelper<Admin>();

// Built-in column types:
column.index("No");                        // Auto-incrementing row number
column.text("firstName", t("name"));       // Simple text rendering
column.date("createdAt", t("date"));       // Formatted date (locale-aware)
column.date("createdAt", t("date"), {      // With custom format
  locale: "en-GB",
  format: "dd/MM/yyyy HH:mm"
});

column.status("isActive", t("status"), {   // Status badge with colors
  true:  { label: t("active"),   color: "success" },
  false: { label: t("inactive"), color: "danger" },
});

column.switch("isBlocked", t("block"), {    // Toggle switch
  getChecked: (row) => row.isBlocked,
  onChange: (row, checked) => vm.toggleBlock(row.id, checked),
  isLoading: vm.isBlockLoading,
});

column.link("email", t("email"), {          // Clickable link
  type: "email",                            // "email" | "phone" | "url"
});

column.image("avatarUrl", t("avatar"), {    // Image thumbnail
  width: 40, height: 40,
  fallback: "/default-avatar.png",
});

column.custom("actions", t("actions"), (row) => (  // Fully custom
  <ActionButtons
    onEdit={() => vm.table.openEditDialog(row)}
    onDelete={() => vm.table.openDeleteDialog(row)}
  />
));
```

## DataTable-Funktionen

### 🔍 Globale Suche

Entprellte Suche (Debounced) über alle Textspalten.

### 🔄 Spaltensortierung

Multidirektionale Sortierung per Klick.

### 📄 Paginierung

Serverseitig mit konfigurierbaren Seitengrößen.

### ☑️ Zeilenauswahl

Checkbox-Auswahl für Massenaktionen.

### 📱 Responsive Layout

Horizontales Scrollen auf mobilen Geräten.

### 🌐 RTL-Unterstützung

Automatische Ausrichtungsanpassung (z.B. für Arabisch).

## Formularsystem

Integriert Zod-Schemas mit GenericForm für Erstellen/Bearbeiten.

<!-- GenericForm + FormDialog — Usage -->
```tsx
// GenericForm provides schema-driven form rendering
<GenericForm
  schema={adminSchema}
  defaultValues={editingAdmin}
  onSubmit={(data) => crud.update.mutate({ id: admin.id, data })}
  isLoading={crud.update.isPending}
  fields={[
    { name: "firstName", label: t("firstName"), type: "text" },
    { name: "email", label: t("email"), type: "email" },
    { name: "roleId", label: t("role"), type: "select",
      options: roles.map(r => ({ value: r.id, label: r.name })) },
    { name: "isActive", label: t("active"), type: "switch" },
  ]}
/>

// FormDialog wraps GenericForm in a dialog
<FormDialog
  open={crud.isEditDialogOpen}
  onClose={crud.closeDialogs}
  title={t("admins.editTitle")}
>
  <GenericForm ... />
</FormDialog>

// ConfirmDialog for destructive actions
<ConfirmDialog
  open={crud.isDeleteDialogOpen}
  onConfirm={() => crud.remove.mutate(crud.deletingItem?.id)}
  onCancel={crud.closeDialogs}
  title={t("admins.deleteTitle")}
  message={t("admins.deleteMessage", { name: crud.deletingItem?.firstName })}
  variant="danger"
  isLoading={crud.remove.isPending}
/>
```

> [!TIP]
> Das System ist auf Erweiterung, nicht auf Modifikation ausgelegt.

---

## See Also

- [State Management](../../technical-docs/06-frontend)
- [Frontend-Architektur](../../technical-docs/02-architecture)
- [Lokalisierung (i18n)](../../technical-docs/06-frontend)



---

# State Management

TanStack Query, Zustand und lokale useState.

Kombiniert drei Tools für Server-Daten, UI-State und Komponenten-State.

## State-Kategorien

**State Management Architecture**

```mermaid
graph TD
    server(["Server State (TanStack Query v5)"])
    %% server: API data: admins, users, tenants, roles, etc.
    global{{"Global UI State (Zustand)"}}
    %% global: Auth, sidebar, theme, toasts
    local(["Local Component State (useState)"])
    %% local: Form inputs, modals, toggles
    lang(["Language State (LanguageProvider)"])
    %% lang: Arabic/English, RTL/LTR, translations
```

| State Type | Tool | Location | Persistence |
| --- | --- | --- | --- |
| Server Data | TanStack Query v5 | ViewModels | In-memory cache (configurable staleTime) |
| Auth/Session | Zustand + persist | @core/store | localStorage |
| Theme/Sidebar | Zustand | @core/store | Optional |
| Toasts | Zustand | @core/store | None |
| Language | LanguageProvider | @core/providers | localStorage |
| Form Inputs | useState / React Hook Form | Components | None |
| Modal/Toggle | useState | Components | None |

## TanStack Query (Server State)

Die einzige Quelle für API-Daten (Caching, Optimistic Updates).

<!-- Query Key Factory Pattern -->
```typescript
// Consistent query key structure for cache management
export const adminKeys = {
  all:     ["admins"] as const,
  lists:   ()           => [...adminKeys.all, "list"] as const,
  list:    (filters: F)  => [...adminKeys.lists(), filters] as const,
  details: ()           => [...adminKeys.all, "detail"] as const,
  detail:  (id: string) => [...adminKeys.details(), id] as const,
};

// Usage in ViewModel
const { data, isLoading } = useQuery({
  queryKey: adminKeys.list({ page, search, sortBy, sortDir }),
  queryFn: () => adminRepo.getAll({ page, search, sortBy, sortDir }),
  staleTime: 5 * 60 * 1000,  // 5 min
});

// Invalidation after mutation
const queryClient = useQueryClient();
queryClient.invalidateQueries({ queryKey: adminKeys.all });
```

## Mutationen & Cache-Invalidierung

<!-- Mutation Pattern with Cache Invalidation -->
```typescript
export function useCreateAdmin() {
  const queryClient = useQueryClient();
  const repo = container.adminRepository;
  const { t } = Language();

  return useMutation({
    mutationFn: async (data: CreateAdminInput) => {
      const result = await repo.create(data);
      if (result.isErr()) throw result.error;
      return result.value;
    },
    onSuccess: () => {
      // Invalidate all admin queries to refetch
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
      toast.success(t("admins.createSuccess"));
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
}
```

## Zustand (Globaler UI-State)

Speichert Themen, Sidebar-Status und Auth-Zustand.

| Store | Purpose | Persisted? |
| --- | --- | --- |
| useAuthStore | User session, tokens, permissions, impersonation | Yes (localStorage) |
| useUIStore | Sidebar open/collapsed, theme, mobile state | Optional |
| useToastStore | Toast notification queue (auto-dismiss) | No |

#### Auth Store

<!-- useAuthStore.ts — Key Interface -->
```typescript
interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isImpersonating: boolean;
  originalUser: User | null;
  
  // Actions
  login: (user: User, token: string, refreshToken: string) => void;
  logout: () => void;
  setUser: (user: User) => void;
  setTokens: (access: string, refresh: string) => void;
  startImpersonation: (targetUser: User, token: string) => void;
  stopImpersonation: () => void;
}
```

#### UI Store

<!-- useUIStore.ts — Sidebar & Theme -->
```typescript
interface UIState {
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  theme: 'light' | 'dark' | 'system';
  isMobile: boolean;
  
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  setIsMobile: (isMobile: boolean) => void;
}
```

## Lokalisierungs-State

Wird über LanguageProvider und localStorage verwaltet.

<!-- Language() Hook — API -->
```typescript
const {
  language,      // 'en' | 'ar'
  direction,     // 'ltr' | 'rtl'
  setLanguage,   // (lang: 'en' | 'ar') => void
  t,             // (key: string, vars?: Record<string, string>) => string
} = Language();

// Usage:
t('common.save');                           // "Save"
t('errors.minLength', { min: '8' });        // "Must be at least 8 characters"

// RTL-aware styling:
<div className={direction === 'rtl' ? 'text-right' : 'text-left'}>
```

## Anti-Patterns

|  |  |
| --- | --- |
| ❌ Store API data in Zustand (useEffect + fetch → Zustand setState) | ✅ Use TanStack Query for all server-state (useQuery + useQueryClient) |
| ❌ Prop-drill sidebar/theme state through 5+ components | ✅ Access Zustand directly where needed (useUIStore()) |
| ❌ Use [locale] file-based routing for i18n | ✅ Use LanguageProvider + t() function with localStorage persistence |
| ❌ Create new Zustand stores per module | ✅ Use hooks + TanStack Query per module; Zustand only for global UI |

---

## See Also

- [CRUD-System](../../technical-docs/06-frontend)
- [Frontend-Architektur](../../technical-docs/02-architecture)
- [Lokalisierung (i18n)](../../technical-docs/06-frontend)



---

# Lokalisierung (i18n)

LanguageProvider, t()-Funktion, Wörterbücher und RTL-Unterstützung.

SCRIPE verwendet ein modulbezogenes Lokalisierungssystem. Gemeinsame Schlüssel (~1.156) befinden sich in core/locales/. Jedes Modul besitzt seine Übersetzungen in einem co-lokalisierten locales/-Verzeichnis, die zur Erstellungszeit über module-registry.ts eifrig importiert werden, um seitenweise Laden ohne Flackern zu ermöglichen. Unterstützt Arabisch (RTL) und Englisch (LTR) mit automatischer Ausrichtungsanpassung, Schriftartänderungen und localStorage-Persistenz.

## Architektur

**Localization Architecture**

```mermaid
graph LR
    provider(["LanguageProvider"])
    %% provider: React Context + localStorage
    hook(["Language() Hook"])
    %% hook: language, direction, t()
    en(["en.ts Dictionary"])
    ar(["ar.ts Dictionary"])
    html{{"<html> Element"}}
    %% html: dir, lang attributes
    body{{"<body> Element"}}
    %% body: font-class
    provider --> hook
    provider --> en
    provider --> ar
    provider -->|"sets dir/lang"| html
    provider -->|"sets font"| body
```

## Wörterbuchstruktur

#### English (en.ts)

<!-- src/core/locales/en.ts — Sample -->
```typescript
export const en = {
  common: {
    loading: "Loading...",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    edit: "Edit",
    create: "Create",
    search: "Search",
    noData: "No data available",
    confirm: "Confirm",
    back: "Back",
  },
  auth: {
    login: "Login",
    logout: "Logout",
    email: "Email",
    password: "Password",
    forgotPassword: "Forgot Password?",
    register: "Register",
  },
  admins: {
    title: "Admin Management",
    create: "Create Admin",
    searchPlaceholder: "Search by name or email...",
    form: {
      firstName: "First Name",
      lastName: "Last Name",
      email: "Email Address",
      role: "Role",
    },
  },
  errors: {
    required: "This field is required",
    minLength: "Must be at least {{min}} characters",
    invalidEmail: "Invalid email address",
    serverError: "An error occurred. Please try again.",
  },
};
```

#### Arabic (ar.ts)

<!-- src/core/locales/ar.ts — Sample -->
```typescript
export const ar = {
  common: {
    loading: "جاري التحميل...",
    save: "حفظ",
    cancel: "إلغاء",
    delete: "حذف",
    edit: "تعديل",
    create: "إنشاء",
    search: "بحث",
    noData: "لا توجد بيانات",
    confirm: "تأكيد",
    back: "رجوع",
  },
  auth: {
    login: "تسجيل الدخول",
    logout: "تسجيل الخروج",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    forgotPassword: "نسيت كلمة المرور؟",
    register: "تسجيل",
  },
  admins: {
    title: "إدارة المشرفين",
    create: "إنشاء مشرف",
    searchPlaceholder: "البحث بالاسم أو البريد...",
    form: {
      firstName: "الاسم الأول",
      lastName: "الاسم الأخير",
      email: "البريد الإلكتروني",
      role: "الدور",
    },
  },
  errors: {
    required: "هذا الحقل مطلوب",
    minLength: "يجب أن لا يقل عن {{min}} أحرف",
    invalidEmail: "بريد إلكتروني غير صالح",
    serverError: "حدث خطأ. يرجى المحاولة مرة أخرى.",
  },
};
```

## Verwendung der t()-Funktion

<!-- t() Function — Usage Examples -->
```typescript
import { Language } from '@core/providers/LanguageProvider';

export function AdminForm() {
  const { t, language, direction } = Language();

  // Simple key access (dot notation)
  const title = t('admins.title');            // "Admin Management"

  // Nested key access
  const label = t('admins.form.firstName');   // "First Name"

  // With variable interpolation
  const error = t('errors.minLength', { min: '8' });
  // → "Must be at least 8 characters"

  // RTL-aware layout
  const align = direction === 'rtl' ? 'text-right' : 'text-left';

  // Language-specific logic
  const dateLocale = language === 'ar' ? 'ar-EG' : 'en-GB';

  return (
    <form dir={direction}>
      <label className={align}>{label}</label>
      <input placeholder={t('common.search')} />
    </form>
  );
}
```

## RTL/LTR-Unterstützung

Automatisches Umschalten von document.dir und CSS-Klassen.

| Feature | LTR (English) | RTL (Arabic) |
| --- | --- | --- |
| <html dir> | ltr | rtl |
| <html lang> | en | ar |
| <body class> | font-english | font-arabic |
| Text alignment | text-left | text-right |
| Sidebar position | Left | Right |
| Icon direction | → | ← |
| Number format | 1,234.56 | ١٬٢٣٤٫٥٦ |

## Hinzufügen neuer Übersetzungsschlüssel

### Step 1: 1. Modul-Lokalisierung erstellen oder aktualisieren

Fügen Sie neue Schlüssel zu den locales/{module}.en.ts und {module}.ar.ts Dateien Ihres Moduls hinzu. Fügen Sie diese nur zu core/locales/ hinzu, wenn der Schlüssel wirklich geteilt wird (Validierung, Navigation, gemeinsame UI).

### Step 2: 2. Registrierung im Modulregister

Registrieren Sie die Modul-Lokalisierungsdateien in core/locales/module-registry.ts. Neue Module, die über scripe new-module erstellt wurden, werden automatisch durch das CLI registriert.

### Step 3: 3. Verwendung von t() mit Modul-Namensraum

Rufen Sie t('moduleName.keyPath') mit dem Namensraum aus Ihrer Lokalisierungsdatei auf. Verwenden Sie für die Interpolation die Syntax {{variable}} und übergeben Sie die Variablen als zweites Argument.

> [!WARNING]
> Wir nutzen KEINE dateibasierte Lokalisierung wie [locale]/page.tsx.

---

## See Also

- [State Management](../../technical-docs/06-frontend)
- [Frontend-Architektur](../../technical-docs/02-architecture)
- [CRUD-System](../../technical-docs/06-frontend)



---

# Formularvalidierung

Zod-Schemas für Clients und FluentValidation für Server.

Ein zweistufiger Validierungsansatz.

## Validierungsarchitektur

**Validation Architecture (Frontend + Backend)**

```mermaid
graph TD
    frontend(["Frontend Validation"])
    zod(["Zod Schemas"])
    %% zod: Type-safe schema definitions
    rhf(["React Hook Form"])
    %% rhf: Form state + zodResolver
    backend{{"Backend Validation"}}
    fluent["FluentValidation"]
    %% fluent: Server-side validators
    pipeline["ValidationBehavior (AstraFlow mediator)"]
    frontend --> zod
    zod -->|"zodResolver"| rhf
    rhf -->|"API call"| backend
    backend --> fluent
    fluent --> pipeline
```

## Zod-Schemas (Client-Side)

<!-- Domain Entity Schema — Admin -->
```typescript
import { z } from 'zod';

// Domain entity schema (in domain/entities/)
export const AdminSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  firstName: z.string().min(2).max(50),
  lastName: z.string().min(2).max(50),
  phoneNumber: z.string().optional(),
  role: z.object({
    id: z.string().uuid(),
    name: z.string(),
  }),
  isActive: z.boolean(),
  isBlocked: z.boolean(),
  createdAt: z.string().datetime(),
  lastLoginAt: z.string().datetime().optional(),
});

export type Admin = z.infer<typeof AdminSchema>;

// Form-specific schemas (in presentation/viewmodels/)
export const CreateAdminSchema = z.object({
  email: z.string().email("Invalid email address"),
  firstName: z.string().min(2, "Must be at least 2 characters"),
  lastName: z.string().min(2, "Must be at least 2 characters"),
  password: z.string()
    .min(8, "Must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain an uppercase letter")
    .regex(/[0-9]/, "Must contain a number")
    .regex(/[^A-Za-z0-9]/, "Must contain a special character"),
  confirmPassword: z.string(),
  roleId: z.string().uuid("Please select a role"),
  phoneNumber: z.string().optional(),
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export type CreateAdminInput = z.infer<typeof CreateAdminSchema>;
```

## React Hook Form Integration

<!-- Form ViewModel with zodResolver -->
<!-- highlight lines: 5, 6, 27, 28, 29, 30, 31, 32 -->
```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

export function useCreateAdminViewModel() {
  const form = useForm<CreateAdminInput>({
    resolver: zodResolver(CreateAdminSchema),
    defaultValues: {
      email: '',
      firstName: '',
      lastName: '',
      password: '',
      confirmPassword: '',
      roleId: '',
    },
    mode: 'onBlur',  // Validate on blur for better UX
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateAdminInput) => adminRepo.create(data),
    onSuccess: () => {
      form.reset();
      toast.success(t('admins.createSuccess'));
    },
    onError: (error: ApiError) => {
      // Map server validation errors to form fields
      if (error.type === 'ValidationError') {
        error.errors.forEach(e => {
          form.setError(e.propertyName as any, {
            type: 'server',
            message: e.errorMessage,
          });
        });
      }
    },
  });

  return {
    form,
    onSubmit: form.handleSubmit(data => createMutation.mutate(data)),
    isSubmitting: createMutation.isPending,
  };
}
```

## Serverseitige Fehlerbehandlung

Server-Fehler werden über setError() den Feldern in der UI zugeordnet.

#### Backend Validator

<!-- CreateAdminValidator.cs — FluentValidation -->
```csharp
public class CreateAdminCommandValidator
    : AbstractValidator<CreateAdminCommand>
{
    public CreateAdminCommandValidator(IAdminRepository repo)
    {
        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("Email is required")
            .EmailAddress().WithMessage("Invalid email format")
            .MustAsync(async (email, ct) =>
                !await repo.ExistsAsync(e => e.Email == email))
            .WithMessage("Email already registered");

        RuleFor(x => x.Password)
            .NotEmpty().MinimumLength(8)
            .Matches("[A-Z]").WithMessage("Uppercase required")
            .Matches("[0-9]").WithMessage("Digit required")
            .Matches("[^a-zA-Z0-9]").WithMessage("Special char required");

        RuleFor(x => x.FirstName)
            .NotEmpty().Length(2, 50);
    }
}
```

#### Frontend Error Mapping

<!-- Error Response → form.setError() -->
```typescript
// Backend returns:
{
  "type": "ValidationError",
  "errors": [
    { "propertyName": "Email", "errorMessage": "Email already registered" },
    { "propertyName": "Password", "errorMessage": "Digit required" }
  ]
}

// Frontend maps to form:
error.errors.forEach(e => {
  const field = e.propertyName.charAt(0).toLowerCase()
              + e.propertyName.slice(1); // PascalCase → camelCase
  form.setError(field, {
    type: 'server',
    message: e.errorMessage,
  });
});
```

## Validierungsregeln Referenz

| Rule | Zod (Frontend) | FluentValidation (Backend) |
| --- | --- | --- |
| Required | z.string().min(1) | .NotEmpty() |
| Email | z.string().email() | .EmailAddress() |
| Min length | z.string().min(n) | .MinimumLength(n) |
| Max length | z.string().max(n) | .MaximumLength(n) |
| Regex | z.string().regex(r) | .Matches(r) |
| UUID | z.string().uuid() | Custom validator |
| Number range | z.number().min(n).max(m) | .InclusiveBetween(n, m) |
| Enum | z.enum([...]) | .IsInEnum() |
| Custom | z.refine(fn) | .Must(fn) / .MustAsync(fn) |
| Cross-field | z.refine() on parent | .Must() with context |
| Unique (async) | Custom hook | .MustAsync() with repo query |

---

## See Also

- [CRUD-System](../../technical-docs/06-frontend)
- [CQRS-Pipeline](../../technical-docs/02-architecture)
- [State Management](../../technical-docs/06-frontend)



---

# Komponentenbibliothek

shadcn/ui, GenericSelect, Theme-System und Platzierungsregeln.

Basierend auf zugänglichen Komponenten von shadcn/ui.

## shadcn/ui Grundlage

Unformatierte Primitive in @core/ui/.

| Category | Components | Location |
| --- | --- | --- |
| Form Inputs | Input, Textarea, Select, Checkbox, Switch, Radio, Slider | @core/ui/ |
| Layout | Card, Separator, Tabs, Accordion, Sheet, ScrollArea | @core/ui/ |
| Feedback | Alert, Toast, Badge, Progress, Skeleton | @core/ui/ |
| Overlay | Dialog, Popover, Tooltip, DropdownMenu, ContextMenu | @core/ui/ |
| Navigation | Breadcrumb, Pagination, Command, NavigationMenu | @core/ui/ |
| Data Display | Table, Avatar, Calendar | @core/ui/ |
| Custom | GenericSelect, ColorPicker, FilePicker, DateRangePicker | @core/ui/ (extended) |

## Komponenten-Architektur

<!-- Component Architecture Pattern — cn() utility -->
```typescript
// @core/ui/lib/utils.ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Usage in any component:
<button className={cn(
  "px-4 py-2 rounded-md font-medium",
  variant === "primary" && "bg-primary text-white",
  variant === "secondary" && "bg-secondary text-secondary-foreground",
  disabled && "opacity-50 cursor-not-allowed",
  className  // Allow consumer overrides
)} />
```

## GenericSelect Komponente

Unterstützt hierarchische Daten, Suche und Multi-Select.

<!-- GenericSelect — Usage Examples -->
```tsx
// Simple flat select
<GenericSelect
  options={roles}
  value={selectedRoleId}
  onChange={setSelectedRoleId}
  getLabel={(r) => r.name}
  getValue={(r) => r.id}
  placeholder={t("selectRole")}
  searchable
/>

// Hierarchical tree select (tenants)
<GenericSelect
  options={tenants}
  value={selectedTenantId}
  onChange={setSelectedTenantId}
  getLabel={(t) => t.name}
  getValue={(t) => t.id}
  getChildren={(t) => t.children}
  getParentId={(t) => t.parentTenantId}
  mode="tree"
  searchable
  placeholder={t("selectTenant")}
/>

// Multi-select (permissions)
<GenericSelect
  options={permissions}
  value={selectedPermIds}
  onChange={setSelectedPermIds}
  getLabel={(p) => p.name}
  getValue={(p) => p.id}
  getGroup={(p) => p.category}
  mode="multi"
  searchable
/>
```

## Theme-System

<!-- CSS Variables — Dark/Light Theme System -->
```css
:root {
  /* Light theme tokens */
  --background: 0 0% 100%;
  --foreground: 240 10% 3.9%;
  --card: 0 0% 100%;
  --card-foreground: 240 10% 3.9%;
  --primary: 240 5.9% 10%;
  --primary-foreground: 0 0% 98%;
  --secondary: 240 4.8% 95.9%;
  --muted: 240 4.8% 95.9%;
  --accent: 240 4.8% 95.9%;
  --destructive: 0 84.2% 60.2%;
  --border: 240 5.9% 90%;
  --ring: 240 5.9% 10%;
  --radius: 0.5rem;
}

.dark {
  --background: 240 10% 3.9%;
  --foreground: 0 0% 98%;
  --card: 240 10% 3.9%;
  --primary: 0 0% 98%;
  --primary-foreground: 240 5.9% 10%;
  --muted: 240 3.7% 15.9%;
  --border: 240 3.7% 15.9%;
}
```

## Komponentenkategorien

### 📝 Formular-Komponenten



### 📊 Chart-Komponenten



### 🎨 Layout-Komponenten



### 🔔 Feedback-Komponenten



### 📱 Responsive Design



### ♿ Barrierefreiheit (Accessibility)



## Regeln zur Platzierung

| Location | Purpose | Examples |
| --- | --- | --- |
| @core/ui/ | Shared, generic, reusable across all modules | Button, Input, Dialog, Toast |
| @core/ui/ (extended) | Generic but complex; module-agnostic | GenericSelect, DataTable, FormDialog |
| @modules/{name}/components/ | Domain-specific, only this module uses | AdminCard, TenantBadge, RolePicker |
| src/app/{route}/ | Route-specific tiny client fragments only | DarkModeToggle (extracted for SSR) |

> [!WARNING]
> NIEMALS UI-Komponenten direkt in src/app/ ablegen.

---

## See Also

- [CRUD-System](../../technical-docs/06-frontend)
- [Lokalisierung (i18n)](../../technical-docs/06-frontend)
- [Frontend-Architektur](../../technical-docs/02-architecture)



---

# Echtzeit (SignalR)

AuditHub, NotificationHub, React-Hooks und Gruppen-Scoping.

Echtzeit-Kommunikation für Benachrichtigungen und Audits.

## Echtzeit-Architektur

**Real-Time Communication Architecture**

```mermaid
graph LR
    backend(["ASP.NET Core"])
    signalr(["SignalR Hubs"])
    %% signalr: WebSocket + fallback
    provider(["SignalRProvider"])
    %% provider: React Context
    hooks{{"Custom Hooks"}}
    audit(["AuditHub"])
    notif(["NotificationHub"])
    backend --> signalr
    signalr --> audit
    signalr --> notif
    provider -->|"connects"| signalr
    hooks -->|"uses context"| provider
```

## SignalR Hubs

| Hub | Path | Purpose | Events |
| --- | --- | --- | --- |
| AuditHub | /hubs/audit | Real-time audit log streaming | AuditLogCreated |
| NotificationHub | /hubs/notification | Push notifications | NotificationReceived, UnreadCountChanged |

## SignalR Provider

<!-- SignalRProvider — Connection Management -->
<!-- highlight lines: 14, 15, 16, 26, 27 -->
```typescript
// Manages SignalR connections with automatic reconnection
export function SignalRProvider({ children }: { children: ReactNode }) {
  const { token } = useAuthStore();
  const [auditConnection, setAuditConnection] = useState<HubConnection | null>(null);
  const [notifConnection, setNotifConnection] = useState<HubConnection | null>(null);

  useEffect(() => {
    if (!token) return;

    // Create connection with auto-reconnect
    const audit = new HubConnectionBuilder()
      .withUrl(`${API_URL}/hubs/audit`, {
        accessTokenFactory: () => token,
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .configureLogging(LogLevel.Warning)
      .build();

    const notif = new HubConnectionBuilder()
      .withUrl(`${API_URL}/hubs/notification`, {
        accessTokenFactory: () => token,
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .build();

    audit.start().catch(console.error);
    notif.start().catch(console.error);

    setAuditConnection(audit);
    setNotifConnection(notif);

    return () => {
      audit.stop();
      notif.stop();
    };
  }, [token]);

  return (
    <SignalRContext.Provider value={{ auditConnection, notifConnection }}>
      {children}
    </SignalRContext.Provider>
  );
}
```

## React Hooks

#### Audit Stream

<!-- useAuditStream.ts -->
```typescript
export function useAuditStream(maxItems = 100) {
  const [logs, setLogs] = useState<AuditLogDto[]>([]);
  const { auditConnection } = useSignalR();

  useEffect(() => {
    if (!auditConnection) return;

    const handler = (log: AuditLogDto) => {
      setLogs(prev => [log, ...prev].slice(0, maxItems));
    };

    auditConnection.on("AuditLogCreated", handler);
    return () => auditConnection.off("AuditLogCreated", handler);
  }, [auditConnection, maxItems]);

  return { logs, clearLogs: () => setLogs([]) };
}
```

#### Notifications

<!-- useNotifications.ts -->
```typescript
export function useNotifications() {
  const [unreadCount, setUnreadCount] = useState(0);
  const { notifConnection } = useSignalR();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!notifConnection) return;

    notifConnection.on("NotificationReceived", (notif) => {
      // Invalidate notifications query to show new ones
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      toast.info(notif.title);
    });

    notifConnection.on("UnreadCountChanged", (count: number) => {
      setUnreadCount(count);
    });

    return () => {
      notifConnection.off("NotificationReceived");
      notifConnection.off("UnreadCountChanged");
    };
  }, [notifConnection, queryClient]);

  return { unreadCount };
}
```

## Verbindungsstatus

| State | Description | Retry Timing |
| --- | --- | --- |
| Connected | Active WebSocket connection | — |
| Reconnecting | Lost connection, attempting reconnect | 0s → 2s → 5s → 10s → 30s |
| Disconnected | All retry attempts exhausted | Manual reconnect required |
| Connecting | Initial connection in progress | — |

> [!NOTE]
> SignalR Verbindungen sind strikt nach Mandanten isoliert.

---

## See Also

- [Audit & Compliance](../../technical-docs/04-security)
- [State Management](../../technical-docs/06-frontend)
- [Webhook-, E-Mail- & Benachrichtigungs-API](../../technical-docs/05-api-reference)



---

# Enterprise Datenbank-Migrationen

Adaptive EF Core-Architektur für SQL Server, Oracle und PostgreSQL.

Statt eines monolithischen DbContext verwendet SCRIPE streng typisierte, abgeleitete DbContexts für eine saubere Trennung der ModelSnapshot-Dateien.

## Abgeleitete DbContext-Topologie

Basierend auf einem abstrakten DbContext werden anbieterspezifische abgeleitete Klassen generiert.

**Derived DbContext Architecture**

```mermaid
graph TD
    base(["Abstract BaseDbContext"])
    %% base: Contains DbSets & Business Logic
    sqlserver(["SqlServerDbContext"])
    %% sqlserver: ModelSnapshot for SQL Server
    oracle(["OracleDbContext"])
    %% oracle: ModelSnapshot for Oracle
    postgres{{"PostgreSqlDbContext"}}
    %% postgres: ModelSnapshot for PostgreSQL
    sqlserver -->|"inherits"| base
    oracle -->|"inherits"| base
    postgres -->|"inherits"| base
```

## Laufzeit-Provider-Injektion

Dynamische Registrierung des korrekten Datenbankanbieters über appsettings.json.

<!-- DependencyInjection.cs — MultiProvider Registration -->
```csharp
// The AddMultiProviderDatabase extension method handles runtime resolution 
// based automatically on the appsettings.json "DatabaseProvider" flag.

services.AddMultiProviderDatabase<
    IdentityDbContext,                     // Base Abstract Context used by Repositories
    SqlServerIdentityDbContext,            // SQL Server Derived Context
    OracleIdentityDbContext,               // Oracle Derived Context
    PostgreSqlIdentityDbContext            // PostgreSQL Derived Context
>(configuration);
```

## Generierung von Multi-Provider-Migrationen

Die CLI generiert nahtlos parallele Migrationen für alle unterstützten Datenbanken.

<!-- scripe db add-migration -->
```bash
# All 3 providers at once (default)
$ scripe db add-migration Initial -m Identity

# Target a specific provider with -p
$ scripe db add-migration Initial -m Identity -p SqlServer

# Behind the scenes (all providers), the CLI executes:
# dotnet ef migrations add Initial -c SqlServerIdentityDbContext -o Migrations/SqlServer
# dotnet ef migrations add Initial -c OracleIdentityDbContext -o Migrations/Oracle
# dotnet ef migrations add Initial -c PostgreSqlIdentityDbContext -o Migrations/PostgreSql
```

> [!WARNING]
> Warnung: Bearbeiten Sie niemals die ModelSnapshot-Dateien manuell.

### Automatische Provider-Updates

Erkennt automatisch den aktiven Provider aus den Settings beim Ausführen von Updates.

<!-- scripe db update -->
```bash
# Auto-detect provider from appsettings.json
$ scripe db update -m Identity

# Override with a specific provider
$ scripe db update -m Identity -p Oracle

# Output:
# [INFO] Auto-detected database provider: SqlServer from appsettings.json
# [INFO] > dotnet ef database update --project "..." --context SqlServerIdentityDbContext
```

### Smart Force Removal (Rückgängig machen)

Sicheres Zurücksetzen von Migrationen für alle inaktiven Provider.

<!-- scripe db remove-migration -->
```bash
# Remove from all 3 providers (active first, then force for others)
$ scripe db remove-migration -m Identity

# Remove from a specific provider only (auto-applies --force if non-active)
$ scripe db remove-migration -m Identity -p SqlServer

# Output (all providers):
# [INFO] Auto-detected active provider: Oracle
# [INFO] Removing latest migration for active provider (Oracle)...
# [INFO] Force removing latest migration for SqlServer...
# [INFO] Force removing latest migration for PostgreSql...
```

## Hinzufügen eines neuen Datenbankanbieters

Einfacher 4-Schritte-Prozess zur Erweiterung (z.B. SQLite für Tests).

1. Erstellen einer abgeleiteten DbContext-Klasse.
2. Implementierung einer Factory.
3. Registrierung im DI-Container.
4. Ausführen des add-migration Befehls.

<!-- SqliteIdentityDbContextFactory.cs -->
```csharp
public class SqliteIdentityDbContextFactory : BaseIdentityDbContextFactory<SqliteIdentityDbContext>
{
    protected override void ConfigureOptions(DbContextOptionsBuilder optionsBuilder, string connectionString)
    {
        optionsBuilder.UseSqlite(connectionString, o => o.MigrationsAssembly(typeof(SqliteIdentityDbContext).Assembly.GetName().Name));
    }
}
```

---

## See Also

- [Dependency Injection (DI)](../../technical-docs/02-architecture)
- [Hochleistungsfähiges deterministisches Tooling](../../commercial-docs/15-developer)
- [Modul-System](../../technical-docs/02-architecture)



---

# Hintergrundjobs (Background Jobs)

Automatisch erkannte, anbieterunabhängige (Native, Hangfire, Quartz.NET) wiederkehrende Jobs — 31 Jobs in 6 Modulen ohne manuelle Verkabelung.

Das SCRIPE-Hintergrundjob-System basiert auf einem Prinzip: Einmal schreiben, auf jedem Anbieter ausführen. Jeder Job implementiert IAutoRegisteredJob und wird beim Start automatisch erkannt. Der Wechsel zwischen Native, Hangfire oder Quartz ist nur eine Konfigurationsänderung in appsettings.json — keine Codeänderungen.

## Architekturübersicht

Beim Start liest BackgroundJobsConfiguration den aktiven Anbieter aus appsettings.json und ruft GetServices<IAutoRegisteredJob>() auf, um jeden im DI-Container registrierten Job zu erkennen. Für jeden Job prüft es auf jobbezogene appsettings-Überschreibungen, parst Enabled und CronExpression und plant den Job dann über die API des Anbieters. Die Jobs selbst enthalten keinen anbieterspezifischen Code.

```mermaid
graph TD
    config(["[DE] appsettings.json
Provider + Per-Job Overrides"])
    %% config: [DE] Provider: Native | Hangfire | Quartz
Jobs: { id: { Enabled, CronExpression } }
    startup(["[DE] BackgroundJobsConfiguration
AddBackgroundJobsConfiguration()"])
    %% startup: [DE] Reads provider, discovers all jobs, schedules them
    discovery{{"[DE] Auto-Discovery Loop
GetServices<IAutoRegisteredJob>()"}}
    %% discovery: [DE] Scans DI container for every registered IAutoRegisteredJob
    schedule(["[DE] Schedule Each Job
If Enabled -> Register with provider API"])
    %% schedule: [DE] Uses CronExpression from appsettings override or job default
    execute["[DE] job.ExecuteAsync(ct)
At every cron tick"]
    %% execute: [DE] Provider-agnostic - job has zero knowledge of which provider runs it
    config -->|"[DE] drives"| startup
    startup -->|"[DE] triggers"| discovery
    discovery -->|"[DE] for each job"| schedule
    schedule -->|"[DE] on cron tick"| execute
```

## Der IAutoRegisteredJob-Vertrag

Jeder wiederkehrende Hintergrundjob in SCRIPE implementiert eine einzige Schnittstelle: IAutoRegisteredJob. Das ist der gesamte Vertrag — drei Eigenschaften und eine Methode. Die Schnittstelle schließt absichtlich jedes anbieterspezifische Konzept aus (keine Hangfire-Attribute, keine Quartz-Annotationen). Der Job weiß nicht, welcher Anbieter ihn ausführt.

<!-- IAutoRegisteredJob.cs — The Only Interface You Need -->
<!-- highlight lines: 5, 6, 14, 20, 25 -->
```csharp
public interface IAutoRegisteredJob
{
    // Unique job identifier — kebab-case: "{module}-{purpose}"
    // Examples: "identity-soft-delete-cleanup", "compliance-dsr-execution"
    string JobId { get; }

    // Standard 5-field CRON expression
    // Can be overridden per-job in appsettings.json at runtime
    string CronExpression { get; }

    // Default true — can be disabled in appsettings.json
    bool Enabled => true;

    // MUST be idempotent — safe to call multiple times
    // Provider calls this on every cron tick
    Task ExecuteAsync(CancellationToken ct = default);
}
```

## DI-Registrierung — Das kritische Zwei-Zeilen-Muster

Jeder Job erfordert genau zwei Zeilen DI-Registrierung in der DependencyInjection.cs seines Moduls. Das Weglassen der zweiten Zeile macht den Job für alle Anbieter völlig unsichtbar — er wird niemals erkannt oder geplant, und es gibt keinen Fehler oder keine Warnung.

<!-- DependencyInjection.cs — Critical Two-Line Pattern -->
<!-- highlight lines: 2, 5 -->
```csharp
// Line 1: Concrete type (enables constructor injection)
services.AddScoped<MyJob>();

// Line 2: Factory delegate (enables auto-discovery) — NEVER SKIP THIS
services.AddScoped<IAutoRegisteredJob>(sp =>
    sp.GetRequiredService<MyJob>());

// WHY TWO LINES?
// GetServices<IAutoRegisteredJob>() scans for everything registered AS IAutoRegisteredJob.
// Without line 2, the scan returns nothing for MyJob — it is invisible to all providers.
```

> [!CAUTION]
> **Überspringen Sie NIEMALS Zeile 2**
> 
> Der IAutoRegisteredJob-Factory-Delegat (Zeile 2) ist der Schlüssel, der die automatische Erkennung funktioniert. GetServices<IAutoRegisteredJob>() gibt nur Jobs zurück, die als IAutoRegisteredJob registriert sind. Jobs, die nur durch ihren konkreten Typ registriert sind, sind für alle drei Anbieter unsichtbar.

## Klassenhierarchie — Wählen Sie Ihre Basisklasse

Je nach benötigter Struktur haben Sie drei Möglichkeiten. Leichtgewichtige Jobs implementieren IAutoRegisteredJob direkt. Jobs, die strukturierte Zeitprotokolle benötigen, erben von RecurringJobBase. Cleanup-Jobs für soft-deleted Entitäten erben von SoftDeleteCleanupJob<TContext>.

| Klasse | Wann zu verwenden | Was Sie erhalten |
| --- | --- | --- |
| IAutoRegisteredJob (interface) | Der Job ist einfach und braucht keine Struktur | Nur der Vertrag — volle Kontrolle, keine Extras |
| RecurringJobBase (abstract) | Sie benötigen strukturierte Zeit- und Fehlerprotokolle | Automatische Start/Complete/Error-Logs mit verstrichener Zeit |
| SoftDeleteCleanupJob<TContext> (abstract) | Das Modul benötigt permanente Soft-Delete-Bereinigung | Automatische Entitätserkennung, geordnete FK-Löschung, Batching |

<!-- RecurringJobBase.cs — Timing + Structured Logging -->
```csharp
public abstract class RecurringJobBase : IAutoRegisteredJob
{
    protected ILogger Logger { get; }

    public abstract string JobId { get; }
    public abstract string CronExpression { get; }

    public async Task ExecuteAsync(CancellationToken ct = default)
    {
        var sw = Stopwatch.StartNew();
        Logger.LogInformation("[{JobId}] Starting", JobId);
        try
        {
            await ExecuteJobAsync(ct);
            Logger.LogInformation("[{JobId}] Completed in {Elapsed}ms", JobId, sw.ElapsedMilliseconds);
        }
        catch (Exception ex)
        {
            Logger.LogError(ex, "[{JobId}] Failed after {Elapsed}ms", JobId, sw.ElapsedMilliseconds);
            throw; // Let the provider handle retry
        }
    }

    protected abstract Task ExecuteJobAsync(CancellationToken ct);
}
```

## Anbietervergleich

Alle drei Anbieter verwenden genau dieselbe IAutoRegisteredJob-Schnittstelle. Der einzige Unterschied besteht darin, wie sie die Jobs planen und persistieren. Konfigurieren Sie den Anbieter in appsettings.json — das Wechseln erfordert null Codeänderungen.

| Feature | Native | Hangfire | Quartz |
| --- | --- | --- | --- |
| Job-Persistenz | Nur Memory — verloren bei Neustart | In SQL gespeichert — übersteht Neustarts | Memory (optionale DB-Speicherung) |
| Dashboard | Keines | /hangfire (Nur SuperAdmin) | Keines (Quartz.UI separat verfügbar) |
| Automatische Wiederholungen | Nein | Ja (konfigurierbare Wiederholungsanzahl) | Ja (über misfire policies) |
| Am besten für | Lokale Entwicklung, Unit-Tests | Produktion mit SQL Server | Produktion mit Oracle oder PostgreSQL |

<!-- appsettings.json — Switching Providers (no code change needed) -->
```json
{
  "BackgroundJobs": {
    "Provider": "Hangfire",          // "Native" | "Hangfire" | "Quartz"
    "PollingIntervalSeconds": 60,    // Native only
    "Jobs": {
      "identity-soft-delete-cleanup": {
        "Enabled": true,
        "CronExpression": "0 3 * * *"  // Override default cron
      },
      "analytics-report": {
        "Enabled": false               // Disable a job in this environment
      },
      "compliance-dsr-execution": {
        "CronExpression": "*/2 * * * *"  // Override cron only
      }
    }
  }
}
```

## Vollständiges Job-Inventar — Alle 33

Alle 33 wiederkehrenden Hintergrundjobs über die sechs Module hinweg. Jeder Job implementiert IAutoRegisteredJob. Standard-Crons können pro Umgebung in appsettings.json überschrieben werden.

### Core-Modul (5 Jobs)

| Job Class | JobId | Default Cron | Zweck |
| --- | --- | --- | --- |
| OutboxProcessorJob | core-outbox-processor | * * * * * | Verarbeitet ausstehende Outbox-Nachrichten und leitet sie an AstraFlow weiter |
| OutboxCleanupJob | core-outbox-cleanup | 0 5 * * * | Löscht verarbeitete Outbox-Nachrichten älter als 7 Tage |
| EmailProcessingJob | core-email-processing | * * * * * | Pusht verzögerte E-Mails über den EmailJobProcessor |
| WebhookRetryJob | webhook-retry | * * * * * | Verarbeitet persistierte Webhook-Retry-Warteschlange in 50er-Batches |
| WebhookLogCleanupJob | webhook-log-cleanup | 0 4 * * * | Löscht Webhook-Lieferprotokolle älter als 90 Tage |

### Identity-Modul (2 Jobs)

| Job Class | JobId | Default Cron | Zweck |
| --- | --- | --- | --- |
| IdentitySoftDeleteCleanupJob | identity-soft-delete-cleanup | 0 3 * * * | Löscht permanent soft-deleted Identity-Entitäten |
| AuthSessionCleanupJob | identity-auth-session-cleanup | 0 4 * * * | Bereinigt abgelaufene Authentifizierungssitzungen und Refresh-Token |

> [!NOTE]
> EmailProcessingJob und WebhookRetryJob/WebhookLogCleanupJob sind Basis-Infrastrukturjobs, die in der Identity-Modul-DI registriert sind, da sie von Identity-Diensten abhängen.

### Entitlements-Modul (12 Jobs)

| Job Class | JobId | Default Cron | Zweck |
| --- | --- | --- | --- |
| EntitlementsSoftDeleteCleanupJob | entitlements-soft-delete-cleanup | 0 3 * * * | Löscht permanent soft-deleted Entitlements-Entitäten |
| SubscriptionReconciliationJob | subscription-reconciliation | 0 2 * * * | Lässt Trials ablaufen, erneuert aktive Abonnements |
| TrialNotificationJob | trial-notification | 0 9 * * * | Sendet Trial-Ende-Erinnerungen 7, 3 oder 1 Tage vor Ablauf |
| DunningNotificationJob | dunning-notification | 0 10 * * * | Sendet zunehmend dringliche Mahnungen bei fehlgeschlagenen Zahlungen |
| EditionRolloutJob | edition-rollout | 0 1 * * * | Wendet geplante Upgrades und Downgrades an |
| UserSubscriptionReconciliationJob | user-subscription-reconciliation | 0 3 * * * | Tier-2 Benutzer-Abonnement-Abstimmung |
| AnalyticsSnapshotJob | analytics-snapshot | 0 0 * * * | Tägliche Umsatz/MRR/ARR-Snapshot-Aggregation |
| TenantHealthScoreJob | tenant-health-score | 0 6 * * * | Berechnet Gesundheits-Scores für alle aktiven Mandanten neu |
| AnalyticsReportJob | analytics-report | 0 7 * * 1 | Wöchentliche Generierung von Analyseberichten |
| CommissionInvoicingJob | commission-invoicing | 0 2 1 * * | Generiert monatlich konsolidierte Provisionsrechnungen |
| CommissionAutoChargeJob | commission-auto-charge | 0 6 * * * | Wiederholt fehlgeschlagene automatische Provisionsabbuchungen |
| PaymobRecurringBillingJob | paymob-recurring-billing | 0 4 * * * | Wiederkehrende Belastung gespeicherter Paymob-Kreditkarten |

### Compliance-Modul (7 Jobs)

| Job Class | JobId | Default Cron | Zweck |
| --- | --- | --- | --- |
| ComplianceSoftDeleteCleanupJob | compliance-soft-delete-cleanup | 0 3 * * * | Löscht permanent soft-deleted Compliance-Entitäten |
| DsrExecutionJob | compliance-dsr-execution | */5 * * * * | Führt ausstehende DSR-Anfragen alle 5 Minuten aus |
| DsrEscalationJob | compliance-dsr-escalation | 0 8 * * * | Warnt vor nahenden SLA-Fristen für DSRs |
| DsrExportCleanupJob | compliance-dsr-export-cleanup | 0 4 * * * | Löscht abgelaufene DSR-Exporte |
| RetentionEnforcementJob | compliance-retention-enforcement | 0 1 * * 0 | Setzt Datenaufbewahrungsrichtlinien durch |
| ConsentExpiryJob | compliance-consent-expiry | 0 0 * * * | Erklärt abgelaufene Benutzerzustimmungen für ungültig |
| ReportGenerationJob | compliance-report-generation | */2 * * * * | Pusht und generiert ausstehende Compliance-Berichte alle 2 Minuten |

### Plugins-Modul (3 Jobs)

| Job Class | JobId | Default Cron | Zweck |
| --- | --- | --- | --- |
| PluginsSoftDeleteCleanupJob | plugins-soft-delete-cleanup | 0 3 * * * | Löscht permanent soft-deleted Plugins, Definitionen und Ausführungsprotokolle nach Ablauf der Aufbewahrungsfrist |
| PluginHealthCheckJob | plugins-health-check | */15 * * * * | Fragt aktive Plugin-Sandbox-Umgebungen ab und meldet den Zustand |
| PluginDataCleanupJob | plugins-data-cleanup | 0 2 * * * | Bereinigt abgelaufene temporäre Datenbankschlüssel, die von Plugins erstellt wurden |

### Marketplace-Modul (4 Jobs)

| Job Class | JobId | Default Cron | Zweck |
| --- | --- | --- | --- |
| MarketplaceSoftDeleteCleanupJob | marketplace-soft-delete-cleanup | 0 3 * * * | Löscht permanent soft-deleted Listings, Einreichungen, Profile und Bewertungen nach Ablauf der Aufbewahrungsfrist |
| PayoutBatchJob | marketplace-payout-batch | 0 4 * * 1 | Sammelt ausstehende Einnahmen in Batch-Überweisungen und führt Auszahlungen über Stripe Connect aus |
| StaleSubmissionReminderJob | marketplace-stale-submission-reminder | 0 8 * * * | Sucht nach App-Einreichungen, deren Überprüfung seit >7 Tagen aussteht, und warnt Admins |
| InstallCountAggregationJob | marketplace-install-aggregation | */30 * * * * | Aggregiert flüchtige Installationszahlen in statische App-Listing-Zähler |

## Erstellen eines neuen Jobs

Befolgen Sie diese vier Schritte genau. Die einzigen erforderlichen Dateien sind die Jobklasse selbst und die zweizeilige DI-Registrierung. Alles andere wird automatisch verdrahtet.

### Step 1: Schritt 1 — Erstellen der Jobklasse

Erstellen Sie eine neue Datei in {Module}.Infrastructure/BackgroundJobs/. Verwenden Sie die kebab-case JobId-Konvention: '{module}-{purpose}'. Machen Sie ExecuteAsync idempotent.

<!-- ProductExpiryJob.cs -->
```csharp
// {Module}.Infrastructure/BackgroundJobs/ProductExpiryJob.cs
public class ProductExpiryJob : IAutoRegisteredJob
{
    private readonly IProductRepository _repo;
    private readonly IUnitOfWork _uow;
    private readonly ILogger<ProductExpiryJob> _logger;

    public ProductExpiryJob(
        IProductRepository repo,
        IUnitOfWork uow,
        ILogger<ProductExpiryJob> logger)
    {
        _repo = repo;
        _uow = uow;
        _logger = logger;
    }

    // Convention: "{module}-{purpose}" in kebab-case
    public string JobId => "products-expiry-check";
    public string CronExpression => "0 6 * * *"; // Daily at 6 AM

    public async Task ExecuteAsync(CancellationToken ct = default)
    {
        var expired = await _repo.GetExpiredProductsAsync(ct);
        foreach (var product in expired)
            product.MarkExpired();
        await _uow.SaveChangesAsync(ct);
        _logger.LogInformation("[{JobId}] Marked {Count} expired", JobId, expired.Count);
    }
}
```

### Step 2: Schritt 2 — Registrieren der DI mit zwei Zeilen

Fügen Sie in der DependencyInjection.cs des Moduls die genauen zwei Registrierungszeilen hinzu. Zeile 1 aktiviert die Konstruktorinjektion. Zeile 2 aktiviert die Auto-Erkennung. Überspringen Sie NIEMALS Zeile 2.

<!-- DependencyInjection.cs -->
```csharp
// Products.Infrastructure/DependencyInjection.cs
// BOTH lines are mandatory — never skip line 2
services.AddScoped<ProductExpiryJob>();
services.AddScoped<IAutoRegisteredJob>(sp =>
    sp.GetRequiredService<ProductExpiryJob>());
```

### Step 3: Schritt 3 — Appsettings-Überschreibung hinzufügen (Optional)

Für umgebungsspezifische Zeitpläne oder um den Job zu deaktivieren, fügen Sie eine Überschreibung in BackgroundJobs.Jobs hinzu, wobei die JobId als Schlüssel dient.

<!-- appsettings.json (optional override) -->
```json
{
  "BackgroundJobs": {
    "Jobs": {
      "products-expiry-check": {
        "Enabled": true,
        "CronExpression": "0 6 * * *"
      }
    }
  }
}
```

### Step 4: Schritt 4 — Kompilieren und Überprüfen

Führen Sie scripe build backend aus. Null Fehler bedeuten, dass der Job bereit ist. Die Auto-Erkennung übernimmt den Rest — keine manuelle Registrierung an anderer Stelle erforderlich.

<!-- Terminal -->
```bash
scripe build backend
# Must output: Build succeeded. 0 Error(s)
# Auto-discovery handles the rest — no other wiring needed
```

## SoftDeleteCleanupJob — FK-geordnete automatische Löschung

Die Basisklasse SoftDeleteCleanupJob<TContext> ist die fortschrittlichste Option. Sie erkennt automatisch alle ISoftDeletable-Entitätstypen im DbContext, sortiert sie topologisch und führt Batch-Löschungen durch.

```mermaid
graph TD
    cron["Cron Tick (3:00 Uhr)"]
    %% cron: Standard-Cron für Soft-Delete-Aufgaben
    init["SoftDeleteCleanupJob<TContext>"]
    %% init: Vom DI-Container instanziiert
    scan["ISoftDeletable entdecken"]
    %% scan: Reflexionsscan im DbContext für Entitäten, die ISoftDeletable implementieren
    filter["Abgelaufene Entitäten filtern"]
    %% filter: Datensätze finden, bei denen IsDeleted = true UND DeletedAt < DateTime.UtcNow.AddDays(-30)
    cascade["FK-bewusste Kaskade"]
    %% cascade: Behandelt Fremdschlüsseleinschränkungen in der richtigen Löschreihenfolge
    execute["Hartes Löschen"]
    %% execute: Ausführen von nativem SQL zum massenhaften Löschen unter Umgehung der EF-Änderungsverfolgung
    cron -->|"löst aus"| init
    init -->|"startet"| scan
    scan -->|"erstellt Abfrage"| filter
    filter -->|"ordnet"| cascade
    cascade -->|"entfernt"| execute
```

<!-- CLI — One Command to Add SoftDeleteCleanupJob -->
```bash
# Add soft-delete cleanup job to a module
scripe add-bg-service Products

# This generates:
# 1. Products.Infrastructure/BackgroundJobs/ProductsSoftDeleteCleanupJob.cs
# 2. Registers BOTH DI lines in Products.Infrastructure/DependencyInjection.cs
```

<!-- ProductsSoftDeleteCleanupJob.cs — Auto-Generated -->
<!-- highlight lines: 3, 4 -->
```csharp
// Minimum implementation — inherits FK-aware deletion logic
// Auto-discovers all ISoftDeletable entities in ProductsDbContext
public class ProductsSoftDeleteCleanupJob
    : SoftDeleteCleanupJob<ProductsDbContext>
{
    public ProductsSoftDeleteCleanupJob(
        ProductsDbContext context,
        IOptions<SoftDeleteCleanupOptions> options,
        ILogger<ProductsSoftDeleteCleanupJob> logger)
        : base(context, options, logger) { }

    public override string JobId => "products-soft-delete-cleanup";
    // CronExpression defaults to "0 3 * * *" from base class
}
```

> [!TIP]
> Der CLI-Befehl 'scripe add-bg-service {Module}' generiert die Job-Datei und fügt beide DI-Registrierungen in einem Schritt hinzu. Dies ist der empfohlene Weg, um einen SoftDeleteCleanupJob hinzuzufügen.

## Regeln

| ✅ MUST DO | ❌ NEVER |
| --- | --- |
| ✅ Eine Klasse pro Datei im BackgroundJobs/ Ordner | ❌ Importieren Sie niemals Hangfire- oder Quartz-Namespaces in Jobs |
| ✅ Registrieren Sie ZWEI Zeilen in DI (Konkreter Typ + Factory-Delegat) | ❌ Verwenden Sie niemals [AutomaticRetry] — globale Retries werden zentral konfiguriert |
| ✅ Verwenden Sie 5-Feld-CRON (KEIN Quartz 6-Feld-Format) | ❌ Rufen Sie niemals RecurringJob.AddOrUpdate<T>() in Modulcode auf |
| ✅ Machen Sie ExecuteAsync idempotent | ❌ Legen Sie Jobs niemals in Services/ oder einem anderen Ordner ab |
| ✅ Nach jeder Änderung kompilieren — scripe build backend | ❌ Registrieren Sie niemals als Singleton — verwenden Sie immer AddScoped |

> [!WARNING]
> Hintergrundjobs laufen AUSSERHALB des HTTP-Kontexts — es ist kein Mandantenkontext verfügbar. Jobs, die mandantenspezifische Daten manipulieren, MÜSSEN IServiceScopeFactory verwenden, um einen expliziten Mandanten-Scope zu erstellen.

---

## See Also

- [Domain Events](../../technical-docs/02-architecture)
- [Audit & Compliance](../../technical-docs/04-security)
- [Resilienz-Muster (Resilience)](../../technical-docs/07-infrastructure)
- [Enterprise Datenbank-Migrationen](../../technical-docs/07-infrastructure)



---

# SCRIPE CLI Tooling

Produktivitäts-CLI mit 79 Scaffolding-Templates und automatischem Wiring.

Eine node-basierte CLI für das fehlerfreie Scaffolding und Verdrahten (Wiring) von Modulen und Features.

## Kern-Befehle

Zwei fundamentale Befehle zum Generieren kompletter Architekturen.

### Modul-Scaffolding: new-module

Generiert 3-Schichten-Backend und Frontend-Skelett.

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

### Feature-Scaffolding: new-feature

Generiert Controller, CQRS-Handler, Views und Zod-Schemas aus einer DSL.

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

### Destruktive Tools

Ermöglicht das saubere Entfernen (Rollback) experimenteller Features.

<!-- Destructive Commands -->
```bash
# Remove a full module and aggressively rollback ALL auto-wiring safely
$ scripe remove-module Products --confirm

# Remove a specific feature/entity and rollback its DI and permissions
$ scripe remove-feature Products Invoice --confirm

# Auto-detect the most recent scaffolding and obliterate it
$ scripe remove-module --last --confirm
```

### Hintergrund-Dienste

Direktes Einbinden neuer Background-Worker in Hangfire.

<!-- Background Job Tooling -->
```bash
# Automatically generate and wire a Soft-Delete Cleanup Job (provider-agnostic)
$ scripe add-bg-service Products

$ scripe remove-bg-service Products
```

## Property DSL-Syntax

Verwendet die --properties (-p) Flag für schnelle Modell-Definition.

> [!NOTE]
> Syntax: PropertyName:Typ[:Modifier1][:Modifier2]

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

## 79 unveränderliche Vorlagen

Anstatt Standardarchitekturen manuell zu schreiben, erzwingt die CLI eine reine Clean Architecture durch 79 präzise Handlebars-Templates, die sich über 54 Backend-Dateien und 25 Frontend-Konfigurationen erstrecken und so die Qualität sichern.

| Backend Templates (54 Files) | Purpose |
| --- | --- |
|  | Domain Object Base Class |
|  | AstraFlow mediator Create/Update/Delete Records |
|  | Create specific handler |
|  | AstraFlow mediator Query Records |
|  | List Handler |
|  | REST API Controller |
|  | Full Database EF Core Context |
| ApplicationDI.cs.hbs / InfrastructureDI.cs.hbs | Dependency Injection Layers |
| en.json.hbs / ar.json.hbs | Localization dictionaries |

| Frontend Templates (25 Files) | Purpose |
| --- | --- |
|  | Frontend Module DI Container |
|  | Next.js App Router Page wrapper |
|  | Comprehensive Zod Entity Schema |
|  | API DTO Typings |
|  | DTO ↔ Entity mapper logic |
|  | TanStack React Query controller payload |
|  | SOLID-compliant Pure UI React Component |

## Automatisierte Security

Die generierten Controller werden sofort mit RBAC-Attributen geschützt.

| Security Feature | Attribute / Tool | Effect |
| --- | --- | --- |
| Authorization | [Authorize] | Force JWT Bearer on endpoints |
| Rate Limiting | [EnableRateLimiting("per-user")] | Sliding window 100 req/min limit |
| Role Guards | [AdminOnly] | Controller level route protection |
| Granular Permissions | [PermissionRequired("...")] | Claim/Policy checks per-endpoint |
| Query Limits | Math.Min(pageSize, 100) | Guards against memory exhaustion queries |

## Auto-Wiring (Verdrahtung)

Das wichtigste Feature: Die CLI trägt Klassen in DI, Routing und Docker vollautomatisch ein.

- Aktualisierung der .sln Datei.
- Registrierung in der Program.cs.
- Datenbank-Verbindungen in der appsettings.json.
- Microservice-Verweise im docker-compose.
- TypeScript Konstanten-Mapping für Next.js.
- Server-Routing Registrierung.
- Proxy-Umgebungsvariablen.

> [!TIP]
> Sauberes Entfernen aller Einträge ohne Breaking Changes.

## Datenbank & API-Synchronisierung

Hält Frontend und Backend voll synchron.

- Aktualisiert Datenbanken simultan.
- Konsumiert OpenAPI/Swagger für TypeScript-Generierung.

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

## CLI Projektkonfiguration

Liest die scripe.config.json im Projektstamm.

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

## Intelligente Namensgebung

Behandelt PascalCase, kebab-case und Pluralisierung automatisch.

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

### Ecosystem-Werkzeuge

Steuerung von Build-Pipelines und Entwicklungsservern aus einem Prompt.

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

## Vollständige Befehlsreferenz (v4.0)

Die SCRIPE-CLI bietet 123 Befehle in 10 verschiedenen Kategorien, die alle Phasen des Entwicklungs- und Betriebslebenszyklus abdecken. Unten finden Sie die vollständige Referenztabelle.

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

- [Enterprise Datenbank-Migrationen](../../technical-docs/07-infrastructure)
- [Hochleistungsfähiges deterministisches Tooling](../../commercial-docs/15-developer)



---

# Dateispeicher (File Storage)

Strategie-Muster für lokale Speicherung, Azure, S3 und MinIO.

Wechseln Sie Anbieter nahtlos; jeder Speicher ist mandantenbezogen.

## Speicherarchitektur

**File Storage Architecture (Strategy Pattern)**

```mermaid
graph TD
    interface(["IFileStorageService"])
    %% interface: Abstraction interface
    local(["LocalFileStorage"])
    %% local: wwwroot/ filesystem
    azure(["AzureBlobStorage"])
    %% azure: Azure Blob Containers
    aws{{"AwsS3Storage"}}
    %% aws: AWS S3 Buckets
    minio["MinIOStorage"]
    %% minio: Self-hosted S3-compatible
    local -->|"implements"| interface
    azure -->|"implements"| interface
    aws -->|"implements"| interface
    minio -->|"implements"| interface
```

## 

<!-- IFileStorageService — Contract -->
```csharp
public interface IFileStorageService
{
    Task<string> UploadAsync(Stream stream, string fileName,
        string folder, CancellationToken ct = default);

    Task<Stream?> DownloadAsync(string path,
        CancellationToken ct = default);

    Task<bool> DeleteAsync(string path,
        CancellationToken ct = default);

    Task<bool> ExistsAsync(string path,
        CancellationToken ct = default);

    Task<FileMetadata> GetMetadataAsync(string path,
        CancellationToken ct = default);

    string GetPublicUrl(string path);
}
```

## 

#### Local Storage

<!-- appsettings.json — Local -->
```json
{
  "FileStorage": {
    "Provider": "Local",
    "Local": {
      "BasePath": "wwwroot/uploads",
      "RequestPath": "/uploads",
      "MaxFileSizeMB": 10,
      "AllowedExtensions": [".jpg", ".png", ".pdf", ".docx"]
    }
  }
}
```

#### Azure Blob

<!-- appsettings.json — Azure Blob -->
```json
{
  "FileStorage": {
    "Provider": "AzureBlob",
    "AzureBlob": {
      "ConnectionString": "DefaultEndpointsProtocol=https;AccountName=...",
      "ContainerName": "scripe-uploads",
      "MaxFileSizeMB": 50,
      "EnableCDN": true,
      "CDNEndpoint": "https://cdn.scripe.dev"
    }
  }
}
```

#### AWS S3

<!-- appsettings.json — AWS S3 -->
```json
{
  "FileStorage": {
    "Provider": "AwsS3",
    "AwsS3": {
      "BucketName": "scripe-uploads",
      "Region": "us-east-1",
      "AccessKeyId": "AKIA...",
      "SecretAccessKey": "...",
      "MaxFileSizeMB": 50
    }
  }
}
```

#### MinIO

<!-- appsettings.json — MinIO (Self-Hosted) -->
```json
{
  "FileStorage": {
    "Provider": "MinIO",
    "MinIO": {
      "Endpoint": "minio.internal:9000",
      "BucketName": "scripe-uploads",
      "AccessKey": "minioadmin",
      "SecretKey": "minioadmin",
      "UseSSL": false
    }
  }
}
```

## 

<!-- Upload Flow with Validation -->
```csharp
// In Controller
[HttpPost("upload")]
[RequestSizeLimit(10_000_000)] // 10 MB
public async Task<IActionResult> Upload(IFormFile file)
{
    // 1. Validate file
    var validation = _fileValidator.Validate(file);
    if (!validation.IsValid)
        return BadRequest(validation.Errors);

    // 2. Generate safe filename
    var safeFileName = $"{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";

    // 3. Upload via storage service
    var path = await _storage.UploadAsync(
        file.OpenReadStream(),
        safeFileName,
        "avatars", // folder
        ct
    );

    // 4. Return public URL
    return Ok(new { url = _storage.GetPublicUrl(path) });
}
```

## Dateivalidierung

| Validation | Rule | Error Message |
| --- | --- | --- |
| File size | Max 10 MB (configurable) | File exceeds maximum size |
| Image dimensions | Max 4096×4096 px | Image dimensions too large |
| Extension whitelist | .jpg, .png, .gif, .webp, .pdf, .docx | File type not allowed |
| MIME type check | Verify MIME matches extension | File content doesn't match extension |
| Magic bytes | Check file header bytes | Corrupted or fake file detected |
| Filename sanitization | Remove special chars, limit length | Applied automatically |

> [!TIP]
> 

---

## See Also

- [System-API](../../technical-docs/05-api-reference)
- [Hintergrundjobs (Background Jobs)](../../technical-docs/07-infrastructure)
- [Datenschutz (Data Protection)](../../technical-docs/04-security)



---

# Resilienz-Muster (Resilience)

Polly-Richtlinien: Retry, Circuit Breaker und Timeouts.

Schutz vor vorübergehenden Ausfällen externer HTTP-Anrufe.

## Resilienz-Architektur

**Resilience Policy Pipeline**

```mermaid
graph LR
    req(["HTTP Request"])
    timeout["Timeout Policy"]
    %% timeout: 30s default
    retry{{"Retry Policy"}}
    %% retry: Exponential backoff
    circuit(["Circuit Breaker"])
    %% circuit: Fail-fast on degraded service
    service(["External Service"])
    req --> timeout
    timeout --> retry
    retry --> circuit
    circuit --> service
```

## Retry-Richtlinie

<!-- Retry Policy Configuration -->
<!-- highlight lines: 10, 11, 12, 13, 14, 15, 16, 17 -->
```csharp
/// <summary>
/// Configures retry with exponential or linear backoff + jitter.
/// Only retries on transient HTTP errors (5xx, 408, network errors).
/// </summary>
services.AddResilientHttpClient("InventoryService", configuration);

// Under the hood:
builder.AddRetry(new HttpRetryStrategyOptions
{
    MaxRetryAttempts = options.Retry.MaxRetryAttempts,        // Default: 3
    BackoffType = options.Retry.BackoffType == "Exponential"
        ? DelayBackoffType.Exponential
        : DelayBackoffType.Linear,
    Delay = TimeSpan.FromMilliseconds(options.Retry.BaseDelayMs), // Default: 500ms
    MaxDelay = TimeSpan.FromMilliseconds(options.Retry.MaxDelayMs), // Default: 30s
    UseJitter = options.Retry.UseJitter,                      // Default: true
    ShouldHandle = new PredicateBuilder<HttpResponseMessage>()
        .HandleResult(r => (int)r.StatusCode >= 500)
        .HandleResult(r => r.StatusCode == HttpStatusCode.RequestTimeout)
        .Handle<HttpRequestException>(),
});
```

| Attempt | Exponential Delay | Linear Delay | With Jitter |
| --- | --- | --- | --- |
| 1st retry | 500ms | 500ms | 500ms ± 250ms |
| 2nd retry | 1,000ms | 1,000ms | 1,000ms ± 500ms |
| 3rd retry | 2,000ms | 1,500ms | 2,000ms ± 1,000ms |
| 4th retry | 4,000ms | 2,000ms | 4,000ms ± 2,000ms |

## Circuit Breaker

Stoppt nach 5 Fehlern für 30 Sekunden Anrufe zum ausgefallenen Service.

<!-- Circuit Breaker Configuration -->
```csharp
builder.AddCircuitBreaker(new CircuitBreakerStrategyOptions<HttpResponseMessage>
{
    FailureRatio = options.CircuitBreaker.FailureRatio,      // Default: 0.5 (50%)
    MinimumThroughput = options.CircuitBreaker.MinThroughput, // Default: 10
    SamplingDuration = TimeSpan.FromSeconds(
        options.CircuitBreaker.SamplingDurationSeconds),       // Default: 30s
    BreakDuration = TimeSpan.FromSeconds(
        options.CircuitBreaker.BreakDurationSeconds),          // Default: 30s
    ShouldHandle = new PredicateBuilder<HttpResponseMessage>()
        .HandleResult(r => (int)r.StatusCode >= 500)
        .Handle<HttpRequestException>(),
});
```

| State | Behavior | Transitions To |
| --- | --- | --- |
| Closed (Normal) | Requests pass through normally | Open (when failure ratio > threshold) |
| Open (Tripped) | Requests fail-fast immediately (no call) | Half-Open (after break duration) |
| Half-Open (Testing) | One test request allowed through | Closed (on success) / Open (on failure) |

## Timeout-Richtlinie

<!-- Timeout Policy -->
```csharp
builder.AddTimeout(TimeSpan.FromSeconds(
    options.Timeout.TimeoutSeconds       // Default: 30
));

// When timeout triggers:
// - CancellationToken is cancelled
// - TimeoutRejectedException is thrown
// - Retry policy may retry the request
```

## Konfiguration

<!-- appsettings.json — Resilience Configuration -->
```json
{
  "Resilience": {
    "Retry": {
      "MaxRetryAttempts": 3,
      "BackoffType": "Exponential",
      "BaseDelayMs": 500,
      "MaxDelayMs": 30000,
      "UseJitter": true
    },
    "CircuitBreaker": {
      "FailureRatio": 0.5,
      "MinThroughput": 10,
      "SamplingDurationSeconds": 30,
      "BreakDurationSeconds": 30
    },
    "Timeout": {
      "TimeoutSeconds": 30
    }
  }
}
```

> [!TIP]
> 

---

## See Also

- [Backend-Architektur](../../technical-docs/02-architecture)
- [Hintergrundjobs (Background Jobs)](../../technical-docs/07-infrastructure)
- [API-Sicherheit](../../technical-docs/04-security)



---

# Gateway & Deployment

YARP-Proxy, Modulsystem, IIS und Kestrel.

Routet Anfragen und ermöglicht den flexiblen Betrieb.

## YARP Gateway

Das Gateway übernimmt SSL, Lastverteilung und Routing.

**Gateway Architecture**

```mermaid
graph LR
    client(["Frontend / Mobile"])
    gateway(["YARP Gateway"])
    %% gateway: Reverse proxy + load balancing
    identity(["Identity Module"])
    %% identity: Auth, Users, Roles
    inventory{{"Inventory Module"}}
    %% inventory: (Future)
    hr["HR Module"]
    %% hr: (Future)
    client --> gateway
    gateway -->|"/api/v1/auth/*"| identity
    gateway -->|"/api/v1/inventory/*"| inventory
    gateway -->|"/api/v1/hr/*"| hr
```

<!-- appsettings.json — YARP Route Configuration -->
```json
{
  "ReverseProxy": {
    "Routes": {
      "identity-route": {
        "ClusterId": "identity",
        "Match": { "Path": "/api/v1/{**catch-all}" },
        "Transforms": [
          { "PathPattern": "/api/v1/{**catch-all}" }
        ]
      },
      "hangfire-route": {
        "ClusterId": "identity",
        "Match": { "Path": "/hangfire/{**catch-all}" }
      },
      "hubs-route": {
        "ClusterId": "identity",
        "Match": { "Path": "/hubs/{**catch-all}" }
      }
    },
    "Clusters": {
      "identity": {
        "Destinations": {
          "primary": { "Address": "https://localhost:7001" },
          "secondary": { "Address": "https://localhost:7002" }
        },
        "LoadBalancingPolicy": "RoundRobin",
        "HealthCheck": {
          "Active": {
            "Enabled": true,
            "Interval": "00:00:30",
            "Timeout": "00:00:10",
            "Path": "/health"
          }
        }
      }
    }
  }
}
```

## Modulsystem beim Start

Gesteuert über die MODULE_NAME Umgebungsvariable.

<!-- Conditional Module Loading via Environment Variable -->
<!-- highlight lines: 2, 4, 21, 22, 23, 24 -->
```csharp
// Program.cs — Module registration
var moduleName = Environment.GetEnvironmentVariable("MODULE_NAME") ?? "all";

switch (moduleName.ToLower())
{
    case "identity":
        builder.Services.AddIdentityModule(configuration);
        break;
    case "inventory":
        builder.Services.AddInventoryModule(configuration);
        break;
    case "all":
    default:
        builder.Services.AddIdentityModule(configuration);
        builder.Services.AddInventoryModule(configuration);
        break;
}

// ModuleControllerFeatureProvider filters controllers per module
builder.Services.AddControllers()
    .ConfigureApplicationPartManager(manager =>
        manager.FeatureProviders.Add(
            new ModuleControllerFeatureProvider(moduleName)));
```

## Deployment-Modi

| Monolith-Modus |  |
| --- | --- |
| ✅ MODULE_NAME=all (all modules in one process) |  MODULE_NAME=identity (one module per process) |
| ✅ Single database connection string |  Per-module database |
| ✅ No YARP gateway needed |  YARP gateway routes to each service |
| ✅ Simpler deployment (1 process) |  Independent scaling per module |
| ✅ Shared appsettings.json |  Per-service configuration |
| ✅ Direct method calls between modules |  HTTP/gRPC between services |

## IIS Deployment

### Step 1: 

Führen Sie dotnet publish aus.

### Step 2: 

Weisen Sie das Ausgabeverzeichnis der Site zu.

### Step 3: 

Konfigurieren Sie MODULE_NAME und Connection Strings.

### Step 4: 

Stellen Sie 'No Managed Code' für out-of-process Hosting ein.

## Kestrel Konfiguration

<!-- Kestrel Production Configuration -->
```json
{
  "Kestrel": {
    "Endpoints": {
      "Https": {
        "Url": "https://0.0.0.0:7001",
        "Certificate": {
          "Path": "/certs/scripe.pfx",
          "Password": "cert-password"
        }
      },
      "Http": {
        "Url": "http://0.0.0.0:5001"
      }
    },
    "Limits": {
      "MaxConcurrentConnections": 100,
      "MaxRequestBodySize": 10485760,
      "RequestHeadersTimeout": "00:00:30"
    }
  }
}
```

> [!NOTE]
> Jeder Service lauscht im Microservice-Modus auf einem anderen Port.

---

## See Also

- [Dependency Injection (DI)](../../technical-docs/02-architecture)
- [Backend-Architektur](../../technical-docs/02-architecture)
- [Resilienz-Muster (Resilience)](../../technical-docs/07-infrastructure)



---

# Gesundheitsprüfungen & K8s-Probes

Enterprise-Health-Endpoints für Kubernetes Liveness-, Readiness- und Startup-Probes mit 5 individuellen Prüfungen.

SCRIPE bietet 5 Enterprise-Health-Endpoints, die für Kubernetes-Orchestrierung, Load-Balancer-Integration und Betriebsüberwachung konzipiert sind. Jeder Endpoint validiert spezifische Infrastrukturabhängigkeiten und liefert strukturierte JSON-Antworten.

## Health-Endpoint-Architektur

**Health Check Endpoint Architecture**

```mermaid
graph LR
    lb(["Load Balancer / K8s"])
    live(["/health/live"])
    %% live: Always 200
    startup(["/health/startup"])
    %% startup: DB migration + seed
    ready{{"/health/ready"}}
    %% ready: DB + Redis + Modules
    health["/health"]
    %% health: All checks (auth)
    deep["/health/deep"]
    %% deep: Full diagnostic (auth)
    lb --> live
    lb --> startup
    lb --> ready
    lb --> health
    lb --> deep
```

## Health-Endpoints

| Endpoint | Auth | Tag Filter | Checks Included | Use Case |
| --- | --- | --- | --- | --- |
| /health/live | None | Predicate = false (no checks) | None — always 200 if process is alive | K8s liveness probe — if this fails, K8s kills and restarts the pod |
| /health/startup | None | startup | Database (migrated?), Startup seed verification | K8s startup probe — has the app finished initializing? Allows up to 5 minutes |
| /health/ready | None | ready | Database, Redis, Module health (in-process or HTTP) | K8s readiness probe — if this fails, K8s removes pod from load balancer endpoints |
| /health | Bearer JWT | All (Predicate = true) | Database, Redis, SMTP, Storage, Startup, Modules | Admin health dashboard — detailed JSON response with durations and exceptions |
| /health/deep | Bearer JWT | deep | Database, Redis, SMTP, Storage, Modules | Full diagnostic for operations teams — includes exception details and data payloads |

## Individuelle Gesundheitsprüfungen

Jede Prüfung validiert eine bestimmte Infrastrukturabhängigkeit. Prüfungen laufen parallel für minimale Latenz. Fehlgeschlagene Prüfungen liefern detaillierte Fehlerinformationen ohne sensible Verbindungszeichenfolgen preiszugeben. Der Fehlerstatus ist pro Prüfung konfigurierbar — Datenbank- und Startup-Fehler geben Unhealthy zurück, während Redis, SMTP und Storage Degraded zurückgeben.

| Check | Tags | Failure Status | What It Validates | Failure Behavior |
| --- | --- | --- | --- | --- |
| DatabaseHealthCheck | db, ready, startup, deep | Unhealthy | SQL connectivity via SELECT 1 query (supports SqlServer, Oracle, PostgreSql) | Returns Unhealthy — no traffic is routed to this instance |
| RedisHealthCheck | cache, ready, deep | Degraded | Redis PING/PONG roundtrip (skips if Redis is not configured) | Returns Degraded — app falls back to in-memory cache automatically |
| SmtpHealthCheck | smtp, deep | Degraded | TCP socket connection to configured SMTP server and port | Returns Degraded — email sending disabled but app continues |
| StorageHealthCheck | storage, deep | Degraded | Blob storage provider write/read test file cycle | Returns Degraded — file uploads disabled but app continues |
| StartupHealthCheck | startup | Unhealthy | Verifies EF migrations are applied + seed data (SuperAdmin, default roles) exists | Returns Unhealthy during startup, Healthy once migration + seed complete |
| ModuleHealthCheck | modules, ready, deep | Degraded | Monolith: checks in-process module registration. Microservices: HTTP call to each service health endpoint | Returns Degraded if one or more modules are unreachable |

## Registrierung der Gesundheitsprüfungen

Gesundheitsprüfungen werden zentral in HealthCheckExtensions.cs mit expliziten Tags und Fehlerstatus registriert. Tags bestimmen, welcher Endpoint jede Prüfung einschließt.

<!-- HealthCheckExtensions.cs — Check Registration -->
```csharp
services.AddHealthChecks()
    // Database (primary dependency — Unhealthy = kill pod)
    .AddCheck<DatabaseHealthCheck>("database",
        HealthStatus.Unhealthy,
        tags: ["db", "ready", "startup", "deep"])
    // Redis (conditional — Degraded = keep pod, use fallback)
    .AddCheck<RedisHealthCheck>("redis",
        HealthStatus.Degraded,
        tags: ["cache", "ready", "deep"])
    // SMTP (email sending)
    .AddCheck<SmtpHealthCheck>("smtp",
        HealthStatus.Degraded,
        tags: ["smtp", "deep"])
    // Blob Storage (file uploads)
    .AddCheck<StorageHealthCheck>("storage",
        HealthStatus.Degraded,
        tags: ["storage", "deep"])
    // Startup (DB migrated + seed data present)
    .AddCheck<StartupHealthCheck>("startup",
        HealthStatus.Unhealthy,
        tags: ["startup"])
    // Module Health (monolith: in-process / microservice: HTTP)
    .AddCheck<ModuleHealthCheck>("modules",
        HealthStatus.Degraded,
        tags: ["modules", "ready", "deep"]);
```

## Kubernetes-Probe-Konfiguration

SCRIPEs Health-Endpoints korrespondieren direkt mit Kubernetes-Probe-Typen. Die Startup-Probe erlaubt bis zu 5 Minuten (30 Fehler × 10s Intervall) für die Datenbankmigration beim Erstdeployment.

<!-- Kubernetes Deployment — Health Probes -->
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: scripe-api
spec:
  replicas: 3
  template:
    spec:
      containers:
        - name: scripe
          image: scripe-api:latest
          ports:
            - containerPort: 5001
          # STARTUP: Allow up to 5 minutes for DB migration on first deploy
          startupProbe:
            httpGet:
              path: /health/startup
              port: 5001
            failureThreshold: 30    # 30 × 10s = 5 minutes max
            periodSeconds: 10
          # LIVENESS: Is the process alive? If not, K8s kills the pod
          livenessProbe:
            httpGet:
              path: /health/live
              port: 5001
            initialDelaySeconds: 5
            periodSeconds: 15
            timeoutSeconds: 3
            failureThreshold: 3
          # READINESS: Can this pod handle traffic? If not, remove from LB
          readinessProbe:
            httpGet:
              path: /health/ready
              port: 5001
            initialDelaySeconds: 10
            periodSeconds: 10
            timeoutSeconds: 5
            failureThreshold: 3
```

## Docker Compose Health Check

Für Docker Compose Deployments konfigurieren Sie Health Checks in der Service-Definition. Verwenden Sie /health/live für grundlegende Liveness und /health/ready für Readiness. Setzen Sie start_period, um Zeit für Datenbankmigrationen zu gewähren.

<!-- docker-compose.yml — Health Check Configuration -->
```yaml
services:
  scripe-api:
    image: scripe-api:latest
    ports:
      - "5001:5001"
    healthcheck:
      test: ["CMD-SHELL", "curl -f http://localhost:5001/health/live || exit 1"]
      interval: 30s
      timeout: 5s
      retries: 3
      start_period: 60s    # Wait for DB migration before checking
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_started

  # Monolith mode: single service with all modules
  # Microservice mode: one service per module with MODULE_NAME env var
  scripe-identity:
    image: scripe-api:latest
    environment:
      - MODULE_NAME=Identity
    healthcheck:
      test: ["CMD-SHELL", "curl -f http://localhost:5001/health/ready || exit 1"]
      interval: 30s
      timeout: 5s
      retries: 3
```

## Antwortformat

SCRIPE unterstützt zwei Antwortformate je nach Endpoint. Öffentliche Probe-Endpoints liefern minimales JSON. Authentifizierte Endpoints liefern detaillierte Antworten mit Dauern, Tags, Nutzdaten und Ausnahmedetails.

<!-- Minimal Response — /health/live, /health/startup, /health/ready -->
```json
{
  "status": "Healthy",
  "duration": 23.4567,
  "checks": [
    {
      "name": "database",
      "status": "Healthy",
      "description": null
    },
    {
      "name": "redis",
      "status": "Healthy",
      "description": "Redis not configured (using in-memory cache)"
    }
  ]
}
```

<!-- Detailed Response — /health, /health/deep (authenticated) -->
```json
{
  "status": "Healthy",
  "duration_ms": 45.789,
  "timestamp": "2026-04-06T21:00:00Z",
  "checks": [
    {
      "name": "database",
      "status": "Healthy",
      "description": "SQL Server connected",
      "duration_ms": 12.34,
      "tags": ["db", "ready", "startup", "deep"],
      "data": null,
      "exception": null
    },
    {
      "name": "smtp",
      "status": "Degraded",
      "description": "SMTP server unreachable",
      "duration_ms": 5000.0,
      "tags": ["smtp", "deep"],
      "data": { "host": "smtp.example.com", "port": "587" },
      "exception": {
        "type": "SocketException",
        "message": "Connection refused"
      }
    }
  ]
}
```

## Umgebungsspezifischer Leitfaden

| Environment | Recommended Endpoints | Configuration Notes |
| --- | --- | --- |
| Development (local) | /health/live, /health/ready | Run without Redis/SMTP — checks return Degraded but app works. Use in-memory cache fallback. |
| Docker Compose | /health/live (healthcheck), /health/ready | Set start_period: 60s to allow migrations. Use depends_on with service_healthy condition. |
| Kubernetes | /health/live, /health/startup, /health/ready | Use all 3 probes. startupProbe with 30 × 10s = 5 min for migration. readinessProbe gates traffic. |
| IIS (Windows Server) | /health, /health/deep | No K8s probes needed. Use /health for load balancer health check and /health/deep for SCOM/monitoring. |
| Production (any) | All 5 endpoints | Wire /health and /health/deep to Grafana for monitoring dashboards. Set up alerts on Unhealthy status. |

> [!TIP]
> Für IIS-Deployments: Konfigurieren Sie die Application Request Routing (ARR) Health Probe mit /health/ready als Health-Check-URL. Für Azure App Service: Konfigurieren Sie den Health Check-Pfad = /health/ready.

---

## See Also

- [Resilienz-Muster (Resilience)](../../technical-docs/07-infrastructure)
- [Gateway & Deployment](../../technical-docs/07-infrastructure)
- [Observability & Monitoring](../../technical-docs/07-infrastructure)



---

# Observability & Monitoring

OpenTelemetry-Tracing, Prometheus-Metriken, Grafana-Loki-Logging und vorkonfigurierte Alarmregeln für das Produktionsmonitoring.

SCRIPE implementiert einen vollständigen Observability-Stack auf Basis offener Standards: OpenTelemetry für verteiltes Tracing, Prometheus für die Metrikerfassung, Grafana Loki für zentralisiertes Logging und Jaeger für die Trace-Visualisierung.

## Observability-Stack-Architektur

**SCRIPE Observability Stack**

```mermaid
graph TD
    app(["SCRIPE Backend"])
    %% app: OpenTelemetry SDK
    metrics(["Prometheus"])
    %% metrics: Scrapes /metrics
    traces(["Jaeger"])
    %% traces: OTLP gRPC :4317
    logs{{"Loki"}}
    %% logs: Serilog push API
    grafana["Grafana"]
    %% grafana: Unified dashboards
    app --> metrics
    app --> traces
    app --> logs
    metrics --> grafana
    traces --> grafana
    logs --> grafana
```

## Verteiltes Tracing (OpenTelemetry)

Das TracingBehavior erstellt einen OpenTelemetry-Span für jeden Command- und Query-Handler mit automatischer Modulerkennung, Anfragetypidentifikation und Dauermessung.

<!-- TracingBehavior.cs — AstraFlow mediator Pipeline Tracing -->
```csharp
/// <summary>
/// Creates an OpenTelemetry span for every SCRIPE request handler.
/// Auto-detects the module from the handler's namespace.
/// Pipeline order: Exception → Validation → Auth → FeatureCheck →
///                 Cache → TRACING → Audit → Handler
/// </summary>
public class TracingBehavior<TRequest, TResponse>
    : IPipelineBehavior<TRequest, TResponse>
{
    private static readonly ActivitySource Source = new("SCRIPE.Mediator");

    public async Task<TResponse> Handle(
        TRequest request, RequestHandlerDelegate<TResponse> next,
        CancellationToken ct)
    {
        var requestName = typeof(TRequest).Name;
        var kind = requestName.EndsWith("Query")
            ? "Query" : "Command";
        var module = DetectModule(typeof(TRequest).Namespace);

        using var activity = Source.StartActivity(
            $"AstraFlow mediator {kind}: {requestName}",
            ActivityKind.Internal);

        activity?.SetTag("astraflow.request_type", requestName);
        activity?.SetTag("astraflow.kind", kind);
        activity?.SetTag("astraflow.module", module);

        try
        {
            var response = await next();
            activity?.SetStatus(ActivityStatusCode.Ok);
            return response;
        }
        catch (Exception ex)
        {
            activity?.SetStatus(ActivityStatusCode.Error, ex.Message);
            activity?.RecordException(ex);
            throw;
        }
    }
}
```

| Span Tag | Example Value | Purpose |
| --- | --- | --- |
| astraflow.request_type | GetAdminsQuery | Identify the handler being executed |
| astraflow.kind | Query / Command | Distinguish read vs write operations |
| astraflow.module | Identity / Entitlements | Filter traces by module in Jaeger UI |
| astraflow.duration_ms | 45 | Performance profiling and SLA monitoring |
| otel.status_code | OK / ERROR | Error attribution and alert triggering |

## Prometheus-Metriken

Der /metrics-Endpoint stellt OpenTelemetry-Metriken im Prometheus-Textformat bereit. Prometheus scrapt diesen Endpoint alle 15 Sekunden.

<!-- prometheus.yml — Scrape Configuration -->
```yaml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

# Load alert rules
rule_files:
  - /etc/prometheus/alerts/*.yml

scrape_configs:
  # ── Monolith Mode (single target) ──
  - job_name: 'scripe-backend'
    static_configs:
      - targets: ['host.docker.internal:5001']
    metrics_path: '/metrics'
    scrape_interval: 15s

  # ── Microservice Mode (one target per module) ──
  # Uncomment and configure per deployed module:
  # - job_name: 'scripe-identity'
  #   static_configs:
  #     - targets: ['identity-service:5001']
  # - job_name: 'scripe-entitlements'
  #   static_configs:
  #     - targets: ['entitlements-service:5004']
  # - job_name: 'scripe-gateway'
  #   static_configs:
  #     - targets: ['gateway-service:5010']
```

| Metric | Type | Description |
| --- | --- | --- |
| http_server_request_duration_seconds | Histogram | HTTP request duration broken down by method, path, and status code |
| http_server_active_requests | Gauge | Number of HTTP requests currently being processed |
| dotnet_gc_collections_total | Counter | GC collection count by generation (0, 1, 2) |
| process_cpu_seconds_total | Counter | Total CPU time consumed by the process |
| process_working_set_bytes | Gauge | Current working set memory in bytes |

## Zentralisiertes Logging (Serilog + Loki)

Serilog reichert jeden Logeintrag mit Maschinenname, Umgebung, Korrelations-ID, Mandanten-ID und Modul-Tag an. Bei konfiguriertem Loki werden Logs in Echtzeit gepusht.

<!-- ServiceExtensions.cs — Serilog + Loki Configuration -->
```csharp
builder.Host.UseSerilog((context, loggerConfig) =>
{
    loggerConfig
        .ReadFrom.Configuration(context.Configuration)
        .Enrich.FromLogContext()
        .Enrich.WithMachineName()
        .Enrich.WithEnvironmentName()
        .Enrich.WithProperty("Application", "SCRIPE");

    // Loki sink — opt-in via configuration
    // Leave Loki:Url empty in dev to disable (logs go to console only)
    // Set Loki:Url in staging/production to enable centralized logging
    var lokiUrl = context.Configuration["Loki:Url"];
    if (!string.IsNullOrEmpty(lokiUrl))
    {
        loggerConfig.WriteTo.GrafanaLoki(lokiUrl,
            labels: [
                new LokiLabel { Key = "app", Value = "scripe" },
                new LokiLabel { Key = "environment",
                    Value = context.HostingEnvironment.EnvironmentName },
            ],
            propertiesAsLabels: [
                "Application", "CorrelationId",
                "TenantId", "ModuleTag"
            ]);
    }
});
```

| Enrichment | Source | Purpose |
| --- | --- | --- |
| MachineName | System.Environment | Identify which server/container/pod emitted the log |
| EnvironmentName | ASPNETCORE_ENVIRONMENT | Distinguish Development/Staging/Production logs |
| CorrelationId | X-Correlation-ID header | Trace a single request across ALL log entries and services |
| TenantId | JWT claims (auto-extracted) | Filter logs by tenant in multi-tenant deployment |
| ModuleTag | Auto-detected from endpoint/namespace | Filter logs by module (Identity, Entitlements, Products, etc.) |
| Application | Static enrichment | Fixed label 'SCRIPE' — distinguish from other apps in shared Loki |

## Alarmregeln

Vorkonfigurierte Prometheus-Alarmregeln erkennen kritische und warnende Zustände. Kritische Alarme feuern bei hohen Fehlerraten, Datenbankausfällen und extremer Latenz.

| Alert | Severity | Condition | Action |
| --- | --- | --- | --- |
| HighErrorRate | Critical | >5% of requests return 5xx for 5 minutes | Page on-call engineer immediately |
| DatabaseDown | Critical | Health check fails for 1 minute | Auto-failover if configured, otherwise escalate |
| HighP99Latency | Critical | P99 response time >5s for 10 minutes | Scale up pods or investigate slow queries |
| ServiceDown | Critical | No metrics received for 2 minutes | Restart container, check deployment |
| HighP95Latency | Warning | P95 response time >2s for 5 minutes | Monitor trend, investigate if persists |
| AuthSpikeAnomaly | Warning | >50 auth failures in 5 minutes | Check for brute force attack, verify IP blocking |
| HighMemoryUsage | Warning | >85% memory utilization for 10 minutes | Investigate memory leak, check GC metrics |
| HighCPUUsage | Warning | >90% CPU usage for 5 minutes | Scale horizontally, profile hot paths |
| DiskSpaceLow | Warning | <10% free disk space | Clean old logs/snapshots, extend volume |

## Docker-Monitoring-Stack

Eine vorgefertigte Docker-Compose-Datei startet den kompletten Monitoring-Stack mit automatisch bereitgestellten Datenquellen, Dashboards und Alarmregeln.

<!-- Start Monitoring Stack -->
```bash
# Start the full monitoring stack (from SCRIPE root directory)
docker compose -f infrastructure/monitoring/docker-compose.monitoring.yml up -d

# ═══════════════════════════════════════════════════════════
# Access Points:
# ═══════════════════════════════════════════════════════════
# Grafana:    http://localhost:3001  (admin / scripe-admin)
# Prometheus: http://localhost:9090  (metrics store + alerts)
# Jaeger:     http://localhost:16686 (distributed tracing UI)
# Loki:       http://localhost:3100  (log aggregation API only)
#
# Your app exposes:
#   /metrics  → Prometheus scrapes this every 15s
#   OTLP :4317 → Jaeger receives traces via gRPC
#   Serilog   → Pushes logs to Loki (when Loki:Url is set)
# ═══════════════════════════════════════════════════════════

# Verify everything is running
docker ps --filter name=scripe- --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

# View Prometheus targets (should show "UP")
curl http://localhost:9090/api/v1/targets | jq '.data.activeTargets[].health'

# Stop the monitoring stack
docker compose -f infrastructure/monitoring/docker-compose.monitoring.yml down
```

## Observability-Konfiguration

<!-- appsettings.Development.json — Development (Console only) -->
```json
{
  "Observability": {
    "ExporterType": "Console",
    "ServiceName": "SCRIPE-Dev",
    "OtlpEndpoint": "http://localhost:4317",
    "TraceSampleRatio": 1.0,
    "EnablePrometheus": true,
    "Enabled": true
  },
  "Loki": {
    "Url": ""
  }
}
```

<!-- appsettings.Production.json — Production (Full stack) -->
```json
{
  "Observability": {
    "ExporterType": "Otlp",
    "ServiceName": "SCRIPE-Production",
    "OtlpEndpoint": "http://jaeger:4317",
    "TraceSampleRatio": 0.1,
    "EnablePrometheus": true,
    "Enabled": true
  },
  "Loki": {
    "Url": "http://loki:3100"
  }
}
```

| Environment | ExporterType | TraceSampleRatio | Loki:Url | Notes |
| --- | --- | --- | --- | --- |
| Development | Console | 1.0 (100%) | Empty (disabled) | All traces to console, no external deps needed |
| Docker Compose (local) | Otlp | 1.0 (100%) | http://loki:3100 | Full stack via monitoring compose, 100% sampling |
| Staging | Otlp | 0.5 (50%) | http://loki:3100 | Half traces sampled, validates production config |
| Production | Otlp | 0.1 (10%) | http://loki:3100 | 10% sampling to reduce overhead, all logs still pushed |
| IIS (Windows) | Otlp | 0.1 (10%) | http://loki-server:3100 | Point to your Grafana stack server hostname |

> [!WARNING]
> In der Produktion: TraceSampleRatio auf 0.1 setzen, Standard-Grafana-Passwort ändern, /metrics-Zugriff über Reverse-Proxy IP-Whitelist beschränken.

---

## See Also

- [Gesundheitsprüfungen & K8s-Probes](../../technical-docs/07-infrastructure)
- [Resilienz-Muster (Resilience)](../../technical-docs/07-infrastructure)
- [Enterprise Audit Trail](../../technical-docs/07-infrastructure)



---

# Enterprise Audit Trail

Vollständiges Audit-Logging mit automatischer Modulerkennung, Korrelationsverfolgung, Echtzeit-SignalR-Broadcasting und 45+ Ereignistypen.

SCRIPEs Enterprise Audit Trail erfasst jede bedeutende Aktion auf der Plattform — von Authentifizierungsereignissen über Entitätsmutationen bis hin zu Berechtigungsänderungen und Sicherheitsvorfällen.

## Audit-Trail-Architektur

**Audit Trail Data Flow**

```mermaid
graph LR
    action(["User Action"])
    middleware(["RequestLoggingMiddleware"])
    %% middleware: HTTP request capture
    interceptor(["AuditableEntityInterceptor"])
    %% interceptor: Entity change tracking
    service{{"AuditService"}}
    %% service: Common audit handler
    db(["AuditLogs Table"])
    %% db: Persistent storage
    signalr["SignalR Hub"]
    %% signalr: Real-time broadcast
    action --> middleware
    middleware --> service
    interceptor --> service
    service --> db
    service --> signalr
```

## AuditLog-Entitätsschema

Die AuditLog-Entität erfasst umfassenden Kontext für jedes auditierbare Ereignis. Alte und neue Werte werden als JSON-Snapshots gespeichert.

| Column | Type | Nullable | Purpose |
| --- | --- | --- | --- |
| Id | Guid | No | Unique audit entry identifier (auto-generated) |
| EventType | string(50) | No | Event classification — see Event Types table below |
| HttpMethod | string(10) | Yes | HTTP verb (GET, POST, PUT, DELETE) |
| Endpoint | string(500) | Yes | API path that was called (e.g., /api/admins/123) |
| EntityType | string(100) | Yes | Entity affected (Admin, Role, Tenant, Edition, etc.) |
| EntityId | string(100) | Yes | Encrypted entity ID (AES-256 encrypted) |
| OldValues | JSON (nvarchar max) | Yes | Previous state snapshot — stored for update/delete operations |
| NewValues | JSON (nvarchar max) | Yes | New state snapshot — stored for create/update operations |
| ChangedProperties | string(1000) | Yes | Comma-separated list of changed field names |
| UserId | Guid | Yes | Who performed the action (null for anonymous/system) |
| TenantId | Guid | Yes | Tenant context — used for scoping in tenant dashboards |
| Username | string(100) | Yes | Display name of the user who performed the action |
| IsAdmin | bool | No | Whether the user is an admin (for client-user distinction) |
| IpAddress | string(50) | Yes | Client IP address (IPv4 or IPv6) |
| UserAgent | string(500) | Yes | Browser/device user agent string |
| CorrelationId | string(50) | Yes | Links all audit entries from the same HTTP request |
| ModuleTag | string(50) | Yes | Auto-detected module (Identity, Entitlements, System, etc.) |
| StatusCode | int | Yes | HTTP response status code (200, 400, 401, 403, 500, etc.) |
| DurationMs | long | Yes | Request processing time in milliseconds |
| IsSuccess | bool | No | Whether the operation succeeded (default: true) |
| ErrorMessage | string(max) | Yes | Error details if operation failed |
| Metadata | JSON (nvarchar max) | Yes | Additional context data as JSON (e.g., batch counts, custom data) |
| Timestamp | DateTime | No | UTC timestamp of the event (default: DateTime.UtcNow) |

## Automatische Modulerkennung

Der AuditService bestimmt automatisch, welches Modul jedes Audit-Ereignis erzeugt hat, durch Analyse des API-Endpoint-Pfads oder Entitätstypnamens.

| Detection Source | Example Input | Detected Module | Priority |
| --- | --- | --- | --- |
| Event Type (hardcoded) | Login, LoginFailed, Logout | Identity | Highest — event-based override |
| Endpoint path | /api/admins/123 | Identity | Primary — URL-based detection |
| Endpoint path | /api/roles | Identity | Primary |
| Endpoint path | /api/tenants | Identity | Primary |
| Endpoint path | /api/editions | Entitlements | Primary |
| Endpoint path | /api/features | Entitlements | Primary |
| Endpoint path | /api/subscriptions | Entitlements | Primary |
| Endpoint path | /api/audit-logs | System | Primary |
| Endpoint path | /api/products | Products (auto-capitalized) | Fallback — unknown modules auto-mapped |
| Entity Type name | Admin, Role, Tenant | Identity | Secondary — entity-based detection |
| Entity Type name | Edition, Feature | Entitlements | Secondary |

<!-- AuditService.cs — Module Detection Logic -->
```csharp
private string DetectModule(AuditLog log)
{
    // Priority 1: Event-type hardcoded mapping
    if (log.EventType is AuditEventTypes.Login
        or AuditEventTypes.LoginFailed
        or AuditEventTypes.Logout
        or AuditEventTypes.TokenRefresh)
        return "Identity";

    // Priority 2: Endpoint path-based mapping
    if (!string.IsNullOrEmpty(log.Endpoint))
    {
        var segment = ExtractFirstSegment(log.Endpoint);
        return _endpointModuleMap.GetValueOrDefault(
            segment, Capitalize(segment));
    }

    // Priority 3: Entity type-based mapping
    if (!string.IsNullOrEmpty(log.EntityType))
        return _entityModuleMap.GetValueOrDefault(
            log.EntityType, "System");

    return "System"; // Fallback
}
```

## Audit-Ereignistypen (45+)

| Category | Event Types | Description |
| --- | --- | --- |
| Authentication | Login, LoginFailed, Logout, TokenRefresh | User session lifecycle events |
| CRUD Operations | Create, Update, Delete | Entity data mutations with old/new value snapshots |
| Security | AccessDenied, PrivilegeEscalationAttempt, AdminImpersonation | Security-sensitive or blocked actions |
| Password | PasswordChange, PasswordReset, PasswordChanged | Credential management events |
| Account | AccountLocked, AccountUnlocked, AdminStatusChanged | Account state changes |
| 2FA | TwoFactorEnabled, TwoFactorDisabled, TwoFactorVerified, BackupCodeUsed, BackupCodesRegenerated | Multi-factor authentication lifecycle |
| Session | SessionRevoked, AllSessionsRevoked | Session management and forced logout |
| RBAC | RoleAssigned, RoleUnassigned, PermissionGranted, PermissionRevoked, ScopeChanged | Access control changes |
| Tenant | TenantAccess, HierarchyAccess, TenantPermissionsUpdated, BulkTenantCascadeDelete | Tenant hierarchy and cross-tenant operations |
| Bulk Operations | BulkAdminDelete, BulkAdminStatusUpdate | Batch mutations affecting multiple entities |
| Profile | ProfileUpdated | User self-service profile changes |
| Guardian | GuardianAdminDeleteBlocked, GuardianAdminTransferBlocked, GuardianAdminDemoteBlocked, GuardianAdminDeactivateBlocked, GuardianRoleDeleteBlocked, GuardianRolePermissionBlocked, GuardianTenantCreated | Protection system enforcement — prevents destruction of critical resources |
| System | Request, Error | HTTP request logging and unhandled error tracking |

## Echtzeit-Broadcasting

Audit-Ereignisse (ausgenommen routinemäßige HTTP-Request-Logs) werden über SignalR an verbundene Clients gesendet. Ereignisse sind mandantenbezogen — Mandanten-Admins sehen nur ihre eigenen Ereignisse über mandantenspezifische Gruppen.

<!-- SignalR Audit Broadcasting -->
```csharp
// Audit events are broadcast to connected dashboards in real-time.
// Routine HTTP request logs (EventType == "Request") are excluded
// to avoid flooding the WebSocket channel.

if (log.EventType != AuditEventTypes.Request)
{
    var dto = MapToSignalRDto(log);

    // 1. Tenant-specific group (tenant admins see their own events)
    if (log.TenantId.HasValue)
    {
        await _hubContext.Clients
            .Group(HubGroupNames.ForTenant(log.TenantId.Value))
            .AuditEvent(dto);
    }

    // 2. Global group (super admins see everything)
    await _hubContext.Clients
        .Group(HubGroupNames.Global)
        .AuditEvent(dto);
}
```

## Audit-Log-Abfrage-API

Der Audit-Log-Abfrage-Endpoint unterstützt umfassende Filterung mit 12 Parametern. Alle Filter sind optional und kombinierbar. Ergebnisse sind paginiert (Standard: 20 Einträge, Maximum: 100) und nach Zeitstempel absteigend sortiert.

<!-- AuditLog Query Examples -->
```bash
# Get all audit logs (paginated)
GET /api/audit-logs?page=1&pageSize=20

# Filter by event type
GET /api/audit-logs?eventType=Login&page=1&pageSize=50

# Filter by module
GET /api/audit-logs?moduleTag=Identity

# Filter by date range
GET /api/audit-logs?dateFrom=2026-04-01&dateTo=2026-04-06

# Filter by user
GET /api/audit-logs?userId=<encrypted-id>

# Trace a request (find all logs from one HTTP request)
GET /api/audit-logs?correlationId=abc-123-def

# Combined filters
GET /api/audit-logs?eventType=Create&entityType=Admin&moduleTag=Identity&dateFrom=2026-04-01
```

| Filter Parameter | Type | Description |
| --- | --- | --- |
| eventType | string | Filter by AuditEventType (Login, Create, Update, Delete, etc.) |
| entityType | string | Filter by entity name (Admin, Role, Tenant, Edition) |
| userId | string (encrypted) | Filter by the user who performed the action |
| tenantId | string (encrypted) | Filter by tenant context |
| moduleTag | string | Filter by module (Identity, Entitlements, System) |
| dateFrom | datetime | Start of date range (ISO 8601 format) |
| dateTo | datetime | End of date range (ISO 8601 format) |
| correlationId | string | Trace all entries from a single HTTP request |
| isSuccess | bool | Filter by success/failure status |
| search | string | Full-text search across Endpoint, EntityType, Username |
| page | int | Page number (default: 1) |
| pageSize | int | Items per page (default: 20, max: 100) |

> [!TIP]
> Profi-Tipp: Verwenden Sie CorrelationId, um den vollständigen Lebenszyklus einer einzelnen HTTP-Anfrage über alle Audit-Einträge hinweg zu verfolgen.

---

## See Also

- [Audit-System](../../technical-docs/03-features)
- [Audit & Compliance](../../technical-docs/04-security)
- [Observability & Monitoring](../../technical-docs/07-infrastructure)



---

# Lasttests & Backup

k6-Performance-Testsuiten mit SLA-Schwellenwerten, CI/CD-Integration und Multi-Provider-Backup-Strategie.

SCRIPE enthält k6-Lasttestskripte zur Validierung von Performance-SLAs sowie eine umfassende Backup- und Disaster-Recovery-Strategie.

## k6-Testsuiten

Zwei vorgefertigte k6-Testsuiten decken die kritischen Benutzerreisen ab: Authentifizierungsabläufe und CRUD-Operationen.

| Test Suite | File | Stages | What It Tests |
| --- | --- | --- | --- |
| Auth Flow | tests/load/auth-flow.js | 2m ramp → 50 VUs × 5m → 1m ramp-down | Login → JWT retrieval → protected endpoints → health check → concurrent sessions |
| CRUD Operations | tests/load/crud-operations.js | 2m ramp → 30 VUs × 5m → 1m ramp-down | Create → Read (paginated) → Update → Delete with spike scenarios |

## SLA-Schwellenwerte

| Metric | Threshold | Description | SLA Impact |
| --- | --- | --- | --- |
| http_req_duration (P95) | < 2000ms | 95% of requests must complete within 2 seconds | Pipeline FAILS if breached |
| http_req_duration (P99) | < 5000ms | 99% of requests must complete within 5 seconds | Pipeline FAILS if breached |
| http_req_failed | < 1% | Less than 1% of requests may return errors | Pipeline FAILS if breached |
| http_req_duration (avg) | < 500ms | Average response time under 500ms | Pipeline FAILS if breached |
| scr_login_duration (P95) | < 3000ms | 95% of login requests complete in 3 seconds | Auth-specific SLA |
| scr_login_fail_rate | < 5% | Less than 5% of login attempts may fail | Auth reliability SLA |

## Auth-Flow-Testskript

Der auth-flow.js Test simuliert realistische Benutzerauthentifizierungsmuster: Login, Zugriff auf geschützte Endpoints mit JWT-Token und Health-Check-Verifizierung. Benutzerdefinierte Metriken (scr_login_duration, scr_login_fail_rate) verfolgen auth-spezifische SLAs.

<!-- tests/load/auth-flow.js — Key Sections -->
```javascript
import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// ── Custom Metrics (visible in k6 output + Grafana) ──
const loginDuration = new Trend('scr_login_duration', true);
const loginFailRate = new Rate('scr_login_fail_rate');
const tokenRefreshDuration = new Trend('scr_token_refresh_duration', true);

// ── Environment Configuration ──
const BASE_URL = __ENV.BASE_URL || 'http://localhost:5001';
const ADMIN_EMAIL = __ENV.ADMIN_EMAIL || 'superadmin@scripe.org';
const ADMIN_PASSWORD = __ENV.ADMIN_PASSWORD || 'P@ssw0rd';

export const options = {
  stages: [
    { duration: '2m', target: 50 },   // Ramp up to 50 concurrent users
    { duration: '5m', target: 50 },   // Sustain load for 5 minutes
    { duration: '1m', target: 0 },    // Ramp down gracefully
  ],
  thresholds: {
    'http_req_duration': ['p(95)<2000', 'p(99)<5000'],
    'scr_login_duration': ['p(95)<3000'],
    'scr_login_fail_rate': ['rate<0.05'],
    'http_req_failed': ['rate<0.01'],
  },
};

// Test Flow: Login → Protected Endpoint → Health Check
export default function () {
  group('1. Login', () => { /* POST /api/auth/login */ });
  group('2. Access Protected Endpoint', () => { /* GET /api/admins/current */ });
  group('3. Health Check', () => { /* GET /health/ready */ });
  sleep(Math.random() * 2 + 1); // Random 1-3s think time
}
```

## Lasttests ausführen

<!-- Running k6 Load Tests -->
```bash
# ═══════════════════════════════════════════════════════════
# INSTALL k6
# ═══════════════════════════════════════════════════════════
# Windows:  winget install k6  (or choco install k6)
# macOS:    brew install k6
# Linux:    sudo apt install k6
# Docker:   docker run --rm -i grafana/k6 run - <script.js

# ═══════════════════════════════════════════════════════════
# DEVELOPMENT (local backend)
# ═══════════════════════════════════════════════════════════
# Start your backend first: dotnet run (or scripe dev backend)
k6 run tests/load/auth-flow.js
k6 run tests/load/crud-operations.js

# ═══════════════════════════════════════════════════════════
# DOCKER COMPOSE (containerized backend)
# ═══════════════════════════════════════════════════════════
k6 run tests/load/auth-flow.js \
  --env BASE_URL=http://host.docker.internal:5001

# ═══════════════════════════════════════════════════════════
# STAGING / PRODUCTION (remote server)
# ═══════════════════════════════════════════════════════════
k6 run tests/load/auth-flow.js \
  --env BASE_URL=https://api.staging.scripe.org \
  --env ADMIN_EMAIL=staging-admin@scripe.org \
  --env ADMIN_PASSWORD=StrongP@ss123

# ═══════════════════════════════════════════════════════════
# CUSTOM PARAMETERS
# ═══════════════════════════════════════════════════════════
# Override VUs and duration for quick smoke tests
k6 run tests/load/auth-flow.js -u 10 --duration 30s

# Heavy load test (100 concurrent users, 10 minutes)
k6 run tests/load/auth-flow.js -u 100 --duration 10m

# Output to JSON for CI/CD analysis
k6 run tests/load/auth-flow.js --out json=results.json

# Output to Prometheus for Grafana dashboards
k6 run tests/load/auth-flow.js \
  --out experimental-prometheus-rw \
  --env K6_PROMETHEUS_RW_SERVER_URL=http://localhost:9090/api/v1/write
```

## CI/CD-Integration

k6 integriert sich in GitHub Actions, GitLab CI und Azure Pipelines. Tests laufen gegen eine containerisierte Backend-Instanz mit Health-Readiness-Warten vor der Ausführung. Die Pipeline schlägt automatisch fehl, wenn ein SLA-Schwellenwert überschritten wird.

<!-- GitHub Actions — Load Test Job -->
```yaml
name: Load Tests
on:
  schedule:
    - cron: '0 3 * * 1'    # Every Monday at 3 AM
  workflow_dispatch:         # Manual trigger

jobs:
  load-test:
    runs-on: ubuntu-latest
    services:
      api:
        image: scripe-api:latest
        ports: ['5001:5001']
        env:
          ASPNETCORE_ENVIRONMENT: Staging
          Database__Provider: SqlServer
          Database__ConnectionString: ${{ secrets.TEST_DB_CONNECTION }}
    steps:
      - uses: actions/checkout@v4

      - name: Wait for API readiness
        run: |
          for i in {1..30}; do
            curl -sf http://localhost:5001/health/ready && break
            sleep 5
          done

      - name: Run Auth Flow Test
        uses: grafana/k6-action@v0.3.1
        with:
          filename: tests/load/auth-flow.js
          flags: >-
            --env BASE_URL=http://localhost:5001
            --env ADMIN_EMAIL=${{ secrets.TEST_ADMIN_EMAIL }}
            --env ADMIN_PASSWORD=${{ secrets.TEST_ADMIN_PASSWORD }}
            --out json=auth-results.json

      - name: Run CRUD Operations Test
        uses: grafana/k6-action@v0.3.1
        with:
          filename: tests/load/crud-operations.js
          flags: >-
            --env BASE_URL=http://localhost:5001
            --env ADMIN_EMAIL=${{ secrets.TEST_ADMIN_EMAIL }}
            --env ADMIN_PASSWORD=${{ secrets.TEST_ADMIN_PASSWORD }}

      - name: Upload Results
        uses: actions/upload-artifact@v4
        if: always()
        with:
          name: k6-results
          path: auth-results.json
```

## Backup & Disaster Recovery

SCRIPE unterstützt Multi-Provider-Backup-Strategien mit spezifischen Werkzeugen und Frequenzen für jede Datenbank-Engine.

| Component | Strategy | Frequency | Retention | Recovery Tool |
| --- | --- | --- | --- | --- |
| SQL Server | Full + Differential + Transaction Log | Daily / Hourly / 15min | 30 days | SSMS Restore or T-SQL RESTORE DATABASE |
| Oracle | RMAN Full + Incremental + Archive Log | Weekly / Daily / Continuous | 30 days | RMAN RECOVER + RESTORE |
| PostgreSQL | pg_dump + WAL archiving | Daily + Continuous | 30 days | pg_restore + Point-in-Time Recovery |
| Redis | RDB snapshots + AOF persistence | Hourly + Real-time | 7 days | redis-cli --rdb / AOF replay |
| File Storage | Cloud provider snapshots or rsync | Daily | 90 days | Cloud console restore or rsync reverse |
| Audit Logs | Separate backup (compliance requirement) | Daily | 1 year minimum | SQL restore to read-only replica |

<!-- Backup & Recovery Commands -->
```bash
# ═══════════════════════════════════════════════════════════
# SQL SERVER BACKUP (Windows / Docker)
# ═══════════════════════════════════════════════════════════
# Full backup
sqlcmd -S localhost -U sa -P 'YourPassword' -Q \
  "BACKUP DATABASE Scripe TO DISK='/backups/scr_full.bak'"

# Point-in-time restore
sqlcmd -S localhost -U sa -P 'YourPassword' -Q \
  "RESTORE DATABASE Scripe FROM DISK='/backups/scr_full.bak' \
   WITH STOPAT='2026-04-06T20:00:00'"

# ═══════════════════════════════════════════════════════════
# POSTGRESQL BACKUP (Linux / Docker)
# ═══════════════════════════════════════════════════════════
# Full dump
pg_dump -h localhost -U scripe -d scr_db -F c > scr_backup.dump

# Restore
pg_restore -h localhost -U scripe -d scr_db scr_backup.dump

# ═══════════════════════════════════════════════════════════
# REDIS BACKUP
# ═══════════════════════════════════════════════════════════
# Trigger RDB snapshot
redis-cli BGSAVE

# Copy RDB file
cp /var/lib/redis/dump.rdb /backups/redis_$(date +%Y%m%d).rdb
```

> [!WARNING]
> Kritisch: Testen Sie Ihre Disaster-Recovery-Prozeduren vierteljährlich. Ein Backup, das nie wiederhergestellt wurde, ist kein Backup — es ist eine Hoffnung.

---

## See Also

- [Observability & Monitoring](../../technical-docs/07-infrastructure)
- [Resilienz-Muster (Resilience)](../../technical-docs/07-infrastructure)
- [Gesundheitsprüfungen & K8s-Probes](../../technical-docs/07-infrastructure)



---

# SCRIPE Studio

Visuelles Entwickler-Dashboard mit Echtzeit-Modulverwaltung, Code-Generatoren, Dev-Server-Steuerung und integriertem Terminal.

SCRIPE Studio ist ein visuelles Entwickler-Dashboard mit einer Echtzeit-Web-Oberfläche für Modulverwaltung, Code-Generatoren, Dev-Server-Steuerung, Datenbankoperationen, Docker-Verwaltung und mehr — alles in einem einzigen Browser-Tab.

## Studio-Architektur

Das Studio besteht aus zwei Komponenten: die Engine (Express + Socket.io + SQLite, Port 4201) für API-Anfragen, Befehlsausführung und Echtzeit-Streaming. Die UI (Next.js, Port 4200) bietet 19 Seiten für alle Aspekte des Entwicklungsworkflows.

## Sicherheitsmodell

Defense-in-Depth-Sicherheit: Token-Authentifizierung (pro Start generiert), Befehls-Whitelist-Validierung, zentralisierte Eingabesanierung, Rate Limiting (200 Req/Min pro IP), CORS-Whitelist (nur localhost) und URL-Validierung.

## Studio-Funktionen

- Dashboard — Gesundheitsscore, Aktivitäts-Feed, Modulstatistiken und Systemübersicht.
- Modul-Manager — Module erstellen, löschen, inspizieren und durchsuchen mit visueller UI und Echtzeit-Feedback.
- Code-Generatoren — Events, Spezifikationen, Validatoren, Enums, Hooks, Komponenten und Seiten über formularbasierte UI generieren.
- Dev-Server — Backend und Frontend mit Ein-Klick-Steuerung starten, stoppen und neustarten.
- Datenbank — Migrationen ausführen, Daten seeden, Migrationsstatus prüfen, Backups erstellen und Module zurücksetzen.
- Docker — Docker Compose-Dienste verwalten, Logs anzeigen, Container-Gesundheit prüfen.
- Terminal — Integriertes Terminal mit Befehlshistorie, ANSI-Ausgabe-Rendering und WebSocket-Streaming.
- Config-Editor — Umgebungsvariablen über .env, appsettings.json und scripe.config.json anzeigen und bearbeiten.
- Paket-Manager — npm- und NuGet-Pakete für Frontend und Backend hinzufügen, entfernen und aktualisieren.
- Sicherheits-Tools — JWT/AES-Schlüssel generieren, Schwachstellen-Audits durchführen und Umgebungsvollständigkeit prüfen.

## Studio-CLI-Befehle

Studio wird vollständig über die SCRIPE CLI gestartet und verwaltet. Der Befehl scripe studio unterstützt Dev-Modus (--dev), Produktionsmodus, Build-only (studio build), benutzerdefinierte Ports (--port, --engine-port) und Headless-Modus (--no-browser).

<!-- Studio Control Commands -->
```bash
# Launch Studio in production mode (auto-opens browser)
$ scripe studio

# Launch Studio in developer mode with hot-reloading enabled
$ scripe studio --dev

# Run build engine for Studio (without starting the service)
$ scripe studio build

# Start Studio with custom ports
$ scripe studio --port 4300 --engine-port 4301

# Start Studio without auto-opening the browser (headless mode)
$ scripe studio --no-browser
```

---

## See Also

- [SCRIPE CLI Tooling](../../technical-docs/07-infrastructure)
- [Übersicht](../../technical-docs/01-get-started)



---

# Frontend-Modul hinzufügen

Schritt-für-Schritt-Anleitung zur Erstellung eines Moduls nach dem SOLID-Muster.

Erstellen Sie ein Modul mit ViewModels, Zod-Schemas und DI.

## Voraussetzungen

- Node.js 18+ and pnpm installed
- Backend API running (see Quick Start guide)
- Understanding of SOLID View/ViewModel pattern

## Schritt-für-Schritt

### Step 1: 1. Struktur erstellen

Richten Sie das Verzeichnis ein.

### Step 2: 2. Entität definieren

Zod-Schema und TypeScript-Typ.

### Step 3: 3. Repository erstellen

API-Anrufe und Mapper.

### Step 4: 4. DI-Container

Das Repository im Frontend-DI registrieren.

### Step 5: 5. ViewModel bauen

useCrudViewModel konfigurieren.

### Step 6: 6. View erstellen

UI-Komponente (max. ~60 Zeilen).

### Step 7: 7. Route hinzufügen

Next.js page.tsx Connector.

## Modulstruktur

<!-- Module Directory Structure -->
```text
src/modules/inventory/
├── di.ts                        # Module DI container (wires sub-modules)
├── index.ts                     # Public exports (barrel file)
└── products/                    # Products sub-module folder
    ├── index.ts                 # Sub-module barrel
    ├── locales/                 # Translations owned by sub-module
    │   ├── products.en.ts
    │   ├── products.ar.ts
    │   └── index.ts
    └── src/
        ├── domain/
        │   ├── entities/
        │   │   └── Product.ts   # Rich domain entity class
        │   └── interfaces/
        │       ├── IProductService.ts
        │       └── IProductRepository.ts
        ├── data/
        │   ├── models/
        │   │   └── ProductModel.ts  # API DTO (ProductModel)
        │   ├── services/
        │   │   └── ProductService.ts # Service layer
        │   ├── mappers/
        │   │   └── ProductMapper.ts # DTO ↔ Domain Entity Mapper
        │   └── repositories/
        │       └── ProductRepository.ts # Repository implementation
        └── presentation/
            ├── viewmodels/
            │   └── useProductListViewModel.ts # UI-Logic ViewModel
            ├── views/
            │   └── ProductListView.tsx        # Pure presentation view
            └── components/
                ├── ProductStats.tsx
                └── ProductFilters.tsx
```

## Domain Entität

<!-- products/src/domain/entities/Product.ts -->
```typescript
export interface ProductData {
  id: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
  category: string;
  isActive: boolean;
  tenantId: string;
  createdAt: string;
  updatedAt?: string;
}

export class Product {
  constructor(private readonly data: ProductData) {}

  get id() { return this.data.id; }
  get name() { return this.data.name; }
  get sku() { return this.data.sku; }
  get price() { return this.data.price; }
  get quantity() { return this.data.quantity; }
  get category() { return this.data.category; }
  get isActive() { return this.data.isActive; }
  get tenantId() { return this.data.tenantId; }
  get createdAt() { return this.data.createdAt; }
  get updatedAt() { return this.data.updatedAt; }

  // Computed properties
  get displayName() { return this.data.name || "Unnamed"; }

  // Immutable update helper
  copyWith(updates: Partial<ProductData>): Product {
    return new Product({ ...this.data, ...updates });
  }
}
```

## Repository

#### Domain Repository Interface

<!-- products/src/domain/interfaces/IProductRepository.ts -->
```typescript
import { PagedResult, ListParams } from '@core/common/types';
import { Product } from '../entities/Product';

export interface IProductRepository {
  getAll(params: ListParams): Promise<PagedResult<Product>>;
  getById(id: string): Promise<Product>;
  create(data: CreateProductRequest): Promise<Product>;
  update(id: string, data: Partial<CreateProductRequest>): Promise<Product>;
  delete(id: string): Promise<void>;
}
```

#### Data Service

<!-- products/src/data/services/ProductService.ts -->
```typescript
import type { IApiService } from '@core/interfaces/api.interface';
import { API_ENDPOINTS, buildUrl } from '@core/config/api-endpoints';
import type { ProductModel } from '../models/ProductModel';

export class ProductService {
  constructor(private readonly api: IApiService) {}

  async getAll(params: ListParams): Promise<PagedResult<ProductModel>> {
    const url = buildUrl(API_ENDPOINTS.INVENTORY.LIST, params);
    return this.api.get<PagedResult<ProductModel>>(url);
  }

  async getById(id: string): Promise<ProductModel> {
    return this.api.get<ProductModel>(`${API_ENDPOINTS.INVENTORY.BASE}/${id}`);
  }

  async create(data: CreateProductRequest): Promise<ProductModel> {
    return this.api.post<ProductModel>(API_ENDPOINTS.INVENTORY.BASE, data);
  }

  async update(id: string, data: Partial<CreateProductRequest>): Promise<ProductModel> {
    return this.api.put<ProductModel>(`${API_ENDPOINTS.INVENTORY.BASE}/${id}`, data);
  }

  async delete(id: string): Promise<void> {
    await this.api.delete<void>(`${API_ENDPOINTS.INVENTORY.BASE}/${id}`);
  }
}
```

#### Data Mapper

<!-- products/src/data/mappers/ProductMapper.ts -->
```typescript
import { Product } from '../../domain/entities/Product';
import type { ProductModel } from '../models/ProductModel';

export class ProductMapper {
  static toEntity(dto: ProductModel): Product {
    // ALWAYS null-coalesce DTO fields in mappers to ensure type safety
    return new Product({
      id: dto.id ?? '',
      name: dto.name ?? '',
      sku: dto.sku ?? '',
      price: dto.price ?? 0,
      quantity: dto.quantity ?? 0,
      category: dto.category ?? '',
      isActive: dto.isActive ?? false,
      tenantId: dto.tenantId ?? '',
      createdAt: dto.createdAt ?? '',
      updatedAt: dto.updatedAt,
    });
  }
}
```

#### Data Repository

<!-- products/src/data/repositories/ProductRepository.ts -->
```typescript
import type { IProductRepository } from '../../domain/interfaces/IProductRepository';
import type { ProductService } from '../services/ProductService';
import { Product } from '../../domain/entities/Product';
import { ProductMapper } from '../mappers/ProductMapper';

export class ProductRepository implements IProductRepository {
  constructor(private readonly service: ProductService) {}

  async getAll(params: ListParams): Promise<PagedResult<Product>> {
    const result = await this.service.getAll(params);
    return {
      items: result.items.map(ProductMapper.toEntity),
      totalCount: result.totalCount,
    };
  }

  async getById(id: string): Promise<Product> {
    const model = await this.service.getById(id);
    return ProductMapper.toEntity(model);
  }

  async create(data: CreateProductRequest): Promise<Product> {
    const model = await this.service.create(data);
    return ProductMapper.toEntity(model);
  }

  async update(id: string, data: Partial<CreateProductRequest>): Promise<Product> {
    const model = await this.service.update(id, data);
    return ProductMapper.toEntity(model);
  }

  async delete(id: string): Promise<void> {
    await this.service.delete(id);
  }
}
```

## DI Container

<!-- di.ts — Module DI Container -->
```typescript
import { getModuleApiService } from '@core/services/api-factory';
import { ProductService } from './products/src/data/services/ProductService';
import { ProductRepository } from './products/src/data/repositories/ProductRepository';
import type { IProductRepository } from './products/src/domain/interfaces/IProductRepository';

export interface InventoryContainer {
  productRepository: IProductRepository;
}

let _container: InventoryContainer | null = null;

function getInventoryContainer(): InventoryContainer {
  if (!_container) {
    const apiService = getModuleApiService('INVENTORY');
    const productService = new ProductService(apiService);
    _container = {
      productRepository: new ProductRepository(productService),
    };
  }
  return _container;
}

export const inventoryContainer = {
  get productRepository() {
    return getInventoryContainer().productRepository;
  },
};
```

## ViewModel

<!-- useProductListViewModel.ts — Orchestrator -->
```typescript
'use client';
import { useCrudViewModel } from '@core/crud';
import { inventoryContainer } from '../../../di';
import { Product } from '../../domain/entities/Product';
import { column } from '@core/crud/helpers/column-helper';
import { useI18n } from '@core/providers/LanguageProvider';

export function useProductListViewModel() {
  const repo = inventoryContainer.productRepository;
  const { t } = useI18n();

  const table = useCrudViewModel<Product, CreateProductRequest, Partial<CreateProductRequest>>(['products'], {
    getAll: async (params) => {
      const res = await repo.getAll(params);
      return { items: res.items, pagination: { totalCount: res.totalCount } };
    },
    create: async (data) => {
      await repo.create(data);
    },
    update: async (id, data) => {
      await repo.update(id, data);
    },
    delete: async (id) => {
      await repo.delete(id);
    },
  });

  const columns = [
    column.index('No'),
    column.text('name', t('products.name')),
    column.text('sku', t('products.sku')),
    column.text('price', t('products.price')),
    column.status('isActive', t('status'), {
      true: { label: t('active'), variant: 'success' },
      false: { label: t('inactive'), variant: 'danger' }
    }),
  ];

  return { table, columns };
}
```

## View Komponente

<!-- views/ProductListView.tsx — Pure UI (~60 lines max) -->
```tsx
'use client';
import { GenericCrudView } from '@core/crud';
import { useProductListViewModel } from '../viewmodels/useProductListViewModel';
import { useI18n } from '@core/providers/LanguageProvider';

export function ProductListView() {
  const { table, columns } = useProductListViewModel();
  const { t } = useI18n();

  return (
    <GenericCrudView
      crud={table}
      columns={columns}
      title={t('products.title')}
      createButtonLabel={t('products.create')}
    />
  );
}
```

## Routen & Navigation

<!-- src/app/(modules)/inventory/page.tsx — Server Connector -->
```tsx
import { Metadata } from 'next';
import { ProductListView } from '@modules/inventory';

export const metadata: Metadata = {
  title: 'Inventory | SCRIPE',
  description: 'Manage products and inventory',
};

export default function InventoryPage() {
  return <ProductListView />;
}
```

> [!TIP]
> Checkliste für den PR: SOLID beachtet, keine Cross-Importe, Übersetzungen hinzugefügt.

---

## See Also

- [Frontend-Architektur](../../technical-docs/02-architecture)
- [CRUD-System](../../technical-docs/06-frontend)
- [Backend-Modul hinzufügen](../../technical-docs/08-tutorials)



---

# Backend-Modul hinzufügen

Erstellung eines Moduls mit Clean Architecture und CQRS.

Von der Entität über AstraFlow mediator bis zum Controller.

## Voraussetzungen

- .NET 8 SDK installed
- Oracle or SQL Server database configured
- Understanding of CQRS, AstraFlow mediator, and Clean Architecture

## Schritt-für-Schritt

### Step 1: 1. Projektstruktur

Domain, Application, Infrastructure Projekte.

### Step 2: 2. Entität

Ableitung von AuditableEntity.

### Step 3: 3. Commands

Erstellen, Aktualisieren, Löschen mit FluentValidation.

### Step 4: 4. Queries

GetById und GetPaged.

### Step 5: 5. Repository

EF Core Repository-Implementierung.

### Step 6: 6. DI-Registrierung

Services in AddXxxModule anmelden.

### Step 7: 7. Controller

REST-Endpunkte bereitstellen.

### Step 8: 8. Modul-Registrierung

Datenbankmigration anlegen.

## Projektstruktur

<!-- Backend Module — Project Structure -->
```text
src/Modules/Inventory/
├── Inventory.Application/
│   ├── Commands/
│   │   ├── CreateProduct/
│   │   │   ├── CreateProductCommand.cs
│   │   │   ├── CreateProductHandler.cs
│   │   │   └── CreateProductValidator.cs
│   │   └── UpdateProduct/
│   │       ├── UpdateProductCommand.cs
│   │       ├── UpdateProductHandler.cs
│   │       └── UpdateProductValidator.cs
│   ├── Queries/
│   │   ├── GetProducts/
│   │   │   ├── GetProductsQuery.cs
│   │   │   └── GetProductsHandler.cs
│   │   └── GetProductById/
│   │       ├── GetProductByIdQuery.cs
│   │       └── GetProductByIdHandler.cs
│   ├── DTOs/
│   │   ├── ProductDto.cs
│   │   └── CreateProductDto.cs
│   └── Mappings/
│       └── ProductMappingRule.cs
│
├── Inventory.Domain/
│   ├── Entities/
│   │   └── Product.cs
│   ├── Events/
│   │   ├── ProductCreatedEvent.cs
│   │   └── ProductUpdatedEvent.cs
│   └── Interfaces/
│       └── IProductRepository.cs
│
├── Inventory.Infrastructure/
│   ├── Data/
│   │   ├── InventoryDbContext.cs
│   │   └── Configurations/
│   │       └── ProductConfiguration.cs
│   ├── Repositories/
│   │   └── ProductRepository.cs
│   └── DependencyInjection.cs
│
└── Inventory.API/
    └── Controllers/
        └── ProductsController.cs
```

## Domain Entität

<!-- Domain/Entities/Product.cs -->
<!-- highlight lines: 5, 6, 16, 17, 20, 21, 22 -->
```csharp
/// <summary>
/// Product entity — inherits from AuditableEntity for automatic
/// CreatedAt/UpdatedAt/DeletedAt tracking and tenant awareness.
/// </summary>
public class Product : AuditableEntity, ITenantAwareEntity
{
    public string Name { get; set; } = string.Empty;
    public string SKU { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int Quantity { get; set; }
    public string Category { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    
    // ITenantAwareEntity
    public Guid TenantId { get; set; }
    public Tenant Tenant { get; set; } = null!;
    
    // Domain Events
    public void MarkCreated()
    {
        AddDomainEvent(new ProductCreatedEvent(Id, Name, SKU));
    }
}
```

## Commands & Handlers

#### Command

<!-- Commands/CreateProduct/CreateProductCommand.cs -->
```csharp
public record CreateProductCommand(
    string Name,
    string SKU,
    decimal Price,
    int Quantity,
    string Category
) : ICommand<ProductDto>;
```

#### Handler

<!-- Commands/CreateProduct/CreateProductHandler.cs -->
```csharp
public class CreateProductHandler
    : ICommandHandler<CreateProductCommand, ProductDto>
{
    private readonly IProductRepository _repo;
    private readonly AstraFlow.Mapper.IMapper _mapper;
    private readonly IDataScopeService _scope;

    public async Task<Result<ProductDto>> Handle(
        CreateProductCommand request, CancellationToken ct)
    {
        var product = new Product
        {
            Name = request.Name,
            SKU = request.SKU,
            Price = request.Price,
            Quantity = request.Quantity,
            Category = request.Category,
            TenantId = _scope.TenantId, // Auto tenant-scoped
        };

        product.MarkCreated(); // Raises domain event
        await _repo.AddAsync(product, ct);

        return Result.Success(_mapper.Map<ProductDto>(product));
    }
}
```

#### Validator

<!-- Commands/CreateProduct/CreateProductValidator.cs -->
```csharp
public class CreateProductValidator
    : AbstractValidator<CreateProductCommand>
{
    public CreateProductValidator(IProductRepository repo)
    {
        RuleFor(x => x.Name)
            .NotEmpty().MaximumLength(200);
        
        RuleFor(x => x.SKU)
            .NotEmpty().MaximumLength(50)
            .MustAsync(async (sku, ct) =>
                !await repo.ExistsAsync(p => p.SKU == sku))
            .WithMessage("SKU already exists");
        
        RuleFor(x => x.Price)
            .GreaterThan(0);
        
        RuleFor(x => x.Quantity)
            .GreaterThanOrEqualTo(0);
    }
}
```

## Dependency Injection

<!-- Infrastructure/DependencyInjection.cs -->
```csharp
public static class DependencyInjection
{
    public static IServiceCollection AddInventoryModule(
        this IServiceCollection services, IConfiguration config)
    {
        // DbContext
        services.AddDbContext<InventoryDbContext>(options =>
            options.UseOracle(config.GetConnectionString("DefaultConnection")));

        // Repositories
        services.AddScoped<IProductRepository, ProductRepository>();

        // Request handlers and validators are scanned centrally by AddCoreApplication
        // from the module marker types collected in API ModuleRegistration.

        return services;
    }
}
```

## API Controller

<!-- API/Controllers/ProductsController.cs -->
<!-- highlight lines: 4, 15, 21, 27 -->
```csharp
[ApiController]
[Route("api/v1/[controller]")]
[Authorize]
[PermissionRequired("products.view")]
public class ProductsController : ControllerBase
{
    private readonly ISender _sender;

    [HttpGet]
    public async Task<IActionResult> GetProducts(
        [FromQuery] GetProductsQuery query)
        => HandleResult(await _sender.Send(query));

    [HttpPost]
    [PermissionRequired("products.create")]
    public async Task<IActionResult> CreateProduct(
        [FromBody] CreateProductCommand command)
        => HandleResult(await _sender.Send(command));

    [HttpPut("{id}")]
    [PermissionRequired("products.update")]
    public async Task<IActionResult> UpdateProduct(
        Guid id, [FromBody] UpdateProductCommand command)
        => HandleResult(await _sender.Send(command with { Id = id }));

    [HttpDelete("{id}")]
    [PermissionRequired("products.delete")]
    public async Task<IActionResult> DeleteProduct(Guid id)
        => HandleResult(await _sender.Send(new DeleteProductCommand(id)));
}
```

## Modul Registrierung

<!-- Program.cs — Add Module -->
<!-- highlight lines: 2, 3, 8 -->
```csharp
// Add to the module switch in Program.cs:
case "inventory":
    builder.Services.AddInventoryModule(configuration);
    break;
case "all":
default:
    builder.Services.AddIdentityModule(configuration);
    builder.Services.AddInventoryModule(configuration); // NEW
    break;
```

> [!WARNING]
> Führen Sie immer dotnet ef migrations add AddYourEntity aus.

---

## See Also

- [CQRS-Pipeline](../../technical-docs/02-architecture)
- [Dependency Injection (DI)](../../technical-docs/02-architecture)
- [Frontend-Modul hinzufügen](../../technical-docs/08-tutorials)



---

# Compliance-Modul

GDPR, CCPA und PDPA Compliance-Automatisierung — Richtlinien, DSR-Verarbeitung, Einwilligungsmanagement, Datenaufbewahrung, Inventar und Berichtserstellung.

Das Compliance-Modul ist die integrierte Regulierungs-Engine von SCRIPE. Es hilft Betreibern und deren Mandanten, Datenschutzgesetze (GDPR, CCPA, PDPA) durch automatisierte Werkzeuge einzuhalten.

> [!NOTE]
> **Compliance-Hinweis**
> 
> Das Modul ist entscheidend für die Einhaltung gesetzlicher Vorschriften und die Vermeidung von Strafen. Stellen Sie sicher, dass alle Funktionen korrekt den Datenverarbeitungsrichtlinien zugeordnet sind.

## Was ist das Compliance-Modul?

Das Modul bietet sechs miteinander verbundene Subsysteme, die den gesamten Compliance-Lebenszyklus abdecken. Mandanten erhalten ein produktionsbereites System.

### FileText 



### Shield 



### Clock 



### Database 



### BarChart 



### Bell 



## Sechs Subsysteme

Jedes Subsystem behandelt eine bestimmte Compliance-Domäne:

```mermaid
graph TD
    dsr["Betroffenenanfragen (DSR) — Verwaltet Anfragen zu Rechten der Betroffenen (Export, Löschung, Berichtigung, Einschränkung)."]
    %% dsr: Verarbeitet Betroffenenanfragen (Export, Löschung, Berichtigung)
    consent["Einwilligungsmanagement — Protokolliert, verfolgt und prüft die Erteilung und den Widerruf von Benutzereinwilligungen."]
    %% consent: Unveränderliche Verfolgung von Einwilligungsstatus und Snapshots
    retention["Datenaufbewahrungsrichtlinien — Definiert, wie lange Daten aufbewahrt werden und was bei Ablauf geschieht (Löschen oder Anonymisieren)."]
    %% retention: Setzt Datenlöschrichtlinien basierend auf dem Alter durch
    inventory["Dateninventar — Ein Register aller personenbezogenen Datenkategorien, die die Plattform verarbeitet."]
    %% inventory: Ordnet sensible PII-Standorte modulübergreदाताओं zu
    reports["Compliance-Berichte — Generiert asynchrone, revisionssichere Berichte (GDPR-Übersicht, DSR-Zusammenfassung usw.)."]
    %% reports: Generiert RoPA- und DPIA-Compliance-Berichte
    identity["Identitätsmodul"]
    %% identity: Bietet Benutzer-/Admin-Kontext und Authentifizierung
    entitlements["Berechtigungsmodul"]
    %% entitlements: Steuert Compliance-Funktionen über Feature-Gates
    identity -->|"initiiert Anfragen"| dsr
    identity -->|"gewährt/widerruft"| consent
    entitlements -->|"steuert Richtlinien"| retention
    inventory -->|"leitet Löschung an"| dsr
    inventory -->|"zielt auf Daten"| retention
    dsr -->|"Audit-Trails"| reports
    consent -->|"Audit-Trails"| reports
```

## 



|  |  |  |  |
| --- | --- | --- | --- |
| GDPR |  | 30 days | €20M / 4% revenue |
| CCPA / CPRA |  | 45 days | $7,500 / violation |
| LGPD |  | 15 days | 2% revenue (R$50M cap) |
| POPIA |  | 30 days | R10M / imprisonment |
| PDPA |  | 30 days | SGD 1M |

## Backend-Architektur

Folgt dem SCRIPE-Standardlayout für 3-Projekt-Module (Domain / Application / Infrastructure) mit ComplianceDbContext.

<!-- ComplianceDbContext.cs -->
<!-- highlight lines: 3, 6, 9, 11 -->
```csharp
public class ComplianceDbContext : DbContext
{
    public DbSet<DataSubjectRequest> DsrRequests { get; set; }
    public DbSet<DsrModuleExecution> DsrModuleExecutions { get; set; }
    public DbSet<DsrStatusHistory> DsrStatusHistories { get; set; }
    public DbSet<ConsentRecord> ConsentRecords { get; set; }
    public DbSet<ConsentPurpose> ConsentPurposes { get; set; }
    public DbSet<ConsentSnapshot> ConsentSnapshots { get; set; }
    public DbSet<RetentionPolicy> RetentionPolicies { get; set; }
    public DbSet<RetentionExecution> RetentionExecutions { get; set; }
    public DbSet<DataInventoryItem> DataInventoryItems { get; set; }
    public DbSet<ComplianceReport> ComplianceReports { get; set; }
    public DbSet<RegulationProfile> RegulationProfiles { get; set; }
}
```

### 



|  |  |  |
| --- | --- | --- |
| Command | SubmitDsrCommand |  |
| Command | ReviewDsrCommand |  |
| Command | RecordConsentCommand |  |
| Command | UpdateRetentionPolicyCommand |  |
| Query | GetDsrListQuery |  |
| Query | GetConsentAnalyticsQuery |  |
| Query | GetComplianceDashboardQuery |  |

## Frontend-Architektur

Organisiert in sechs unabhängigen Submodulen unter src/modules/compliance/, die dem View/ViewModel-Muster folgen.

| Komponente | Verantwortung |
| --- | --- |
| modules.compliance.overview.tr1_1 | modules.compliance.overview.tr1_2 |
| modules.compliance.overview.tr2_1 | modules.compliance.overview.tr2_2 |

<!-- Module Structure -->
```text
src/modules/compliance/
├── di.ts                       # Dependency Injection container
├── index.ts                    # Public exports
├── dashboard/                  # Dashboard sub-module
│   └── src/presentation/views/
├── dsr/                        # Data Subject Requests
│   └── src/{domain,data,presentation}/
├── consent/                    # Consent Management
│   └── src/{domain,data,presentation}/
├── retention/                  # Retention Policies
│   └── src/{domain,data,presentation}/
├── inventory/                  # Data Inventory
│   └── src/{domain,data,presentation}/
└── reports/                    # Compliance Reports
    └── src/{domain,data,presentation}/
```

## API Endpoints Übersicht

Alle Endpoints befinden sich unter /api/v1/compliances/ und erfordern eine Authentifizierung mit compliance.view.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/regulations` |  | AdminOnly | `compliance_regulations.view` |
| `POST` | `/api/v1/compliance/dsr` |  | AdminOnly | `compliance_dsr.create` |
| `GET` | `/api/v1/compliance/dsr` |  | AdminOnly | `compliance_dsr.view` |
| `POST` | `/api/v1/compliance/dsr/{id}/review` |  | AdminOnly | `compliance_dsr.review` |
| `POST` | `/api/v1/compliance/consent` |  | AdminOnly | `compliance_consent.manage` |
| `GET` | `/api/v1/compliance/consent/analytics` |  | AdminOnly | `compliance_consent.view_analytics` |
| `GET` | `/api/v1/compliance/retention` |  | AdminOnly | `compliance_retention.view` |
| `PUT` | `/api/v1/compliance/retention` |  | AdminOnly | `compliance_retention.manage` |
| `GET` | `/api/v1/compliance/data-inventory` |  | AdminOnly | `compliance_data_inventory.view` |
| `GET` | `/api/v1/compliance/reports` |  | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}/download` |  | AdminOnly | `compliance_reports.view` |
| `POST` | `/api/v1/compliance/reports/generate` |  | AdminOnly | `compliance_reports.generate` |
| `GET` | `/api/v1/compliance/dashboard` |  | AdminOnly | `compliance_dashboard.view` |

## 



|  |  |  |
| --- | --- | --- |
| compliance.dsr_submitted | Compliance DSR |  |
| compliance.dsr_status_changed | Compliance DSR |  |
| compliance.dsr_completed | Compliance DSR |  |
| compliance.dsr_erasure_confirmed | Compliance DSR |  |
| compliance.dsr_cancelled | Compliance DSR |  |
| compliance.consent_granted | Compliance Consent |  |
| compliance.consent_withdrawn | Compliance Consent |  |
| compliance.retention_policy_updated | Compliance Retention |  |
| compliance.retention_execution_completed | Compliance Retention |  |
| compliance.report_generated | Compliance Reports |  |
| compliance.report_failed | Compliance Reports |  |

## 

### Step 1: 



```bash
scripe db seed --dev -m Compliance
```

### Step 2: 



### Step 3: 



```json
POST /api/v1/compliance/dsr
{
  "requestType": "Access",
  "regulationCode": "GDPR",
  "subjectEmail": "user@example.com"
}
```

### Step 4: 



### Step 5: 



```json
POST /api/v1/compliance/reports/generate
{
  "reportType": "DSR_Summary",
  "periodStart": "2026-01-01",
  "periodEnd": "2026-05-01"
}
```

## 



> [!WARNING]
> ****
> 
> 

|  |  |
| --- | --- |
| ✅  | ❌  |
| ✅  | ❌  |
| ✅  | ❌  |
| ✅  | ❌  |

---

## See Also

- [Betroffenenanfragen (DSR)](../../technical-docs/09-modules/compliance)
- [Einwilligungsmanagement](../../technical-docs/09-modules/compliance)
- [Datenaufbewahrungsrichtlinien](../../technical-docs/09-modules/compliance)
- [Hintergrundjobs (Background Jobs)](../../technical-docs/07-infrastructure)



---

# Betroffenenanfragen (DSR)

GDPR/CCPA-Rechteanfragen verwalten — Export, Löschung, Berichtigung und Einschränkung.

Betroffenenanfragen (DSRs) sind formelle Anfragen von Einzelpersonen zur Ausübung ihrer Rechte. Das Modul bietet einen vollständigen DSR-Workflow.

> [!NOTE]
> ****
> 
> 

## Anfragetypen

Das System unterstützt vier DSR-Typen gemäß DSGVO-Artikel 17 und CCPA:

|  |  |  |
| --- | --- | --- |
| Access |  | Article 15 |
| Export |  | Article 20 |
| Erasure |  | Article 17 |
| Rectification |  | Article 16 |
| Restriction |  | Article 18 |

## Anfrage-Lebenszyklus

DSRs durchlaufen eine definierte Reihe von Statuswerten:

```mermaid
graph TD
    create(["Anfrage einreichen"])
    %% create: Betroffener beantragt Export, Löschung oder Berichtigung
    pending(["Status: Ausstehend"])
    %% pending: Anfrage wird protokolliert, SLA-Frist berechnet
    processing{{"Status: In Bearbeitung"}}
    %% processing: DsrExecutionJob beginnt mit der Verarbeitung der Module
    approval["Auf Admin warten"]
    %% approval: Nukleare Aktionen (Löschung) erfordern manuelle Admin-Bestätigung
    completed(["Status: Abgeschlossen"])
    %% completed: Export generiert oder Daten gelöscht; SLA erfüllt
    rejected["Status: Abgelehnt"]
    %% rejected: Anfrage vom Admin mit Lösungsnotizen abgelehnt
    create -->|"initiiert"| pending
    pending -->|"Hintergrundjob übernimmt"| processing
    processing -->|"wenn automatisch verarbeitet (Export)"| completed
    processing -->|"wenn nuklear (Löschung)"| approval
    approval -->|"Admin bestätigt"| completed
    approval -->|"Admin lehnt ab"| rejected
```

## 



> [!WARNING]
> ****
> 
> 

## Entitäten



|  |  | GDPR/CCPA-Rechteanfragen verwalten — Export, Löschung, Berichtigung und Einschränkung. |
| --- | --- | --- |
| Id | Guid |  |
| TenantId | Guid |  |
| SubjectEmail | String |  |
| RequestType | Enum |  |
| Status | Enum |  |
| Deadline | DateTime |  |
| ErasureConfirmed | Boolean |  |
| ExportFileUrl | String |  |
| AssignedTo | Guid? |  |

## 



<!-- SubmitDsrCommandHandler.cs -->
<!-- highlight lines: 9, 13, 20 -->
```csharp
public class SubmitDsrCommandHandler : ICommandHandler<SubmitDsrCommand, Guid>
{
    public async Task<Result<Guid>> Handle(SubmitDsrCommand request, CancellationToken ct)
    {
        // 1. Calculate SLA deadline based on regulation profile
        var regulation = await _regulationRepo.GetByCodeAsync(request.RegulationCode, ct);
        var deadline = DateTime.UtcNow.AddDays(regulation.ResponseSlaDays);
        
        // 2. Create the entity
        var dsr = new DataSubjectRequest
        {
            TenantId = _tenantContext.TenantId,
            SubjectEmail = request.SubjectEmail,
            RequestType = request.RequestType,
            RegulationCode = request.RegulationCode,
            Status = DsrStatus.Pending,
            Deadline = deadline
        };
        
        await _repository.AddAsync(dsr, ct);
        await _unitOfWork.SaveChangesAsync(ct);
        
        // 3. Domain event triggers webhook
        dsr.AddDomainEvent(new DsrSubmittedEvent(dsr.Id));
        
        return Result<Guid>.Success(dsr.Id);
    }
}
```

## 



> [!TIP]
> ****
> 
> 

## API Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/dsr` |  | AdminOnly | `compliance_dsr.create` |
| `GET` | `/api/v1/compliance/dsr` |  | AdminOnly | `compliance_dsr.view` |
| `GET` | `/api/v1/compliance/dsr/{id}` |  | AdminOnly | `compliance_dsr.view` |
| `POST` | `/api/v1/compliance/dsr/{id}/review` |  | AdminOnly | `compliance_dsr.review` |
| `POST` | `/api/v1/compliance/dsr/{id}/assign` |  | AdminOnly | `compliance_dsr.manage` |

## 

### Step 1: 



### Step 2: 



```json
POST /api/v1/compliance/dsr
{
  "requestType": "Export",
  "regulationCode": "GDPR",
  "subjectEmail": "user@example.com"
}
```

### Step 3: 



---

## See Also

- [Compliance-Modul](../../technical-docs/09-modules/compliance)
- [Hintergrundjobs (Background Jobs)](../../technical-docs/07-infrastructure)



---

# Einwilligungsmanagement

Einwilligungen aufzeichnen, verfolgen und prüfen für GDPR-Artikel 6 und CCPA.

Das Einwilligungsmanagement protokolliert jedes Mal, wenn ein Benutzer eine Einwilligung erteilt oder widerruft. SCRIPE speichert den vollständigen Audit-Trail.

> [!NOTE]
> ****
> 
> 

## Einwilligungs-Status-Flow



```mermaid
graph TD
    purpose(["Zweck der Einwilligung"])
    %% purpose: Definiert, worin eingewilligt wird (z. B. Marketing)
    record(["Einwilligungsdatensatz"])
    %% record: Aktueller Status des Benutzers (Erteilt/Widerrufen) pro Zweck
    snapshot{{"Einwilligungs-Snapshot"}}
    %% snapshot: Unveränderliche Momentaufnahme der Erteilung/Widerrufung
    job["Ablauf-Job für Einwilligung"]
    %% job: Täglicher Job widerruft abgelaufene Einwilligungen
    purpose -->|"Vorlagen"| record
    record -->|"generiert bei Änderung"| snapshot
    job -->|"automatischer Widerruf bei Ablauf"| record
```

## Zwecke der Einwilligung

Jeder Einwilligungsdatensatz ist an einen bestimmten Zweck gebunden:

|  |  |  |
| --- | --- | --- |
| Marketing |  |  |
| Analytics |  |  |
| ThirdParty |  |  |
| Essential |  |  |

## Unveränderlichkeit

Einwilligungsdatensätze sind unveränderlich.

<!-- ConsentSnapshot.cs -->
```csharp
public class ConsentSnapshot : BaseEntity<Guid>
{
    public Guid ConsentRecordId { get; set; }
    public ConsentState State { get; set; } // Granted/Revoked
    public DateTime Timestamp { get; set; }
    
    // Hash of (RecordId + State + Timestamp + PreviousHash) for tampering detection
    [MaxLength(256)]
    public string IntegrityHash { get; set; } = null!;
}
```

## 



|  |  | Einwilligungen aufzeichnen, verfolgen und prüfen für GDPR-Artikel 6 und CCPA. |
| --- | --- | --- |
| Id | Guid |  |
| TenantId | Guid |  |
| SubjectId | String |  |
| PurposeCode | String |  |
| State | Enum |  |
| IpAddress | String |  |
| UserAgent | String |  |
| PolicyVersion | String |  |

## 

|  |  |
| --- | --- |
| ✅  | ❌  |
| ✅  | ❌  |
| ✅  | ❌  |

## API Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/consent` |  | AdminOnly | `compliance_consent.manage` |
| `GET` | `/api/v1/compliance/consent` |  | AdminOnly | `compliance_consent.view` |
| `GET` | `/api/v1/compliance/consent/analytics` |  | AdminOnly | `compliance_consent.view_analytics` |

---

## See Also

- [Compliance-Modul](../../technical-docs/09-modules/compliance)
- [Hintergrundjobs (Background Jobs)](../../technical-docs/07-infrastructure)



---

# Datenaufbewahrungsrichtlinien

Definieren Sie Aufbewahrungsfristen und automatische Ablaufaktionen (Löschen oder Anonymisieren) für DSGVO-Artikel 5(1)(e).

Aufbewahrungsrichtlinien definieren, wie lange Daten aufbewahrt werden müssen. SCRIPE setzt diese automatisch durch.

> [!WARNING]
> ****
> 
> 

## 



```mermaid
graph TD
    policy(["Aufbewahrungsrichtlinie"])
    %% policy: Definiert Entitätstyp, Altersgrenze und Zerstörungsstrategie
    enforcement(["Aufbewahrungs-Durchsetzungs-Job"])
    %% enforcement: Wöchentlicher Job zur Auswertung der Richtlinien
    execution{{"Aufbewahrungsausführung"}}
    %% execution: Audit-Trail der Zerstörungsaktion
    action(["Datenzerstörung"])
    %% action: Endgültige Löschung oder Anonymisierung
    policy -->|"gescannt von"| enforcement
    enforcement -->|"löst aus"| action
    action -->|"protokolliert"| execution
```

## Ablaufaktionen

Bei Ablauf wendet SCRIPE eine von zwei Aktionen an:

|  |  |  |
| --- | --- | --- |
| Hard Delete |  |  |
| Soft Delete |  |  |
| Anonymize |  |  |

## 



<!-- RetentionEnforcementJob.cs -->
```csharp
public class RetentionEnforcementJob : IAutoRegisteredJob
{
    public string JobId => "compliance-retention-enforcement";
    public string CronExpression => "0 2 * * *"; // Run daily at 2 AM

    public async Task ExecuteAsync(CancellationToken ct)
    {
        var policies = await _dbContext.RetentionPolicies
            .Where(p => p.IsActive)
            .ToListAsync(ct);
            
        foreach (var policy in policies)
        {
            var execution = new RetentionExecution { PolicyId = policy.Id };
            try
            {
                var affectedCount = await _retentionExecutor.ExecutePolicyAsync(policy, ct);
                execution.Status = ExecutionStatus.Completed;
                execution.RecordsAffected = affectedCount;
            }
            catch (Exception ex)
            {
                execution.Status = ExecutionStatus.Failed;
                execution.ErrorMessage = ex.Message;
            }
            await _dbContext.RetentionExecutions.AddAsync(execution, ct);
        }
        await _dbContext.SaveChangesAsync(ct);
    }
}
```

## 



|  |  | Definieren Sie Aufbewahrungsfristen und automatische Ablaufaktionen (Löschen oder Anonymisieren) für DSGVO-Artikel 5(1)(e). |
| --- | --- | --- |
| EntityName | String |  |
| RetentionDays | Int32 |  |
| ActionType | Enum |  |
| IsActive | Boolean |  |
| LastExecutedAt | DateTime? |  |

## API Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/retention` |  | AdminOnly | `compliance_retention.view` |
| `PUT` | `/api/v1/compliance/retention/{id}` |  | AdminOnly | `compliance_retention.manage` |
| `GET` | `/api/v1/compliance/retention/executions` |  | AdminOnly | `compliance_retention.view` |

---

## See Also

- [Compliance-Modul](../../technical-docs/09-modules/compliance)
- [Hintergrundjobs (Background Jobs)](../../technical-docs/07-infrastructure)



---

# Dateninventar

Ein Register aller verarbeiteten personenbezogenen Datenkategorien — erforderlich für GDPR Artikel 30 (RoPA).

Das Dateninventar ist ein strukturiertes Register. Gemäß Artikel 30 DSGVO müssen Verantwortliche ein Verzeichnis von Verarbeitungstätigkeiten (RoPA) führen.

> [!NOTE]
> ****
> 
> 

## 



|  |  |  |
| --- | --- | --- |
| Public |  |  |
| Internal |  |  |
| Confidential |  |  |
| Restricted |  |  |

## 



<!-- DataInventoryItem.cs -->
```csharp
public class DataInventoryItem : AuditableEntity<Guid>
{
    public Guid TenantId { get; set; }
    
    // E.g., "Users", "Invoices", "AuditLogs"
    [MaxLength(200)]
    public string EntityName { get; set; } = null!;
    
    // E.g., "Email", "IP Address"
    [MaxLength(200)]
    public string FieldName { get; set; } = null!;
    
    public SensitivityLevel Sensitivity { get; set; }
    
    // Identifies the system or module that owns this data
    [MaxLength(200)]
    public string StorageSystem { get; set; } = null!;
}
```

## 

|  |  | Ein Register aller verarbeiteten personenbezogenen Datenkategorien — erforderlich für GDPR Artikel 30 (RoPA). |
| --- | --- | --- |
| EntityName | String |  |
| FieldName | String |  |
| Sensitivity | Enum |  |
| StorageSystem | String |  |
| LegalBasis | String |  |
| RetentionPolicyId | Guid? |  |

## API Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/data-inventory` |  | AdminOnly | `compliance_data_inventory.view` |
| `POST` | `/api/v1/compliance/data-inventory` |  | AdminOnly | `compliance_data_inventory.manage` |
| `PUT` | `/api/v1/compliance/data-inventory/{id}` |  | AdminOnly | `compliance_data_inventory.manage` |

---

## See Also

- [Compliance-Modul](../../technical-docs/09-modules/compliance)



---

# Compliance-Berichte

Asynchrone, revisionssichere Berichte generieren (GDPR-Übersicht, DSR-Zusammenfassung, Einwilligungs-Audit, Aufbewahrungsanalyse, Inventar-Export).

Compliance-Berichte sind asynchron generierte Dokumente, die revisionssichere Zusammenfassungen Ihrer Compliance-Lage bieten. Berichte werden im Hintergrund erstellt und zum Download bereitgestellt.

> [!TIP]
> ****
> 
> 

## 



|  |  |  |
| --- | --- | --- |
| GDPR Overview |  |  |
| DSR Summary |  |  |
| Consent Audit |  |  |
| Retention Log |  |  |
| Data Inventory |  |  |

## Asynchrone Generierung

Berichte werden asynchron erstellt, um HTTP-Anfragen nicht zu blockieren. Das System erstellt einen ComplianceReport (IsReady=false) und reiht den Job ein.

> [!NOTE]
> ****
> 
> 

```mermaid
graph LR
    queue([""])
    job{{""}}
    ready([""])
    download([""])
    queue --> job
    job --> ready
    ready --> download
```

## 



<!-- GenerateReportCommand.cs -->
```csharp
public class GenerateReportCommandHandler : ICommandHandler<GenerateReportCommand, Guid>
{
    public async Task<Result<Guid>> Handle(GenerateReportCommand request, CancellationToken ct)
    {
        // 1. Create pending report record
        var report = new ComplianceReport
        {
            TenantId = _tenantContext.TenantId,
            ReportType = request.ReportType,
            Title = $"Compliance Report - {request.ReportType}",
            Status = ReportStatus.Pending
        };
        
        await _repository.AddAsync(report, ct);
        await _unitOfWork.SaveChangesAsync(ct);
        
        // 2. Queue background job
        BackgroundJob.Enqueue<IReportGeneratorJob>(x => x.GenerateAsync(report.Id, ct));
        
        return Result<Guid>.Success(report.Id);
    }
}
```

## API Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/reports/generate` |  | AdminOnly | `compliance_reports.generate` |
| `GET` | `/api/v1/compliance/reports` |  | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}` |  | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}/download` |  | AdminOnly | `compliance_reports.view` |

---

## See Also

- [Compliance-Modul](../../technical-docs/09-modules/compliance)



---

# Berechtigungsübersicht

Editionsbasiertes Feature-Gating mit Funktionen, Editionen, Abonnements und mandantenspezifischen Überschreibungen.

Das Berechtigungsmodul (Entitlements) ist SCRIPEs Engine zur Verwaltung von Plänen und Funktionen. Es definiert, welche Fähigkeiten jeder Mandant (Tenant) erhält, wie Pläne (Editionen) diese Fähigkeiten bündeln und wie Abonnements Mandanten mit Plänen verknüpfen.

## Was sind Berechtigungen (Entitlements)?

Berechtigungen ist das Modul, das steuert, auf welche Funktionen ein Mandant basierend auf seiner abonnierten Edition (Plan) zugreifen kann. Es bietet eine dreistufige Auflösungskette: Funktionsstandards → Editions-Werte → Mandantenspezifische Überschreibungen, um maximale Flexibilität für Plattformbetreiber und Reseller-Mandanten zu gewährleisten.

| Concept | Analogy | Example |
| --- | --- | --- |
| Feature | A switch or dial on your platform | Chat.Enabled, MaxAdmins, Theme |
| Edition | A product SKU / pricing plan | Basic ($29/mo), Pro ($99/mo), Enterprise (custom) |
| Subscription | A customer's contract | Acme Corp → Pro plan, monthly, active since Jan 2026 |
| Override | A one-off exception | Give Acme Corp 500 admins instead of the Pro default of 50 |

## Architektur

Das Berechtigungssystem besteht aus vier miteinander verbundenen Domänen, die zusammenarbeiten, um eine vollständige Feature-Gating-Lösung zu bieten.

```mermaid
graph TD
    feat["Features"]
    %% feat: Boolean / Numeric / String capabilities
    ed["Editions"]
    %% ed: Named plans (Basic, Pro, Enterprise)
    sub["Subscriptions"]
    %% sub: Tenant ↔ Edition binding
    ovr["Overrides"]
    %% ovr: Per-tenant custom values
    cache["FeatureCache"]
    %% cache: In-memory resolved values
    pipe["FeatureCheckBehavior"]
    %% pipe: AstraFlow mediator pipeline gate
    feat -->|"bundled into"| ed
    ed -->|"linked via"| sub
    sub -->|"resolved into"| cache
    ovr -->|"overrides"| cache
    cache -->|"checked by"| pipe
```

## Vier Domänen

Jede Domäne behandelt einen bestimmten Aspekt des Berechtigungslebenszyklus:

| Domain | Entity | Responsibility | Key Operations |
| --- | --- | --- | --- |
| Features | Feature | Define controllable capabilities (boolean toggle, numeric quota, string config) | CRUD, Seed system features, ValueType validation |
| Editions | Edition, EditionVersion, EditionFeature | Named plans that bundle feature values with versioning | CRUD, Version management, Rollout strategies, Direct-apply |
| Subscriptions | TenantSubscription | Bind tenants to editions with full lifecycle | Assign, Upgrade, Downgrade, Suspend, Resume, Cancel, Renew |
| Overrides | TenantFeatureOverride | Per-tenant custom values bypassing edition defaults | Set, Remove, List, Resolve all features |

## Auflösungskette für Funktionswerte

Wenn das System einen Funktionswert für einen Mandanten ermitteln muss, folgt es einer strikten Prioritätskette. Die Quelle mit der höchsten Priorität, die einen Wert liefert, gewinnt.

<!-- Feature Value Resolution Chain -->
```text
Priority (highest → lowest):

┌─────────────────────────────────────────────────────────────────────────┐
│  1. TenantFeatureOverride  →  Custom value set for THIS specific tenant │
│     Example: "MaxAdmins" = 500 (override for Acme Corp)                 │
├─────────────────────────────────────────────────────────────────────────┤
│  2. EditionFeature         →  Value set in the tenant's active edition  │
│     Example: "MaxAdmins" = 50 (Pro plan default)                        │
├─────────────────────────────────────────────────────────────────────────┤
│  3. Feature.DefaultValue   →  Global fallback for the feature           │
│     Example: "MaxAdmins" = 5 (platform default)                         │
└─────────────────────────────────────────────────────────────────────────┘

Resolution Order:
  Check Override → exists? use it : Check Edition → exists? use it : use Default
```

> [!TIP]
> Die Auflösungskette wird Lazy evaluiert — Werte werden nach der ersten Auflösung zwischengespeichert und invalidiert, wenn sich Abonnements, Editionen oder Überschreibungen ändern.

## Pipeline-Integration

SCRIPE integriert Berechtigungen über das FeatureCheckBehavior direkt in die AstraFlow mediator-CQRS-Pipeline. Befehle und Abfragen, die IRequireFeature implementieren, werden automatisch überwacht — ist der ermittelte Funktionswert des Mandanten deaktiviert, wird die Anfrage abgelehnt, bevor sie den Handler erreicht.

<!-- IRequireFeature Interface -->
```csharp
// Mark a command to require a feature
public class CreateChatRoomCommand : ICommand<Guid>, IRequireFeature
{
    public string RequiredFeatureName => "Chat.Enabled";
    
    // ... command properties
    public string Name { get; set; }
    public string Description { get; set; }
}
```

<!-- FeatureCheckBehavior Pipeline -->
```csharp
public class FeatureCheckBehavior<TRequest, TResponse> 
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : IRequireFeature
{
    private readonly IFeatureCache _cache;
    private readonly ICurrentTenantAccessor _tenant;

    public async Task<TResponse> Handle(
        TRequest request, 
        RequestHandlerDelegate<TResponse> next, 
        CancellationToken ct)
    {
        var tenantId = _tenant.TenantId;
        var featureName = request.RequiredFeatureName;
        
        // Resolve: Override → Edition → Default
        var resolved = await _cache.GetResolvedValue(tenantId, featureName);
        
        if (resolved.ValueType == FeatureValueType.Boolean && resolved.Value == "false")
            return Result.Forbidden("Feature is disabled for your plan");
            
        if (resolved.ValueType == FeatureValueType.Numeric)
        {
            var limit = int.Parse(resolved.Value);
            if (limit != -1) // -1 = unlimited
            {
                var usage = await _cache.GetCurrentUsage(tenantId, featureName);
                if (usage >= limit)
                    return Result.Forbidden("Quota exceeded for your plan");
            }
        }
        
        return await next(); // Feature check passed
    }
}
```

> [!TIP]
> Um einen Befehl hinter einer Funktion zu verbergen, implementieren Sie einfach IRequireFeature und setzen Sie RequiredFeatureName auf den stabilen Systemschlüssel der Funktion (z. B. 'Chat.Enabled'). Es ist kein zusätzlicher Code erforderlich.

## CQRS Command & Query Map

Das Berechtigungsmodul registriert 31 AstraFlow mediator-Handler, die sich über die vier Domänen erstrecken. Jeder Befehl hat einen entsprechenden FluentValidation-Validator zur Eingabeüberprüfung.

| Domain | Commands | Queries |
| --- | --- | --- |
| Features | CreateFeature, UpdateFeature, DeleteFeature | GetFeatures (paginated), GetFeatureById |
| Editions | CreateEdition, UpdateEdition, DeleteEdition, SetEditionFeatures, DirectApplyFeatures, CreateEditionVersion, PublishEditionVersion, RollbackEditionVersion | GetEditions, GetEditionById, GetEditionFeatures, GetEditionVersions |
| Subscriptions | AssignSubscription, UpgradeSubscription, DowngradeSubscription, SuspendSubscription, ResumeSubscription, CancelSubscription, RenewSubscription | GetSubscriptions, GetSubscriptionById, GetDowngradeImpact, GetTenantActiveSubscription |
| Overrides | SetFeatureOverride, RemoveFeatureOverride | GetTenantOverrides, GetResolvedFeatures |

## Dependency Injection Registrierung

Alle Berechtigungsdienste werden über die Erweiterungsmethode AddEntitlementsModule in DependencyInjection.cs registriert. Das Modul folgt SCRIPEs Standard-Registrierungsmuster.

<!-- DependencyInjection.cs -->
```csharp
public static class DependencyInjection
{
    public static IServiceCollection AddEntitlementsModule(
        this IServiceCollection services, IConfiguration config)
    {
        // Domain repositories
        services.AddScoped<IFeatureRepository, FeatureRepository>();
        services.AddScoped<IEditionRepository, EditionRepository>();
        services.AddScoped<ISubscriptionRepository, SubscriptionRepository>();
        services.AddScoped<IFeatureOverrideRepository, FeatureOverrideRepository>();
        
        // Application services
        services.AddScoped<IFeatureCache, FeatureCache>();
        services.AddScoped<IEditionConstraintValidator, EditionConstraintValidator>();
        services.AddScoped<IDowngradeImpactValidator, DowngradeImpactValidator>();
        services.AddScoped<IOverflowPolicyExecutor, OverflowPolicyExecutor>();
        services.AddScoped<IQuotaCounterProvisioner, QuotaCounterProvisioner>();
        
        // AstraFlow mediator pipeline behavior
        services.AddTransient(typeof(IPipelineBehavior<,>), 
            typeof(FeatureCheckBehavior<,>));
        
        // Startup seeder (seeds system features)
        services.AddTransient<IStartupSeeder, EntitlementsStartupSeeder>();
        
        return services;
    }
}
```

## Backend-Struktur

Das Berechtigungs-Backend folgt SCRIPEs standardmäßigem Clean-Architecture-Modullayout mit Domain-, Application- und Infrastructure-Schichten.

<!-- Backend Module Structure -->
```text
Entitlements/
├── Entitlements.Domain/
│   ├── Entities/
│   │   ├── Feature.cs                  # Controllable capability
│   │   ├── Edition.cs                  # Named plan (Basic, Pro, Enterprise)
│   │   ├── EditionFeature.cs           # Feature value within an edition
│   │   ├── EditionVersion.cs           # Versioned snapshot of edition features
│   │   ├── TenantSubscription.cs       # Tenant ↔ Edition binding
│   │   ├── TenantFeatureOverride.cs    # Per-tenant custom value
│   │   └── QuotaCounter.cs            # Usage tracking for numeric features
│   ├── Interfaces/
│   │   ├── IFeatureRepository.cs
│   │   ├── IEditionRepository.cs
│   │   ├── ISubscriptionRepository.cs
│   │   └── IFeatureOverrideRepository.cs
│   ├── Enums/
│   │   ├── FeatureValueType.cs         # Boolean, Numeric, String
│   │   ├── OverflowPolicy.cs           # Block, Warn, Allow
│   │   ├── SubscriptionType.cs         # Monthly, Annual, Lifetime, Trial
│   │   ├── SubscriptionStatus.cs       # Active, Suspended, Cancelled, Expired
│   │   ├── RolloutStrategy.cs          # Immediate, Gradual, Manual
│   │   └── ExpiryBehavior.cs           # Downgrade, Suspend, Grace
│   └── Specifications/
│       └── FeatureSearchSpec.cs
├── Entitlements.Application/
│   ├── Commands/
│   │   ├── Features/     # CreateFeature, UpdateFeature, DeleteFeature
│   │   ├── Editions/     # CRUD + SetFeatures + DirectApply + Versions
│   │   ├── Subscriptions/ # Assign, Upgrade, Downgrade, Suspend, Resume, Cancel
│   │   └── Overrides/    # SetOverride, RemoveOverride
│   ├── Queries/
│   │   ├── Features/     # GetFeatures, GetFeatureById
│   │   ├── Editions/     # GetEditions, GetById, GetFeatures, GetVersions
│   │   ├── Subscriptions/ # GetSubscriptions, GetById, GetDowngradeImpact
│   │   └── Overrides/    # GetOverrides, GetResolvedFeatures
│   ├── DTOs/             # Request/Response DTOs
│   ├── Mapping/          # explicit DTO mapping rules
│   ├── Services/
│   │   └── EditionConstraintValidator.cs
│   └── Abstractions/
│       ├── IFeatureCache.cs
│       ├── IDowngradeImpactValidator.cs
│       ├── IOverflowPolicyExecutor.cs
│       └── IQuotaCounterProvisioner.cs
└── Entitlements.Infrastructure/
    ├── EntitlementsDbContextFactory.cs
    ├── EntitlementsStartupSeeder.cs
    ├── Persistence/
    │   ├── FeatureRepository.cs
    │   ├── EditionRepository.cs
    │   ├── SubscriptionRepository.cs
    │   └── FeatureOverrideRepository.cs
    ├── Caching/
    │   ├── FeatureCache.cs
    │   └── NoOpFeatureCache.cs
    └── DependencyInjection.cs
```

## Frontend-Struktur

Das Frontend spiegelt das Backend mit vier Untermodulen (Editionen, Funktionen, Abonnements, Überschreibungen) wider, die alle dem SOLID View/ViewModel-Muster folgen.

<!-- Frontend Module Structure -->
```text
src/modules/entitlements/
├── editions/                    # Edition management
│   └── src/
│       ├── domain/
│       │   ├── entities/        # Edition.ts, EditionFeature.ts, EditionVersion.ts
│       │   └── interfaces/      # IEditionRepository.ts
│       ├── data/
│       │   ├── models/          # EditionDto.ts, EditionFeatureDto.ts
│       │   ├── mappers/         # EditionMapper.ts
│       │   └── repositories/    # EditionRepository.ts
│       └── presentation/
│           ├── viewmodels/      # useEditionsViewModel.ts, useEditionDetailViewModel.ts
│           ├── views/           # EditionsView.tsx, EditionDetailView.tsx
│           └── components/      # EditionFeaturesTable.tsx, VersionHistory.tsx
├── features/                    # Feature registry
│   └── src/ { domain, data, presentation }
├── subscriptions/               # Subscription lifecycle
│   └── src/ { domain, data, presentation }
└── overrides/                   # Per-tenant overrides
    └── src/ { domain, data, presentation }
```

## API-Controller

Das Berechtigungsmodul stellt 31 API-Endpunkte über 4 Controller bereit, die alle mit JWT authentifiziert und durch berechtigungsbasierte Autorisierung geschützt sind.

| Controller | Route Prefix | Endpoints | Permission Prefix | Key Operations |
| --- | --- | --- | --- | --- |
| EditionsController | /api/v1/editions | 11 | editions.* | CRUD, SetFeatures, DirectApply, Versions, Publish, Rollback |
| FeaturesController | /api/v1/features | 5 | features.* | CRUD (system features are read-only) |
| SubscriptionsController | /api/v1/subscriptions | 12 | subscriptions.* | Assign, Upgrade, Downgrade, Suspend, Resume, Cancel, Renew, DowngradeImpact |
| TenantFeaturesController | /api/v1/tenants/{id}/features | 4 | features.* | SetOverride, RemoveOverride, GetOverrides, GetResolved |

## Mit vs. Ohne Berechtigungen

Die folgende Tabelle zeigt die unterschiedlichen Fähigkeiten, wenn das Berechtigungsmodul aktiviert ist, im Vergleich zum Betrieb ohne dieses Modul:

| Capability | Without Entitlements | With Entitlements |
| --- | --- | --- |
| Feature Gating | Manual if/else checks scattered in code | Automatic pipeline-level gating via IRequireFeature |
| Plan Management | Hard-coded tier logic | Dynamic editions with feature bundles |
| Quota Enforcement | No enforcement | Automatic quota tracking with QuotaCounter |
| Plan Changes | Manual DB updates | Safe upgrade/downgrade with impact analysis |
| Custom Deals | Code changes required | Override via API without touching code |
| Version Control | No versioning | Edition versions with rollout strategies |
| Audit Trail | No tracking | Every change audited automatically |
| Reseller Support | Not possible | Tenant-scoped retail editions |

## NoOp-Fallback

Wenn das Berechtigungsmodul nicht geladen ist (z. B. in einem Microservice, der keine Entitlements enthält), registriert SCRIPE einen NoOpFeatureCache. Dadurch können IRequireFeature-Befehle fehlerfrei passieren — alle Funktionen werden standardmäßig als aktiviert behandelt.

<!-- NoOpFeatureCache.cs -->
```csharp
/// <summary>
/// Registered when the Entitlements module is not loaded.
/// All features are treated as enabled with unlimited quotas.
/// </summary>
public class NoOpFeatureCache : IFeatureCache
{
    public Task<ResolvedFeature> GetResolvedValue(
        Guid tenantId, string featureName)
    {
        return Task.FromResult(new ResolvedFeature
        {
            Name = featureName,
            Value = "true",          // Always enabled
            ValueType = FeatureValueType.Boolean,
            Source = ResolutionSource.Default,
        });
    }

    public Task<int> GetCurrentUsage(Guid tenantId, string featureName)
        => Task.FromResult(0); // No usage tracked
}
```

> [!NOTE]
> Das NoOp-Fallback stellt sicher, dass Module IRequireFeature ohne eine feste Abhängigkeit vom Berechtigungsmodul verwenden können. Im produktiven Monolith-Modus ist der echte FeatureCache immer verfügbar.

## Erste Schritte

Befolgen Sie diese 5 Schritte, um das Berechtigungssystem für Ihre Plattform einzurichten. Jeder Schritt baut auf dem vorherigen auf:

<!-- Quick Start Steps -->
```text
Step 1: Define Features
  → POST /api/v1/features
  → Create features like "Chat.Enabled" (Boolean), "MaxAdmins" (Numeric)

Step 2: Create Editions
  → POST /api/v1/editions
  → Create plans like "Basic", "Pro", "Enterprise"
  → Set feature values per edition

Step 3: Assign Subscriptions
  → POST /api/v1/subscriptions
  → Link each tenant to an edition

Step 4: Gate Commands (Optional)
  → Implement IRequireFeature on commands
  → FeatureCheckBehavior automatically enforces

Step 5: Apply Overrides (Optional)
  → POST /api/v1/tenants/{id}/features/overrides
  → Give specific tenants custom values
```

---

## See Also

- [Editionen](../../technical-docs/09-modules/entitlements)
- [Abonnements](../../technical-docs/09-modules/entitlements)
- [Funktionen (Features)](../../technical-docs/09-modules/entitlements)
- [Funktions-Überschreibungen (Overrides)](../../technical-docs/09-modules/entitlements)
- [CQRS-Pipeline](../../technical-docs/02-architecture)



---

# Stripe Connect & Provisionen

Detaillierte Dokumentation für Mandanten-Onboarding, benutzerdefinierte Konten, geteilte Zahlungen und Plattformprovisionsverwaltung.

Das Stripe Connect-Modul bietet Funktionen für mandantenfähige Abrechnungen. Es ermöglicht Mandanten der Plattform, ihre eigenen Stripe-Konten zu verknüpfen, um Zahlungen von ihren Kunden zu empfangen. Es unterstützt außerdem eine automatisierte Plattformprovisions-Engine zur Erhebung von Gebühren auf Mandantentransaktionen.

## Mandanten-Onboarding-Workflow

Mandanten steigen über einen Self-Service-OAuth- oder benutzerdefinierten Onboarding-Workflow in das Zahlungs-Hub ein.

### Step 1: Onboarding-Auslöser

Der Mandanten-Admin klickt im Zahlungs-Dashboard auf 'Stripe verbinden', wodurch ein Befehl zum Abrufen einer einmaligen Onboarding-URL gesendet wird.

### Step 2: Stripe-Überprüfung

Der Mandant wird zum Onboarding-Portal von Stripe weitergeleitet, um seine Geschäftsdaten, Bankkonten und den Compliance-Status zu überprüfen.

### Step 3: Kontoaktivierung

Nach Abschluss leitet Stripe zurück zu SCRIPE weiter. Der Webhook-Handler erfasst Kontoaktualisierungen und aktiviert den Zahlungsgateway-Status des Mandanten.

## Plattformprovisions-Engine

Erheben Sie Transaktionsgebühren für Mandantenverkäufe dynamisch über ein Ledger-basiertes Buchhaltungssystem.

<!-- CommissionEntities.cs -->
<!-- highlight lines: 3, 11, 23 -->
```csharp
public class PlatformCommission : AuditableEntity
{
    public Guid TenantId { get; set; }
    public decimal Percentage { get; set; }
    public decimal FixedFee { get; set; }
    public string Currency { get; set; } = "USD";
    public bool IsActive { get; set; } = true;
}

public class CommissionLedgerEntry : AuditableEntity
{
    public Guid TenantId { get; set; }
    public decimal TransactionAmount { get; set; }
    public decimal CommissionAmount { get; set; }
    public string Currency { get; set; } = "USD";
    public string ReferenceType { get; set; } = string.Empty;
    public string ReferenceId { get; set; } = string.Empty;
    public LedgerStatus Status { get; set; } = LedgerStatus.Pending;
}

public class CommissionInvoice : AuditableEntity
{
    public Guid TenantId { get; set; }
    public decimal TotalAmount { get; set; }
    public string Currency { get; set; } = "USD";
    public DateTime BillingPeriodStart { get; set; }
    public DateTime BillingPeriodEnd { get; set; }
    public CommissionInvoiceStatus Status { get; set; } = CommissionInvoiceStatus.Unpaid;
}
```

## Zahlungs-Hub-Endpunkte

Endpunkte für Stripe Connect und Plattformprovisionen werden von StripeConnectController, TenantStripeConnectController und CommissionsController verwaltet.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/stripe-connect/onboard` | Mandanten-Stripe Connect-Onboarding-Sitzung initiieren | AdminOnly | `stripe_connect.onboard` |
| `GET` | `/api/v1/stripe-connect/account-status` | Aktuellen Status des verbundenen Mandantenkontos und Auszahlungsstatus abrufen | AdminOnly | `stripe_connect.view` |
| `GET` | `/api/v1/commissions/dashboard` | Globale Statistiken, Trends und Summen für Plattformprovisionen abrufen | AdminOnly | `commissions.view` |
| `GET` | `/api/v1/commissions/invoices` | Systemprovisionsrechnungen mit Statusfiltern auflisten | AdminOnly | `commissions.view` |
| `POST` | `/api/v1/commissions/invoices/{id}/waive` | Eine bestimmte Mandantenprovisionsrechnung erlassen (als bezahlt markieren) | AdminOnly | `commissions.waive` |
| `POST` | `/api/v1/commissions/invoices/{id}/retry` | Sofortigen manuellen Abbuchungsversuch für eine Mandantenprovisionsrechnung auslösen | AdminOnly | `commissions.retry_charge` |

---

## See Also

- [Berechtigungsübersicht](../../technical-docs/09-modules/entitlements)
- [Billing Engine](../../technical-docs/09-modules/entitlements)
- [Invoices & Revenue](../../technical-docs/09-modules/entitlements)



---

# Editionen

Benannte Abonnementpläne mit Funktionsbündeln, Überlaufrichtlinien (Overflow Policies), Versionierung und Rollout-Strategien.

Editionen sind benannte Pläne (z. B. Basic, Pro, Enterprise), die Funktionswerte bündeln. Jeder Mandant abonniert eine Edition, die seinen Funktionszugriff bestimmt. Editionen unterstützen Versionierung mit kontrollierten Rollout-Strategien für die sichere Bereitstellung von Änderungen.

## Editions-Entität

Eine Edition ist ein benannter Plan, der Funktionswerte bündelt. Systemeditionen werden von Plattform-Administratoren erstellt; Retail-Editionen werden von Reseller-Mandanten für ihre Unter-Mandanten erstellt.

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| Name | string | Display name (e.g. 'Pro', 'Enterprise') |
| Description | string? | Human-readable description of the plan |
| IsSystemEdition | bool | true = created by platform admin, false = retail edition |
| CreatedByTenantId | Guid? | If retail edition, the tenant that created it |
| OverflowPolicy | enum | What happens on downgrade: Block, Warn, Allow |
| IsActive | bool | Whether the edition can be subscribed to |
| Price | decimal? | Optional pricing for display purposes |
| BillingCycle | string? | Monthly, Annual, Lifetime, Custom |
| MaxTenants | int? | Maximum tenants that can subscribe (-1 = unlimited) |
| SortOrder | int | Display order in edition list |
| CreatedAt | DateTime | When the edition was created |
| UpdatedAt | DateTime? | When the edition was last modified |

<!-- Edition Entity -->
```csharp
public class Edition : AuditableEntity, ISoftDeletable
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public bool IsSystemEdition { get; set; } = true;
    public Guid? CreatedByTenantId { get; set; }
    public OverflowPolicy OverflowPolicy { get; set; } = OverflowPolicy.Warn;
    public bool IsActive { get; set; } = true;
    public decimal? Price { get; set; }
    public string? BillingCycle { get; set; }
    public int? MaxTenants { get; set; }
    public int SortOrder { get; set; }

    // Navigation properties
    public ICollection<EditionFeature> Features { get; set; } = [];
    public ICollection<EditionVersion> Versions { get; set; } = [];
    public ICollection<TenantSubscription> Subscriptions { get; set; } = [];
}
```

## System- vs. Retail-Editionen

SCRIPE unterstützt zwei Arten von Editionen: Systemeditionen, die von Plattformadministratoren erstellt werden und für alle Mandanten sichtbar sind, und Retail-Editionen, die von Reseller-Mandanten nur für deren Unter-Mandanten erstellt werden.

| Type | Created By | Visible To | Can Subscribe | Use Case |
| --- | --- | --- | --- | --- |
| System Edition | Platform SuperAdmin | All tenants | Any tenant | Standard platform plans (Basic, Pro, Enterprise) |
| Retail Edition | Reseller tenant | Creator + child tenants | Child tenants only | Reseller creating custom plans for sub-tenants |

> [!NOTE]
> Mandanten-Administratoren sehen nur Systemeditionen sowie ihre eigenen Retail-Editionen. Dies stellt die Editions-Isolation zwischen Reseller-Mandanten sicher.

## Überlaufrichtlinie (Overflow Policy)

Wenn ein Mandant auf eine Edition mit niedrigeren Limits herabgestuft wird, können seine vorhandenen Ressourcen die neuen Limits überschreiten. Die Überlaufrichtlinie bestimmt, was passiert:

| Policy | Behavior | When to Use |
| --- | --- | --- |
| Block | Prevents downgrade if any feature would overflow. Returns 409 Conflict with details. | Strict enforcement — tenant must clean up first |
| Warn | Allows the downgrade but logs a warning. Existing resources above the new limit continue to work, but new ones are blocked. | Soft enforcement — graceful transition period |
| Allow | Silently allows the downgrade. No restrictions on existing resources. | Lenient — existing resources are grandfathered |

<!-- OverflowPolicy Enum -->
```csharp
public enum OverflowPolicy
{
    /// <summary>Block downgrade if any resource exceeds the new limit</summary>
    Block = 0,
    
    /// <summary>Allow downgrade but warn; existing resources grandfathered</summary>
    Warn = 1,
    
    /// <summary>Silently allow downgrade; no enforcement on existing data</summary>
    Allow = 2,
}
```

## Editions-Funktionen

Jede Edition enthält eine Reihe von EditionFeature-Datensätzen, die Funktionen ihren Werten innerhalb dieses Plans zuordnen. Funktionen, die in einer Edition nicht explizit festgelegt sind, greifen auf Feature.DefaultValue zurück.

| Property | Type | Description |
| --- | --- | --- |
| EditionId | Guid | FK to the parent Edition |
| FeatureId | Guid | FK to the Feature being configured |
| Value | string | The feature value for this edition (interpreted by Feature.ValueType) |

<!-- EditionFeature Entity -->
```csharp
public class EditionFeature
{
    public Guid EditionId { get; set; }
    public Edition Edition { get; set; } = null!;
    
    public Guid FeatureId { get; set; }
    public Feature Feature { get; set; } = null!;
    
    public string Value { get; set; } = string.Empty;
    // Interpreted as: bool (Boolean), int (Numeric), or string (String)
}
```

> [!TIP]
> Funktionen, die in einer Edition nicht explizit festgelegt sind, greifen auf Feature.DefaultValue zurück. Sie müssen nur Funktionen konfigurieren, die vom globalen Standard abweichen.

## Editions-Versionen

Editions-Versionen bieten ein Versionierungs- und Rollout-System für Funktionsänderungen. Anstatt Funktionen direkt zu ändern, können Administratoren eine neue Version (Snapshot) erstellen, eine Rollout-Strategie wählen und diese veröffentlichen.

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Version identifier |
| EditionId | Guid | FK to parent Edition |
| VersionNumber | int | Auto-incrementing version number (1, 2, 3...) |
| FeaturesSnapshot | JSON | Complete snapshot of all feature values at this version |
| ChangeNotes | string? | Description of what changed |
| RolloutStrategy | enum | How to deploy: Immediate, Gradual, Manual |
| Status | enum | Draft, Published, RolledBack |
| PublishedAt | DateTime? | When the version was published |
| PublishedBy | Guid? | Who published the version |
| CreatedAt | DateTime | When the version was created |

```mermaid
graph LR
    draft["Draft"]
    %% draft: Created, not applied
    pub["Published"]
    %% pub: Applied to subscribers
    rb["Rolled Back"]
    %% rb: Reverted to previous
    draft -->|"Publish"| pub
    pub -->|"Rollback"| rb
```

## Rollout-Strategien

Beim Veröffentlichen einer Editionsversion wählen Administratoren aus, wie die Änderungen für abonnierte Mandanten bereitgestellt werden:

| Strategy | Behavior | Use Case |
| --- | --- | --- |
| Immediate | All subscribed tenants receive the new feature values instantly upon publish | Urgent fixes, security patches, small changes |
| Gradual | Tenants are migrated in batches (configurable batch size and delay) | Large changes where you want to monitor impact |
| Manual | Tenants must be manually assigned the new version via API | Controlled rollouts, beta programs, VIP tenants first |

## Jetzt anwenden vs. Als Version speichern

SCRIPE bietet zwei Möglichkeiten, Editionsfunktionen zu aktualisieren, die jeweils für unterschiedliche Szenarien geeignet sind:

|  | Apply Now (Direct) | Save as Version |
| --- | --- | --- |
| Speed | Instant — changes take effect immediately | Requires create → review → publish |
| Audit Trail | Logged as a single mutation | Full version history with change notes |
| Rollback | Must manually revert changes | One-click rollback to any previous version |
| Rollout Control | All-or-nothing | Immediate, Gradual, or Manual per-tenant |
| Best For | Urgent fixes, small tweaks | Major plan updates, feature launches |

> [!TIP]
> Verwenden Sie 'Jetzt anwenden' für dringende Fehlerbehebungen und kleine Änderungen. Verwenden Sie 'Als Version speichern' für größere Planaktualisierungen, die einen gestaffelten Rollout und einen Audit-Trail benötigen.

## API-Endpunkte

Der Editions-Controller stellt 11 Endpunkte zur Verwaltung von Editionen, deren Funktionen und dem Versionslebenszyklus bereit:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/editions` | Alle Editionen auflisten (paginiert, filterbar) | JWT | `editions.view` |
| `GET` | `/api/v1/editions/{id}` | Editionsdetails nach ID abrufen | JWT | `editions.view` |
| `POST` | `/api/v1/editions` | Eine neue Edition erstellen | JWT | `editions.create` |
| `PUT` | `/api/v1/editions/{id}` | Editions-Metadaten aktualisieren | JWT | `editions.update` |
| `DELETE` | `/api/v1/editions/{id}` | Eine Edition weich löschen (Soft-Delete) | JWT | `editions.delete` |
| `GET` | `/api/v1/editions/{id}/features` | Für diese Edition konfigurierte Funktionen auflisten | JWT | `editions.view` |
| `PUT` | `/api/v1/editions/{id}/features` | Funktionen für diese Edition festlegen/aktualisieren | JWT | `editions.update` |
| `POST` | `/api/v1/editions/{id}/features/apply` | Funktionsänderungen sofort anwenden (keine Versionierung) | JWT | `editions.update` |
| `GET` | `/api/v1/editions/{id}/versions` | Alle Versionen für diese Edition auflisten | JWT | `editions.view` |
| `POST` | `/api/v1/editions/{id}/versions` | Eine neue Entwurfsversion mit Funktions-Snapshot erstellen | JWT | `editions.update` |
| `POST` | `/api/v1/editions/{id}/versions/{vId}/publish` | Eine Entwurfsversion mit gewählter Rollout-Strategie veröffentlichen | JWT | `editions.update` |

---

## See Also

- [Berechtigungsübersicht](../../technical-docs/09-modules/entitlements)
- [Abonnements](../../technical-docs/09-modules/entitlements)
- [Funktionen (Features)](../../technical-docs/09-modules/entitlements)



---

# Abonnements

Mandanten-zu-Editions-Bindung mit vollständiger Lebenszyklusverwaltung, Mehrwährungs-Preisgestaltung, Werbeaktionen, Testversionen, Herabstufungen, Ablaufverhalten und erweiterten Analyse-Exporten.

Abonnements verknüpfen Mandanten mit Editionen (Plänen). Jeder Mandant hat ein Basisabonnement, das seine Edition bestimmt, und optional Zusatzabonnements für zusätzliche Fähigkeiten. Das Abonnementsystem verwaltet den gesamten Lebenszyklus von der Zuweisung über Verlängerung, Herabstufung, Sperrung bis hin zur Kündigung — mit integrierter Mehrwährungs-Preisgestaltung und Verfolgung von Werberabatten.

## Abonnement-Entität

Eine TenantSubscription bindet einen Mandanten an eine Edition mit Lebenszyklusverfolgung. Sie unterstützt mehrere Abonnementtypen und -status für ein umfassendes Lebenszyklusmanagement.

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| TenantId | Guid | The tenant this subscription belongs to |
| EditionId | Guid | The edition (plan) the tenant is subscribed to |
| SubscriptionType | enum | Monthly, Annual, Lifetime, Trial |
| Status | enum | Active, Suspended, Cancelled, Expired, PendingActivation |
| StartDate | DateTime | When the subscription started |
| EndDate | DateTime? | When the subscription ends (null for lifetime) |
| TrialEndDate | DateTime? | Trial expiration (if trial subscription) |
| IsTrialConverted | bool | Whether the trial was converted to a paid plan |
| ExpiryBehavior | enum | What happens on expiry: Downgrade, Suspend, Grace |
| GracePeriodDays | int? | Days after expiry before enforcement (if Grace behavior) |
| SuspendedAt | DateTime? | When the subscription was suspended |
| SuspendedReason | string? | Reason for suspension |
| CancelledAt | DateTime? | When the subscription was cancelled |
| CancellationReason | string? | Reason for cancellation |
| LastBillingDate | DateTime? | Last successful billing date |
| NextBillingDate | DateTime? | Next billing date |
| AutoRenew | bool | Whether to auto-renew on expiry |
| AssignedBy | Guid | Admin who assigned the subscription |
| EditionVersionId | Guid? | Pinned edition version (null = latest) |
| CreatedAt | DateTime | When the subscription was created |
| UpdatedAt | DateTime? | Last modification timestamp |

## Status-Lebenszyklus

Abonnements durchlaufen während ihres Lebenszyklus eine Reihe von Status:

```mermaid
graph LR
    pending["Pending"]
    %% pending: Awaiting activation
    active["Active"]
    %% active: Full access
    suspended["Suspended"]
    %% suspended: Access paused
    cancelled["Cancelled"]
    %% cancelled: Terminated
    expired["Expired"]
    %% expired: Past end date
    pending -->|"Activate"| active
    active -->|"Suspend"| suspended
    suspended -->|"Resume"| active
    active -->|"Cancel"| cancelled
    active -->|"End date passes"| expired
```

## Abonnementtypen

Jedes Abonnement hat einen Typ, der seinen Abrechnungszyklus und sein Verhalten bestimmt:

| Type | Duration | Billing | Auto-Renew | Use Case |
| --- | --- | --- | --- | --- |
| Monthly | 30 days | Recurring monthly | Yes (configurable) | Standard SaaS billing |
| Annual | 365 days | Recurring yearly | Yes (configurable) | Discounted yearly plans |
| Lifetime | Unlimited | One-time | N/A | Perpetual licenses, early adopter deals |
| Trial | 7-30 days (configurable) | Free | No | Free trial before committing |

## Ablaufverhalten

Wenn ein Abonnement abläuft, bestimmt die Einstellung ExpiryBehavior, was als Nächstes passiert:

| Behavior | When Triggered | What Happens | Ideal For |
| --- | --- | --- | --- |
| Downgrade | Subscription end date passes | Tenant auto-assigned to a free/basic edition | Freemium models — always have a free tier |
| Suspend | Subscription end date passes | Tenant access is fully blocked, data preserved | Strict enforcement — pay or lose access |
| Grace | Subscription end date passes | Full access for GracePeriodDays, then suspend | Give tenants time to renew (e.g. 7-day grace) |

<!-- ExpiryBehavior Enum -->
```csharp
public enum ExpiryBehavior
{
    /// <summary>Auto-assign tenant to the default/free edition</summary>
    Downgrade = 0,
    
    /// <summary>Suspend the tenant's access entirely</summary>
    Suspend = 1,
    
    /// <summary>Allow a grace period before suspending</summary>
    Grace = 2,
}
```

## Abonnement-Operationen

Das Abonnementmodul unterstützt ein umfassendes Set von Lebenszyklus-Operationen. Jede Operation überführt das Abonnement in einen neuen Zustand mit vollständiger Audit-Verfolgung.

### Abonnement zuweisen

Erstellen Sie ein neues Abonnement, das einen Mandanten mit einer Edition verknüpft. Wenn der Mandant bereits ein aktives Abonnement hat, wird das vorherige automatisch gekündigt. Unterstützt optionale Parameter für Währung, Promo-Code und Ablaufverhalten.

<!-- POST /api/v1/subscriptions -->
```json
{
  "tenantId": "550e8400-e29b-41d4-a716-446655440000",
  "editionId": "660e8400-e29b-41d4-a716-446655440001",
  "subscriptionType": "Monthly",
  "autoRenew": true,
  "expiryBehavior": "Grace",
  "gracePeriodDays": 7
}
```

### Upgrade & Downgrade

Mandanten können zwischen Editionen wechseln. Upgrades werden sofort angewendet, wobei die Funktionen der neuen Edition sofort wirksam werden. Downgrades prüfen zuerst die OverflowPolicy, um Ressourcen zu handhaben, die neue Limits überschreiten.

> [!WARNING]
> Beim Downgrade bestimmt die Überlaufrichtlinie (OverflowPolicy) der Zieledition, was mit Ressourcen geschieht, die die neuen Limits überschreiten. Verwenden Sie immer den Downgrade Impact-Endpunkt, um die Auswirkungen vorab anzuzeigen, bevor Sie Änderungen vornehmen.

### Downgrade-Auswirkungsanalyse

Bevor Sie die Edition eines Mandanten ändern, verwenden Sie den Downgrade Impact-Endpunkt, um in einer Vorschau zu sehen, welche Ressourcen überlaufen würden. Die Antwort listet jede Funktion auf, die die Limits der neuen Edition überschreiten würde, zusammen mit der aktuellen Nutzung vs. neuem Limit.

<!-- GET /api/v1/subscriptions/{id}/downgrade-impact?targetEditionId={edId} -->
```json
{
  "canDowngrade": false,
  "impacts": [
    {
      "featureName": "MaxAdmins",
      "currentValue": "50",
      "newValue": "5",
      "currentUsage": 12,
      "isOverflow": true,
      "overflowAmount": 7,
      "resolution": "Must remove 7 admins before downgrading"
    },
    {
      "featureName": "Chat.Enabled",
      "currentValue": "true",
      "newValue": "false",
      "currentUsage": null,
      "isOverflow": false,
      "resolution": "Feature will be disabled"
    }
  ],
  "overflowPolicy": "Block",
  "recommendation": "Remove 7 admin users or choose a plan with ≥12 admin slots"
}
```

### Testversions-Konvertierung

Testabonnements haben ein TrialEndDate. Wenn eine Testversion auf einen kostenpflichtigen Plan hochgestuft wird, wird IsTrialConverted auf true gesetzt und das Abonnement wechselt zum neuen Typ. Wenn die Testversion ohne Konvertierung abläuft, bestimmt ExpiryBehavior, was als Nächstes passiert.

```mermaid
graph LR
    trial["Trial"]
    %% trial: Free trial period
    convert["Convert"]
    %% convert: Choose paid plan
    paid["Paid"]
    %% paid: Full subscription
    exp["Expired"]
    %% exp: Trial not converted
    trial -->|"Upgrade"| convert
    convert -->|"Auto-assign"| paid
    trial -->|"TrialEndDate passes"| exp
```

## Verlängerung — Neuer-Zeilen-Muster (B2)

Verlängerungen erstellen eine NEUE TenantSubscription-Zeile anstatt den bestehenden Datensatz zu überschreiben (Stripe-Muster). Das alte Abonnement wird als abgelaufen markiert (IsActive=false), während eine neue Zeile mit frischer Id, StartDate=UtcNow, neu berechneter Preisgestaltung und übertragenen Aktionsdetails erstellt wird.

### Umsatz-Prüfpfad

Jeder Abrechnungszeitraum erzeugt eine unveränderliche Datenbankzeile mit zum Verlängerungszeitpunkt festgeschriebenem Preis. Dies ermöglicht präzise Finanzberichte: MRR-Trends, Abwanderungsanalyse pro Zeitraum und Rückerstattungsverfolgung pro Zyklus.

## Aktionsablauf-Verfolgung (A1)

Wenn eine Aktion mit DurationDays > 0 angewendet wird, berechnet das System einen PromotionExpiresAt-Zeitstempel. Bei jeder Verlängerung prüft der Handler, ob UtcNow > PromotionExpiresAt — wenn die Aktion abgelaufen ist, wird der Rabatt entfernt und NICHT in die neue Abonnementzeile übernommen.

## Optimistische Nebenläufigkeit (E1)

Jede TenantSubscription hat einen ConcurrencyStamp (Guid) mit [ConcurrencyCheck]. Der Stempel wird bei jedem Schreibvorgang erneuert. Dies verhindert Race Conditions — z.B. gleichzeitige Kündigung + Abgleichjob — durch Auslösen einer DbUpdateConcurrencyException bei Kollisionen.

## Eingabevalidierung (G1)

Alle 8 Abonnement-Befehle haben dedizierte FluentValidation-Validatoren. Validatoren verwenden ILocalizer für lokalisierte Fehlermeldungen (EN + AR). Geschäftsregeln: keine Verlängerung als Testversion, positive Rückerstattungsbeträge, Zeichenlängenbegrenzungen.

## Modulübergreifende Integration (H1)

Abonnement-Lebenszyklus-Ereignisse veröffentlichen Domänen-Events, die vom Identitätsmodul konsumiert werden. Bei Aussetzung eines Abonnements werden alle Mandanten-Admins mit DeactivationReason='SubscriptionSuspended' deaktiviert. Bei Wiederaufnahme werden nur die durch Aussetzung deaktivierten Admins reaktiviert.

> [!TIP]
> Drei Deaktivierungsgründe: 'Manuell' (wird nie automatisch reaktiviert), 'SubscriptionSuspended' (wird bei Wiederaufnahme reaktiviert), 'SubscriptionExpired' (wird bei Ablauf deaktiviert).

## API-Endpunkte

Der Abonnements-Controller bietet 13 Endpunkte, die den gesamten Abonnement-Lebenszyklus abdecken:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/subscriptions` | Alle Abonnements auflisten (paginiert, filterbar nach Status/Typ/Mandant) | JWT | `subscriptions.view` |
| `GET` | `/api/v1/subscriptions/{id}` | Abonnementdetails nach ID abrufen | JWT | `subscriptions.view` |
| `POST` | `/api/v1/subscriptions` | Ein neues Abonnement erstellen (Mandant einer Edition mit Währung/Promo zuweisen) | JWT | `subscriptions.create` |
| `POST` | `/api/v1/subscriptions/{id}/upgrade` | Auf eine höhere Edition hochstufen | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/downgrade` | Auf eine niedrigere Edition herabstufen (prüft OverflowPolicy) | JWT | `subscriptions.update` |
| `GET` | `/api/v1/subscriptions/{id}/downgrade-impact` | Downgrade-Auswirkungen vor der Ausführung in der Vorschau anzeigen | JWT | `subscriptions.view` |
| `POST` | `/api/v1/subscriptions/{id}/suspend` | Abonnement sperren (Mandantenzugriff blockieren) | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/resume` | Ein gesperrtes Abonnement fortsetzen | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/cancel` | Abonnement dauerhaft kündigen | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/renew` | Ein ablaufendes Abonnement verlängern | JWT | `subscriptions.update` |
| `GET` | `/api/v1/tenants/{tenantId}/subscription` | Das aktive Abonnement für einen bestimmten Mandanten abrufen | JWT | `subscriptions.view` |

---

## See Also

- [Berechtigungsübersicht](../../technical-docs/09-modules/entitlements)
- [Editionen](../../technical-docs/09-modules/entitlements)
- [Funktions-Überschreibungen (Overrides)](../../technical-docs/09-modules/entitlements)



---

# Funktionen (Features)

Steuerbare Plattformfähigkeiten mit Booleschen, Numerischen und String-Wertetypen.

Funktionen sind die atomaren Bausteine des Berechtigungssystems. Jede Funktion repräsentiert eine steuerbare Fähigkeit — einen booleschen Schalter, ein numerisches Kontingent (Quota) oder eine String-Konfiguration. Funktionen haben einen stabilen Systemschlüssel (Name), der sich nie ändert, sodass sie sicher im Code referenziert werden können.

## Funktions-Entität

Eine Funktion (Feature) definiert eine steuerbare Plattformfähigkeit. Das Feld Name ist ein stabiler Systemschlüssel, der im Code verwendet wird; DisplayNameEn/DisplayNameAr sind benutzerorientierte Bezeichnungen.

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| Name | string | Unique system key (e.g. 'Chat.Enabled', 'MaxAdmins') |
| DisplayName | string | Human-readable name for UI display |
| Description | string? | Detailed description of what this feature controls |
| Category | string? | Grouping category (e.g. 'Communication', 'Security', 'Limits') |
| ValueType | enum | Boolean, Numeric, String |
| DefaultValue | string | Fallback value when no edition or override specifies one |
| IsSystem | bool | System features are read-only (seeded, cannot be deleted) |
| IsVisible | bool | Whether to show this feature in the admin UI |
| MinValue | string? | Minimum allowed value (for Numeric type) |
| MaxValue | string? | Maximum allowed value (for Numeric type, -1 = unlimited) |
| AllowedValues | string? | Comma-separated valid values (for String type) |
| SortOrder | int | Display order in feature list |
| CreatedAt | DateTime | When the feature was created |
| UpdatedAt | DateTime? | Last modification timestamp |

<!-- Feature Entity -->
```csharp
public class Feature : AuditableEntity, ISoftDeletable
{
    public string Name { get; set; } = string.Empty;        // Unique system key
    public string DisplayName { get; set; } = string.Empty;  // UI label
    public string? Description { get; set; }
    public string? Category { get; set; }                    // Grouping
    
    public FeatureValueType ValueType { get; set; } = FeatureValueType.Boolean;
    public string DefaultValue { get; set; } = "false";     // Global fallback
    
    public bool IsSystem { get; set; }                      // Read-only if true
    public bool IsVisible { get; set; } = true;
    
    // Validation constraints (Numeric features)
    public string? MinValue { get; set; }                   // e.g. "0"
    public string? MaxValue { get; set; }                   // e.g. "1000", "-1" = unlimited
    public string? AllowedValues { get; set; }              // e.g. "light,dark,custom"
    
    public int SortOrder { get; set; }
}
```

## Wertetypen

Funktionswerte werden als Strings gespeichert, aber gemäß ihrem ValueType interpretiert. Das System validiert Werte bei der Erstellung und Aktualisierung gegen den erwarteten Typ.

| Type | Stored As | Example Values | Quota Tracking | Use Case |
| --- | --- | --- | --- | --- |
| Boolean | "true" / "false" | "true" | No | Toggle capabilities on/off (Chat.Enabled, SSO.Enabled) |
| Numeric | Integer string | "50", "1000", "-1" (unlimited) | Yes (QuotaCounter) | Resource limits (MaxAdmins, MaxStorage, MaxApiCalls) |
| String | Arbitrary string | "dark", "premium", "custom-logo.png" | No | Configuration values (Theme, LogoUrl, SupportTier) |

<!-- FeatureValueType Enum -->
```csharp
public enum FeatureValueType
{
    /// <summary>On/Off toggle, stored as "true" or "false"</summary>
    Boolean = 0,
    
    /// <summary>Numeric limit, stored as integer string. -1 = unlimited</summary>
    Numeric = 1,
    
    /// <summary>Arbitrary string configuration value</summary>
    String = 2,
}
```

> [!TIP]
> Verwenden Sie für numerische Funktionen -1, um 'unbegrenzt' darzustellen. Das FeatureCheckBehavior erkennt -1 als Spezialwert und blockiert niemals Anfragen für Funktionen mit einem unbegrenzten Kontingent.

## System- vs. Benutzerdefinierte Funktionen

SCRIPE unterscheidet zwischen Systemfunktionen (beim Start geseeded, schreibgeschützt) und benutzerdefinierten Funktionen (von Administratoren via API erstellt):

|  | System Features | Custom Features |
| --- | --- | --- |
| Created By | Startup seeder (EntitlementsStartupSeeder) | Platform admin via API |
| Deletable | No (ISoftDeletable guarded) | Yes |
| Editable | Only DefaultValue and Description | Fully editable |
| Purpose | Core platform capabilities | Tenant-specific extensions |
| Examples | Chat.Enabled, MaxAdmins, SSO.Enabled | CustomReports, MaxProjects, WhiteLabel |

## Feature-Seeding

Systemfunktionen werden beim Anwendungsstart automatisch vom EntitlementsStartupSeeder geseeded. Der Seeder prüft, ob jede Systemfunktion bereits existiert (nach Name) und erstellt nur fehlende — vorhandene Funktionen werden niemals überschrieben.

<!-- EntitlementsStartupSeeder.cs -->
```csharp
public class EntitlementsStartupSeeder : IStartupSeeder
{
    private readonly IFeatureRepository _features;

    public async Task SeedAsync(CancellationToken ct)
    {
        var systemFeatures = new[]
        {
            new Feature 
            { 
                Name = "Chat.Enabled", 
                DisplayName = "Chat", 
                ValueType = FeatureValueType.Boolean,
                DefaultValue = "false",
                IsSystem = true,
                Category = "Communication"
            },
            new Feature 
            { 
                Name = "MaxAdmins", 
                DisplayName = "Maximum Administrators",
                ValueType = FeatureValueType.Numeric,
                DefaultValue = "5",
                MinValue = "1",
                MaxValue = "-1",
                IsSystem = true,
                Category = "Limits"
            },
            new Feature 
            { 
                Name = "SSO.Enabled", 
                DisplayName = "Single Sign-On",
                ValueType = FeatureValueType.Boolean,
                DefaultValue = "false",
                IsSystem = true,
                Category = "Security"
            },
        };

        foreach (var feature in systemFeatures)
        {
            if (!await _features.ExistsByNameAsync(feature.Name, ct))
                await _features.AddAsync(feature, ct);
        }
    }
}
```

## Kontingentverfolgung (QuotaCounter)

Numerische Funktionen unterstützen die automatische Kontingentdurchsetzung über die QuotaCounter-Entität. Das FeatureCheckBehavior vergleicht die aktuelle Nutzung mit dem ermittelten Limit für jeden IRequireFeature-Befehl, der auf eine numerische Funktion abzielt.

| Property | Type | Description |
| --- | --- | --- |
| TenantId | Guid | The tenant owning this counter |
| FeatureName | string | The numeric feature being tracked |
| CurrentUsage | int | Current resource count |
| LastUpdated | DateTime | When usage was last updated |

<!-- Quota Enforcement Flow -->
```csharp
// Inside FeatureCheckBehavior for Numeric features:
if (resolved.ValueType == FeatureValueType.Numeric)
{
    var limit = int.Parse(resolved.Value);
    
    if (limit == -1) 
        return await next(); // -1 = unlimited, skip check
    
    var counter = await _quotaCounterProvider.GetCounter(tenantId, featureName);
    
    if (counter.CurrentUsage >= limit)
    {
        return Result.Forbidden(
            $"Quota exceeded: {featureName} " +
            $"(usage: {counter.CurrentUsage}, limit: {limit})");
    }
    
    // Increment counter after successful operation
    await _quotaCounterProvider.Increment(tenantId, featureName);
    
    return await next();
}
```

## Feature-Cache

Aufgelöste Funktionswerte werden im IFeatureCache zwischengespeichert, um Datenbankabfragen bei jeder Anfrage zu vermeiden. Der Cache wird invalidiert, wenn sich die Funktionen einer Edition ändern, ein Abonnement geändert wird oder eine Überschreibung festgelegt/entfernt wird. In Microservice-Deployments ohne das Berechtigungsmodul behandelt ein NoOpFeatureCache alle Funktionen als aktiviert.

```mermaid
graph TD
    req["Feature Request"]
    %% req: IRequireFeature command
    cache["FeatureCache"]
    %% cache: In-memory cache
    miss["Cache Miss"]
    %% miss: First access
    resolve["Resolution Chain"]
    %% resolve: Override → Edition → Default
    hit["Cache Hit"]
    %% hit: Instant return
    req -->|"GetResolvedValue()"| cache
    cache -->|"exists?"| hit
    cache -->|"not found"| miss
    miss -->|"query DB"| resolve
    resolve -->|"store result"| cache
```

> [!NOTE]
> Der Cache wird automatisch invalidiert, wenn: (1) die Funktionen einer Edition geändert werden, (2) ein Abonnement zugewiesen/geändert wird, (3) eine Überschreibung festgelegt/entfernt wird. Ein manuelles Cache-Busting ist nicht erforderlich.

## IRequireFeature-Muster

Um einen beliebigen CQRS-Befehl hinter einer Funktionsprüfung zu verbergen, implementieren Sie einfach die IRequireFeature-Marker-Schnittstelle. Das FeatureCheckBehavior fängt die Anfrage automatisch ab, löst den Funktionswert des Mandanten auf und lehnt sie ab, falls deaktiviert oder über dem Kontingent.

<!-- Using IRequireFeature -->
```csharp
// Step 1: Mark your command
public class SendBulkEmailCommand : ICommand, IRequireFeature
{
    public string RequiredFeatureName => "BulkEmail.Enabled";
    
    public List<string> Recipients { get; set; } = [];
    public string Subject { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
}

// Step 2: That's it! FeatureCheckBehavior handles the rest.
// If "BulkEmail.Enabled" is false for the tenant → 403 Forbidden
// If "BulkEmail.Enabled" is true → command proceeds normally

// For numeric features with quotas:
public class CreateProjectCommand : ICommand<Guid>, IRequireFeature
{
    public string RequiredFeatureName => "MaxProjects";
    
    // FeatureCheckBehavior checks: current_projects < MaxProjects limit
    // If over limit → 403 "Quota exceeded"
    // If under limit → auto-increment QuotaCounter + proceed
}
```

## API-Endpunkte

Der Features-Controller stellt 5 CRUD-Endpunkte bereit. Systemfunktionen können nicht gelöscht werden:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/features` | Alle Funktionen auflisten (paginiert, filterbar nach Kategorie/Typ) | JWT | `features.view` |
| `GET` | `/api/v1/features/{id}` | Funktionsdetails nach ID abrufen | JWT | `features.view` |
| `POST` | `/api/v1/features` | Eine neue benutzerdefinierte Funktion erstellen | JWT | `features.create` |
| `PUT` | `/api/v1/features/{id}` | Funktions-Metadaten aktualisieren (Systemfunktionen: nur DefaultValue/Description) | JWT | `features.update` |
| `DELETE` | `/api/v1/features/{id}` | Eine benutzerdefinierte Funktion weich löschen (Systemfunktionen können nicht gelöscht werden) | JWT | `features.delete` |

---

## See Also

- [Berechtigungsübersicht](../../technical-docs/09-modules/entitlements)
- [Editionen](../../technical-docs/09-modules/entitlements)
- [Funktions-Überschreibungen (Overrides)](../../technical-docs/09-modules/entitlements)



---

# Funktions-Überschreibungen (Overrides)

Mandantenspezifische Anpassung von Funktionswerten, die die Editions-Standards umgeht.

Funktions-Überschreibungen ermöglichen es Plattform-Administratoren, Funktionswerte für einzelne Mandanten anzupassen, unabhängig von ihrer abonnierten Edition. Überschreibungen haben in der Auflösungskette die höchste Priorität und eignen sich daher perfekt für maßgeschneiderte Vertriebsdeals, spezielle Werbeaktionen oder einmalige Ausnahmen.

## Override-Entität

Ein TenantFeatureOverride legt einen benutzerdefinierten Wert für eine bestimmte Funktion bei einem bestimmten Mandanten fest. Er enthält ein optionales Feld 'Reason' (Grund) für Prüfzwecke.

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| TenantId | Guid | The tenant this override applies to |
| FeatureId | Guid | The feature being overridden |
| Value | string | Custom value (must match Feature.ValueType) |
| Reason | string? | Why this override was applied (audit trail) |
| ExpiresAt | DateTime? | Optional expiration (null = permanent) |
| IsActive | bool | Whether the override is currently active |
| AppliedBy | Guid | Admin who set this override |
| CreatedAt | DateTime | When the override was created |
| UpdatedAt | DateTime? | Last modification timestamp |

<!-- TenantFeatureOverride Entity -->
```csharp
public class TenantFeatureOverride : AuditableEntity
{
    public Guid TenantId { get; set; }
    
    public Guid FeatureId { get; set; }
    public Feature Feature { get; set; } = null!;
    
    public string Value { get; set; } = string.Empty;
    // Must match Feature.ValueType:
    //   Boolean → "true" / "false"
    //   Numeric → integer string (e.g. "500")
    //   String  → arbitrary string
    
    public string? Reason { get; set; }                // Audit trail
    public DateTime? ExpiresAt { get; set; }           // null = permanent
    public bool IsActive { get; set; } = true;
    public Guid AppliedBy { get; set; }                // Who set it
}
```

## Auflösungspriorität

Überschreibungen stehen ganz oben in der Auflösungskette. Wenn das System einen Funktionswert für einen Mandanten ermittelt, sucht es zuerst nach einer Überschreibung:

```mermaid
graph TD
    check["Feature Check"]
    %% check: FeatureCheckBehavior triggered
    ovr["1. Check Override"]
    %% ovr: TenantFeatureOverride exists + active + not expired?
    ed["2. Check Edition"]
    %% ed: EditionFeature value for tenant's subscribed edition?
    def["3. Use Default"]
    %% def: Feature.DefaultValue (global fallback)
    result["Resolved Value"]
    %% result: Applied to the request
    check -->|"highest priority"| ovr
    ovr -->|"not found"| ed
    ed -->|"not found"| def
    ovr -->|"found ✓"| result
    ed -->|"found ✓"| result
    def -->|"always exists"| result
```

## Anwendungsszenarien

Die folgenden realen Szenarien zeigen, wann Überschreibungen den größten Wert bieten:

| Scenario | Feature | Edition Default | Override Value | Result |
| --- | --- | --- | --- | --- |
| Enterprise deal with extra admins | MaxAdmins | 50 (Pro plan) | 500 | 500 admins |
| Temporary feature trial | AdvancedReporting.Enabled | false (Basic plan) | true (expires in 30 days) | true until expiry, then false |
| Custom branding for VIP | WhiteLabel.LogoUrl | null (Pro plan) | "acme-logo.png" | Custom logo used |
| Unlimited quota for partner | MaxApiCalls | 10000 (Pro plan) | "-1" (unlimited) | Unlimited API calls |
| Feature disabled for compliance | Chat.Enabled | true (Enterprise plan) | false | Chat disabled for this tenant |

## Eine Überschreibung festlegen

Um eine Überschreibung festzulegen, senden Sie einen POST an den Endpunkt für Mandantenfunktionen mit der Funktions-ID, dem benutzerdefinierten Wert und einem optionalen Grund für Prüfzwecke.

<!-- POST /api/v1/tenants/{tenantId}/features/overrides -->
```json
{
  "featureId": "550e8400-e29b-41d4-a716-446655440000",
  "value": "500",
  "reason": "Enterprise deal — 500 admins for annual contract",
  "expiresAt": null
}

// Response 200:
{
  "id": "770e8400-e29b-41d4-a716-446655440099",
  "tenantId": "660e8400-e29b-41d4-a716-446655440001",
  "featureId": "550e8400-e29b-41d4-a716-446655440000",
  "featureName": "MaxAdmins",
  "value": "500",
  "previousValue": "50",
  "source": "Override",
  "reason": "Enterprise deal — 500 admins for annual contract",
  "expiresAt": null,
  "isActive": true,
  "appliedBy": "admin-user-id",
  "createdAt": "2026-03-02T10:00:00Z"
}
```

> [!TIP]
> Geben Sie beim Festlegen von Überschreibungen immer einen Grund an — dies macht Audit-Trails aussagekräftig und hilft zukünftigen Administratoren zu verstehen, warum die Überschreibung angewendet wurde.

## Endpunkt für aufgelöste Funktionen

Der Endpunkt GET /api/v1/tenants/{tenantId}/features/resolved gibt den endgültigen, effektiven Wert für jede Funktion eines bestimmten Mandanten zurück. Er zeigt für jeden Eintrag die Auflösungsquelle (Override, Edition oder Default) an, was das Debuggen und Auditing erleichtert.

<!-- GET /api/v1/tenants/{tenantId}/features/resolved -->
```json
{
  "tenantId": "660e8400-e29b-41d4-a716-446655440001",
  "editionName": "Pro",
  "resolvedFeatures": [
    {
      "featureId": "...",
      "name": "Chat.Enabled",
      "displayName": "Chat",
      "valueType": "Boolean",
      "value": "true",
      "source": "Edition",
      "editionDefault": "true",
      "overrideValue": null,
      "featureDefault": "false"
    },
    {
      "featureId": "...",
      "name": "MaxAdmins",
      "displayName": "Maximum Administrators",
      "valueType": "Numeric",
      "value": "500",
      "source": "Override",
      "editionDefault": "50",
      "overrideValue": "500",
      "featureDefault": "5",
      "currentUsage": 12,
      "overrideReason": "Enterprise deal",
      "overrideExpiresAt": null
    },
    {
      "featureId": "...",
      "name": "SSO.Enabled",
      "displayName": "Single Sign-On",
      "valueType": "Boolean",
      "value": "false",
      "source": "Default",
      "editionDefault": null,
      "overrideValue": null,
      "featureDefault": "false"
    }
  ]
}
```

## Ablaufende Überschreibungen

Überschreibungen können ein optionales ExpiresAt-Datum (Ablaufdatum) haben. Wenn das Ablaufdatum überschritten ist, wird die Überschreibung automatisch deaktiviert und die Funktion fällt auf den Editionswert (oder den globalen Standard) zurück.

<!-- Temporary Override (30-day trial) -->
```json
{
  "featureId": "...")
  "value": "true",
  "reason": "30-day trial of Advanced Reporting feature",
  "expiresAt": "2026-04-02T00:00:00Z"
}

// After expiry:
// - Override is automatically marked isActive = false
// - Feature falls back to edition value (or default)
// - No manual intervention needed
```

> [!NOTE]
> Abgelaufene Überschreibungen werden weich deaktiviert (IsActive = false), nicht gelöscht. Dies bewahrt den Audit-Trail und ermöglicht bei Bedarf eine erneute Aktivierung.

## Audit-Trail

Jede Überschreibungsoperation wird mit vollständigen Audit-Informationen verfolgt. Das Feld 'Grund' (Reason) bei jeder Überschreibung liefert den Kontext, warum der benutzerdefinierte Wert angewendet wurde.

| Event | Tracked Data | Purpose |
| --- | --- | --- |
| Override Created | Who, When, Feature, Value, Reason | Know who gave custom access and why |
| Override Updated | Previous value, New value, Changed by | Track all modifications |
| Override Removed | Removed by, Removal reason | Know when custom deals end |
| Override Expired | Expiry date, Feature reverted to | Automatic lifecycle events |

## API-Endpunkte

Der TenantFeatures-Controller stellt 4 Endpunkte zur Verwaltung von mandantenspezifischen Überschreibungen und aufgelösten Werten bereit:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{tenantId}/features/overrides` | Alle Überschreibungen für einen bestimmten Mandanten auflisten | JWT | `features.view` |
| `POST` | `/api/v1/tenants/{tenantId}/features/overrides` | Eine Funktions-Überschreibung für einen Mandanten festlegen oder aktualisieren | JWT | `features.update` |
| `DELETE` | `/api/v1/tenants/{tenantId}/features/overrides/{id}` | Eine Funktions-Überschreibung entfernen (deaktivieren) | JWT | `features.delete` |
| `GET` | `/api/v1/tenants/{tenantId}/features/resolved` | Alle aufgelösten Funktionswerte für einen Mandanten abrufen (zeigt Quelle: Override/Edition/Default) | JWT | `features.view` |

## Best Practices

Befolgen Sie diese Richtlinien, um Ihr Überschreibungssystem wartbar und überprüfbar zu halten.

> [!WARNING]
> Überschreibungen sollten sparsam eingesetzt werden. Wenn viele Mandanten dieselbe Überschreibung benötigen, ziehen Sie in Betracht, eine neue Edition zu erstellen. Übermäßige Überschreibungen machen das System schwerer zu verwalten und verursachen Wartungsschulden.

---

## See Also

- [Berechtigungsübersicht](../../technical-docs/09-modules/entitlements)
- [Funktionen (Features)](../../technical-docs/09-modules/entitlements)
- [Abonnements](../../technical-docs/09-modules/entitlements)



---

# Billing Engine

Multi-Gateway-Zahlungsabwicklung mit Unterstützung für Stripe, PayPal und Paymob, inklusive Self-Service-Checkout, Zahlungslinks, Kundenportal und webhook-gesteuerter Statussynchronisierung.

Die Billing Engine steuert den Abonnement-Lebenszyklus von SCRIPE mit einer anbieterunabhängigen Zahlungsarchitektur. Sie unterstützt drei Zahlungsgateways (Stripe, PayPal, Paymob) und drei Abonnementmodelle: Self-Service (der Mandant wählt einen Plan und bezahlt über das konfigurierte Gateway), Vertrieb kontaktieren (Admin generiert einen Zahlungslink für Enterprise-Deals) und Manuelle Zuweisung (Admin weist einen Plan ohne Zahlung zu). Alle Zahlungsereignisse werden über gateway-spezifische Webhooks synchronisiert.

## IPaymentGateway-Abstraktion

Das Zahlungssystem basiert auf einer IPaymentGateway-Schnittstelle in Core.Application mit einem IPaymentGatewayResolver, der dynamisch den richtigen Anbieter pro Mandant auswählt. Drei Implementierungen sind aktiv: StripePaymentGateway (global, wiederkehrend, Abrechnungsportal), PayPalPaymentGateway (international, OAuth2-basiert) und PaymobPaymentGateway (MENA-Region, Karten-Tokenisierung). Gateways werden als Keyed DI-Dienste registriert und zur Laufzeit aufgelöst.

<!-- Core.Application/Abstractions/Payment/IPaymentGateway.cs -->
```csharp
public interface IPaymentGateway
{
    Task<CreateCheckoutSessionResult> CreateCheckoutSessionAsync(CreateCheckoutSessionRequest request);
    Task<CreatePaymentLinkResult> CreatePaymentLinkAsync(CreatePaymentLinkRequest request);
    Task<CreatePortalSessionResult> CreatePortalSessionAsync(string customerId, string returnUrl);
    Task<CancelSubscriptionResult> CancelSubscriptionAsync(string subscriptionId, bool cancelAtPeriodEnd);
}
```

## Drei Abonnementmodelle

Jedes Mandanten-Onboarding folgt einem von drei Wegen. Das Modell wird danach ausgewählt, ob in der Edition IsSelfServiceEnabled oder IsContactSalesOnly gesetzt ist.

### Self-Service (Automatisiert)

Der Mandant wählt im Admin-Panel eine Edition und einen Abrechnungszyklus aus. SCRIPE ermittelt das korrekte Zahlungsgateway (über eine mandantenspezifische Überschreibung oder den globalen Standard), erstellt eine Checkout-Sitzung, setzt die TenantSubscription auf PendingPayment und leitet den Mandanten auf die gehostete Checkout-Seite des Gateways weiter. Bei erfolgreicher Zahlung wird der Gateway-Webhook ausgelöst und SCRIPE aktiviert das Abonnement automatisch.

```mermaid
graph TD
    A["Tenant selects edition + billing cycle"]
    B(["POST /billing/checkout-session"])
    C(["Stripe Checkout Session created"])
    D{{"TenantSubscription → PendingPayment"}}
    E["Tenant redirected to Stripe Checkout"]
    F(["checkout.session.completed webhook"])
    G["HMAC signature verified"]
    H(["TenantSubscription → Active ✅"])
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
```

### Vertrieb kontaktieren (Admin-unterstützt)

Für Enterprise- oder individuell bepreiste Deals erstellt der Admin ein Abonnement mit einem Zahlungslink über das ermittelte Gateway. SCRIPE generiert eine wiederverwendbare Zahlungslink-URL, die der Admin an den Kunden sendet. Derselbe Webhook-Ablauf aktiviert das Abonnement, sobald der Kunde bezahlt hat.

```mermaid
graph TD
    A["Admin negotiates deal with client"]
    B(["POST /billing/payment-link"])
    C(["Stripe Payment Link created"])
    D["Admin sends URL to client"]
    E["Client pays via Stripe"]
    F(["Same webhook flow as self-service"])
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
```

### Manuelle Zuweisung (Zahlung überspringen)

Für Partner, interne Konten oder kostenlose Testversionen weist der Admin direkt eine Edition zu. Es findet keine Gateway-Interaktion statt — das Abonnement wird sofort auf Active gesetzt. Verwenden Sie dies für kostenlose Editionen, interne Mandanten oder manuell ausgehandelte Deals.

```http
POST /api/v1/subscriptions/assign
Authorization: Bearer <admin-jwt>

{
  "tenantId": "encrypted-id",
  "editionId": "encrypted-id",
  "subscriptionType": "Monthly",
  "currency": "USD"
  // No Stripe interaction — instant activation
}
```

## Webhook-Handler

Jedes Gateway hat seinen eigenen Webhook-Endpunkt mit anbieterspezifischer Signaturverifizierung. Stripe verwendet HMAC-SHA256 bei POST /api/stripe-webhooks, PayPal verwendet die Transmission-Signaturverifizierung bei POST /api/paypal-webhooks und Paymob verwendet HMAC-SHA512 bei POST /api/paymob-webhooks. Alle Handler leiten zur Verarbeitung an AstraFlow-Mediatorbefehle weiter.

| Event Type | Handler Action |
| --- | --- |
|  | Activate subscription, create Invoice + PaymentTransaction |
| invoice.paid | Record renewal payment, create new subscription row |
| invoice.payment_failed | Move to PastDue, start dunning, send warning email |
|  | Sync status (active/past_due/canceled/unpaid) |
|  | Cancel subscription, trigger fallback edition |
| charge.refunded | Create refund record, void invoice |
| payment_intent.succeeded | Record successful payment intent |

> [!TIP]
> Alle Webhook-Handler sind idempotent — die zweimalige Verarbeitung desselben Ereignisses hat keine Nebenwirkungen. Gateway-Transaktions-IDs werden überprüft, bevor neue Datensätze erstellt werden. Dies schützt vor den 'At-least-once'-Liefergarantien (mindestens einmal) aller Anbieter.

## Idempotenz

Alle Webhook-Handler sind idempotent — die zweimalige Verarbeitung desselben Ereignisses hat keine Nebenwirkungen. Gateway-Transaktions-IDs werden überprüft, bevor neue Datensätze erstellt werden. Dies schützt vor den 'At-least-once'-Liefergarantien (mindestens einmal) aller Anbieter.

## Konfiguration

Jedes Gateway wird in der appsettings.json unter seinem eigenen Abschnitt (Stripe, PayPal, Paymob) konfiguriert. Der Abschnitt PaymentGateways steuert, welche Gateways aktiviert sind, welches der globale Standard ist und ob Mandanten die Gateway-Auswahl überschreiben können. Verwenden Sie Sandbox-/Testschlüssel für die Entwicklung.

<!-- appsettings.json -->
```json
{
  "Stripe": {
    "SecretKey": "sk_test_...",
    "PublishableKey": "pk_test_...",
    "WebhookSecret": "whsec_...",
    "SuccessUrl": "https://admin.scripe.org/billing/success",
    "CancelUrl": "https://admin.scripe.org/billing/cancel"
  }
}
```

## Abrechnungsportal (nur Stripe)

Sobald ein Mandant ein aktives Stripe-Abonnement hat, kann er die Abrechnung über das gehostete Kundenportal von Stripe verwalten. Diese Funktion ist exklusiv für Stripe — bei PayPal- und Paymob-Abonnements werden stattdessen gateway-spezifische Verwaltungsanweisungen angezeigt. Die Benutzeroberfläche blendet die Portal-Schaltfläche für Nicht-Stripe-Gateways automatisch aus.

## Edition Self-Service-Felder

Zwei Felder der Entität Edition steuern, welcher Zahlungsmodus verfügbar ist: IsSelfServiceEnabled (Mandant kann zur Kasse gehen, ohne den Vertrieb zu kontaktieren) und IsContactSalesOnly (die Checkout-Schaltfläche zeigt 'Vertrieb kontaktieren' und löst stattdessen den Zahlungslink-Ablauf aus).

| Field | Type | Effect |
| --- | --- | --- |
| IsSelfServiceEnabled | bool | true = tenant can self-checkout. false = must contact sales. |
| IsContactSalesOnly | bool | true = checkout button triggers payment link flow, not checkout session. |

## Handhabung von nullstelligen Währungen

SCRIPE enthält einen CurrencyHelper, der Beträge für nullstellige Währungen (JPY, KWD, BHD usw.) korrekt umrechnet. Reguläre Währungen (USD, EUR, SAR usw.) werden mit 100 multipliziert, um in die kleinsten Einheiten umgerechnet zu werden. Nullstellige Währungen werden unverändert übergeben. Dies gilt für alle Gateways.

## API-Endpunkte

Der BillingController stellt 5 Endpunkte unter /api/v1/billing bereit, plus Gateway-Management unter /api/v1/payment-gateways:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/billing/tenants/{id}/checkout-session` | Checkout-Sitzung über das ermittelte Zahlungsgateway erstellen (unterstützt den Parameter GatewayOverride) | JWT | `billing.manage` |
| `POST` | `/api/v1/billing/tenants/{id}/payment-link` | Zahlungslink über das ermittelte Gateway generieren (Ablauf 'Vertrieb kontaktieren') | JWT | `billing.manage` |
| `POST` | `/api/v1/billing/tenants/{id}/portal-session` | Sitzung für das Stripe-Kundenportal erstellen (nur Stripe, gibt bei anderen Gateways einen Fehler zurück) | JWT | `billing.manage` |
| `POST` | `/api/v1/billing/tenants/{id}/cancel-stripe` | Gateway-Abonnement kündigen (ermittelt das richtige Gateway aus dem Feld PaymentGateway des Abonnements) | JWT | `billing.manage` |
| `GET` | `/api/v1/billing/dashboard` | Umsatz-Dashboard abrufen (MRR, ARR, Churn, Trends — aggregiert über alle Gateways) | JWT | `billing.view` |
| `POST` | `/api/stripe-webhooks` | [Stripe webhook receiver — no auth, HMAC-verified] | HMAC | -- |

---

## See Also

- [Invoices & Revenue](../../technical-docs/09-modules/entitlements)
- [Dunning System](../../technical-docs/09-modules/entitlements)
- [Abonnements](../../technical-docs/09-modules/entitlements)
- [Webhook-System](../../technical-docs/03-features)



---

# Invoices & Revenue

Invoice entity lifecycle, PaymentTransaction tracking, revenue dashboard (MRR/ARR/Churn), multi-currency support, and export formats.

The invoicing system tracks every payment event as an immutable Invoice record with one or more InvoiceLineItems and a corresponding PaymentTransaction. Invoices are created automatically by the Stripe webhook handler on successful payments. The revenue dashboard aggregates invoice data into MRR, ARR, churn rate, and edition-level analytics.

## Invoice Entity

An Invoice represents a billing event for a tenant. It is created by the Stripe webhook handler when a payment succeeds or a subscription renews.

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| TenantId | Guid | Tenant this invoice belongs to |
| SubscriptionId | Guid? | Linked TenantSubscription (nullable for manual invoices) |
| InvoiceNumber | string | Auto-incremented: INV-YYYY-NNNNN |
| Currency | Currency | ISO currency code (USD, EUR, SAR, etc.) |
| SubTotal | decimal(18,2) | Pre-discount amount |
| DiscountAmount | decimal(18,2) | Promotion discount applied |
| TaxAmount | decimal(18,2) | Tax charged (if applicable) |
| Total | decimal(18,2) | Final amount billed |
| ExchangeRateToUsd | decimal(18,6) | Exchange rate at billing time |
| TotalAmountUsd | decimal(18,2) | Total normalized to USD |
| Status | InvoiceStatus | Draft | Pending | Paid | Void | Refunded |
| DueDate | DateTime | Payment due date |
| PaidAt | DateTime? | When the invoice was paid |
| StripeInvoiceId | string? | Stripe invoice ID for idempotency |
| PdfUrl | string? | Generated PDF file path |
| Notes | string? | Optional admin notes |

> [!NOTE]
> StripeInvoiceId is used for idempotency — the webhook handler checks this field before creating a new invoice. InvoiceNumber follows the pattern INV-YYYY-NNNNN (auto-incremented per tenant).

## Invoice Line Items

Each Invoice contains one or more InvoiceLineItems. A line item represents a single billable unit — typically the subscription price for a billing cycle, a promo discount, or a manual adjustment.

| Field | Type | Description |
| --- | --- | --- |
| Description | string | Human-readable line item label |
| Quantity | int | Number of units (usually 1) |
| UnitPrice | decimal(18,2) | Price per unit |
| Total | decimal(18,2) | Quantity × UnitPrice |
| Type | LineItemType | Subscription | Discount | Tax | Adjustment |

## PaymentTransaction Entity

A PaymentTransaction records the raw payment event from the gateway. It is linked to an Invoice and captures the gateway-specific transaction ID, the exact amount charged, the currency, and the processing status.

| Field | Type | Description |
| --- | --- | --- |
| InvoiceId | Guid | Linked invoice |
| TenantId | Guid | Tenant that was charged |
| Gateway | PaymentGateway | Stripe | PayPal | Paymob | Manual |
| GatewayTransactionId | string | Stripe Payment Intent ID or Charge ID |
| Amount | decimal(18,2) | Amount charged |
| Currency | Currency | Currency of the charge |
| Status | TransactionStatus | Pending | Succeeded | Failed | Refunded |
| FailureReason | string? | Gateway failure message |
| GatewayResponse | string? | Full JSON response (for debugging) |
| ProcessedAt | DateTime? | When the payment was processed |
| RefundedAt | DateTime? | When the refund was processed |

## Invoice Status Lifecycle

Invoices move through a linear lifecycle from creation to settlement or cancellation.

```mermaid
graph LR
    draft["Draft"]
    pending{{"Pending"}}
    paid(["Paid"])
    void["Void"]
    refunded["Refunded"]
    draft -->|"issued"| pending
    pending -->|"payment succeeds"| paid
    pending -->|"cancelled"| void
    paid -->|"charge.refunded"| refunded
```

## Invoice Numbering

Invoice numbers follow the pattern INV-YYYY-NNNNN. The sequence is maintained per-tenant using IgnoreQueryFilters() to ensure soft-deleted invoices are included in the sequence count, preventing gaps in numbering for audit purposes.

## Revenue Dashboard

The billing dashboard aggregates invoice data into 8 key performance indicators. It is accessible at GET /api/v1/billing/dashboard and requires the billing.view permission.

### Dashboard KPIs

The dashboard provides the following metrics, all computed from the Invoice and TenantSubscription tables:

- MRR (Monthly Recurring Revenue) — Sum of all active monthly subscriptions
- ARR (Annual Recurring Revenue) — MRR × 12
- Total Revenue — All-time sum of paid invoices
- Churn Rate — Percentage of subscriptions cancelled in the last 30 days
- Active Subscriptions — Count of currently active tenants
- Trial Subscriptions — Count of tenants in trial phase
- Cancelled This Month — Count of cancellations in current month
- Platform Health Score — Composite score based on MRR trend, churn, and trial conversion

## Multi-Currency Support

SCRIPE supports 28 Stripe-supported currencies. Each Invoice stores the Currency (ISO code), SubTotal, DiscountAmount, TaxAmount, and Total in the original currency. ExchangeRateToUsd and TotalAmountUsd fields normalize amounts for consistent USD-based reporting across all currencies.

| Currency Group | Examples | Stripe Handling |
| --- | --- | --- |
| Standard (×100 to cents) | USD, EUR, GBP, SAR, AED, EGP | Amount multiplied by 100 |
| Zero-decimal | JPY, KWD, BHD | Amount passed as-is |
| 3-decimal | OMR, TND | Amount multiplied by 1000 |

## Export Formats

The subscription export system (GET /api/v1/subscriptions/export) generates comprehensive reports in three formats.

- CSV — Lightweight, importable into any spreadsheet or BI tool
- XLSX — Professional Excel workbook with styled headers, filter metadata sheet, conditional formatting, and auto-sized columns (ClosedXML)
- PDF — Print-ready document with branded cover page, statistical summary, and paginated data tables (QuestPDF)

## API Endpoints

Invoice endpoints are exposed through the InvoicesController and the BillingController:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/invoices` | List invoices with pagination and filters (status, tenant, date range) | JWT | `billing.view` |
| `GET` | `/api/v1/invoices/{id}` | Get invoice details including line items | JWT | `billing.view` |
| `GET` | `/api/v1/invoices/{id}/pdf` | Download invoice as PDF | JWT | `billing.view` |
| `GET` | `/api/v1/billing/dashboard` | Get revenue dashboard (MRR, ARR, churn, trends) | JWT | `billing.view` |
| `GET` | `/api/v1/subscriptions/export` | Export subscriptions as CSV, Excel, or PDF | JWT | `billing.export` |

---

## See Also

- [Billing Engine](../../technical-docs/09-modules/entitlements)
- [Dunning System](../../technical-docs/09-modules/entitlements)
- [Abonnements](../../technical-docs/09-modules/entitlements)



---

# Dunning System

4-stage failed payment recovery pipeline: warning emails, grace periods, suspension, cancellation, and auto-fallback to free edition.

The dunning system is SCRIPE's automated failed-payment recovery pipeline. When a payment fails, the system does not immediately suspend the tenant — instead, it moves through 4 graduated stages over 10-14 days, giving tenants ample opportunity to update their payment method before access is restricted. Each stage sends a targeted email and escalates the urgency.

## 4-Stage Dunning Pipeline

Dunning stages are managed by two background jobs: SubscriptionReconciliationJob (daily at 3:00 AM UTC) and DunningNotificationJob (daily at 4:00 AM UTC).

```mermaid
graph TD
    A["Payment fails"]
    B{{"Stage 1: PaymentFailed email (Day 0)"}}
    C(["Stripe Smart Retry (Days 1-3)"])
    D{{"Still failing? → Stage 2: GraceWarning email"}}
    E{{"PastDue status, yellow banner shown"}}
    F["≤2 days left → Stage 3: GraceFinalWarning email"]
    G["Grace expires → Stage 4: Suspend subscription"]
    H["All tenant admins deactivated"]
    I["Extended grace expires → Cancel + Fallback edition"]
    J(["Payment recovered? → Reactivate"])
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H --> I
    G -.->|"if payment recovered"| J
```

### Stage 1: Payment Failed (Day 0)

Triggered immediately when the invoice.payment_failed webhook arrives. Stripe's Smart Retry system attempts the payment again over days 1-3. SCRIPE sends the PaymentFailed email with a link to update the payment method via the Customer Portal.

### Stage 2: Grace Warning (Mid-Grace)

If the payment is still failing at mid-grace period, DunningNotificationJob sends the GraceWarning email. The subscription enters PastDue status. The tenant retains access but sees a colored GracePeriodBanner in the admin panel (yellow warning).

### Stage 3: Final Warning (≤2 Days Left)

When less than 2 days remain in the grace period, DunningNotificationJob sends the GraceFinalWarning email. The banner turns orange/red. This is the last chance before suspension.

### Stage 4: Suspend or Cancel

On grace period expiry, SubscriptionReconciliationJob suspends the subscription (Suspended status) and deactivates all tenant admins. If suspension continues past an extended grace period, the subscription is Cancelled and the tenant falls back to the FallbackEdition (typically the Free edition).

## Background Jobs

Two jobs handle the dunning lifecycle. Both are fault-isolated — a failure for one tenant does not prevent processing of other tenants.

| Job | Schedule | Responsibility |
| --- | --- | --- |
| SubscriptionReconciliationJob | Daily 3:00 AM UTC | Expiry detection, suspension, fallback edition assignment |
| DunningNotificationJob | Daily 4:00 AM UTC | Grace warning and final warning emails for PastDue subscriptions |

<!-- appsettings.json -->
```json
{
  "BackgroundJobs": {
    "Jobs": {
      "entitlements-subscription-reconciliation": {
        "Enabled": true,
        "CronExpression": "0 3 * * *"
      },
      "entitlements-dunning-notification": {
        "Enabled": true,
        "CronExpression": "0 4 * * *"
      }
    }
  }
}
```

## Email Deduplication

A DunningNotification entity tracks which emails have been sent per subscription per stage. The jobs check this table before sending to prevent duplicate emails if the job runs multiple times.

## Cross-Module Integration

When a subscription is suspended, the SubscriptionChangedEventHandler fires and deactivates all tenant admins with DeactivationReason='SubscriptionSuspended'. When the subscription is resumed (payment recovered), only admins with that specific reason are reactivated — admins manually deactivated by the tenant admin remain off.

> [!WARNING]
> **Cross-Module Integration**
> 
> When a subscription is suspended, the SubscriptionChangedEventHandler fires and deactivates all tenant admins with DeactivationReason='SubscriptionSuspended'. When the subscription is resumed (payment recovered), only admins with that specific reason are reactivated — admins manually deactivated by the tenant admin remain off.

## Auto-Fallback Edition

Each Edition has an optional FallbackEditionId. When a subscription is cancelled due to non-payment, the tenant is automatically moved to the FallbackEdition (usually the Free tier). This keeps the tenant's data intact while restricting premium features.

## Promo Codes & Proration

Promo codes are validated against the EditionPromotion entity before being passed to Stripe during checkout. Stripe handles proration automatically on upgrades/downgrades — the amount is calculated by Stripe and synchronized back via the customer.subscription.updated webhook.

### Promotion Expiry on Renewal

When a promotion has DurationDays > 0, the system calculates a PromotionExpiresAt timestamp. On each renewal (New Row Pattern), the handler checks if the promotion has expired. Expired promotions are NOT carried forward to the new subscription row — the tenant pays full price from the next billing cycle.

## Dunning Email Templates

SCRIPE includes 4 HTML email templates for the dunning pipeline, all with subdomain-aware CTA links and bilingual support (EN + AR).

- payment-failed — Sent immediately on invoice.payment_failed. Links to Stripe Customer Portal.
- grace-warning — Sent at mid-grace. Shows days remaining and links to update payment.
- grace-final-warning — Sent ≤2 days before suspension. Maximum urgency.
- subscription-expired — Sent after grace expires. Informs tenant of downgrade to free tier.

---

## See Also

- [Billing Engine](../../technical-docs/09-modules/entitlements)
- [Invoices & Revenue](../../technical-docs/09-modules/entitlements)
- [Abonnements](../../technical-docs/09-modules/entitlements)
- [Benachrichtigungssystem](../../technical-docs/03-features)



---

# Tenant Plans

B2B2C plan builder allowing tenants to create subscription plans for their end-users with feature bundling, pricing, and lifecycle management.

Tenant Plans enable SCRIPE's B2B2C model — the platform operator sells subscriptions to tenants (B2B), and those tenants can in turn create their own subscription plans for their end-users (B2C). This is the 'Tier 2' subscription system. Each tenant can define multiple plans with different features, pricing, and billing cycles.

## B2B2C Subscription Model

The standard SCRIPE Entitlements module manages Tenant → Platform subscriptions (Tier 1). The Tenant Plans module adds Tier 2: User → Tenant subscriptions. This two-tier model enables SaaS resellers, multi-sided marketplaces, and platform operators who want to monetize their end-users.

```mermaid
graph TD
    A(["SCRIPE Platform (Operator)"])
    B(["Tier 1: Editions → Tenants"])
    C["Tenant Admin"]
    D(["Tier 2: TenantPlans → Users"])
    E(["End Users (UserSubscription)"])
    A --> B
    B --> C
    C --> D
    D --> E
```

## TenantPlan Entity

A TenantPlan is created by a tenant admin and defines a subscription offering for their end-users. Plans are scoped to the creating tenant and are not visible to other tenants.

| Field | Type | Description |
| --- | --- | --- |
| Name | string(200) | Plan display name (e.g. 'Basic', 'Pro', 'Enterprise') |
| Description | string? | Human-readable plan description |
| Price | decimal(18,2) | Monthly or annual price |
| Currency | Currency | ISO currency code |
| BillingCycle | BillingCycle | Monthly | Yearly | Lifetime | Free |
| MaxUsers | int? | Max subscribers (-1 = unlimited) |
| TrialDays | int | Trial period length in days (0 = no trial) |
| IsActive | bool | Whether new subscribers can join this plan |
| TenantId | Guid | Owning tenant — rows are isolated per tenant |

## TenantPlanFeature Entity

Each TenantPlan can include a set of TenantPlanFeature records — key/value pairs that define what capabilities this plan provides to subscribers. These are free-form key/value strings defined by the tenant, not tied to the Entitlements feature catalog.

```json
// Example TenantPlanFeature records for a "Pro" plan
[
  { "Key": "maxProjects", "Value": "50" },
  { "Key": "apiAccess", "Value": "true" },
  { "Key": "supportLevel", "Value": "priority" },
  { "Key": "storageGb", "Value": "100" }
]
```

## Plan Lifecycle

Plans are activated by setting IsActive = true. Deactivated plans prevent new subscribers but do not cancel existing subscriptions. Plans can be updated at any time — changes do not retroactively affect existing subscribers.

## Tenant Context Required

The Tenant Plans module requires a valid tenant context. System admins (without an active tenant context) cannot access this page. The menu item is gated by RequiresTenantContext = true. System admins must use drill-down or impersonation to access tenant-level plan management.

> [!WARNING]
> The Tenant Plans module requires a valid tenant context. System admins (without an active tenant context) cannot access this page. The menu item is gated by RequiresTenantContext = true. System admins must use drill-down or impersonation to access tenant-level plan management.

## API Endpoints

The TenantPlansController exposes 5 endpoints. All require the tenant_plans.* permission and a valid TenantId in the JWT context:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenant-plans` | List plans for the current tenant (paginated) | JWT | `tenant_plans.view` |
| `GET` | `/api/v1/tenant-plans/{id}` | Get plan details including features | JWT | `tenant_plans.view` |
| `POST` | `/api/v1/tenant-plans` | Create a new tenant plan | JWT | `tenant_plans.create` |
| `PUT` | `/api/v1/tenant-plans/{id}` | Update plan metadata or features | JWT | `tenant_plans.update` |
| `DELETE` | `/api/v1/tenant-plans/{id}` | Soft-delete a plan | JWT | `tenant_plans.delete` |

## Permissions

Tenant Plans use the following permission constants: tenant_plans.view, tenant_plans.create, tenant_plans.update, tenant_plans.delete. These must be granted to the tenant admin's role to allow plan management.

| Permission | Action |
| --- | --- |
| tenant_plans.view | View plan list and details |
| tenant_plans.create | Create new plans |
| tenant_plans.update | Edit plan name, price, features |
| tenant_plans.delete | Soft-delete a plan |

---

## See Also

- [User Subscriptions](../../technical-docs/09-modules/entitlements)
- [Berechtigungsübersicht](../../technical-docs/09-modules/entitlements)
- [Tenant Context Gate](../../technical-docs/03-features)



---

# User Subscriptions

Tier 2 user-to-plan binding with full lifecycle management, feature resolution, reconciliation job, and self-service /me endpoint.

User Subscriptions bind end-users to TenantPlans. Each user can have one active subscription at a time. The system handles the full lifecycle from assignment through trial, active billing, past-due recovery, cancellation, expiry, and auto-renewal — mirroring the Tier 1 TenantSubscription lifecycle.

## UserSubscription Entity

A UserSubscription links a User to a TenantPlan. It captures the full lifecycle with optional billing fields, trial tracking, and auto-renewal configuration.

| Field | Type | Description |
| --- | --- | --- |
| UserId | Guid | The subscribing user |
| PlanId | Guid | The TenantPlan being subscribed to |
| TenantId | Guid | Tenant owning this subscription |
| Status | UserSubscriptionStatus | Free | Trial | Active | PastDue | Cancelled | Expired |
| StartDate | DateTime | When the subscription period starts |
| EndDate | DateTime? | When the subscription period ends (null = lifetime) |
| TrialEndsAt | DateTime? | When the trial period expires |
| AutoRenew | bool | Whether to auto-renew when the period ends |
| CancelledAt | DateTime? | When the subscription was cancelled |
| CancellationReason | string? | Optional reason for cancellation |
| StripeSubscriptionId | string? | Stripe subscription ID (if using Stripe Connect) |

## Subscription Status Lifecycle

User subscriptions move through 6 states. Terminal states (Cancelled, Expired) cannot be reactivated — a new subscription must be created instead.

```mermaid
graph LR
    free["Free"]
    trial(["Trial"])
    active(["Active"])
    pastdue{{"PastDue"}}
    cancelled["Cancelled"]
    expired["Expired"]
    free -->|"assign trial plan"| trial
    free -->|"assign paid plan"| active
    trial -->|"trial ends + auto-renew"| active
    trial -->|"trial ends, no renew"| expired
    active -->|"payment fails"| pastdue
    active -->|"manual cancel"| cancelled
    active -->|"period ends, no renew"| expired
    pastdue -.->|"payment recovered"| active
    pastdue -->|"grace expires"| expired
```

| Status | Description | Terminal? |
| --- | --- | --- |
| Free | User is on a free plan with no billing | No |
| Trial | User is in a trial period (expires at TrialEndsAt) | No |
| Active | User has a paid, active subscription | No |
| PastDue | Payment has failed, grace period in progress | No |
| Cancelled | Subscription was manually cancelled | Yes |
| Expired | Subscription period ended without renewal | Yes |

## UserFeatureCheckerService

The UserFeatureCheckerService resolves which features a user can access based on their active UserSubscription. For Active and Trial subscribers, features come from the TenantPlan's TenantPlanFeature records. For Free subscribers, features come from the Free plan if one exists.

<!-- UserFeatureCheckerService.cs -->
```csharp
// Resolve features for a user
var features = await _userFeatureChecker.GetFeaturesAsync(userId);
// Returns key/value dict from the user's active TenantPlanFeature records

// Check a specific feature
bool hasApiAccess = features.ContainsKey("apiAccess") && features["apiAccess"] == "true";
int maxProjects = int.Parse(features.GetValueOrDefault("maxProjects", "-1"));
```

## UserSubscriptionReconciliationJob

A daily background job (5:00 AM UTC) handles automatic subscription transitions: Trial → Active (when trial ends and auto-renew is on), Active → Expired (when subscription period ends and auto-renew is off), and Auto-Renew (create a new subscription row for the next period). This mirrors the SubscriptionReconciliationJob for Tier 1.

| Transition | Condition | Action |
| --- | --- | --- |
| Trial → Active | TrialEndsAt ≤ now, AutoRenew = true | Create new Active row for next period |
| Trial → Expired | TrialEndsAt ≤ now, AutoRenew = false | Mark current row as Expired |
| Active → Expired | EndDate ≤ now, AutoRenew = false | Mark current row as Expired |
| Auto-Renew | EndDate ≤ now, AutoRenew = true | Create new Active row for next period |

## Immutable Design (Cancel + Replace)

Following the 'New Row Pattern', renewals create a NEW UserSubscription row rather than updating the existing record. Cancellations mark the current subscription as Cancelled. This preserves a complete audit trail per billing cycle.

> [!NOTE]
> Following the 'New Row Pattern', renewals create a NEW UserSubscription row rather than updating the existing record. Cancellations mark the current subscription as Cancelled. This preserves a complete audit trail per billing cycle.

## Self-Service /me Endpoint

Users can view their own subscription status via GET /api/v1/user-subscriptions/me. This endpoint resolves the current user's active subscription without needing an explicit subscription ID, making it suitable for client-facing applications.

```http
GET /api/v1/user-subscriptions/me
Authorization: Bearer <user-jwt>

// Response
{
  "id": "encrypted-id",
  "planId": "encrypted-id",
  "planName": "Pro",
  "status": "Active",
  "startDate": "2026-04-01T00:00:00Z",
  "endDate": "2026-05-01T00:00:00Z",
  "autoRenew": true
}
```

## Domain Events

The following domain events are fired by user subscription commands and can be consumed by webhook handlers or notification systems:

- UserSubscriptionCreatedEvent — Fired when a new subscription is assigned
- UserSubscriptionCancelledEvent — Fired when a subscription is cancelled
- UserSubscriptionRenewedEvent — Fired when a subscription is renewed

## Tenant Context Required

User Subscriptions require a valid tenant context. The menu item is gated by RequiresTenantContext = true. System admins must drill down into a tenant or use impersonation to access this page.

## API Endpoints

The UserSubscriptionsController exposes 11 endpoints. All require the user_subscriptions.* permission:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/user-subscriptions` | List subscriptions (paginated, filterable by status/plan/user) | JWT | `user_subscriptions.view` |
| `GET` | `/api/v1/user-subscriptions/{id}` | Get subscription details by ID | JWT | `user_subscriptions.view` |
| `POST` | `/api/v1/user-subscriptions` | Assign a user to a plan (create subscription) | JWT | `user_subscriptions.create` |
| `POST` | `/api/v1/user-subscriptions/{id}/cancel` | Cancel a subscription | JWT | `user_subscriptions.update` |
| `POST` | `/api/v1/user-subscriptions/{id}/renew` | Renew a cancelled subscription (creates new row) | JWT | `user_subscriptions.update` |
| `GET` | `/api/v1/user-subscriptions/me` | Get the current user's active subscription (self-service) | JWT (User) | -- |

---

## See Also

- [Tenant Plans](../../technical-docs/09-modules/entitlements)
- [Abonnements](../../technical-docs/09-modules/entitlements)
- [Tenant Context Gate](../../technical-docs/03-features)



---

# Revenue-Analytics-Engine

BI-Grade Umsatzintelligenz mit 7-Tab-Dashboard, Echtzeit-KPIs, Kohortenanalyse, LTV-Modellierung, Umsatzprognose, Tenant-Gesundheitsbewertung und automatisierter PDF-Berichtslieferung.

Die Revenue-Analytics-Engine bietet umfassende Finanzintelligenz für Ihre SaaS-Plattform. Sie aggregiert Abonnementdaten aller Tenants zu umsetzbaren KPIs, Trendvisualisierungen und Vorhersagemodellen. Nächtliche Hintergrundaufgaben erfassen alle Metriken, berechnen Tenant-Gesundheitsbewertungen und erstellen geplante Berichte — eine vollständige BI-Grade-Analysesuite ohne externe Tools.

## KPI-Übersicht

Acht Kern-KPIs werden in Echtzeit aus Abonnement- und Zahlungsdaten berechnet. Jeder KPI unterstützt Datumsbereichsfilterung, Periodenvergleich und Detailanalyse nach Edition oder Tenant.

| KPI | Formula | Description |
| --- | --- | --- |
| MRR | Sum of active monthly-normalized revenue | Monthly Recurring Revenue |
| ARR | MRR × 12 | Annual Recurring Revenue |
| NRR | (Start MRR + Expansion − Contraction − Churn) / Start MRR × 100 | Net Revenue Retention % |
| ARPU | MRR / Active Subscriptions | Average Revenue Per User |
| Churn Rate | Cancelled Subs / Total Subs × 100 | Monthly subscription churn % |
| Trial→Paid | Converted Trials / Total Trials × 100 | Trial conversion rate |
| Active Subs | Count of Status=Active | Total active subscriptions |
| New Subs | Count of subs created in period | New subscriptions this period |

## 7-Tab-Dashboard

Das Analytics-Dashboard ist in 7 lazy-geladene Tabs organisiert, die sich jeweils auf eine bestimmte analytische Dimension konzentrieren. Tabs werden über React.lazy mit Suspense-Fallbacks für optimales Bundle-Splitting gerendert.

| Tab | Key Visualizations | Data Source |
| --- | --- | --- |
| Overview | KPI cards, MRR sparkline, period selector | AnalyticsSummary API |
| MRR Waterfall | Stacked bar chart: New, Expansion, Contraction, Churn, Reactivation | MRR Movements API |
| Cohort Retention | Heatmap grid showing retention % by monthly cohort | Cohort API |
| LTV by Edition | Bar chart comparing lifetime value per edition tier | LTV API |
| Revenue Forecast | Line chart with 6-month linear regression + confidence bands | Forecast API |
| Health Scores | Sortable table with risk badges (Healthy/At-Risk/Critical) | Health Scores API |
| Reports | List of generated/scheduled reports with download links | Reports API |

## AnalyticsSnapshot-Entität

Die AnalyticsSnapshot-Entität speichert tägliche Metrik-Snapshots. Jede Nacht erstellt der AnalyticsSnapshotJob eine aggregierte Zeile (TenantId = null) und eine Zeile pro aktivem Tenant. Dies ermöglicht historische Trendanalysen ohne Abfragen der Live-Abonnementtabellen.

| Field | Type | Description |
| --- | --- | --- |
| SnapshotDate | DateTime | UTC date of the snapshot |
| TenantId | Guid? | Null = aggregate row, non-null = tenant-specific |
| Mrr | decimal(18,2) | Monthly Recurring Revenue at snapshot time |
| Arr | decimal(18,2) | Annual Recurring Revenue (MRR × 12) |
| ActiveSubscriptions | int | Count of active subscriptions |
| NewSubscriptions | int | New subscriptions in the period |
| ChurnedSubscriptions | int | Cancelled subscriptions in the period |
| TrialSubscriptions | int | Active trial subscriptions |
| ConvertedTrials | int | Trials that converted to paid |
| TotalRevenue | decimal(18,2) | Cumulative revenue collected |

## Tenant-Gesundheitsbewertung

Der TenantHealthScoreJob berechnet einen zusammengesetzten Gesundheitswert (0–100) für jeden aktiven Tenant mit einer gewichteten Formel, die Zahlungszuverlässigkeit, Plattformaktivität und Abonnementwachstumssignale kombiniert.

```text
Health Score = (Payment × 0.40) + (Activity × 0.30) + (Growth × 0.30)

Payment Score (0-100):
  - 100 if no failed payments
  - Deduct 25 per failed payment in last 30 days
  - Minimum 0

Activity Score (0-100):
  - Based on admin login frequency in last 30 days
  - 100 = daily, 75 = weekly, 50 = biweekly, 25 = monthly, 0 = inactive

Growth Score (0-100):
  - 100 if user count grew > 20%
  - 75 if grew 10-20%
  - 50 if stable (±10%)
  - 25 if declined 10-20%
  - 0 if declined > 20%

Risk Classification:
  ≥ 70 → Healthy (green)
  40-69 → At-Risk (amber)
  < 40 → Critical (red)
```

## Hintergrundaufgaben-Pipeline

Drei Hintergrundaufgaben werden jede Nacht in strenger Reihenfolge ausgeführt. Sie sind vollständig anbieterunabhängig — konfigurierbar für Native, Hangfire oder Quartz über appsettings.json. Jede Aufgabe implementiert IAutoRegisteredJob für einheitliches Management.

```mermaid
graph LR
    snap(["AnalyticsSnapshotJob
3:00 AM UTC"])
    health(["TenantHealthScoreJob
4:00 AM UTC"])
    report(["AnalyticsReportJob
6:00 AM UTC"])
    snap -->|"Snapshots ready"| health
    health -->|"Scores updated"| report
```

| Job | Schedule | Purpose | Provider |
| --- | --- | --- | --- |
| AnalyticsSnapshotJob | Daily 3:00 AM | Captures MRR/ARR/churn/trial metrics per tenant + aggregate | Native / Hangfire / Quartz |
| TenantHealthScoreJob | Daily 4:00 AM | Computes weighted health score for every active tenant | Native / Hangfire / Quartz |
| AnalyticsReportJob | Daily 6:00 AM | Generates and emails scheduled PDF reports | Native / Hangfire / Quartz |

> [!NOTE]
> Alle drei Aufgaben sind über appsettings.json unter BackgroundJobs:Jobs konfigurierbar. Sie können den CRON-Zeitplan überschreiben, einzelne Aufgaben aktivieren/deaktivieren oder Anbieter (Native/Hangfire/Quartz) ohne Codeänderungen wechseln.

## API-Endpunkte

Der AnalyticsController stellt 12 Endpunkte unter /api/v1/analytics bereit. Alle Endpunkte erfordern die SuperAdmin-Rolle und die entsprechende Analytics-Berechtigung.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/analytics/summary` | Analytics-Zusammenfassung abrufen (KPI-Karten + Periodenvergleich) | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/mrr-movements` | MRR-Wasserfall-Bewegungen abrufen (Neu/Erweiterung/Kontraktion/Abwanderung/Reaktivierung) | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/cohort-retention` | Kohortenretentions-Heatmap-Daten nach monatlichen Kohorten abrufen | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/ltv-by-edition` | Lebenszeitwert-Aufschlüsselung nach Editionsstufe abrufen | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/forecast` | 6-Monats-Umsatzprognose mit linearer Regression + Vertrauensbändern abrufen | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/health-scores` | Tenant-Gesundheitsbewertungen mit Risikoklassifizierung abrufen | JWT | `analytics.view_health` |
| `GET` | `/api/v1/analytics/snapshots` | Historische tägliche Snapshots für Trenddiagramme abrufen | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/export/{format}` | Analysedaten im angegebenen Format exportieren (csv/excel/pdf) | JWT | `analytics.export` |
| `GET` | `/api/v1/analytics/reports` | Alle geplanten Berichte auflisten | JWT | `analytics.manage_reports` |
| `POST` | `/api/v1/analytics/reports` | Neue geplante Berichtskonfiguration erstellen | JWT | `analytics.manage_reports` |
| `PUT` | `/api/v1/analytics/reports/{id}` | Geplante Berichtseinstellungen aktualisieren | JWT | `analytics.manage_reports` |
| `DELETE` | `/api/v1/analytics/reports/{id}` | Geplanten Bericht löschen | JWT | `analytics.manage_reports` |

## Exportsystem

Analysedaten können in drei Formaten exportiert werden. Jeder Export enthält die aktuelle KPI-Zusammenfassung, MRR-Trends und Abonnementaufschlüsselung. PDF-Exporte enthalten gebrandete Header und Diagramme.

| Format | Extension | Features |
| --- | --- | --- |
| CSV | .csv | Comma-separated values for spreadsheet import |
| Excel | .xlsx | Multi-sheet workbook with charts and formatting |
| PDF | .pdf | Branded report with KPI cards, charts, and tables |

## Geplante Berichte

Administratoren können die automatisierte Berichtslieferung konfigurieren. Berichte werden vom AnalyticsReportJob um 6:00 UTC generiert und im gewählten Format per E-Mail an die konfigurierten Empfänger gesendet.

| Field | Type | Description |
| --- | --- | --- |
| ReportName | string(200) | User-defined report name |
| Cadence | ReportCadence | Daily | Weekly | Monthly |
| Format | ExportFormat | CSV | Excel | PDF |
| Recipients | string[] | Email addresses for delivery |
| IncludeSections | string[] | Which KPI sections to include |
| IsActive | bool | Whether the scheduled report is enabled |

## Berechtigungen

Revenue Analytics verwendet vier granulare Berechtigungen, die über das Standard-RBAC-System Rollen zugewiesen werden können.

| Permission | Action |
| --- | --- |
| analytics.view | View analytics dashboard and KPI data |
| analytics.view_health | View tenant health scores |
| analytics.export | Export analytics data (CSV/Excel/PDF) |
| analytics.manage_reports | Create, edit, delete scheduled reports |

---

## See Also

- [Billing Engine](../../technical-docs/09-modules/entitlements)
- [Abonnements](../../technical-docs/09-modules/entitlements)
- [Berechtigungsübersicht](../../technical-docs/09-modules/entitlements)
- [Dashboard Hub (Hub-and-Spoke)](../../technical-docs/03-features)



---

# App-Katalog

Durchsuchen des App-Katalogs, Kategorien, Installation und Benutzerbewertungen.

Das Katalog-Teilsystem zeigt aktive App-Angebote an. Es unterstützt Kategoriegruppierung, Textsuche, Installations-/Deinstallationsaufgaben und Benutzerbewertungen.

## Katalog-Endpunkte

Katalog-Endpunkte werden von AppCatalogController, AppCategoryController und AppReviewController verwaltet.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/marketplace/catalog` | Aktiven Katalog mit Paginierung, Suche und Kategoriefiltern abrufen | AdminOnly | `marketplace.catalog.view` |
| `GET` | `/api/v1/marketplace/catalog/{id}` | Vollständige Metadaten, Preise, Screenshots und Bewertungen für ein Angebot abrufen | AdminOnly | `marketplace.catalog.view` |
| `GET` | `/api/v1/marketplace/categories` | Aktive Kategorien für Katalogfilterung auflisten | AdminOnly | `marketplace.catalog.view` |
| `POST` | `/api/v1/marketplace/catalog/{id}/install` | Anwendungsinstallation und Entitlement-Update auslösen | AdminOnly | `marketplace.catalog.install` |
| `POST` | `/api/v1/marketplace/catalog/{id}/uninstall` | Anwendungsdeinstallation und Bereinigung von Abhängigkeiten auslösen | AdminOnly | `marketplace.catalog.uninstall` |
| `POST` | `/api/v1/marketplace/catalog/{id}/reviews` | Bewertung und Rezension für ein bestimmtes App-Angebot hinzufügen | AdminOnly | `marketplace.reviews.create` |
| `POST` | `/api/v1/marketplace/catalog/reviews/{reviewId}/reply` | Entwicklern erlauben, auf Benutzerbewertungen zu antworten | AdminOnly | `marketplace.reviews.reply` |

## Installations-Workflow

Die Anwendungsinstallation folgt einer mehrstufigen Überprüfungssequenz.

### Step 1: Entitlement-Schutz

Das System prüft Mandanten-Abonnement-Editionen, um zu überprüfen, ob benutzerdefinierte Integrationen zulässig sind und Quoten nicht überschritten werden.

### Step 2: Zahlungsvalidierung

Wenn die Anwendung kostenpflichtig ist, überprüft das System eine aktive Lizenz oder leitet zum Checkout weiter, bevor die App als gekauft markiert wird.

### Step 3: Mandantenaktivierung

Die App wird für den Mandanten als aktiv markiert, was Webhook-Ereignishandler auslöst, um Umgebungsvariablen zu konfigurieren.

---

## See Also

- [Marktplatz-Übersicht](../../technical-docs/09-modules/marketplace)
- [App-Einreichungen](../../technical-docs/09-modules/marketplace)
- [Marktplatz-Finanzen](../../technical-docs/09-modules/marketplace)



---

# Marktplatz-Finanzen

Marktplatzkaufabwicklung, Guthabenberechnung und Entwicklerauszahlungen.

Das Finanzteilsystem verfolgt App-Käufe, verwaltet Entwicklerguthaben, zieht Plattformprovisionen ein und plant Auszahlungen.

## Finanz-Endpunkte

Marktplatzfinanzen werden von AppFinancialsController und automatisierten Hintergrundaufgaben abgewickelt.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/marketplace/financials/earnings` | Entwicklerguthaben, Gesamteinnahmen und unbezahltes Guthaben abrufen | AdminOnly | `marketplace.financials.view` |
| `GET` | `/api/v1/marketplace/financials/payouts` | Auszahlungsverlauf für den angemeldeten Entwickler auflisten | AdminOnly | `marketplace.financials.view` |
| `POST` | `/api/v1/marketplace/financials/payouts/request` | Eine manuelle Auszahlungsanforderung für unbezahlte Einnahmen auslösen | AdminOnly | `marketplace.financials.request_payout` |
| `POST` | `/api/v1/marketplace/financials/payouts/process` | Admin-Endpunkt zum Ausführen der Batch-Auszahlungsverarbeitung | AdminOnly | `marketplace.financials.process_payouts` |

## Auszahlungsverarbeitungs-Workflow

Die Auszahlungsabwicklung rechnet Einnahmen und Auszahlungen sicher ab.

### Step 1: Transaktionsaufzeichnung

Wenn ein Mandant eine App kauft, wird ein Kaufbuchdatensatz erstellt. Die Plattformprovision wird aufgeteilt und der Rest dem Entwicklerguthaben gutgeschrieben.

### Step 2: Auszahlungs-Batching

Der PayoutBatchJob wird planmäßig ausgeführt, um alle genehmigten Auszahlungsanforderungen zu sammeln und in einem Abrechnungslauf zusammenzufassen.

### Step 3: Abrechnungsfreigabe

Zahlungen werden über Stripe Connect abgewickelt, wobei abgerechnete Guthaben auf das Bankkonto des Entwicklers überwiesen werden und das unbezahlte Guthaben zurückgesetzt wird.

---

## See Also

- [Marktplatz-Übersicht](../../technical-docs/09-modules/marketplace)
- [App-Katalog](../../technical-docs/09-modules/marketplace)
- [App-Einreichungen](../../technical-docs/09-modules/marketplace)



---

# Marktplatz-Übersicht

Übersicht über das SCRIPE-Erweiterungs- und Anwendungsmarktplatzsystem.

Das Marktplatz-Modul ermöglicht es Mandanten, Integrationen und Erweiterungen von Drittanbietern zu entdecken, zu installieren und zu kaufen. Es bietet außerdem ein Entwicklerportal für die Profileinrichtung, das Einreichen von Angeboten, Überprüfungszyklen und die Auszahlungsabwicklung.

> [!NOTE]
> **Mandantenisolation**
> 
> Während der Marktplatzkatalog global geteilt wird, sind Installationen, Konfigurationszustände und Käufe auf der Ebene des Mandantenkontexts streng isoliert.

## Hauptfunktionen

Die Marktplatz-Engine orchestriert Katalog-Browsing, Entwickler-Onboarding, Bewertungen und Auszahlungs-Batching.

### ShoppingBag App-Katalog

Suchen, durchsuchen und filtern Sie global gelistete Integrationen.

### Send Angebote einreichen

Entwickler-Onboarding, Profilerstellung und Lebenszyklus von Angeboten.

### CreditCard Einnahmen & Auszahlungen

Preisdefinitionen, Checkout-Sitzungen und Auszahlungs-Batching.

### Star Bewertungen & Rezensionen

Mandanten-Feedback, Sternebewertungen und Antworten von Entwicklern.

## Architektur der Untermodule

Das Marktplatz-Modul besteht aus mehreren Untermodulen, die untereinander und mit Entitlements kommunizieren.

```mermaid
graph TD
    catalog["App-Angebote & Katalog"]
    %% catalog: Verwaltet globale App-Details, Tags und Kategoriestrukturen.
    submissions["Einreichungs-Lebenszyklus"]
    %% submissions: Orchestriert Sandbox-Prüfungen, Versionierung und Statusübergänge.
    financials["Finanzielle Abrechnung"]
    %% financials: Berechnet Plattformprovisionen, Entwicklerguthaben und Auszahlungen.
    reviews["Bewertungen & Rezensionen"]
    %% reviews: Verwaltet Benutzerbewertungen, Missbrauchsmeldungen und Entwicklerantworten.
    entitlements["Entitlements-Gate"]
    %% entitlements: Validiert Mandanteneditionslimits und Lizenzen während der Installation.
    submissions -->|"Veröffentlicht genehmigte Apps"| catalog
    catalog -->|"Rechnet Zahlungen ab"| financials
    catalog -->|"Bewertet gelistete Apps"| reviews
    entitlements -->|"Prüft Quoten"| catalog
```

## Backend-Architektur

Die Marktplatzfunktionalität wird durch einen dedizierten DbContext und Entitäten unterstützt.

<!-- MarketplaceDbContext.cs -->
<!-- highlight lines: 3, 9, 10, 14, 15 -->
```csharp
public class MarketplaceDbContext : DbContext
{
    public DbSet<AppListing> AppListings { get; set; }
    public DbSet<AppCategory> AppCategories { get; set; }
    public DbSet<AppCategoryMapping> AppCategoryMappings { get; set; }
    public DbSet<AppPricing> AppPricings { get; set; }
    public DbSet<AppPurchase> AppPurchases { get; set; }
    public DbSet<AppScreenshot> AppScreenshots { get; set; }
    public DbSet<AppSubmission> AppSubmissions { get; set; }
    public DbSet<AppReview> AppReviews { get; set; }
    public DbSet<AppReviewReply> AppReviewReplies { get; set; }
    public DbSet<AppReviewTask> AppReviewTasks { get; set; }
    public DbSet<AppInstallCount> AppInstallCounts { get; set; }
    public DbSet<DeveloperProfile> DeveloperProfiles { get; set; }
    public DbSet<DeveloperPayout> DeveloperPayouts { get; set; }
}
```

### CQRS-Befehle & Abfragen

Das Modul verwendet Standardbefehle und -abfragen für alle Aktionen.

| Typ | AstraFlow-Anforderung | Beschreibung der Operation |
| --- | --- | --- |
| Command | CreateDeveloperProfileCommand | Registriert ein Entwicklerprofil mit Unternehmensdetails |
| Command | SubmitAppListingCommand | Reicht ein App-Angebot zur Sandbox-Prüfung ein |
| Command | PurchaseAppCommand | Initiiert Checkout für kostenpflichtige Integrationen |
| Command | SubmitAppReviewCommand | Reicht Bewertung und Kommentar für eine App ein |
| Query | GetAppCatalogQuery | Ruft paginierte und gefilterte Katalogangebote ab |
| Query | GetAppDetailsQuery | Ruft detaillierte Angebotsmetadaten und Bewertungen ab |
| Query | GetDeveloperEarningsQuery | Berechnet unbezahlte Entwicklerguthaben und Verlauf |

---

## See Also

- [App-Katalog](../../technical-docs/09-modules/marketplace)
- [App-Einreichungen](../../technical-docs/09-modules/marketplace)
- [Marktplatz-Finanzen](../../technical-docs/09-modules/marketplace)
- [Hintergrundjobs (Background Jobs)](../../technical-docs/07-infrastructure)



---

# App-Einreichungen

Entwicklerprofileinrichtung, Angebotserstellung und Überprüfungs-Workflow.

Drittentwickler können sich registrieren, Profile erstellen und App-Angebote zur Sandbox-Überprüfung einreichen.

## Einreichungs-Endpunkte

Entwickler-Onboarding und -Einreichungen werden von DeveloperProfileController und AppSubmissionController verwaltet.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/marketplace/developers/profile` | Entwicklerkontodetails erstellen oder aktualisieren | AdminOnly | `marketplace.developers.profile` |
| `POST` | `/api/v1/marketplace/submissions` | Einen neuen App-Einreichungsdatensatz erstellen und Assets hochladen | AdminOnly | `marketplace.listings.create` |
| `GET` | `/api/v1/marketplace/submissions` | Aktiven Einreichungsverlauf für den angemeldeten Entwickler abrufen | AdminOnly | `marketplace.listings.view` |
| `POST` | `/api/v1/marketplace/submissions/{id}/approve` | Admin-Endpunkt zum Genehmigen einer Einreichung und Veröffentlichen im Katalog | AdminOnly | `marketplace.listings.approve` |
| `POST` | `/api/v1/marketplace/submissions/{id}/reject` | Admin-Endpunkt zum Ablehnen einer Einreichung mit Feedback-Kommentaren | AdminOnly | `marketplace.listings.approve` |

## Lebenszyklus der Einreichung

Alle Angebotsabgaben durchlaufen eine geschützte Überprüfungspipeline.

### Step 1: Entwickler-Onboarding

Entwickler registrieren ein Profil, richten Auszahlungsbedingungen ein und konfigurieren Sandbox-Umgebungen.

### Step 2: Angebotsgerüst

Entwickler definieren Anwendungsname, Beschreibung, Tags, Preise, Screenshots und Sicherheitsdetails.

### Step 3: Sandbox-Überprüfung

SCRIPE-Administratoren testen die Integration in einer sicheren Mandanten-Sandbox, um die Einhaltung der Sicherheitsrichtlinien zu überprüfen.

### Step 4: Katalogveröffentlichung

Nach der Genehmigung generiert das System das Angebot, richtet Preisreferenzen ein und veröffentlicht es im globalen Katalog.

---

## See Also

- [Marktplatz-Übersicht](../../technical-docs/09-modules/marketplace)
- [App-Katalog](../../technical-docs/09-modules/marketplace)
- [Marktplatz-Finanzen](../../technical-docs/09-modules/marketplace)



---

# 



> [!NOTE]
> ****
> 
> 

## 



### Puzzle 



### Shield 



### Monitor 



### Key 



### Activity 



### Bell 



## 



|  |  |  |
| --- | --- | --- |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |

## 



```mermaid
graph TD
    catalog[""]
    %% catalog: 
    install[""]
    %% install: 
    tier1host[""]
    %% tier1host: 
    tier2gateway[""]
    %% tier2gateway: 
    sandbox[""]
    %% sandbox: 
    logs[""]
    %% logs: 
    catalog -->|""| install
    install -->|""| tier1host
    install -->|""| tier2gateway
    tier2gateway -->|""| sandbox
    tier2gateway -->|""| logs
```

## 



<!-- PluginsDbContext.cs -->
<!-- highlight lines: 3, 5, 7, 10 -->
```csharp
public abstract class PluginsDbContext : DbContext
{
    public DbSet<PluginDefinition>         PluginDefinitions         { get; set; }
    public DbSet<PluginVersion>            PluginVersions            { get; set; }
    public DbSet<PluginInstallation>       PluginInstallations       { get; set; }
    public DbSet<PluginPermissionGrant>    PluginPermissionGrants    { get; set; }
    public DbSet<PluginDataStore>          PluginDataStores          { get; set; }
    public DbSet<PluginApiKey>             PluginApiKeys             { get; set; }
    public DbSet<PluginWebhookSubscription>PluginWebhookSubscriptions{ get; set; }
    public DbSet<PluginExecutionLog>       PluginExecutionLogs       { get; set; }
}
```

### 



|  |  |  |
| --- | --- | --- |
| Command | InstallPluginCommand |  |
| Command | UninstallPluginCommand |  |
| Command | ActivatePluginCommand |  |
| Command | DeactivatePluginCommand |  |
| Command | UpgradePluginCommand |  |
| Command | UpdatePluginSettingsCommand |  |
| Command | RegisterPluginDefinitionCommand |  |
| Command | SetPluginDataCommand |  |
| Command | GrantPluginPermissionCommand |  |
| Command | SubscribePluginWebhookCommand |  |
| Query | GetPluginCatalogQuery |  |
| Query | GetInstalledPluginsQuery |  |
| Query | GetPluginDetailsQuery |  |
| Query | GetPluginDataQuery |  |
| Query | GetPluginExecutionLogsQuery |  |

## 



|  |  |  |
| --- | --- | --- |
| PluginDefinition | AuditableEntity<Guid> |  |
| PluginVersion | AuditableEntity<Guid> |  |
| PluginInstallation | AuditableEntity<Guid> |  |
| PluginPermissionGrant | AuditableEntity<Guid> |  |
| PluginDataStore | AuditableEntity<Guid> |  |
| PluginApiKey | AuditableEntity<Guid> |  |
| PluginWebhookSubscription | AuditableEntity<Guid> |  |
| PluginExecutionLog | Entity<Guid> |  |

## 



<!-- Module Structure -->
```text
src/modules/plugins/
├── di.ts                              # DI container (PluginService → PluginRepository)
├── index.ts                           # Public exports (views, components, viewmodels)
└── src/
    ├── domain/
    │   ├── entities/                  # PluginCatalogItem, PluginInstallation,
    │   │                              #   PluginDefinition, PluginManifest
    │   └── interfaces/                # IPluginRepository, IPluginService
    ├── data/
    │   ├── models/PluginModels.ts     # API DTOs + PagedResult<T>
    │   ├── mappers/PluginMapper.ts    # DTO ↔ Entity conversion
    │   ├── repositories/              # PluginRepository (implements IPluginRepository)
    │   └── services/                  # PluginService (Axios via IApiService)
    └── presentation/
        ├── viewmodels/                # usePluginCatalogViewModel
        │                              # useInstalledPluginsViewModel
        │                              # usePluginSettingsViewModel
        │                              # usePluginLogsViewModel
        ├── views/                     # PluginCatalogView, InstalledPluginsView
        │                              # PluginSettingsView, PluginLogsView
        └── components/                # PluginCard, PluginInstallDialog
                                       # PluginHealthBadge
```

## 



<!-- SDK Structure -->
```text
src/core/plugins/
├── plugin-sdk/
│   ├── types.ts               # HostToPluginMessage | PluginToHostMessage
│   ├── PluginBridge.ts        # postMessage channel (origin-validated)
│   ├── PluginFrame.tsx        # iframe host component
│   ├── PluginThemeSync.ts     # dark/light/accent/RTL push to iframe
│   ├── PluginAuthRelay.ts     # scoped token delivery on request
│   ├── PluginNavigationBridge.ts  # iframe → host router.push()
│   ├── PluginToastBridge.ts   # iframe → host toast notifications
│   └── PluginEventBus.ts      # in-process plugin event dispatcher
├── plugin-host/
│   ├── usePluginHost.ts       # manages active plugin bridge map
│   └── PluginHostProvider.tsx # React context wiring all bridges
└── tier1/
    ├── federation-config.ts   # Module Federation shared deps manifest
    └── ModuleFederationLoader.tsx  # runtime loader for Tier 1 remotes
```

## 



| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/plugins/catalog` |  | AdminOnly | `plugins_catalog.view` |
| `GET` | `/api/v1/plugins/catalog/{id}` |  | AdminOnly | `plugins_catalog.view` |
| `GET` | `/api/v1/plugins/installed` |  | AdminOnly | `plugins_installed.view` |
| `POST` | `/api/v1/plugins/install` |  | AdminOnly | `plugins_catalog.install` |
| `DELETE` | `/api/v1/plugins/installed/{id}` |  | AdminOnly | `plugins_catalog.uninstall` |
| `POST` | `/api/v1/plugins/installed/{id}/activate` |  | AdminOnly | `plugins_installed.manage` |
| `POST` | `/api/v1/plugins/installed/{id}/deactivate` |  | AdminOnly | `plugins_installed.manage` |
| `POST` | `/api/v1/plugins/installed/{id}/upgrade` |  | AdminOnly | `plugins_installed.manage` |
| `PUT` | `/api/v1/plugins/installed/{id}/settings` |  | AdminOnly | `plugins_installed.manage` |
| `GET` | `/api/v1/plugins/installed/{id}/logs` |  | AdminOnly | `plugins_execution_logs.view` |
| `POST` | `/api/v1/plugins/definitions` |  | AdminOnly | `plugins_definition.create` |
| `GET` | `/api/v1/plugins/context/tenant` |  | AdminOnly | -- |
| `POST` | `/api/v1/plugins/webhooks/subscribe` |  | AdminOnly | `plugins_webhooks.manage` |
| `DELETE` | `/api/v1/plugins/webhooks/{id}` |  | AdminOnly | `plugins_webhooks.manage` |
| `POST` | `/api/v1/plugin-api/v1/auth/tokens/exchange` |  | ApiKey | -- |
| `GET` | `/api/v1/plugin-api/v1/data/{installId}/{ns}` |  | ApiKey | -- |
| `PUT` | `/api/v1/plugin-api/v1/data/{installId}/{ns}/{key}` |  | ApiKey | -- |
| `DELETE` | `/api/v1/plugin-api/v1/data/{installId}/{ns}/{key}` |  | ApiKey | -- |

## 



|  |  |  |
| --- | --- | --- |
| plugin.installed |  |  |
| plugin.uninstalled |  |  |
| plugin.activated |  |  |
| plugin.deactivated |  |  |
| plugin.upgraded |  |  |
| plugin.health_failed |  |  |
| plugin.rate_limit_exceeded |  |  |

## 



|  |  |  |
| --- | --- | --- |
| plugins-soft-delete-cleanup |  |  |
| plugins-health-check |  |  |
| plugins-data-cleanup |  |  |

## 



|  |  |
| --- | --- |
| plugins_catalog.view |  |
| plugins_catalog.install |  |
| plugins_catalog.uninstall |  |
| plugins_installed.view |  |
| plugins_installed.manage |  |
| plugins_execution_logs.view |  |
| plugins_definition.create |  |
| plugins_permissions.manage |  |
| plugins_webhooks.manage |  |

## 

### Step 1: 



```bash
scripe db add-migration Initial -m Plugins
scripe db update -m Plugins
```

### Step 2: 



```json
POST /api/v1/plugins/definitions
{
  "key": "my-plugin",
  "name": "My Plugin",
  "nameAr": "مكوني",
  "description": "A test plugin",
  "descriptionAr": "وصف",
  "tier": 2,
  "scope": 1,
  "baseUrl": "https://plugin.example.com",
  "frontendUrl": "https://plugin.example.com/ui",
  "manifestJson": "{\"key\":\"my-plugin\",\"version\":\"1.0.0\",\"tier\":\"tier2\"}"
}
```

### Step 3: 



```json
POST /api/v1/plugins/install
{
  "pluginDefinitionId": "<definitionId>",
  "tenantId": "<tenantId>",
  "installedByUserId": "<userId>"
}
```

### Step 4: 



```http
POST /api/v1/plugins/installed/{installationId}/activate?tenantId={tenantId}
```

### Step 5: 



## 



> [!WARNING]
> ****
> 
> 

|  |  |
| --- | --- |
| ✅  | ❌  |
| ✅  | ❌  |
| ✅  | ❌  |
| ✅  | ❌  |

---

## See Also

- [](../../technical-docs/09-modules/plugins)
- [Hintergrundjobs (Background Jobs)](../../technical-docs/07-infrastructure)
- [CQRS-Muster](../../technical-docs/02-architecture)



---

# 



> [!NOTE]
> ****
> 
> 

## 



<!-- types.ts -->
<!-- highlight lines: 2, 9 -->
```typescript
// Messages the HOST sends TO the plugin iframe
type HostToPluginMessage =
  | { type: "THEME_UPDATE";     payload: { mode: "dark"|"light"; accent: string; direction: "ltr"|"rtl" } }
  | { type: "AUTH_TOKEN";       payload: { accessToken: string; expiresAt: number } }
  | { type: "LANGUAGE_CHANGE";  payload: { language: "en"|"ar"; direction: "ltr"|"rtl" } }
  | { type: "TENANT_CONTEXT";   payload: { tenantId: string; tenantName: string; features: string[] } }
  | { type: "NAVIGATE_CONFIRMED"; payload: { path: string } }
  | { type: "PLUGIN_EVENT";     payload: { eventType: string; data: unknown } };

// Messages the PLUGIN sends TO the host
type PluginToHostMessage =
  | { type: "READY" }
  | { type: "NAVIGATE_REQUEST"; payload: { path: string } }
  | { type: "TOAST";            payload: { variant: "success"|"error"|"warning"|"info"; title: string; message?: string } }
  | { type: "RESIZE";           payload: { height: number } }
  | { type: "AUTH_TOKEN_REQUEST" }
  | { type: "OPEN_DIALOG";      payload: { title: string; content: string } }
  | { type: "CLOSE";            payload?: { reason?: string } };
```

## 



<!-- PluginBridge usage -->
```typescript
const iframeRef = useRef<HTMLIFrameElement>(null);
const bridge = new PluginBridge("https://plugin.example.com", iframeRef);

bridge.mount(); // starts listening to window messages

const unsub = bridge.onMessage((msg) => {
  if (msg.type === "READY") console.log("Plugin loaded!");
  if (msg.type === "TOAST") showToast(msg.payload);
});

bridge.send({ type: "THEME_UPDATE", payload: { mode: "dark", accent: "#6366f1", direction: "ltr" } });

// Cleanup
bridge.unmount();
unsub();
```

## 



<!-- PluginFrame usage -->
```tsx
import { PluginFrame } from "@core/plugins/plugin-sdk/PluginFrame";

<PluginFrame
  pluginKey="my-tier2-plugin"
  frontendUrl="https://plugin.example.com/ui"
  installationId={installationId}
  className="min-h-[500px]"
/>
```

## 



|  |  |  |
| --- | --- | --- |
| PluginThemeSync |  | THEME_UPDATE |
| PluginAuthRelay |  | AUTH_TOKEN_REQUEST → AUTH_TOKEN |
| PluginNavigationBridge |  | NAVIGATE_REQUEST → NAVIGATE_CONFIRMED |
| PluginToastBridge |  | TOAST |

<!-- Mounting all relays -->
```typescript
const navBridge   = new PluginNavigationBridge(bridge, (path) => router.push(path));
const toastBridge = new PluginToastBridge(bridge, { success, error, info, warning });
const authRelay   = new PluginAuthRelay(bridge, () => fetchScopedToken(installationId));

navBridge.mount();
toastBridge.mount();
authRelay.mount();

// On unmount:
return () => { navBridge.unmount(); toastBridge.unmount(); authRelay.unmount(); };
```

## 



<!-- PluginHostProvider setup -->
```tsx
import { PluginHostProvider } from "@core/plugins/plugin-host/PluginHostProvider";

// In your root layout or plugin page:
<PluginHostProvider getPluginToken={(installationId) => fetchPluginToken(installationId)}>
  <PluginFrame ... />
</PluginHostProvider>

// Inside a child component:
const { createBridgeFor, syncTheme, mountRelays } = usePluginHostContext();
```

## 



<!-- PluginEventBus -->
```typescript
import { pluginEventBus } from "@core/plugins/plugin-sdk/PluginEventBus";

// Subscribe anywhere
const unsub = pluginEventBus.on<{ installationId: string }>("plugin.activated", (data) => {
  console.log("Plugin activated:", data.installationId);
});

// Emit from lifecycle handlers
pluginEventBus.emit("plugin.activated", { installationId: "abc-123" });

// Cleanup
unsub();
```

## 



#### modules.plugins.sdk.tab1Backend

```csharp
// Implement IPluginStartup in your plugin project
public class MyPluginStartup : IPluginStartup
{
    public void ConfigureServices(IServiceCollection services, IConfiguration config)
    {
        services.AddScoped<IMyService, MyService>();
    }

    public void Configure(IApplicationBuilder app, IWebHostEnvironment env)
    {
        // optional middleware
    }
}
```

#### modules.plugins.sdk.tab1Frontend

```tsx
// Expose your component via Module Federation
export default function MyPlugin({ installationId }: { installationId: string }) {
  return <div>Tier 1 Plugin — {installationId}</div>;
}

// webpack.config.js
new ModuleFederationPlugin({
  name: "my_plugin",           // workspaceKey with underscores
  filename: "remoteEntry.js",
  exposes: { "./Plugin": "./src/Plugin" },
  shared: { react: { singleton: true, requiredVersion: "^19.0.0" } },
})
```

#### modules.plugins.sdk.tab1Host

```tsx
import { ModuleFederationLoader } from "@core/plugins/tier1/ModuleFederationLoader";

<ModuleFederationLoader
  pluginKey="my-plugin"
  baseUrl="https://my-plugin.internal"
  installationId={installationId}
/>
```

## 



<!-- Tier 2 iframe contract -->
<!-- highlight lines: 1, 4, 7, 20, 23, 26 -->
```typescript
// 1. Announce readiness (required — host shows skeleton until received)
window.parent.postMessage({ type: "READY" }, "*");

// 2. Request a scoped auth token
window.parent.postMessage({ type: "AUTH_TOKEN_REQUEST" }, "*");

// 3. Listen for host messages (ALWAYS validate origin)
window.addEventListener("message", (event) => {
  if (event.origin !== "https://your-scripe-host.com") return;

  const msg = event.data;
  if (msg.type === "AUTH_TOKEN") {
    myApiClient.setToken(msg.payload.accessToken);
  }
  if (msg.type === "THEME_UPDATE") {
    document.documentElement.dataset.theme = msg.payload.mode;
    document.dir = msg.payload.direction;
  }
});

// 4. Trigger host notifications
window.parent.postMessage({ type: "TOAST", payload: { variant: "success", title: "Saved!" } }, "*");

// 5. Request internal navigation (only "/" prefix allowed)
window.parent.postMessage({ type: "NAVIGATE_REQUEST", payload: { path: "/plugins/installed" } }, "*");

// 6. Resize the container
window.parent.postMessage({ type: "RESIZE", payload: { height: 800 } }, "*");
```

## 



> [!WARNING]
> ****
> 
> 

<!-- Data Store API -->
```http
# Upsert a key (max 64KB value)
PUT /api/v1/plugin-api/v1/data/{installationId}/{namespace}/{key}
X-Plugin-Api-Key: {your-api-key}
Content-Type: application/json
Body: { "value": "{\"language\":\"en\"}" }

# Read all keys in namespace
GET /api/v1/plugin-api/v1/data/{installationId}/{namespace}

# Delete a key
DELETE /api/v1/plugin-api/v1/data/{installationId}/{namespace}/{key}
```

---

## See Also

- [](../../technical-docs/09-modules/plugins)
- [Frontend-Architektur](../../technical-docs/02-architecture)



---

## Part II -- Commercial

---

# Warum SCRIPE wählen?

Eine definitive Zusammenfassung auf Executive-Ebene, die genau erklärt, warum die Wahl des SCRIPE-Frameworks Ihre gesamte Enterprise-Software-Reise grundlegend risikoärmer macht (derisks).

SCRIPE stattet visionäre Organisationen mit einem praxiserprobten, unendlich skalierbaren Architekturfundament aus und garantiert massive Leistung, perfekte Mandantensicherheit (Multi-Tenancy) und beispiellose Engineering-Geschwindigkeit.

## Der unendliche Skalierungs-Horizont

Wir stellen nicht nur Code zur Verfügung; wir sind aktive Partner bei Ihrer Skalierung. Unsere Vision ist es, das Konzept der 'Technical Debt' (Technischen Schulden) absolut zu eliminieren, indem wir ein Framework bereitstellen, das von Natur aus so strukturiert und logisch perfekt ist, dass es Jahrzehnte aggressiver Feature-Entwicklung elegant absorbiert.

## Die Reibung benutzerdefinierter Implementierungen

Traditionelle Implementierungen verschlingen massives Kapital im Kampf gegen architektonische Unentschlossenheit, spröde Sicherheitskonzepte und unzusammenhängende Skalierungsmodelle. SCRIPE umgeht diese Engpässe vollständig.

| Herausforderung | Traditioneller Ansatz | Die wahren Kosten |
| --- | --- | --- |
| Multi-Tenant SaaS | Separate Apps pro Mandant bauen | 5× Wartungskosten, Feature-Drift über Kunden hinweg |
| Enterprise-Skalierung | Zu früh zu Microservices springen | 10× DevOps-Komplexität, $50K+ monatliche Infra-Kosten |
| Datenbank Vendor Lock-in | Gesamte Daten-Schicht neu schreiben | 6-12 Monate Migration, hohes Regressionsrisiko |
| Sicherheits-Compliance | Angedockte Sicherheit (Bolt-on) nach Launch | Gescheiterte Audits, Haftung bei Verstößen, regulatorische Strafen |
| Zweisprachige Abläufe (AR/EN) | i18n als nachträglicher Einfall hinzufügen | Fehlerhafte RTL-Layouts, inkonsistente UX, teure Redesigns |
| Team-Onboarding | Jeder Entwickler lernt seine eigenen Muster | 3-6 Monate Einarbeitungszeit, inkonsistente Codebasis |

## Der definitive Lösungsanbieter

Überwinden Sie traditionelle Entwicklungsengpässe, indem Sie ein makelloses, produktionsreifes Enterprise-Fundament nutzen. SCRIPE rüstet Ihre Engineering-Teams mit einem reinen Clean Architecture-Backend, einem blitzschnellen Next.js-Frontend und verteilten Observability-Tools out-of-the-box aus.

<!-- SCRIPE — One Codebase, Three Deployment Modes -->
```text
┌──────────────────────────────────────────────────────────────┐
│                    SCRIPE Platform                            │
│                                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │
│  │ Identity │  │    HR    │  │ Inventory│  │  Finance │    │
│  │  Module  │  │  Module  │  │  Module  │  │  Module  │    │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘    │
│       └──────────────┴──────────────┴──────────────┘         │
│                           │                                   │
│            ┌──────────────┴──────────────┐                   │
│            │      Shared Core Layer      │                   │
│            │  Security · Audit · Events  │                   │
│            │  Caching · Saga · Storage   │                   │
│            └──────────────┬──────────────┘                   │
│                           │                                   │
│        ┌──────────────────┼──────────────────┐               │
│        ▼                  ▼                  ▼               │
│    Monolith           Gateway          Microservice          │
│   (mvp/startup)    (growing team)    (enterprise scale)      │
└──────────────────────────────────────────────────────────────┘
```

## Die Architektur auf einen Blick

| Metrik | Wert |
| --- | --- |
| API-Endpunkte | ~400 über 18 Controller hinweg |
| Sicherheitsschichten | 8 (Transport → Audit Trail) |
| Datenbank-Anbieter | 4 (SQL Server, Oracle, PostgreSQL, SQLite) |
| Speicher-Backends (Storage) | 4 (Lokal, Azure Blob, AWS S3, MinIO) |
| Deployment-Modi | 3 (Monolith, API Gateway, Microservices) |
| Sprachen | 7 (EN, AR, FR, DE, ES, ZH, JA) + Volles RTL |
| Modul-Architektur | Clean Architecture + DDD + CQRS |
| Echtzeit (Real-Time) | SignalR WebSockets (Benachrichtigungen, Audit, Dashboards) |
| Template-Engine | Scriban (Liquid-ähnlich) mit zweisprachiger Unterstützung |
| Hintergrundverarbeitung | Kanalbasierte Warteschlangen (Channel-based queues) + Hangfire |
| CLI-Tooling | scripe-cli für Modul-/Entitäts-Scaffolding |

## Strategische Einsatzprofile (Deployment Profiles)

### building Etablierte Unternehmens-Infrastrukturen

Migrieren Sie chaotische Legacy-Mainframes in eine strikt geordnete, hoch skalierbare, moderne Anwendungsarchitektur.

### shield Stark regulierte Umgebungen

Strenge Audit-Trails, mathematische Datentrennung und nativ On-Premise fähige Infrastruktur.

### globe Explosive B2B-Gründer

Überspringen Sie zwei Jahre des Aufbaus von Benutzerberechtigungen und Abrechnungsintegrationen. Beginnen Sie am ersten Tag mit dem Schreiben Ihrer proprietären Funktionen.

### zap Schlanke, High-Velocity Startups

Erreichen Sie den Engineering-Durchsatz eines 20-köpfigen Teams mit nur 3 Full-Stack-Entwicklern.

## Nachweisbare Engineering-Metriken

| Ohne SCRIPE | Mit SCRIPE | Ersparnis |
| --- | --- | --- |
| 6 Monate zum Bauen von Auth + RBAC | Tag 1: Volle Auth, Rollen, Berechtigungen | 6 Monate gespart |
| Bau eines maßgeschneiderten Audit-Systems | Tag 1: 4-Quellen-Audit-Pipeline | 3 Monate gespart |
| Architektur-Design für Mandantenfähigkeit | Tag 1: Mandantenisolierung auf Zeilenebene | 4 Monate gespart |
| E-Mail-/Benachrichtigungsinfrastruktur | Tag 1: Warteschlangenbasierte E-Mail + SignalR | 2 Monate gespart |
| Komplexität bei Datenbankmigrationen | Config-Änderung: Provider wechseln | Herstellerfreiheit (Vendor freedom) |
| Vorbereitung für Sicherheitsaudits | Tag 1: 8-Schichten-Sicherheit integriert | Keine Bolt-on-Fixes (Flickschusterei) |

> [!TIP]
> Architektonische Aktion: Raten Sie nicht. Klonen Sie das Repository noch heute, initialisieren Sie das System in 15 Minuten und erleben Sie absolute architektonische Klarheit.

---

## See Also

- [Wettbewerbsvorteile](../../commercial-docs/10-why-scripe)
- [Plattform-Erfolgsmetriken](../../commercial-docs/10-why-scripe)



---

# Wettbewerbsvorteile

Entwickelt für visionäre Unternehmen, um ihre Märkte durch kompromissloses Design, militärische Sicherheit und reibungslose Skalierbarkeit zu dominieren.

SCRIPE wurde entwickelt, um die konventionellen Einschränkungen der Enterprise-Softwareentwicklung völlig zu zerstören: Lieferantenabhängigkeiten, architektonische Entropie und extrem langsame Release-Zyklen. Hier erfahren Sie, wie visionäre Organisationen ihr technisches Kapital multiplizieren.

## Kompromisslose Architektur

Wir verweigern jegliche Kompromisse. SCRIPE hält sich strikt an Domain-Driven Design (DDD) und Clean Architecture-Prinzipien. Im Gegensatz zu flachen MVC-Vorlagen, die unter Enterprise-Skalierung einknicken, garantiert unsere Architektur, dass Präsentation und Infrastruktur niemals in Ihre Kern-Geschäftslogik durchsickern.

| Der SCRIPE-Vorteil | Das Legacy-Dilemma |
| --- | --- |
| ✅ Modularer Monolith → API Gateway → Microservices evolutionäre Architektur | ❌ Gezwungen, sich vorab für Monolith ODER Microservices zu entscheiden |
| ✅ Einzige Codebasis, drei dynamische Deployment-Modi | ❌ Komplette Umschreibung erforderlich, um Deployment-Topologien zu ändern |
| ✅ Modulfunktionen mathematisch erzwungen zur Kompilierzeit | ❌ Spaghetti-Abhängigkeiten zwischen stark gekoppelten Services |
| ✅ Extrahieren Sie jedes Modul in einen separaten Service, ohne etwas neu zu schreiben | ❌ Jeder Service implementiert gemeinsame Anliegen teuer neu |
| ✅ Makellose gemeinsame Kerninfrastruktur, die sich über alle Module summiert | ❌ Inkonsistente, nicht skalierbare Muster über Entwicklungsteams hinweg |

## Kein Vendor-Lock-in bei Datenbanken

Sich an einen einzigen Anbieter zu binden, ist ein massives Risiko. Mit SCRIPE können Sie nahtlos zwischen SQL Server, Oracle und PostgreSQL mit einem einzigen Konfigurations-Flag migrieren. Zusätzlich ermöglicht Ihnen der Database.Mode-Umschalter, alle Module in einer gemeinsamen Datenbank zu konsolidieren (Single-Modus) oder jedes Modul in eine eigene Datenbank zu isolieren (Multi-Modus) – ohne eine einzige Zeile Datenzugriffscode neu zu schreiben.

| Datenbank | Anwendungsfall | Wechselaufwand |
| --- | --- | --- |
| SQL Server | Enterprise Windows-Umgebungen, native Azure-Deployments | Konfigurations-Toggle |
| PostgreSQL | Kostenbewusste Skalierung, Open-Source-Präferenz, Linux | Konfigurations-Toggle |
| Oracle | Bankwesen, behördliche Compliance, Legacy-Integrationen | Konfigurations-Toggle |
| SQLite | Schnelle Entwicklung, CI/CD-Tests, Edge-Deployments | Konfigurations-Toggle |

## Sicherheit auf militärischem Niveau

Ein 8-schichtiges Defense-in-Depth-Sicherheitsmodell direkt aus der Box. Wir bieten Isolierung auf Mandantenebene (Row-level), Rate-Limiting, JWT-Widerruf, granulare RBAC und unveränderliche Audit-Protokolle – Funktionen, die normalerweise Millionen an F&E erfordern.

**8-Schicht-Sicherheits-Pipeline**

```mermaid
graph TD
    l1["Schicht 1: TLS/HTTPS-Transport"]
    l2(["Schicht 2: Rate Limiting & IP-Filterung"])
    l3(["Schicht 3: JWT-Authentifizierung + 2FA"])
    l4(["Schicht 4: RBAC-Autorisierung"])
    l5{{"Schicht 5: CSRF-Schutz"}}
    l6{{"Schicht 6: Anti-Replay (Nonce + Zeitstempel)"}}
    l7(["Schicht 7: Projektion auf Feldebene"])
    l8["Schicht 8: Umfassender Audit-Trail"]
    l1 --> l2
    l2 --> l3
    l3 --> l4
    l4 --> l5
    l5 --> l6
    l6 --> l7
    l7 --> l8
```

## Kryptographische Mandantenisolierung

Die meisten SaaS-Starter verwenden eine 'weiche' Isolierung, bei der ein einziger Fehler die Daten eines anderen Mandanten preisgibt. SCRIPE verfügt über eine strikte, auf Diskriminatoren basierende Zeilenebenen-Mandantenfähigkeit, die eng mit der EF Core-Abfrage-Pipeline verknüpft ist, wodurch mandantenübergreifende Datenlecks mathematisch unmöglich werden.

### shield Absolute Isolierung

Garantieren Sie globale Compliance. Die Identitäts-JWT eines Benutzers ist kryptographisch an seinen Mandanten gebunden, was laterale Bewegungen verhindert.

### building Unendliche Hierarchie

Modellieren Sie komplexe B2B-Beziehungen mit Eltern-Kind-Organisationsstrukturen und vererbten Berechtigungen.

### globe White-Label-Bereitschaft

Bieten Sie tiefgehende Markenanpassung. Jeder Mandant kann benutzerdefinierte Domains, CSS-Themes und Lokalisierungsüberschreibungen transparent abbilden.

## Beispiellose Produktivität

Startups wie auch Großunternehmen nutzen SCRIPE, um 6-12 Monate grundlegender Entwicklungsarbeit zu umgehen. Durch die Bereitstellung produktionsreifer Authentifizierung, Mandantenfähigkeit und Audit-Logs am ersten Tag können Teams sofort damit beginnen, einzigartigen Geschäftswert zu liefern.

| Fähigkeit | Enterprise-Auswirkung |
| --- | --- |
| SCRIPE CLI-Scaffolding | Generieren von vollständigen vertikalen Slices (Domain → API → React UI) in weniger als einer Sekunde |
| SOLID View/ViewModel-Muster | Mathematisch konsistente UI-Architektur über Hunderte von Seiten |
| GenericCrudView + DataTable | Bereitstellung voll funktionsfähiger, sortierbarer, paginierter CRUD-Schnittstellen in ~60 Zeilen |
| Standardisierte Fehlerbehandlung | Das Result<T>-Muster eliminiert try/catch-Boilerplate dauerhaft |
| Automatisch generierte Schemata | Datenbankstatus-Evolution mit null manuellem SQL-Scripting |
| Hot Reload-Synergie | Beobachten Sie komplexe Full-Stack-Änderungen sofort während der Kompilierung |

## Das SCRIPE-Paradigma

| Fähigkeit | SCRIPE | Legacy Frameworks | Benutzerdefinierter Build |
| --- | --- | --- | --- |
| Deployment-Modi | 3 (Mono/Gateway/Micro) | 2 (Mono/Micro) | 1 (architektonisch blockiert) |
| Datenbank-Anbieter | 4 (SQL/Oracle/PG/SQLite) | 3 (SQL/PG/MySQL) | 1 (architektonisch blockiert) |
| Sicherheits-Pipeline | 8 Defense-in-Depth-Schichten | Basis-Authentifizierung | Von Grund auf neu (hohes Risiko) |
| Mandantenfähigkeit | Hierarchisch + Kryptographische Isolierung | Basis-Filterung der Mandanten-ID | Von Grund auf neu |
| RTL / Globalisierung | Volles RTL + 7 native Sprachen | Community Bolt-on i18n | Von Grund auf neu |
| CLI-Tooling | Intelligentes Domain-Scaffolding | Einfache Dateigeneratoren | Keines |
| Echtzeit-Topographie | SignalR global verteilt | Rohe Socket-Implementierung | Von Grund auf neu |
| Audit-Pipeline | Forensische Verfolgung aus 4 Quellen | Einfache Ereignisprotokollierung | Von Grund auf neu |
| Zeit bis zum ersten Feature | Tag 1 | Woche 2 | Monat 6 |

> [!TIP]
> Wichtig: Führen Sie einen Proof-of-Concept durch. Die 30-tägige Testversion von SCRIPE ermöglicht es Ihren leitenden Ingenieuren, unsere architektonischen Behauptungen direkt anhand Ihrer schwierigsten technischen Herausforderungen zu validieren.

---

## See Also

- [Warum SCRIPE wählen?](../../commercial-docs/10-why-scripe)
- [Vertikale Branchenanwendungen](../../commercial-docs/10-why-scripe)



---

# Vertikale Branchenanwendungen

Ein Deep-Dive in die Frage, wie spezifische High-Compliance-Branchen SCRIPE nutzen, um sichere, skalierbare und radikal isolierte Anwendungen zu erstellen.

SCRIPE ist nicht nur ein generisches Anwendungs-Framework. Seine strikt erzwungenen Architekturgrenzen, kryptografische Mandantenfähigkeit und forensische Prüfungsfunktionen machen es zur ultimativen Wahl für hochregulierte, risikoreiche Betriebsumgebungen.

## Wachstumsstarkes B2B SaaS

Software-as-a-Service ist unsere primäre DNA. Starten Sie neue proprietäre Produkte in Wochen, nicht Jahren, indem Sie unsere massiven, vorgefertigten Module für Authentifizierung, Abrechnung und Organisationsmanagement nutzen.

### users Nachweisbare kryptografische Isolierung

B2B-Kunden fordern Datensicherheit. Garantieren Sie, dass ihre Datenzeilen (Rows) für andere Mandanten über Global Query Filters vollständig unsichtbar sind.

### zap Reibungslose evolutionäre Skalierung

Beginnen Sie als günstiger Monolith. Entwickeln Sie sich zu hochgradig verteilten Microservices, wenn Sie Ihren ersten Fortune-500-Kunden an Land ziehen, ohne Code neu schreiben zu müssen.

### globe Komplette Markenfluidität

Ermöglichen Sie Ihren großen Unternehmenskunden, ihre eigenen Logos, Typografie und E-Mail-Domains global dynamisch zu injizieren.

### bar-chart Forensische App-Telemetrie

Analysieren Sie sofort, welche B2B-Mandanten den meisten Datenverkehr generieren, was eine präzise Optimierung des Preismodells ermöglicht.

## Regierung & Kommunen

Stellen Sie rasch auf gehärteten, lokalen Regierungs-Mainframes (On-Premise) bereit, die vollständig vom öffentlichen Web getrennt sind, und nutzen Sie strikte rollenbasierte Fähigkeitsgrenzen.

| Anforderung | SCRIPE-Fähigkeit |
| --- | --- |
| Datensouveränität | Lokales Deployment (On-Premise), keine Cloud-Abhängigkeit erforderlich |
| Audit-Compliance | 4-Quellen-Audit-Trail mit Echtzeit-Überwachung |
| Rollenbasierter Zugriff | Hierarchisches RBAC mit Einschränkungen auf Feldebene |
| Arabisch/RTL Support | Volles zweisprachiges UI mit RTL-Layoutsystem |
| Sicherheitszertifizierungen | 8-Schicht-Sicherheitspipeline, CSRF, Anti-Replay |
| Isolierung mehrerer Abteilungen | Hierarchische Mandantenfähigkeit pro Abteilung |

## FinTech & Bankeninfrastruktur

Nutzen Sie striktes Command Query Responsibility Segregation (CQRS), um zu garantieren, dass finanzielle Ledger beim Lesen von Daten niemals gesperrt (locked) werden, während absolute Audit-Trails der strengen Prüfung durch Aufsichtsbehörden genügen.

- Umfassender Audit-Trail für regulatorische Compliance (SOX, PCI-DSS)
- Sicherheit auf Feldebene zum Schutz sensibler Finanzdaten (Gehalt, SSN)
- Anti-Replay-Schutz verhindert doppelte Transaktionsübermittlungen
- Oracle-Datenbank-Unterstützung für bestehende Bankeninfrastruktur
- Verschlüsselte ID-Parameter verhindern Parameter-Manipulationen (Tampering)
- Session Management mit Device Tracking und erzwungenem Logout

## Gesundheitswesen & Telemedizin

Wenn Datenschutzverletzungen katastrophale rechtliche Haftungen bedeuten, wenden sich Gesundheitsdienstleister an die globalen Abfragefilter von EF Core von SCRIPE, um mathematisch zu garantieren, dass Patientendaten niemals versehentlich über verschiedene isolierte medizinische Einrichtungen hinweg vermischt werden.

### shield HIPAA-konforme Infrastruktur

Native Unterstützung für AES-256 Datenbankverschlüsselung im Ruhezustand (at rest) und strikt erzwungenes TLS 1.3 bei der Übertragung (in transit).

### building Multi-Klinik Datenisolierung

Stellen Sie sicher, dass Patienten in Klinik A physisch nicht von Ärzten in Klinik B abgefragt werden können, ohne explizite mandantenübergreifende Autorisierung.

## Hauptsitze in der MENA-Region

SCRIPE bietet standardmäßig makellose, wunderschön formatierte Right-To-Left (RTL) Arabisch-Unterstützung und gewährleistet so eine sofortige regionale Akzeptanz ohne komplexes CSS-Hacking.

| Native Lokalisierung | Die kaputte Alternative |
| --- | --- |
| ✅ Volles RTL-Layoutsystem — kein nachträglicher Einfall | ❌ RTL als CSS-Patch hinzugefügt — Layout bricht |
| ✅ Arabisch/Englisch zweisprachige Entitäten (nameEn + nameAr) | ❌ Einsprachige Entitäten, manuelle Übersetzung |
| ✅ Scriban-Templates mit zweisprachigem Rendering | ❌ E-Mail-Vorlagen nur in einer Sprache |
| ✅ Font-Loading optimiert für Arabisch (Noto Sans Arabic) | ❌ Systemschriftarten mit fehlerhaftem arabischem Rendering |
| ✅ Datums-/Zahlenformatierung je nach Locale | ❌ Westliche Datums-/Zahlenformate hardcodiert |

## Hochschulbildung & EdTech

Verwalten Sie riesige Universitätsverzeichnisse und isolieren Sie Studentendaten (PII) streng hierarchisch über verschiedene Campus und zugehörige regionale Abteilungen hinweg.

## Enterprise E-Commerce & Retail

Bewältigen Sie explosive Transaktionsspitzen am Black Friday elegant mit RabbitMQ-gestützten, belastbaren E-Mail-Systemen und hochgradig gleichzeitigen (concurrent) verteilten Caching-Algorithmen.

## Branchen-Eignungsmatrix

| Branche | Wichtige SCRIPE Features genutzt | Fit Score |
| --- | --- | --- |
| Enterprise SaaS | Mandantenfähigkeit, White-Labeling, skalierbares Deployment | ★★★★★ |
| Regierung | Audit, RBAC, On-Premise, Arabisch RTL, Sicherheit | ★★★★★ |
| Finanzdienstleistungen | Audit, Feldsicherheit, Oracle, Anti-Replay | ★★★★★ |
| Gesundheitswesen | Datenisolierung, Audit-Compliance, rollenbasierter Zugriff | ★★★★☆ |
| Bildung | Multi-Tenant (Schulen/Bezirke), Echtzeit-Benachrichtigungen | ★★★★☆ |
| Einzelhandel | Multi-Store-Tenancy, Webhook-Integrationen, Dateimanagement | ★★★☆☆ |
| Startups | Schnelles Scaffolding, CLI-Tooling, Monolith-first Skalierung | ★★★★★ |

---

## See Also

- [Warum SCRIPE wählen?](../../commercial-docs/10-why-scripe)
- [Wettbewerbsvorteile](../../commercial-docs/10-why-scripe)



---

# Plattform-Erfolgsmetriken

Eine quantifizierbare Aufschlüsselung des Engineering-Durchsatzes, der Sicherheitsverbesserungen und der Skalierungsfähigkeiten, die unmittelbar nach der Einführung bereitgestellt werden.

Der wahre Wert von SCRIPE ist nicht nur Code; es ist Geschwindigkeit. Wir liefern die quantifizierbaren Engineering-Metriken, die notwendig sind, um die architektonische Einführung gegenüber technischen Stakeholdern zu rechtfertigen.

## Unendliche horizontale Skalierung

| Metrik | Wert | Kontext |
| --- | --- | --- |
| Total API-Endpunkte | ~400 | Über 18 REST-Controller |
| Backend Code-Größe | ~45.000 Zeilen | C# .NET 10, Clean Architecture |
| Frontend Code-Größe | ~35.000 Zeilen | Next.js 16, TypeScript |
| Module | 15+ | Identity, HR, Inventory, Finance... |
| Datenbank-Entitäten | 30+ | Domain-driven, voll auditierbar |
| Sicherheitsschichten | 8 | Transport bis Audit-Trail |
| CLI-Befehle | 12+ | Modul-, Entitäts-, CQRS-Scaffolding |
| Dokumentationsseiten | 100+ | Technisch + Kommerziell |

## Massiver anhaltender Durchsatz

Mit verteiltem Caching, stark optimierten EF Core-Abfrageprojektionen und gleichzeitigen WebSockets bedient die Kern-API bequem über 10.000+ Anfragen pro Sekunde auf Mid-Tier-Infrastruktur.

| Benchmark | Ziel | Erreicht |
| --- | --- | --- |
| API Response Time (p50) | < 50ms | ~35ms im Durchschnitt |
| API Response Time (p99) | < 200ms | ~150ms mit Caching |
| Gleichzeitige Benutzer | 1.000+ | Pro Monolith-Instanz |
| Datenbank-Abfragezeit | < 20ms | Mit EF Core optimierten Abfragen |
| SignalR Nachrichten-Zustellung | < 100ms | Echtzeit Push-Latenz |
| Cold Start Time | < 3s | Anwendungsstart |
| Build-Zeit (Backend) | < 30s | Inkrementeller Build |
| Build-Zeit (Frontend) | < 15s | Next.js Turbopack |

## Explosive Engineering-Geschwindigkeit

Mit vorgefertigten Modulen, automatisierten CI/CD-Pipelines und sofortiger Swagger-Dokumentation berichten Organisationen regelmäßig von einer 400%igen Steigerung der Feature-Liefergeschwindigkeit in ihren kritischen ersten Quartalen.

| Aufgabe | Ohne SCRIPE | Mit SCRIPE |
| --- | --- | --- |
| Neues Modul (Full Stack) | 2-4 Wochen | 1 CLI-Befehl (< 1 Min) |
| Authentifizierungs-System | 4-8 Wochen | Bereits gebaut (Tag 1) |
| Mandantenfähigkeit | 8-16 Wochen | Bereits gebaut (Tag 1) |
| Audit-System | 4-6 Wochen | Bereits gebaut (Tag 1) |
| CRUD-Seite (Full Stack) | 3-5 Tage | 2-4 Stunden |
| Datenbank-Provider Wechsel | 3-6 Monate | 1 Config-Änderung (5 Min) |
| Neuen API-Endpunkt hinzufügen | Ganzer Tag | 2-3 Stunden |
| Sicherheits-Audit Vorbereitung | 4-8 Wochen | Bereits konform |

## Nachweisbare Systemqualität

### layers Absolute Clean Architecture

Kein Durchsickern der Domainlogik. UI-Elemente berühren niemals EF Core.

### shield End-to-End Type Safety

Von SQL-Tabellen bis zu React-Props wird die Datenintegrität zur Kompilierzeit garantiert.

### zap Praxiserprobte CQRS-Muster

Die Trennung von Reads und Writes verhindert katastrophale Deadlocks.

## Vorteile des integrierten Ökosystems

| Komponente | Technologie | Reife |
| --- | --- | --- |
| Backend Framework | .NET 10 (LTS) | Produktionsreif |
| Frontend Framework | Next.js 16 (App Router) | Produktionsreif |
| ORM | EF Core 10 | Produktionsreif |
| State Management | TanStack Query v5 + Zustand | Produktionsreif |
| Real-Time | SignalR | Produktionsreif |
| Background Jobs | Hangfire | Produktionsreif |
| Template Engine | Scriban | Produktionsreif |
| Caching | Redis + In-Memory | Produktionsreif |

---

## See Also

- [Warum SCRIPE wählen?](../../commercial-docs/10-why-scripe)
- [Performance Benchmarks](../../commercial-docs/14-technical)



---

# Plattform-Architektur

Erkunden Sie die strukturelle Perfektion von SCRIPEs Clean Architecture, AstraFlow mediator-Pipelines und undurchdringlichen Modulgrenzen, entwickelt für massive Enterprise-Skalierung.

Erleben Sie die Konvergenz von massiver horizontaler Skalierbarkeit und makelloser Code-Organisation. Die Architektur von SCRIPE ist ein akribisch konstruiertes Fundament, das gebaut wurde, um Jahrzehnten der Unternehmensentwicklung standzuhalten.

## Der evolutionäre modulare Monolith

Beginnen Sie mit radikaler operativer Einfachheit und entwickeln Sie sich dynamisch zu tiefgreifender Microservice-Komplexität, ohne jemals Ihr Kernfundament neu zu schreiben. Die absolute Modulisolierung von SCRIPE garantiert Null Reibung, wenn Sie von einem schnellen MVP zu einer universell verteilten Armada skalieren.

<!-- SCRIPE Architecture Layers -->
```text
┌─────────────────────────────────────────────────────────────┐
│                     Presentation Layer                       │
│  Next.js 16 App Router · React · TanStack Query · Zustand  │
├─────────────────────────────────────────────────────────────┤
│                     API Gateway Layer                        │
│  18 REST Controllers · 400+ Endpoints · Swagger/OpenAPI    │
├─────────────────────────────────────────────────────────────┤
│                     Application Layer                        │
│  AstraFlow mediator commands/queries · FluentValidation · explicit DTO mapping  │
├─────────────────────────────────────────────────────────────┤
│                       Domain Layer                          │
│  Entities · Value Objects · Domain Events · Specifications  │
├─────────────────────────────────────────────────────────────┤
│                    Infrastructure Layer                      │
│  EF Core · Redis · SignalR · Hangfire · Blob Storage       │
├─────────────────────────────────────────────────────────────┤
│                      Database Layer                         │
│  SQL Server │ PostgreSQL │ Oracle │ SQLite                  │
└─────────────────────────────────────────────────────────────┘
```

## Kompromisslose Clean Architecture

Ihre proprietäre Geschäftslogik sitzt im geschützten Kern. Durch die mathematische Isolierung der Domain von Infrastruktur- und HTTP-Transportschichten garantieren wir, dass Ihr Kern-IP perfekt lesbar, technologisch agnostisch und mühelos testbar bleibt.

**Abhängigkeitsfluss der Clean Architecture**

```mermaid
graph LR
    pres(["Presentation"])
    app(["Application"])
    domain(["Domain"])
    infra{{"Infrastructure"}}
    pres -->|"hängt ab von"| app
    app -->|"hängt ab von"| domain
    infra -->|"implementiert"| domain
```

## Undurchdringliche Modulgrenzen

Modulübergreifende Namespace-Verschmutzung ist physisch unmöglich. SCRIPE erzwingt eine definitive Modultrennung über striktes Tooling und automatisierte CI-Validierung, um sicherzustellen, dass massive Entwicklungsteams mit völliger Autonomie und ohne Merge-Kollisionen agieren.

| Grenz-Regel | Durchsetzung | Vorteil |
| --- | --- | --- |
| Keine modulübergreifenden Imports | TypeScript-Pfade + CI-Check | Echte Modul-Isolierung |
| Shared Code nur in @core/ | Import-Beschränkungen | Klarer Abhängigkeitsgraph |
| Modulübergreifend via URL/IDs | Routen-basierte Navigation | Null Kopplung (Zero coupling) |
| Jedes Modul hat eigene DI | Separater Container pro Modul | Unabhängiger Lebenszyklus |
| Domain Events für Modulübergreifend | Event Bus Pattern | Asynchrone Entkopplung |

## Praxiserprobte CQRS-Event-Pipelines

Zerstören Sie Datenbank-Deadlocks durch die definitive Aufteilung von Lese- und Schreibverantwortlichkeiten. Die AstraFlow mediator request-Pipeline agiert als zentrales Hochgeschwindigkeits-Nervensystem, das jede atomare Aktion vor der Ausführung aggressiv abfängt, validiert, authentifiziert und kryptographisch protokolliert.

**Request-Pipeline**

```mermaid
graph LR
    req["HTTP-Request"]
    val(["Validierung"])
    cache(["Cache-Prüfung"])
    audit{{"Audit-Logging"}}
    auth["Autorisierung"]
    handler(["Handler-Logik"])
    resp["Response"]
    req --> val
    val --> cache
    cache --> audit
    audit --> auth
    auth --> handler
    handler --> resp
```

## Reibungslose Deployment-Topologien

| Monolithische Dominanz | Gateway-Agilität | Microservice-Überlegenheit |
| --- | --- | --- |
| ✅ Einzige deploybare Einheit |  API Gateway + Backend-Services | ✅ Jedes Modul als separater Service |
| ✅ Am einfachsten zu betreiben |  Skalierung auf Modulebene | ✅ Unabhängige Deployment-Zyklen |
| ✅ Am besten für Teams < 10 Devs |  Team-Autonomie pro Modul | ✅ Maximale horizontale Skalierung |
| ✅ Niedrigste Infrastrukturkosten |  Moderate Infrastrukturkosten | ✅ Volle Team-Unabhängigkeit |
| ✅ Ideal für MVP/Startup-Phase |  Ideal für wachsende Organisationen | ✅ Ideal für Enterprise-Skalierung |

---

## See Also

- [Der Enterprise Technologie-Stack](../../commercial-docs/11-platform)
- [Deployment-Architekturen](../../commercial-docs/11-platform)



---

# Katalog der Enterprise-Module

Ein umfassendes Verzeichnis der vorgefertigten, produktionsreifen Enterprise-Bounded-Contexts, die in der SCRIPE-Plattform enthalten sind.

SCRIPE wird mit einer massiven Bibliothek an Enterprise-tauglichen, vorgetesteten Bounded Contexts ausgeliefert. Vom ersten Tag an besitzen Sie die operative Reife einer 5 Jahre alten SaaS-Anwendung.

## Das Kern-Fundament (Core Foundation)

Die Foundation-Schicht bietet das absolut Nicht-Verhandelbare: den Identity Provider, Multi-Tenant-Auflösungsstrategien, EF Core-Context-Abstraktionen und den zentralisierten AstraFlow mediator-Dispatcher. Sie ist das felsenfeste Fundament, auf dem Ihre gesamte Anwendung skaliert.

| Modul | Beschreibung | Kernfunktionen |
| --- | --- | --- |
| Identity & Auth | Vollständige Authentifizierung und Benutzerverwaltung | JWT, 2FA, Session Management, Geräte-Tracking, Social Login |
| Mandantenfähigkeit (Multi-Tenancy) | Mandantenisolierung und hierarchische Organisation | Isolierung auf Zeilenebene, Parent/Child-Mandanten, mandantenspezifische Einstellungen, White-Labeling |
| Rollen & Berechtigungen | Feingranulare Zugriffskontrolle | RBAC, Einschränkungen auf Feldebene, Berechtigungskategorien, Rollen-Klonen |
| Audit System | Umfassende Aktivitätsverfolgung | 4-Quellen-Pipeline: API, Entitätsänderungen, Sicherheitsereignisse, Geschäftsoperationen |
| Menü-System | Dynamisches Navigationsmanagement | Selbstreferenzierender Baum, Mandanten-Overrides, rollenbasierte Sichtbarkeit |
| Benutzergruppen (User Groups) | Batch-Zuweisung von Rollen & Einschränkungen | Gruppenbasierte RBAC, Feldeinschränkungen, Mitgliederverwaltung, mandantenbezogene Gruppen |
| Berechtigungen | Editionsbasiertes Feature-Gating & Planverwaltung | Funktionen, Editionen, Abonnements, Überschreibungen, Kontingentdurchsetzung, versionierte Rollouts, Reseller-Eingrenzung |

## Kommunikation & Webhooks

| Modul | Beschreibung | Kernfunktionen |
| --- | --- | --- |
| Benachrichtigungen | Echtzeit-Push-Benachrichtigungen | SignalR WebSockets, Auto-Join nach Mandant, als gelesen/ungelesen markieren, Glocken-UI |
| E-Mail-System | Transaktionale E-Mail-Pipeline | Warteschlangenbasierter Versand, Scriban-Templates, Retry mit Backoff, SMTP/SendGrid |
| Webhooks | Ereignisgesteuerte Integrationen | HMAC-SHA256 signiert, exponentieller Retry, Abonnementverwaltung, Event-Katalog |
| Nachrichtenvorlagen | Zweisprachiges Nachrichten-Rendering | Scriban-Syntax, Variablenvorschau, 6 integrierte Vorlagen, zweisprachige Entität |

## Daten & Auditing

| Modul | Beschreibung | Kernfunktionen |
| --- | --- | --- |
| Datei-Upload | Sichere Dateiverarbeitung | Bildverarbeitungs-Pipeline, Virus-Scan bereit, mandantenbezogener Speicher, 4 Backends |
| Download & Export | Datenexport und Dateiauslieferung | Fortsetzbare Downloads (Range), ETag Caching, Session-basiert, Schutz vor Path-Traversal |
| Papierkorb | Soft-Delete Management | Wiederherstellung mit Abhängigkeiten, geplante Bereinigung, kaskadierende Wiederherstellung, Richtlinien pro Entität |
| User Management | Administrative Benutzeroperationen | 27 Endpunkte, Bulk-Operationen, Enterprise-Operationen, geschützte Admin-Regeln |

## Beschleunigte Geschäftslogik

SCRIPE ist keine leere Hülle; es ist vom ersten Tag an ein funktionierendes Enterprise-Ökosystem. Nutzen Sie unsere bestehenden Geschäftsmodule – wie Benutzerverwaltung, Audit-Logging und Benachrichtigungen – als sofortige Startpunkte oder klonen Sie diese, um proprietäre Funktionen schnell aufzubauen.

> [!TIP]
> 

### users Identity & Access Management

Steuern Sie granulare rollenbasierte Berechtigungen, JWT-Lebensdauern und Verzeichnissynchronisationen.

### boxes Asset Tracking Modul

Bilden Sie komplexe hierarchische Bestände ab und verfolgen Sie Statusänderungen durch strikt angewendete Domain-Events.

### bar-chart Invoicing & Billing Engine

Generieren Sie PDF-Rechnungen, verwalten Sie Steuerlokalitäten und integrieren Sie Stripe oder benutzerdefinierte Zahlungs-Gateways.

### building Headless CRM Modul

Verwalten Sie Organisationshierarchien, Kundenbeziehungen und benutzerdefinierte Attribute mit einer vollständig API-gesteuerten CRM-Architektur.

### briefcase Workflow & Project Modul

Verwalten Sie komplexe Zustandsautomaten (State Machines) und mehrstufige organisatorische Genehmigungs-Workflows.

### book Proprietäres Integrationsmodul

Eine makellose Sandbox, die exakt dieselben Clean Architecture-Grenzen nutzt, um Ihre einzigartige Branchenlogik aufzunehmen.

## Kryptographische Modulisolierung

Jedes Modul im Katalog ist streng isoliert. Das Notification-Modul teilt null Status mit dem User Management-Modul. Sie kommunizieren rein über asynchrone Events, was garantiert, dass ein katastrophaler Ausfall in einer Domain niemals auf eine andere übergreift.

<!-- Add a New Module in Seconds -->
```bash
# Scaffold a complete module with SCRIPE CLI
scripe new-module --name "ProjectManagement"

# This generates:
# ├── Backend
# │   ├── Domain/       → Entities, interfaces, domain events
# │   ├── Application/  → Commands, queries, validators
# │   └── Infrastructure/ → Repos, EF config, DI
# ├── Frontend
# │   ├── domain/       → Zod schemas, repository interfaces
# │   ├── data/         → API repos, mappers, DTOs
# │   └── presentation/ → Views, ViewModels, components
# └── Auto-registered in DI and module registry
```

---

## See Also

- [Plattform-Architektur](../../commercial-docs/11-platform)
- [Der Enterprise Technologie-Stack](../../commercial-docs/11-platform)



---

# Der Enterprise Technologie-Stack

Eine vollständig transparente Aufschlüsselung der genauen Frameworks, Bibliotheken und Open-Source-Pakete, die die SCRIPE-Core-Engine betreiben.

Wir erfinden das Rad nicht neu. SCRIPE fungiert als ultimativer architektonischer Klebstoff und integriert die absolut klassenbesten, praxiserprobten modernen Frameworks (.NET 9, Next.js 15, React 19) nahtlos in eine einzige, kohärente Enterprise-Vision.

## Die Backend-Architektur-Matrix

| Technologie | Version | Zweck | Warum gewählt |
| --- | --- | --- | --- |
| .NET | 10 (LTS) | Runtime & Framework | Enterprise-Grade, plattformübergreifend, hohe Leistung |
| ASP.NET Core | 10 | Web API Framework | Praxiserprobt, OpenAPI Support, Middleware Pipeline |
| EF Core | 10 | ORM & Datenzugriff | Multi-Provider Support, Migrationen, LINQ-Abfragen |
| AstraFlow mediator | 12+ | CQRS Mediator | Saubere Handler-Trennung, Pipeline Behaviors |
| FluentValidation | 11+ | Request-Validierung | Stark typisiert, testbare Validierungsregeln |
| SignalR | 10 | Echtzeit WebSockets | Auto-Reconnect, Hub-per-Feature, Group Management |
| Hangfire | 1.8+ | Verarbeitung von Background Jobs | Dashboard, Retry, geplante Jobs, Persistenz |
| Scriban | 5+ | Template Engine | Liquid-kompatibel, schnell, isolierte Ausführung (Sandboxed) |
| Serilog | 4+ | Strukturiertes Logging | Mehrere Sinks, Context Enrichment, Log-Level |
| Polly | 8+ | Resilience Patterns | Circuit Breaker, Retry, Timeout, Bulkhead |

## Die Frontend-Architektur-Matrix

| Technologie | Version | Zweck | Warum gewählt |
| --- | --- | --- | --- |
| Next.js | 16 (App Router) | React Framework | SSR, dateibasiertes Routing, Middleware, Streaming |
| React | 19 | UI-Bibliothek | Server Components, Concurrent Features, Hooks |
| TypeScript | 5.8+ | Typensicherheit | Fehlererkennung zur Kompilierzeit, bessere DX |
| TanStack Query | v5 | Server State Management | Auto-Caching, Background Refetch, Optimistic Updates |
| Zustand | 5+ | Client State Management | Minimaler Boilerplate, keine Provider, Persist Middleware |
| React Hook Form | 7+ | Formularmanagement | Unkontrollierte Komponenten, Zod-Integration |
| Zod | 3+ | Schema-Validierung | TypeScript-first, Domain Entity Schemata |
| Recharts | 2+ | Charts & Visualisierung | React-native, kompostierbar, responsiv |
| Framer Motion | 11+ | Animationen | Deklarativ, Gesten-Support, Layout-Animationen |

## DevOps & Deployment Infrastruktur

| Technologie | Zweck | Unterstützte Alternativen |
| --- | --- | --- |
| SQL Server | Primäre Datenbank | PostgreSQL, Oracle, SQLite |
| Redis | Verteiltes Caching | In-Memory Cache Fallback |
| Azure Blob Storage | Dateispeicherung | AWS S3, MinIO, Lokale Festplatte |
| Docker | Containerisierung | Direktes Deployment, IIS |
| Nginx / IIS | Reverse Proxy | Traefik, Caddy |
| GitHub Actions | CI/CD Pipeline | Azure DevOps, Jenkins |

## 



|  |  |  |
| --- | --- | --- |
|  |  |  |
|  |  |  |
|  |  |  |

## Striktes Dependency Locking

| Laufzeit | Mindestversion | Empfohlen |
| --- | --- | --- |
| .NET SDK | 10.0 | 10.0+ (aktuellste LTS) |
| Node.js | 20.x LTS | 22.x LTS |
| npm | 10+ | 10+ (gebündelt mit Node) |
| Docker | 24+ | Neueste stabile Version |
| SQL Server | 2019+ | 2022 |
| PostgreSQL | 14+ | 16+ |
| Oracle | 19c+ | 21c+ |
| Redis | 7+ | 7.2+ |

> [!TIP]
> Architektur-Hinweis: SCRIPE vermeidet bewusst hochaktuelle Alpha-Frameworks. Jede gewählte Technologie hat eine massive Enterprise-Unterstützung, die den Support für die nächsten 15 Jahre sicherstellt.

---

## See Also

- [Plattform-Architektur](../../commercial-docs/11-platform)
- [Infrastruktur- & Systemvoraussetzungen](../../commercial-docs/11-platform)



---

# Deployment-Architekturen

Drei Deployment-Topologien aus einer einzigen Codebasis: Monolith, Distributed Gateway und unabhängige Microservices.

SCRIPE wurde entwickelt, um das schwierigste Problem in verteilten Systemen zu lösen: die Entscheidung, wann aufgeteilt werden soll. Unsere Architektur unterstützt von Haus aus drei Deployment-Modi aus exakt derselben Codebasis, sodass Sie einfach beginnen und unendlich skalieren können, ohne die Kosten eines massiven Refactorings.

## Deployment-Matrix

| Aspekt | Monolith | API Gateway | Microservices |
| --- | --- | --- | --- |
| Komplexität | ★☆☆☆☆ | ★★★☆☆ | ★★★★★ |
| Teamgröße | 1-10 Entwickler | 10-30 Entwickler | 30+ Entwickler |
| Deployment-Zeit | < 5 Minuten | < 10 Minuten | CI/CD pro Service |
| Infra-Kosten | $50-200/Monat | $200-1000/Monat | $1000+/Monat |
| Skalierung | Vertikal | Horizontal auf Modulebene | Horizontal pro Service |
| DevOps-Fähigkeit | Grundlegend | Moderat | Fortgeschritten |
| Am besten für | MVP, kleine Teams | Wachsende Unternehmen | Enterprise-Skalierung |

## Der Modulare Monolith

Starten Sie schnell und reduzieren Sie anfänglichen operativen Overhead. Das gesamte SCRIPE-Ökosystem – einschließlich aller Module, der einheitlichen API und des React-Frontends – wird in einer hochoptimierten einzigen Deployment-Einheit kompiliert. Strikte Modulisolierung stellt sicher, dass die Codebasis auch innerhalb eines Monolithen makellos bleibt.

<!-- Monolith Deployment -->
```text
┌──────────────────────────────────────┐
│          Single Process              │
│                                      │
│  ┌──────────┐  ┌──────────┐         │
│  │ Identity │  │    HR    │  ...    │
│  └──────────┘  └──────────┘         │
│                                      │
│  ┌──────────────────────────────┐   │
│  │        Shared Core           │   │
│  │  Auth · Cache · Events      │   │
│  └──────────────────────────────┘   │
│                                      │
│  ┌──────────────────────────────┐   │
│  │    Single Database Server    │   │
│  └──────────────────────────────┘   │
└──────────────────────────────────────┘
```

## Verteiltes Gateway (Distributed Gateway)

Wenn Ihre Organisation skaliert, führt die Gateway-Topologie Ocelot oder YARP ein, um das Frontend von Backend-Diensten zu entkoppeln. Dies bietet zentralisierte SSL-Terminierung, einheitliches Rate Limiting und Request Routing, ohne die interne Modullogik zu ändern.

<!-- API Gateway Deployment -->
```text
┌──────────────────────────────────────────────┐
│              API Gateway (YARP)               │
│          Route /api/identity → svc1           │
│          Route /api/hr       → svc2           │
└────────┬──────────┬──────────┬───────────────┘
         │          │          │
    ┌────▼────┐ ┌───▼────┐ ┌──▼──────┐
    │Identity │ │   HR   │ │Inventory│
    │ Service │ │Service │ │ Service │
    └────┬────┘ └───┬────┘ └──┬──────┘
         │          │          │
    ┌────▼──────────▼──────────▼──────┐
    │      Shared Database Server     │
    └─────────────────────────────────┘
```

## Autonome Microservices

Wenn einzelne Module unterschiedliche Skalierungsprofile erfordern (z.B. das Messaging-Modul verarbeitet Millionen von Webhooks, während das HR-Modul wenig Traffic sieht), ermöglicht SCRIPE die Bereitstellung von Bounded Contexts als völlig autonome Microservices. Jeder Microservice verwaltet seine eigene Deployment-Pipeline und Datenbank.

<!-- Microservices Deployment -->
```text
┌──────────────────────────────────────────────────────┐
│              Load Balancer / API Gateway              │
└────────┬──────────┬──────────┬──────────┬───────────┘
         │          │          │          │
    ┌────▼────┐ ┌───▼────┐ ┌──▼──────┐ ┌▼────────┐
    │Identity │ │   HR   │ │Inventory│ │ Finance │
    │ Service │ │Service │ │ Service │ │ Service │
    └────┬────┘ └───┬────┘ └──┬──────┘ └┬────────┘
         │          │          │          │
    ┌────▼────┐ ┌───▼────┐ ┌──▼──────┐ ┌▼────────┐
    │  Own DB │ │ Own DB │ │ Own DB  │ │ Own DB  │
    └─────────┘ └────────┘ └─────────┘ └─────────┘
```

## Reibungslose Evolutionäre Architektur

Der Übergang zwischen Deployment-Modi ist fließend. Der Wechsel von einem Monolithen zu Microservices erfordert keine Logik-Umschreibungen – rekonfigurieren Sie einfach DI-Container, starten Sie einen Message Broker (RabbitMQ/Kafka) mit unseren vorgefertigten Abstraktionen und stellen Sie die Module in unabhängigen Docker-Containern bereit.

### Step 1: 1. Bounded Context-Erstellung

Definieren Sie strenge Grenzen mithilfe von Domain-Driven Design.

### Step 2: 2. Logische Isolierung

Etablieren Sie eine logische Trennung mithilfe von internen APIs und Schnittstellen.

### Step 3: 3. Asynchrone Entkopplung

Verlagern Sie die Kommunikation von In-Memory-Funktionsaufrufen zu asynchronen Event-Bussen.

### Step 4: 4. Physisches Deployment

Stellen Sie physische Container über Kubernetes oder ECS-Orchestratoren bereit.

> [!WARNING]
> Architektonische Garantie

---

## See Also

- [Plattform-Architektur](../../commercial-docs/11-platform)
- [Infrastruktur- & Systemvoraussetzungen](../../commercial-docs/11-platform)



---

# Infrastruktur- & Systemvoraussetzungen

Hardware-Basisprofile, erforderliche Software-Toolchains und exakte Netzwerkkonfigurationen, die benötigt werden, um SCRIPE in verschiedenen Deployment-Maßstäben zu hosten.

SCRIPE ist darauf ausgelegt, außerordentlich ressourceneffizient zu sein. Während es dynamisch skaliert, um massive Cloud-Cluster zu bedienen, kann es problemlos auf einem Standard-Entwickler-Laptop booten und die gesamte Test-Suite ausführen.

## Lokale Entwicklungs-Workstations

| Komponente | Minimum | Empfohlen |
| --- | --- | --- |
| CPU | 4-Core (Intel i5 / AMD Ryzen 5) | 8-Core (Intel i7+ / AMD Ryzen 7+) |
| RAM | 8 GB | 16 GB+ |
| Disk | 20 GB frei (SSD) | 50 GB frei (NVMe SSD) |
| OS | Windows 10/11, macOS 13+, Ubuntu 22.04+ | Windows 11, macOS 14+ |
| .NET SDK | 10.0+ | Neueste 10.x |
| Node.js | 20 LTS | 22 LTS |
| Docker | 24+ (optional) | Neueste stabile Version |
| IDE | VS Code + Extensions | Rider / VS 2022 + VS Code |

## Produktions-Monolith-Server

| Komponente | Minimum | Empfohlen (100+ User) |
| --- | --- | --- |
| CPU | 2 vCPUs | 4+ vCPUs |
| RAM | 4 GB | 8-16 GB |
| Disk | 40 GB SSD | 100 GB SSD |
| Datenbank | Selber Server (klein) | Dedizierter DB-Server |
| Netzwerk | 100 Mbps | 1 Gbps |
| OS | Windows Server 2022 / Ubuntu 22.04 | Gleich |
| SSL Zertifikat | Erforderlich (Let's Encrypt) | CA-signiertes Zertifikat |

## Globale Microservice-Topologien

| Komponente | Pro Service | Shared Services |
| --- | --- | --- |
| CPU pro Container | 1-2 vCPUs | N/A |
| RAM pro Container | 512 MB - 2 GB | N/A |
| Datenbank | Shared oder dediziert | Clustered (HA) |
| Redis | N/A | 2+ GB RAM, clustered |
| Load Balancer | N/A | Application LB (YARP / Nginx) |
| Container Orchestration | N/A | Docker Compose / Kubernetes |
| Monitoring | N/A | Prometheus + Grafana / Application Insights |

## Hardware-Baselines für Datenbanken

| Datenbank | Min RAM | Min Disk | Notizen |
| --- | --- | --- | --- |
| SQL Server 2022 | 4 GB | 50 GB | Express Edition kostenlos für < 10 GB Daten |
| PostgreSQL 16 | 2 GB | 30 GB | Open-Source, bestes Kosten-Leistungs-Verhältnis |
| Oracle 21c | 8 GB | 100 GB | Enterprise-Lizenzierung erforderlich |
| SQLite | N/A | 1 GB | Nur Dev/Test, dateibasiert |

## Netzwerktopologie & Ports

- Port 443 (HTTPS) — Erforderlich für alle Produktions-Deployments
- Port 80 (HTTP) — Umleitung (Redirect) nur auf HTTPS
- Port 5000/5001 — Kestrel Backend (hinter Reverse Proxy)
- Port 3000 — Next.js Frontend (hinter Reverse Proxy)
- Port 6379 — Redis (nur im internen Netzwerk)
- Port 1433/5432/1521 — Datenbank (nur im internen Netzwerk)
- WebSocket-Unterstützung — Erforderlich für SignalR Echtzeitfunktionen

> [!TIP]
> Tipp für die Cloud-Migration: SCRIPE ist vollständig Cloud-agnostisch. Stellen Sie auf AWS ECS, Azure App Services oder Google Kubernetes Engine (GKE) bereit, indem Sie unsere bereitgestellten Infrastructure-as-Code (IaC) Vorlagen verwenden.

---

## See Also

- [Deployment-Architekturen](../../commercial-docs/11-platform)
- [Der Enterprise Technologie-Stack](../../commercial-docs/11-platform)



---

# Enterprise Mandantenfähigkeit (Multi-Tenancy)

Mandantenfähigkeit (Multi-Tenancy) auf militärischem Niveau mit strikter Isolierung auf Zeilenebene, unendlicher hierarchischer Vererbung und massiven Konfigurationsüberschreibungen pro Mandant.

SCRIPE wurde für den B2B-Maßstab entwickelt. Es bietet eine echte, hierarchische Mandantenarchitektur, die es Ihnen ermöglicht, Fortune-500-Kunden vertrauensvoll innerhalb desselben globalen Deployments zu hosten und gleichzeitig absolute kryptographische Isolierung zu garantieren.

## Mathematisch nachweisbare Isolierung

Wir haben den riskanten 'Shared-Database, Soft-Delete'-Ansatz aufgegeben. SCRIPE implementiert strikte, auf Diskriminatoren basierende Mandantenfähigkeit auf Zeilenebene, die durch die Global Query Filters von Entity Framework physisch erzwungen wird. Entwickler können buchstäblich nicht die Daten eines anderen Mandanten abfragen, was die verheerendste Klasse von SaaS-Schwachstellen eliminiert.

<!-- Hierarchical Multi-Tenancy Model -->
```text
┌──────────────────────────────────────────────────┐
│               Root Tenant (Platform)             │
│                                                  │
│  ┌────────────────┐    ┌────────────────┐       │
│  │  Enterprise A  │    │  Enterprise B  │       │
│  │   (Parent)     │    │   (Parent)     │       │
│  │                │    │                │       │
│  │ ┌──────┐ ┌────┐│    │ ┌──────┐       │       │
│  │ │Dept 1│ │D. 2││    │ │Branch│       │       │
│  │ │(child)│ │    ││    │ │  1   │       │       │
│  │ └──────┘ └────┘│    │ └──────┘       │       │
│  └────────────────┘    └────────────────┘       │
└──────────────────────────────────────────────────┘
```

## Die Isolierungsgarantie

| Isolation Aspect | Implementation | Guarantee |
| --- | --- | --- |
| Data isolation | Row-level tenant filtering via global query filters | Zero cross-tenant data leakage |
| Storage isolation | Tenant-scoped file paths and blob containers | Files inaccessible across tenants |
| Cache isolation | Tenant-prefixed cache keys | Cache entries never cross tenants |
| Session isolation | JWT claims include TenantId | API requests scoped to tenant |
| Audit isolation | All audit entries tagged with TenantId | Tenant-specific audit trails |
| Menu isolation | Per-tenant menu overrides via MenuOverrideResolver | Unique navigation per tenant |

## Autonome Mandanten-Überschreibungen

Mandantenfähigkeit geht weit über Datentrennung hinaus. Jeder Mandant im System agiert als autonome virtuelle Anwendung. Sie können Sprachstandards, Feature-Flags, UI-Themes und Webhook-Abonnements unabhängig definieren, ohne den globalen Cluster zu beeinflussen.

### globe White-Label Deep Branding

Mandanten können benutzerdefinierte CSS-Variablen, Marken-Assets und benutzerdefinierte E-Mail-Domains transparent injizieren.

### shield Mandantenspezifische Kryptographie

Lassen Sie Mandanten ihre eigenen Passwortkomplexitäten, JWT-Lebensdauern und MFA-Anforderungen diktieren.

### zap Dynamische Feature-Toggles

Aktivieren oder deaktivieren Sie spezifische Plattformmodule granular und strikt auf Mandantenebene.

### key Editionsbasierte Planverwaltung

Weisen Sie Mandanten über das Berechtigungsmodul Editionen (Plänen) zu, mit mandantenspezifischen Funktions-Überschreibungen, Abonnement-Lebenszyklusverwaltung und automatischer Kontingentdurchsetzung.

## Reibungsloses White-Labeling

Liefern Sie ein erstklassiges, maßgeschneidertes Erlebnis. Unsere Architektur ermöglicht es, dass sich jede Route, jede E-Mail-Vorlage und jede React-Komponente nahtlos an die spezifischen Branding-Anforderungen des aktuell authentifizierten Mandanten anpasst.

- Custom logo and branding per tenant
- Custom color schemes and themes
- Custom domain mapping (tenant-specific URLs)
- Tenant-specific email templates and branding
- Custom login page branding
- Tenant-specific notification templates

## Hierarchische Kontrollebene (Control Plane)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/tenants` | [List all tenants] | Required | `Tenants.View` |
| `POST` | `/api/tenants` | [Create new tenant] | Required | `Tenants.Create` |
| `PUT` | `/api/tenants/{id}` | [Update tenant settings] | Required | `Tenants.Update` |
| `POST` | `/api/tenants/{id}/activate` | [Activate tenant] | Required | `Tenants.Update` |
| `POST` | `/api/tenants/{id}/deactivate` | [Deactivate tenant] | Required | `Tenants.Update` |

## Benutzerdefinierte Domain-Verwaltung

Jeder Mandant erhält bei der Erstellung automatisch eine gebrandete Subdomain (z.B. acme.yourplatform.com) und kann unbegrenzt benutzerdefinierte Domains (z.B. app.acme.com) mit vollständiger DNS-Eigentumsverifizierung hinzufügen. Das gesamte Domain-System wird rein konfigurationsgesteuert — die Änderung der Plattform-Domain, des CNAME-Ziels und des Verifizierungspräfixes erfordert keine Code-Änderungen.

### globe Automatisch generierte Subdomains

Jeder Mandant erhält sofort eine gebrandete Subdomain ({code}.{PlatformDomain}) bei der Erstellung — immer verifiziert, immer aktiv, kein manuelles Setup erforderlich.

### link Benutzerdefiniertes Domain-Mapping

Mandanten können ihre eigenen Domains mitbringen (z.B. app.acme.com) für ein vollständiges White-Label-Erlebnis. Benutzerdefinierte Domains werden über API oder das Admin-Panel hinzugefügt.

### shield DNS-Eigentumsverifizierung

Kryptografische Domain-Eigentumsverifizierung über CNAME- und TXT-DNS-Einträge. Manipulationssichere Verifizierungstokens stellen sicher, dass keine Domain gekapert werden kann.

### settings Zero-Code-Konfiguration

Das gesamte Domain-System wird über appsettings.json gesteuert — Plattform-Domain, CNAME-Ziel, Verifizierungspräfix und Token-Format. Keine Neukompilierung erforderlich.

### zap Primäre Domain-Auswahl

Administratoren können jede verifizierte Domain als primär festlegen. Die primäre Domain wird für kanonische URLs, E-Mail-Branding und OAuth-Redirect-Auflösung verwendet.

### key Sofortiges Plattform-Rebranding

Benennen Sie die gesamte Plattform um, indem Sie 4 Konfigurationswerte ändern. Alle bestehenden Mandanten, DNS-Anweisungen und Verifizierungstokens passen sich automatisch an.

### Enterprise White-Label Domain-Architektur

Das benutzerdefinierte Domain-System ermöglicht echtes B2B-White-Labeling, bei dem Ihre Plattform-Kunden Ihr SaaS-Produkt unter ihrer eigenen Markendomain präsentieren. Das Admin-Panel bietet geführte DNS-Setup-Anweisungen mit Kopieren-in-die-Zwischenablage-Aktionen, und der Verifizierungsablauf ist Self-Service — keine Support-Tickets erforderlich.

**Custom Domain Setup**

```mermaid
graph TD
    add["Tenant Admin adds custom domain"]
    verify(["DNS Verification (CNAME + TXT)"])
    active(["Domain Active & Verified ✓"])
    primary(["Set as Primary Domain"])
    add --> verify
    verify --> active
    active --> primary
```

### Domain-Verwaltungs-API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/domains` | [List all tenant domains with DNS config metadata] | Required | `Tenants.View` |
| `POST` | `/api/v1/tenants/{id}/domains` | [Add custom domain with auto verification token] | Required | `Tenants.Update` |
| `POST` | `/api/v1/tenants/{id}/domains/{domainId}/verify` | [Trigger DNS verification check] | Required | `Tenants.Update` |
| `PUT` | `/api/v1/tenants/{id}/domains/{domainId}/set-primary` | [Set domain as primary for the tenant] | Required | `Tenants.Update` |
| `DELETE` | `/api/v1/tenants/{id}/domains/{domainId}` | [Remove custom domain (auto domains protected)] | Required | `Tenants.Update` |

> [!TIP]
> B2B-SaaS-Superkraft: Ihre Unternehmenskunden können ihre eigenen benutzerdefinierten Domains mitbringen, sie als primär festlegen und Ihre Plattform ihren Endnutzern unter ihrer eigenen Unternehmensmarke präsentieren — alles Self-Service über das Admin-Panel.

---

## See Also

- [Granulare Zugriffskontrolle](../../commercial-docs/12-enterprise)
- [Audit- & Compliance-Engine](../../commercial-docs/12-enterprise)



---

# Granulare Zugriffskontrolle

Eine mathematisch rigorose, hierarchisch fokussierte Engine zur rollenbasierten Zugriffskontrolle (RBAC), die speziell für massive mandantenfähige B2B-Anwendungen entwickelt wurde.

In einer B2B-SaaS-Umgebung reichen 'Admin' und 'User' völlig aus. SCRIPE bietet eine tief granulare, inhärent mandantenfähige Rollen- und Berechtigungs-Engine, die es Ihren Enterprise-Kunden ermöglicht, den Systemzugriff explizit auf ihre komplexen Unternehmenshierarchien abzubilden.

## Fähigkeitsbasierte Autorisierung (Capability-Based)

Anstatt feste Rollenüberprüfungen durchzuführen (`if (user.Role == 'Admin')`), prüft SCRIPE auf granulare Fähigkeiten (`[HasPermission(Permissions.Invoices.Delete)]`). Dies entkoppelt Ihre Geschäftsautorisierungslogik grundlegend von der sich ständig ändernden Natur von Berufsbezeichnungen.

**RBAC Authorization Flow**

```mermaid
graph TD
    req["API Request with JWT"]
    extract(["Extract User Permissions from Token"])
    check(["Check Required Permission"])
    field{{"Apply Field-Level Restrictions"}}
    allow(["Request Authorized ✓"])
    deny["403 Forbidden ✗"]
    req --> extract
    extract --> check
    check -->|"Has permission"| field
    check -->|"No permission"| deny
    field --> allow
```

## Logische Berechtigungsgruppierung

| Category | Permissions | Description |
| --- | --- | --- |
| Users | View, Create, Update, Delete, Export | User account management |
| Roles | View, Create, Update, Delete | Role definition and assignment |
| Tenants | View, Create, Update, Deactivate | Tenant lifecycle management |
| Audit | View, Export, Delete | Audit trail access |
| Settings | View, Update | System configuration |
| HR | View, Create, Update, Delete, Export | Human resources module |
| User Groups | View, Create, Update, Delete | Group-based role and restriction batch assignment |
| Custom | Dynamically registered per module | Module-specific permissions |

## Unveränderliche Systemrollen (Immutable)

Standard-Systemrollen (z. B. 'Tenant_Admin') sind physisch gesperrt und können von Endbenutzern nicht gelöscht oder verheerend falsch konfiguriert werden, was die Kernstabilität der Plattform sicherstellt.

<!-- Field-Level Restriction Example -->
```json
{
  "role": "HR Manager",
  "restrictedFields": {
    "Employee": ["salary", "ssn", "bankAccount"],
    "User": ["passwordHash", "securityStamp"]
  },
  "effect": "Fields are automatically removed from API responses"
}
```

## Enterprise-Zugriffskontrollfunktionen

### shield Bereichsbeschränkte Vererbung (Scope-Restricted)

Verhindern Sie Privilegienerweiterungen, indem mathematisch sichergestellt wird, dass Benutzer keine Berechtigungen erteilen können, die sie nicht besitzen.

### users Reibungsloses Klonen von Rollen

Administratoren können komplexe Berechtigungsmatrizen sofort klonen, um schnell neue Abteilungsrollen zu erstellen.

### building Mandantenisolierte Rollen

Rollenkonfigurationen gehören ausschließlich dem Mandanten (Tenant). Ein 'Manager' bei Mandant A hat völlig andere Grenzen als ein 'Manager' bei Mandant B.

### zap Runtime-Berechtigungsentdeckung

Module registrieren ihre verfügbaren Berechtigungen dynamisch beim Booten der Anwendung, wodurch keine Hardcodierung erforderlich ist.

---

## See Also

- [Enterprise Mandantenfähigkeit (Multi-Tenancy)](../../commercial-docs/12-enterprise)
- [Authentifizierung & Sicherheit](../../commercial-docs/13-security)



---

# Audit- & Compliance-Engine

Eine Audit-Pipeline auf forensischem Niveau, die HTTP-Anfragen, Entitäts-Snapshots und Sicherheitsoperationen ohne Datenverlust erfasst.

Data Governance ist nicht verhandelbar. SCRIPE verfügt über ein im Hintergrund laufendes, militärisch sicheres Audit-Log-System, das jede Mutation, jeden Authentifizierungsversuch und jeden kritischen Lesezugriff im gesamten Monolithen erfasst, ohne die API-Leistung zu beeinträchtigen.

## Asynchrone Erfassungs-Pipeline

Basierend auf dem Interceptor-Constraint-Modell von Entity Framework Core erstellt die Audit-Pipeline einen zeitlichen Snapshot Ihrer Entitäten vor und nach der Mutation. Änderungen werden in JSON serialisiert und unveränderlich gespeichert.

**4-Source Audit Pipeline**

```mermaid
graph TD
    s1(["Source 1: API Request Logging"])
    s2(["Source 2: Entity Change Tracking"])
    s3{{"Source 3: Security Event Capture"}}
    s4(["Source 4: Business Operation Audit"])
    agg["Audit Aggregation Service"]
    store["Persistent Storage"]
    rt(["Real-Time SignalR Stream"])
    s1 --> agg
    s2 --> agg
    s3 --> agg
    s4 --> agg
    agg --> store
    agg --> rt
```

## Vier Säulen der Erfassung

| Source | What's Captured | Example |
| --- | --- | --- |
| API Requests | Method, URL, status code, IP, user agent, duration | POST /api/users → 201 (45ms) |
| Entity Changes | Before/after values for every field change | Employee.Salary: 5000 → 6000 |
| Security Events | Login, logout, failed auth, password changes, 2FA | Login success from 192.168.1.1 |
| Business Ops | Custom audit entries from domain operations | Invoice #1234 approved by Manager |

## Gebaut für Compliance

SCRIPE bietet einen schlüsselfertigen Weg zur Einhaltung von ISO 27001, SOC 2, HIPAA und DSGVO. Mit unveränderlicher Ereigniserfassung, garantierter Zuordnung und strikter Isolierung können Prüfer die Integrität der Daten Ihres Mandanten (Tenant) sofort verifizieren.

| Framework | Requirement | SCRIPE Coverage |
| --- | --- | --- |
| SOX | Financial audit trail | Complete entity change tracking with before/after values |
| GDPR | Data access logging | All data access logged with user context |
| SOC 2 | Security monitoring | Security events captured and streamed in real-time |
| ISO 27001 | Access control audit | Full RBAC audit with permission changes tracked |
| HIPAA | PHI access tracking | Field-level audit with role-based restrictions |
| PCI-DSS | Transaction logging | All financial operations logged with timestamps |

## Echtzeit-Observability

Beobachten Sie Ihr System mit transparenter Observability. Webhook-Integration und SignalR-Streams liefern sofortige forensische Einblicke, sodass Ihre DevSecOps-Teams proaktiv statt reaktiv handeln können.

### zap Live-SignalR-Stream

Beobachten Sie administrative und sicherheitsrelevante Ereignisse in Echtzeit über geschützte WebSockets auf der gesamten Plattform.

### bar-chart Visuelles Dashboard

Analysieren Sie Gigabytes an Audit-Daten in Echtzeit mit unseren hochleistungsfähigen Vue/Next.js-Reporting-Dashboards.

### shield Echtzeit-Warnungen

Automatisieren Sie Sicherheitswarnungen über Webhooks oder Slack, wenn bestimmte hochprivilegierte Audit-Grenzwerte überschritten werden.

### database Adaptive Aufbewahrung (Retention)

Konfigurieren Sie Cold-Storage-Richtlinien, die Audit-Protokolle basierend auf Ihren spezifischen zeitlichen Compliance-Grenzen automatisch archivieren oder löschen.

## Forensischer Export & SIEM

Exportieren Sie massive Audit-Datensätze direkt in verschlüsselte CSV- oder Excel-Formate, oder streamen Sie diese sicher in Ihre bestehenden SIEM-Lösungen wie Splunk oder Datadog.

---

## See Also

- [Zero-Trust-Sicherheitshaltung](../../commercial-docs/13-security)
- [Enterprise Mandantenfähigkeit (Multi-Tenancy)](../../commercial-docs/12-enterprise)



---

# Enterprise Benutzergruppen (User Groups)

Verwalten Sie mühelos Tausende von Administratoren mit hierarchischen Benutzergruppen, additiver Sicherheitszusammenführung und massiven kaskadierenden Operationen.

Individuelle Berechtigungen einer Flotte von 5.000 Unternehmensbenutzern zuzuweisen, ist ein operativer Albtraum. SCRIPE löst dies mit Enterprise User Groups. Definieren Sie eine organisatorische Gruppe einmal – weisen Sie ihre aktiven Rollen zu, sperren Sie ihre spezifischen Feldeinschränkungen und fügen Sie Benutzer hinzu. Sie erben bei ihrem nächsten Login sofort eine unzerbrechliche, mathematisch kompilierte Sicherheitsmatrix.

## Sofortiges Flotten-Provisioning

Skalieren Sie Ihre Belegschaft, ohne Ihren IT-Overhead zu skalieren. Erstellen Sie eine Gruppe 'Finance Officers' mit Lese-/Schreibzugriff auf die Ledger, binden Sie 50 neue Mitarbeiter in einer einzigen Bulk-Operation an und garantieren Sie vollständig deren identische Sicherheitslage.

**User Group Assignment Flow**

```mermaid
graph TD
    group(["User Group (e.g. Finance Team)"])
    roles(["Assigned Roles (Auditor, Accountant)"])
    restrictions{{"Restrictions (Hide Salary, SSN)"}}
    admin1["Admin A"]
    admin2["Admin B"]
    roles --> group
    restrictions --> group
    group -->|"Gains all roles & restrictions instantly"| admin1
    group -->|"Gains all roles & restrictions instantly"| admin2
```

## Zusammengesetztes Maskieren auf Feldebene

Sicherheit ist streng additiv und 'Deny' (Verweigern) gewinnt immer. Wenn ein Manager direkten Zugriff auf Mitarbeiterprofile hat, aber vorübergehend in die Gruppe 'Externe Prüfer' versetzt wird, die das Anzeigen von Sozialversicherungsnummern einschränkt, macht die resultierende API-Payload die SSN-Felder nahtlos null. Das Frontend wird perfekt ohne Absturz gerendert, und die Daten verlassen niemals den Server.

| Scenario | Restriction A | Restriction B | Result |
| --- | --- | --- | --- |
| Single Group | Hide [Salary] | None | Salary hidden |
| Multiple Groups | Group 1: Hide [Salary] | Group 2: Hide [SSN] | Salary AND SSN hidden |
| Direct Role + Group | Role: Hide [Email] | Group: Hide [Phone] | Email AND Phone hidden |

## Massive Kaskadierende Operationen

Wenn eine ganze Abteilung abgewickelt oder kompromittiert wird, haben Administratoren keine Zeit, Benutzer mühsam einzeln zu deaktivieren. SCRIPE User Groups unterstützen sofortige, kaskadierende Bulk-Operationen, die Statusänderungen aggressiv auf die zugehörigen Administratoren übertragen.

### trash Kaskadierende Soft-Deletions

Eliminieren Sie eine Benutzergruppe und führen Sie optional sofort einen Soft-Delete für jeden einzelnen Administrator durch, der ausschließlich auf diese Gruppe angewiesen ist.

### power Kaskadierende Sicherheits-Lockdowns

Schalten Sie den Status einer Benutzergruppe auf 'Inaktiv' und lähmen Sie optional die Anmeldefähigkeiten aller zugehörigen Mitglieder in Millisekunden.

### shield Immunität für geschützte Konten

Massive Bulk-Operationen sind gefährlich. Unsere Architektur immunisiert nativ 'geschützte' Root-Administratoren. Selbst wenn ein kaskadierendes Löschen den gesamten Mandanten trifft, bleibt der ursprüngliche Systembesitzer völlig unangetastet.

### users Architektonische Sicherheitsnetze

SCRIPE verhindert, dass Sie Administratoren völlig verwaist zurücklassen. Wenn eine Gruppe gelöscht wird, werden Benutzer sicher aufgefangen und ihnen eine unveränderliche Rolle 'System_default' zugewiesen, um sicherzustellen, dass sie sich weiterhin authentifizieren können, aber null destruktive Fähigkeiten besitzen.

## Enterprise ROI & Skalierung Freigeschaltet

Hören Sie auf, teure Engineering-Zyklen für den Bau benutzerdefinierter Provisioning-Pipelines zu verschwenden. Die Implementierung von SCRIPEs nativen User Groups spart Monate an architektonischen Schulden. Erleben Sie, wie der Übergang von einer flachen 1:1-Rollenzuweisung die Sicherheitslage drastisch verbessert und die operative IT-Belastung um über 90 % senkt.

| [Legacy 1:1 Provisioning] | [SCRIPE Group Provisioning] |
| --- | --- |
| ❌ 1:1 Role assignments (O(N) complexity) | ✅ O(1) Role assignments via Group inheritance |
| ❌ Manual audits of 500+ individual staff profiles | ✅ Audit a single group to secure 500+ staff members instantly |
| ❌ No atomic way to instantly suspend a compromised department | ✅ One-click cascading suspension of entire organizational units |
| ❌ Custom scripts needed to determine effective overlapping permissions | ✅ Native zero-latency Additive Union calculation at login |

## Gebaut für organisatorische Governance

### activity Granulares Audit-Trailing

Jede Änderung – Mitglieder hinzufügen, Rollenschemata ändern, Einschränkungen anpassen – generiert unveränderliche, hochdetaillierte Ereignisprotokolle, die sofort via SignalR gesendet werden.

### zap Zero-Latency Evaluierung

Gruppen, Rollen und Einschränkungen werden vorkompiliert und direkt in den JWT-Payload abgeflacht, was zu null Datenbankabfragen während Laufzeit-API-Autorisierungsprüfungen führt.

### lock Absolute Mandantenisolierung

Benutzergruppen sind streng an die ID des auflösenden Mandanten gebunden. Modulübergreifende Gruppenverschmutzung ist unter den Global Query Filters von EF Core architektonisch unmöglich.

### refresh-cw Destruktive Synchronisation (Nuke-and-Pave)

Massive UI-Payload-Updates (wie das Ändern von 50 Rollen) werden mit einem gehärteten Nuke-and-Pave-Algorithmus behandelt, der den Status streng validiert, bevor er committet.

---

## See Also

- [Granulare Zugriffskontrolle](../../commercial-docs/12-enterprise)
- [Enterprise Mandantenfähigkeit (Multi-Tenancy)](../../commercial-docs/12-enterprise)



---

# Echtzeit-Reaktivität

Modernste WebSockets-Integration, die Live-Dashboards im Sub-Sekunden-Bereich, systemweites Broadcasting und kollaboratives Presence-Tracking ermöglicht.

Moderne Unternehmensanwendungen müssen lebendig sein. SCRIPE integriert out-of-the-box eine hochoptimierte, verteilte SignalR WebSocket-Backplane und liefert Echtzeit-, bidirektionale Kommunikation an Millionen gleichzeitiger Clients.

## Verteilte WebSocket Backplane

Sie betreiben mehrere API-Nodes? Kein Problem. Unsere vorkonfigurierte Redis-Backplane synchronisiert WebSocket-Nachrichten transparent über Ihren gesamten Kubernetes-Cluster und stellt sicher, dass ein mit Node A verbundener Benutzer eine von Node B generierte Nachricht erhält.

<!-- SignalR Real-Time Architecture -->
```text
┌──────────────────────────────────────────────────────┐
│                  SignalR Hub Layer                    │
│                                                      │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐      │
│  │Notification│ │   Audit    │ │  Dashboard │      │
│  │    Hub     │ │    Hub     │ │    Hub     │      │
│  └─────┬──────┘ └─────┬──────┘ └─────┬──────┘      │
│        │              │              │               │
│        └──────────────┼──────────────┘               │
│                       │                              │
│  ┌────────────────────▼──────────────────────┐      │
│  │       Tenant-Scoped Group Management      │      │
│  │  Users auto-join tenant group on connect  │      │
│  └───────────────────────────────────────────┘      │
└──────────────────────────────────────────────────────┘
           │              │              │
     ┌─────▼─────┐ ┌─────▼─────┐ ┌─────▼─────┐
     │  Browser  │ │  Mobile   │ │  Desktop  │
     │  Client   │ │  Client   │ │  Client   │
     └───────────┘ └───────────┘ └───────────┘
```

## Verzögerungsfreie globale Benachrichtigungen

Der einheitliche Benachrichtigungs-Hub der Plattform kann transaktionale Alarme, Genehmigungsanfragen und Systemwarnungen sofort direkt in die React-UI pushen, ohne dass der Server gepollt wird, was die Datenbanklast und den Batterieverbrauch auf mobilen Clients drastisch reduziert.

| Feature | Description |
| --- | --- |
| Push notifications | Instant delivery via WebSocket — no polling required |
| Tenant isolation | Users only receive notifications for their tenant |
| Mark read/unread | Individual or bulk mark operations |
| Notification bell UI | Real-time count badge with dropdown |
| Offline queue | Missed notifications delivered on reconnect |
| Type-based channels | Subscribe to specific notification categories |

## Live-Dashboards im Sub-Sekunden-Bereich

Zwingen Sie Ihre Benutzer nicht länger, die Seite zu aktualisieren. Operative Dashboards werden in exakt der Millisekunde neu gerendert, in der sich zugrunde liegende Datenbankmetriken ändern, was einen massiven Wettbewerbsvorteil für Dispatch-, Trading- und Monitoring-Anwendungen bietet.

### bar-chart Dynamisches Telemetrie-Rendering

Diagrammdatenpunkte animieren sich in dem Moment auf dem Bildschirm, in dem ein Backend-Ereignis veröffentlicht wird.

### zap Echtzeit forensisches Streaming

Streamen Sie kritische Sicherheits- und Audit-Protokolle direkt an Administrator-Dashboards, während sie global auftreten.

### users User Presence & Sperrung

Geben Sie visuell an, wenn ein Kollege eine bestimmte Entität aktiv bearbeitet, um logische Überschreibungen zu verhindern.

### shield Sofortiges Threat-Broadcasting

Senden Sie kritische Änderungen des Sicherheitsprotokolls, die sofortige Reauthentifizierungen der Clients erzwingen.

## Redis-gestützte globale Skalierung

| Feature | Single Server | Redis Backplane | Azure SignalR |
| --- | --- | --- | --- |
| Concurrent connections | ~5,000 | ~50,000+ | ~100,000+ |
| Multi-server support | No | Yes | Yes |
| Sticky sessions needed | No | No | No |
| Infrastructure cost | Included | Redis server | Pay-per-unit |
| Best for | Small teams | Growing orgs | Enterprise scale |

---

## See Also

- [Audit- & Compliance-Engine](../../commercial-docs/12-enterprise)
- [Globale Enterprise i18n](../../commercial-docs/12-enterprise)



---

# Globale Enterprise i18n

Kompromisslose globale Reichweite mit tief integriertem Support für 7 Sprachen und makellosem Right-to-Left (RTL) Matrix-Rendering.

Globale Enterprise-Software muss die Sprache ihrer Benutzer sprechen. SCRIPE liefert eine beispiellose Internationalisierungsinfrastruktur, die nicht nur Text-Strings austauscht – sie formt die gesamte Anwendungsarchitektur grundlegend um, um eine echte semantische Lokalisierung zu unterstützen.

## Sofortige globale Reichweite

| Language | Code | Direction | Font | Status |
| --- | --- | --- | --- | --- |
| English | en | LTR | Inter / System | Production |
| Arabic | ar | RTL | Noto Sans Arabic | Production |
| French | fr | LTR | Inter / System | Supported |
| German | de | LTR | Inter / System | Supported |
| Spanish | es | LTR | Inter / System | Supported |
| Chinese | zh | LTR | Noto Sans SC | Supported |
| Japanese | ja | LTR | Noto Sans JP | Supported |

## Makellose RTL-Architektur-Matrix

Wir spiegeln nicht einfach nur das CSS. Arabische und hebräische Schnittstellen sind strukturell neu aufgebaut. Unser atomares Designsystem kehrt Ränder (Margins), Abstände (Paddings), Vektor-Icons und Layout-Hierarchien intelligent um, um ein wirklich natives RTL-Erlebnis zu bieten, das Benutzer begeistert.

| Der SCRIPE-Standard | Die hackigen Fixes der Konkurrenz |
| --- | --- |
| ✅ Full RTL layout system built from day 1 | ❌ RTL added as CSS overrides after launch |
| ✅ CSS logical properties (margin-inline-start) | ❌ Physical properties (margin-left) cause bugs |
| ✅ Auto-flipping icons and navigation | ❌ Icons and navigation break in RTL |
| ✅ RTL-aware form layouts and validation | ❌ Form layouts misaligned in RTL mode |
| ✅ Bilingual data tables with proper alignment | ❌ Tables render incorrectly for Arabic text |
| ✅ Dynamic font loading per language | ❌ Single font for all languages |

## Dynamisches zweisprachiges Rendering

Bauen Sie keine zwei separaten Anwendungen. Die zweisprachige Rendering-Engine von SCRIPE tauscht komplexe UI-Layouts, Typografiesysteme und Datenformatierungen basierend auf dem aktiven Locale-Status des authentifizierten Benutzers sofort aus.

<!-- Bilingual Entity Pattern -->
```csharp
public class Department : AuditableEntity
{
    public string NameEn { get; set; }   // "Human Resources"
    public string NameAr { get; set; }   // "الموارد البشرية"
    
    // Auto-resolve based on current language context
    public string GetLocalizedName(string lang) =>
        lang == "ar" ? NameAr : NameEn;
}
```

## Tiefgreifende Backend-Lokalisierung

Die Lokalisierungs-Engine dringt tief ins Backend ein. Ausnahme-Meldungen, Validierungsfehler und Audit-Logs werden über spezialisierte .NET String Localizer dynamisch übersetzt, bevor sie jemals die API-Oberfläche erreichen.

### globe Kontextbewusste Vorlagen

E-Mails und PDF-Exporte werden automatisch in der spezifischen Sprache und dem direktionalen Layout des Ziel-Empfängers gerendert.

### zap Live-Übersetzungsvorschauen

Entwickler können sowohl LTR- als auch RTL-Layouts während der lokalen Entwicklung mithilfe von Hot-Module Replacement sofort nebeneinander visualisieren.

## Latenzfreie UI-Übersetzungen

Das Next.js-Frontend nutzt einen hochoptimierten, kontextgesteuerten Übersetzungs-Provider. Er lädt hochgradig partitionierte JSON-Wörterbücher dynamisch und gewährleistet so latenzfreie Sprachwechsel ohne massive Einbußen bei der Bundle-Größe.

<!-- Frontend Language Context Usage -->
```typescript
// Any component can access localization
const { t, language, direction, setLanguage } = Language();

return (
  <div dir={direction}>
    <h1>{t('dashboard.title')}</h1>
    <p>{t('dashboard.welcome', { name: user.name })}</p>
    <button onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}>
      {language === 'ar' ? 'English' : 'العربية'}
    </button>
  </div>
);
```

---

## See Also

- [Echtzeit-Reaktivität](../../commercial-docs/12-enterprise)
- [Dynamisches Nachrichten-Templating](../../commercial-docs/12-enterprise)



---

# Dynamisches Nachrichten-Templating

Turing-vollständige, durch Scriban angetriebene dynamische Template-Engine für lokalisierte E-Mails, SMS, Benachrichtigungen und PDF-Dokumentengenerierung.

Kundenkommunikation muss dynamisch, tief personalisiert und sofort einsetzbar sein. SCRIPE entkoppelt Kommunikations-Markup von der zugrunde liegenden Anwendungslogik mithilfe einer hochsicheren, Sandbox-Template-Engine.

## Turing-vollständiges Templating

Warum Code neu kompilieren, um eine E-Mail-Betreffzeile zu ändern? SCRIPE nutzt Scriban – eine blitzschnelle, Liquid-kompatible Templating-Sprache. Sie wertet if/else-Logik, String-Manipulationen und Daten-Loops sicher direkt im Inhalt aus und führt sie in unter einer Millisekunde aus.

<!-- Scriban Template Syntax -->
```html
<!-- Welcome Email Template -->
<h1>Welcome {{ user.display_name }}!</h1>
<p>Your account has been activated for <strong>{{ tenant.name }}</strong>.</p>

{{ if user.role == "admin" }}
  <p>As an administrator, you have full access to the dashboard.</p>
{{ else }}
  <p>Your role: {{ user.role | string.capitalize }}</p>
{{ end }}

<p>Login at: <a href="{{ login_url }}">{{ login_url }}</a></p>
```

## Vorkonfigurierte Systemvorlagen

| Template | Trigger | Variables Available |
| --- | --- | --- |
| Welcome Email | User registration | user.*, tenant.*, login_url |
| Password Reset | Reset request | user.*, reset_url, expiry_hours |
| Email Verification | Email confirmation | user.*, verification_url |
| Role Assignment | Role change | user.*, role.*, assigned_by |
| Account Locked | Failed login threshold | user.*, unlock_time, reason |
| Tenant Invitation | New tenant member | user.*, tenant.*, invite_url |

## Intelligentes kontextuelles Rendering

Jede Vorlage versteht nativ den Kontext des Benutzers. Senden Sie exakt denselben Transaktions-Payload, und die Engine wertet das bevorzugte Locale des Empfängers aus, um sofort wunderschön formatierte RTL (Arabisch) oder LTR (Englisch) Kommunikation zu generieren.

<!-- Bilingual Template Entity -->
```csharp
public class MessageTemplate : AuditableEntity
{
    public string Key { get; set; }          // "welcome-email"
    public string SubjectEn { get; set; }    // "Welcome to {tenant}"
    public string SubjectAr { get; set; }    // "مرحبا بك في {tenant}"
    public string BodyEn { get; set; }       // English Scriban template
    public string BodyAr { get; set; }       // Arabic Scriban template
    public string Category { get; set; }     // "Authentication"
    public bool IsActive { get; set; }       // Enable/disable
}
```

## Live-Sandbox-Umgebung

Entwickler und Product Owner können das Vorlagendesign über die integrierte Live-Vorschau-Oberfläche sofort iterieren. Injizieren Sie Mock-JSON-Payloads, um komplexe Logik-Schleifen und Fehlerbehandlung zu testen, ohne jemals Code bereitzustellen.

### globe Echtzeit-Payload-Injektion

Visualisieren Sie exakte gerenderte Ausgaben, indem Sie der Sandbox dynamische Datenobjekte zuführen.

### zap Sicheres Model Binding

Nur explizit erlaubte ViewModels können von der Vorlage aufgerufen werden, was die Datensicherheit garantiert.

## Zentraler Vorlagen-Hub

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/templates` | [List all templates] | Required | `Templates.View` |
| `GET` | `/api/templates/{key}` | [Get template by key] | Required | `Templates.View` |
| `PUT` | `/api/templates/{id}` | [Update template content] | Required | `Templates.Update` |
| `POST` | `/api/templates/preview` | [Preview rendered output] | Required | `Templates.View` |
| `POST` | `/api/templates/reset/{key}` | [Reset to default] | Required | `Templates.Update` |

---

## See Also

- [Globale Enterprise i18n](../../commercial-docs/12-enterprise)
- [Resiliente E-Mail-Infrastruktur](../../commercial-docs/16-integration)



---

# Login-Seiten-Customizer

Verwandeln Sie Ihr Login-Erlebnis mit einem Zero-Code Visual Studio — 22 Premium-Layouts, WCAG-AA-Barrierefreiheitssuite, Echtzeit-Vorschau und Enterprise-Grade-Sicherheitsworkflows.

Erste Eindrücke definieren Vertrauen. Das Login Customizer Studio von SCRIPE befähigt Mandanten-Administratoren, beeindruckende, markengerechte und vollständig barrierefreie Login-Erlebnisse durch einen intuitiven visuellen Editor zu gestalten — keine Entwickler erforderlich. Mit 22 produktionsreifen Layouts, einer umfassenden WCAG-AA-Barrierefreiheitssuite, Echtzeit-Sandboxed-Vorschau und einem sicheren Entwurf-Veröffentlichungs-Workflow kann Ihre Organisation pixelgenaue Markenkonsistenz und inklusives Design über jeden Mandanten hinweg aufrechterhalten.

## Vollständige Markenidentitätskontrolle

Übernehmen Sie die vollständige Kontrolle über die visuelle Identität Ihrer Login-Seite. Laden Sie Firmenlogos hoch, konfigurieren Sie Farbsysteme mit Live-Vorschau, wählen Sie aus Premium Google Fonts und wenden Sie anspruchsvolle Hintergrundbehandlungen mit Verläufen, hochgeladenen Bildern und Overlay-Effekten an. Jede Änderung wird sofort in der Sandbox-Vorschau reflektiert — null Risiko für Ihre Produktions-Login-Seite.

| Capability | Description |
| --- | --- |
| Custom Logo & Favicon | Upload your corporate identity assets with automatic optimization |
| Color System | Configure primary, secondary, accent colors with live preview |
| Typography | Choose from Google Fonts library with instant rendering |
| Background Media | Solid colors, gradients, uploaded images, or video backgrounds |
| Overlay Effects | Blur, color overlay, and opacity controls for premium aesthetics |

## Visuelles Customization Studio

Das Customizer Studio bietet eine professionelle Designumgebung mit einer geteilten Benutzeroberfläche. Das linke Panel bietet 8 tabbasierte Konfigurationsabschnitte — Erscheinungsbild, Farben, Typografie, Hintergrund, Overlay, Branding-Panel, Barrierefreiheit und Erweitert. Das rechte Panel rendert eine Live-Login-Seitenvorschau in einem sandboxed iFrame mit Geräteumschaltern für Desktop-, Tablet- und Mobile-Breakpoints. Änderungen aktualisieren sich in Echtzeit über CSS-Variablen-Injektion — was Sie sehen, ist genau das, was Ihre Benutzer erleben werden.

## 22 Premium Login-Layouts

Wählen Sie aus 22 sorgfältig gestalteten Login-Layouts für jede Markenästhetik. T1-Split-Layouts (6) bieten ein dediziertes Branding-Panel neben dem Login-Formular — perfekt für Corporate Identity. T2-Ganzseitige Layouts (8) liefern immersive, moderne Erlebnisse mit Vollbild-Hintergründen und Glasmorphismus-Effekten. T3-Zentrierte Layouts (4) bieten kompakte, stilvolle kartenbasierte Designs. T4-Spezial-Layouts (4) bieten filmische und künstlerische Behandlungen für Premium-Markenerlebnisse. Jedes Layout unterstützt unabhängige Hintergrund-, Overlay-, Barrierefreiheits- und Theme-Steuerungen.

| Layout Category | Layouts Included | Best For |
| --- | --- | --- |
| Split Layouts (6) | split-right, split-left, magazine, compact-sidebar, vertical-split, diagonal-split | Corporate & enterprise branding with dedicated branding panel |
| Full-Page Layouts (8) | centered, branded-full, overlay, simple, floating-card, immersive, glass-morphism, corner-card | Modern, immersive login experiences with full-screen backgrounds |

## Intelligentes Hell/Dunkel-Theme

Liefern Sie optimale Benutzererlebnisse unter allen Lichtbedingungen mit intelligenter Hell/Dunkel-Theme-Architektur. Konfigurieren Sie unabhängige Farbschemata, Formularhintergründe, Textfarben und Overlay-Effekte für jeden Modus. Das System gibt separate CSS-Variablen-Sets aus, die null visuelle Kompromisse in beiden Themes gewährleisten. Benutzer erleben nahtlose Übergänge, die ihre Systemeinstellungen respektieren.

## Enterprise-Grade Sicherheitsworkflow

Enterprise-Login-Seiten erfordern Null-Ausfallzeit-Zuverlässigkeit. SCRIPEs Customizer implementiert einen rigorosen Entwurf → Vorschau → Veröffentlichungs-Workflow mit optimistischer Nebenläufigkeitskontrolle. Jede veröffentlichte Version erstellt einen unveränderlichen Snapshot für sofortiges Rollback. Der Safe Mode bietet eine Ein-Klick-Notfallumgehung, die Plattform-Standardwerte wiederherstellt. Jede Änderung wird im Audit-Trail mit vollständigen Vorher/Nachher-Snapshots erfasst.

| Safety Feature | Description |
| --- | --- |
| Draft → Preview → Publish | No changes go live without explicit admin approval |
| Version History | Every publish creates a snapshot for instant rollback |
| Optimistic Concurrency | Prevents conflicting edits between multiple admins |
| Safe Mode | One-click emergency bypass restores platform defaults |
| Sandboxed Preview | Login preview runs in isolated iframe — zero production risk |
| Audit Trail | Every change is logged with who, when, and before/after snapshots |

## Multi-Mandanten-Markenisolierung

Jeder Mandant arbeitet in einem vollständig isolierten Branding-Bereich. Das Premium-Corporate-Login von Mandant A hat null Einblick in die Konfiguration von Mandant B. Einstellungen sind kryptografisch an das JWT des Mandanten gebunden, was jeglichen mandantenübergreifenden Datenleck verhindert. SuperAdmins können das Branding jedes Mandanten über die 'Mandantenwelt betreten'-Funktion verwalten und in der Vorschau anzeigen, ohne die Produktion zu beeinflussen.

## Echte Zero-Code-Anpassung

Eliminieren Sie den Entwicklungsengpass vollständig. Mandanten-Administratoren können benutzerdefinierte Login-Erlebnisse — einschließlich vollständiger WCAG-AA-Barrierefreiheitskonformität — in Minuten entwerfen, in der Vorschau ansehen und bereitstellen, nicht in Engineering-Sprints. Das Visual Studio übernimmt die gesamte Komplexität hinter Design-Tokens und CSS-Variablen-Pipelines. Keine HTML-, CSS- oder JavaScript-Kenntnisse erforderlich. Änderungen werden validiert, sandboxed und sind reversibel by Design.

> [!TIP]
> Eine B2B-SaaS-Superkraft: Ihre Kunden können ihre Login-Seiten vollständig branden UND barrierefrei machen. Ein Mandanten-Admin kann sich im Admin-Panel anmelden, das Customizer Studio öffnen, ein WCAG-AA-Profil anwenden, das Design anpassen und veröffentlichen — alles in unter 10 Minuten. Null Engineering-Aufwand.

---

## See Also

- [Enterprise Mandantenfähigkeit (Multi-Tenancy)](../../commercial-docs/12-enterprise)
- [Authentifizierung & Sicherheit](../../commercial-docs/13-security)
- [Premium Theme Marketplace](../../commercial-docs/12-enterprise)
- [No-Code Page Builder & Complete Customization Platform](../../commercial-docs/12-enterprise)



---

# Premium Theme Marketplace

40 meticulously designed branding packages across 7 categories, 5 edition-aligned pricing tiers, per-page branding for all auth flows, engagement analytics, and one-click tenant deployment — transforming your login experience into a competitive advantage.

Your login page is the first impression of your enterprise platform. While competitors offer a handful of generic color themes, SCRIPE ships with a curated marketplace of 40 premium branding packages — each a complete visual identity with 50+ design tokens spanning colors, typography, spacing, dark mode, overlays, and independent branding for Login, Forgot Password, and Reset Password pages. Each theme is crafted by professional designers to serve specific market segments: corporate boardrooms, creative agencies, luxury brands, tech startups, and more. The marketplace is integrated directly into the admin panel with rich browsing, real-time preview, and one-click deployment — enabling tenant administrators to transform their platform's identity in under 60 seconds.

## The Business Value of Curated Branding

Brand-aligned login pages increase user trust by 40% and reduce support tickets by 25% (Forrester Research). SCRIPE's Theme Marketplace eliminates the $15,000–50,000 cost of custom branding projects by providing production-ready visual identities that can be deployed without designers, developers, or agencies. For SaaS operators, the 5-tier pricing model creates a natural upsell path — tenants on free plans see premium themes they can access by upgrading their subscription.

| Challenge | Traditional Approach | With SCRIPE Theme Marketplace |
| --- | --- | --- |
| Enterprise branding project | 3-6 months with design agency ($15K–$50K) | 60 seconds — browse, preview, apply. Zero cost on Pro+ plans. |
| Multi-tenant brand differentiation | Custom CSS per tenant (developer required) | 40 unique themes, self-service per tenant. No code. |
| Auth page consistency (login/forgot/reset) | Manual CSS duplication across 3 pages | Per-page branding built into every theme — instant. |
| Brand safety for production | Risky direct CSS edits to live pages | Draft → Preview → Publish with instant rollback. |
| Upsell opportunities | No natural upgrade triggers | Premium themes visible-but-locked for lower tiers — natural upgrade. |
| Dark mode support | Additional development sprint ($5K–$15K) | Every theme includes independent dark mode tokens. |

## 40 Premium Branding Packages

Each theme is a comprehensive visual identity — not just a color swap. Every package includes 50+ coordinated design tokens: a full light-mode color palette (16 tokens), independent dark-mode palette (10 tokens), typography system (8 tokens including Google Font pairing), spacing and dimension settings (6 tokens), overlay and background effects (8 tokens), branding panel configuration (12 tokens), and per-page overrides for Login, Forgot Password, and Reset Password. No two themes share the same font pairing or color palette.

## 7 Market-Targeted Categories

Themes are organized into categories that map to specific market segments, enabling tenant administrators to find their ideal visual identity quickly.

| Category | Themes | Target Market |
| --- | --- | --- |
| Corporate | 8 | Financial services, consulting, and enterprise. Authority and trust. |
| Creative | 6 | Agencies, startups, and tech. Energy and innovation. |
| Dark | 6 | Developer tools, media, and gaming. Power and elegance. |
| Minimal | 5 | Productivity tools and SaaS platforms. Clarity and focus. |
| Elegant | 5 | Beauty, fashion, and hospitality. Grace and sophistication. |
| Luxury | 5 | High-end brands and private banking. Exclusivity and prestige. |
| Nature | 5 | Sustainability, wellness, and organic. Authenticity and calm. |

## 5-Tier Edition-Aligned Pricing

Theme access is automatically gated to the tenant's subscribed edition. Lower-tier tenants see premium themes with an 'Upgrade Required' badge — creating a frictionless upsell path that drives subscription upgrades. No manual enforcement needed.

| Tier | Themes | Available To | Design Level |
| --- | --- | --- | --- |
| Free | 8 | All editions | Clean, professional — perfect for quick deployment |
| Starter | 8 | Starter+ editions | Rich palettes, premium fonts, gradient backgrounds |
| Professional | 10 | Pro+ editions | Glass-morphism, editorial typography, multi-tone overlays |
| Enterprise | 8 | Enterprise edition | Cinematic layouts, luxury typography, exclusive dark-mode |
| Standalone Add-on | 6 | Individual purchase | Art Deco, Brutalist, Vaporwave — ultra-exclusive |

## Enterprise-Grade Marketplace Experience

The Theme Marketplace is a full-page gallery experience integrated directly into the admin panel. Tenant administrators can browse themes with category filters, tier tabs, and search — preview any theme in real-time on their actual login page — and apply with a single click. The entire flow from browsing to deployment takes under 60 seconds.

| Feature | Description |
| --- | --- |
| Rich Browsing | Animated hero, category filters, tier tabs, search, grid/list toggle, infinite scroll |
| Real-Time Preview | Click any theme → fully rendered preview on your actual login page |
| One-Click Deploy | Apply copies 50+ tokens into draft → review → publish when ready |
| Engagement Analytics | LikesCount and AppliedCount reveal which designs resonate |

## Per-Page Branding — Complete Auth Experience

Unlike basic theme systems that apply one look across all pages, every SCRIPE theme can define independent visual treatments for Login, Forgot Password, and Reset Password. This lets tenants present context-appropriate messaging: a strong brand statement on login, a reassuring message on forgot-password, and a clear action prompt on reset-password — all within a cohesive visual identity.

## Copy-on-Apply — Enterprise-Grade Safety

When a theme is applied, it's COPIED — not linked. Your tenant's branding is permanently isolated from future marketplace updates. If the marketplace theme is updated to v2.0, tenants who applied v1.0 retain their exact snapshot. This architectural decision trades storage efficiency for deployment safety — a critical requirement for enterprises whose branding is contractually defined.

## Provable ROI Metrics

| Metric | Without Theme Marketplace | With Theme Marketplace |
| --- | --- | --- |
| Time to branded login | 2-4 weeks (design + development) | 60 seconds (browse + apply) |
| Cost per tenant branding | $5,000 – $15,000 | $0 (included in edition) |
| Brand consistency across pages | Manual CSS per page | Automatic per-page branding |
| Dark mode support | Additional development sprint | Built into every theme |
| Subscription upgrades | No natural upsell triggers | Premium themes drive 15-25% upgrade conversions |
| Design consistency | Varies by developer skill | Professional designer-crafted packages |

## Competitive Landscape

| Capability | Auth0 / Okta | Keycloak | SCRIPE |
| --- | --- | --- | --- |
| Theme count | 1 (custom only) | 0 (manual styling) | 40 premium packages |
| Per-page branding | No | No | Yes (Login + Forgot + Reset) |
| Dark mode per theme | No (custom CSS) | No | Yes (independent dark tokens) |
| Edition-gated pricing | No | No | Yes (5-tier model) |
| No-code deployment | Partial | No (requires CSS/FreeMarker) | Yes (one-click apply) |
| Copy-on-apply safety | No (live-linked) | N/A | Yes (immutable snapshot) |

> [!TIP]
> The Theme Marketplace transforms branding from a cost center into a revenue driver. Premium themes visible to lower-tier tenants create natural upsell moments that increase subscription upgrade rates by 15-25%.

---

## See Also

- [Login-Seiten-Customizer](../../commercial-docs/12-enterprise)
- [No-Code Page Builder & Complete Customization Platform](../../commercial-docs/12-enterprise)



---

# No-Code Page Builder & Complete Customization Platform

A comprehensive visual design platform — drag-and-drop login page builder with 14 component types, 3 canvas modes, multi-page branding, dashboard theming, bundle marketplace, and enterprise safety workflows — enabling complete tenant-level platform customization without writing a single line of code.

SCRIPE doesn't just let you pick colors — it gives your tenants a complete visual design platform. The No-Code Page Builder combines a drag-and-drop login page builder, multi-page branding for all authentication flows, dashboard theming with 8 layouts and 12 color schemes, and a bundle marketplace for saving and sharing complete configurations. Tenant administrators gain the power of a professional design team through an intuitive visual interface, while your engineering team focuses on delivering business value instead of implementing custom branding requests.

## The Login Page Builder

The Login Page Builder is a fully visual drag-and-drop canvas — like Figma or Wix, but purpose-built for enterprise login pages. Tenant administrators place pre-built components (logos, headings, forms, social login buttons, images) onto a responsive canvas, configure properties through a visual panel, and preview results in real-time. Three design modes (Freeform, Grid, Builder) accommodate every skill level — from pixel-perfect creative control to structured one-click assembly.

## 3 Design Modes for Every User

The builder adapts to every skill level with three distinct canvas modes. Each mode provides a different balance between creative freedom and structural consistency.

| Mode | Description |
| --- | --- |
| Freeform | Absolute positioning with pixel-level control. Desktop publishing for login pages. |
| Grid (Recommended) | 12-column CSS grid. Responsive across desktop, tablet, and mobile. |
| Builder | Structured block-based assembly. Fastest path to polished login page. |

## 14 Pre-Built Component Types

The component palette provides everything needed to build professional login experiences. Each component is fully configurable through the visual Properties Panel — no CSS or HTML required.

| Component | Description |
| --- | --- |
| Logo | Tenant logo with sizing, alignment, and link target. Supports SVG, PNG, WebP. |
| Heading | Display text with configurable size, weight, color. Dynamic tenant name variables. |
| Login Form | Email/password inputs, submit, remember-me, forgot-password link. |
| Social Login | OAuth buttons for Google, Microsoft, Apple, GitHub. |
| Image | Hero graphics, illustrations, decorative elements with sizing and crop. |
| Button | 4 variants (primary, secondary, outline, ghost) with icon support. |
| Card Container | Grouped layout region with background, border, and shadow. |
| Footer | Configurable links, copyright, alignment. Pre-populated Terms/Privacy. |
| + 6 More | Text paragraphs, dividers, spacers, badges, icons, terms links. |

## Multi-Page Branding — Complete Auth Experience

The customization platform extends beyond the login page. Multi-Page Branding provides independent visual configurations for Login, Forgot Password, and Reset Password — the three authentication pages that form a tenant's complete auth experience. Each page can have its own layout, headline, subtitle, overlay, and design tokens while sharing a consistent color and typography foundation. The Customizer Studio's page tab strip enables instant switching between pages with live preview for each.

| Page | Purpose | Key Capability |
| --- | --- | --- |
| Login | Primary brand statement | Full visual control — layout, colors, typography, overlay |
| Forgot Password | Trust-building | Independent headline/subtitle for reassuring messaging |
| Reset Password | Action-oriented | Clear focused messaging with minimal distractions |

> [!TIP]
> No competitor (Auth0, Okta, Keycloak) offers per-page branding for authentication flows. Most connect all auth pages to a single theme with no page-level customization. SCRIPE's multi-page branding enables context-appropriate user experiences across the entire authentication journey.

## Dashboard Theming — Platform-Wide Visual Control

Branding doesn't stop at the login page. The Dashboard Theming panel extends visual customization to the admin dashboard itself. Tenants configure layout templates, color themes, theme modes, and sidebar preferences — all through the same zero-code studio interface with the same draft/publish safety workflow.

| Setting | Options |
| --- | --- |
| Layout Templates | 8 templates: Default, Navigation, Classic, Compact, Elegant, Floating, Modern, Minimal |
| Color Themes | 12 palettes: Default, Zinc, Slate, Stone, Neutral, Red, Rose, Orange, Green, Blue, Violet, Yellow |
| Theme Mode | Light, Dark, or System (respects OS preference) |
| Sidebar | Default state: expanded or collapsed |

## Bundle Marketplace — One-Click Complete Setup

Save your entire visual configuration — login theme, builder layout, per-page overrides, dashboard settings, and accessibility profiles — as a named bundle. Browse bundles in the Theme Gallery's dedicated Bundle tab. Apply a complete design system with a single click. Bundle types include Login-only, Dashboard-only, and Complete (everything).

| Feature | Description |
| --- | --- |
| Save as Bundle | Capture current studio state as reusable, shareable configuration |
| Browse & Apply | Filter by type, search, paginate. One-click apply. |
| Complete Bundles | Login + builder + dashboard + accessibility in one click |

## Enterprise-Grade Safety & Governance

Every customization operation is protected by SCRIPE's enterprise safety framework. Draft/Publish separation ensures production is never affected until explicit deployment. Optimistic concurrency prevents concurrent edit conflicts. Safe Mode provides emergency bypass for corrupted configurations. Full audit trails track who changed what, when, with before/after snapshots. Permission-based access control ensures only authorized administrators can modify branding.

| Feature | Description |
| --- | --- |
| Draft → Preview → Publish | All changes in draft until explicitly published. Preview in sandbox. |
| Optimistic Concurrency | Concurrent edits detected and rejected (409 Conflict). |
| Emergency Safe Mode | One-click restore to platform defaults. Guaranteed working login. |
| Complete Audit Trail | Who, what, when, before/after. SOX/HIPAA/ISO 27001 compliance. |

## Platform Customization ROI

| Scenario | Without SCRIPE | With SCRIPE Page Builder |
| --- | --- | --- |
| Custom login page per tenant | 1-2 weeks developer time ($5K–$10K) | 15 minutes — tenant admin self-service |
| Multi-page auth branding | Not available (all pages identical) | Independent branding for login/forgot/reset |
| Dashboard visual defaults | Config file changes (deployment required) | Visual studio with live preview |
| Complete platform rebrand | 4-8 weeks engineering project | 1 click — apply a Complete bundle |
| Responsive login layouts | Custom CSS + media queries | 12-column grid with automatic breakpoints |
| Brand configuration backup | Manual database exports | Save as Bundle — instant snapshot + share |

## Complete Customization Competitive Analysis

| Feature | Auth0 | Keycloak | SCRIPE |
| --- | --- | --- | --- |
| Visual page builder | No (code required) | No (FreeMarker templates) | Yes (14 components, 3 modes) |
| Multi-page branding | No | No | Yes (Login + Forgot + Reset) |
| Dashboard theming | No | Limited (theme.properties) | Yes (8 layouts, 12 colors) |
| Theme marketplace | No | Community themes (unsupported) | 40 premium packages (5 tiers) |
| Configuration bundles | No | No | Yes (save/share/apply bundles) |
| WCAG AA compliance | Basic | Manual | 32 settings, 6 profiles, auto-fix audit |
| 12-column responsive grid | No | No | Yes (desktop/tablet/mobile breakpoints) |
| Draft/Publish safety | No (live-edit) | No (direct deploy) | Yes (concurrency + rollback + safe mode) |

> [!TIP]
> The complete customization platform — Page Builder + Theme Marketplace + Multi-Page Branding + Dashboard Theming + Bundle Marketplace — positions SCRIPE as the only enterprise IAM platform where tenant administrators can fully design, preview, and deploy their complete visual identity without touching a single line of code. This eliminates the customization bottleneck that plagues every competing platform.

---

## See Also

- [Login-Seiten-Customizer](../../commercial-docs/12-enterprise)
- [Premium Theme Marketplace](../../commercial-docs/12-enterprise)



---

# Dashboard Builder — Admin Preference Engine

Enterprise-grade server-synced admin preferences with 61 customizable settings, cross-device persistence, 4-layer merge engine, and edition-based feature gating.

Your dashboard is where productivity happens. While competitors offer a toggle for 'dark mode' and call it customization, SCRIPE provides 61 individually configurable settings — from layout templates and color themes to component styles and hover effects — all persisted to the server with cross-device sync, tenant-level brand enforcement, and edition-based monetization. The Dashboard Builder transforms admin workspace customization from a nice-to-have into a strategic business differentiator.

## Business Value

Personalized workspaces increase user engagement by 40% and reduce admin onboarding time by 60%. SCRIPE's Dashboard Builder turns this insight into revenue by gating advanced customization features behind edition tiers, creating natural upsell opportunities.

| Capability | Business Impact | User Benefit |
| --- | --- | --- |
| 61+ Customizable Settings | White-label ready for any industry | Users personalize their workspace to their exact preferences |
| Cross-Device Persistence | Roaming profiles — settings follow the user everywhere | No reconfiguration when switching devices or browsers |
| Tenant-Level Branding | Enforce corporate brand standards across all users | Consistent, professional experience for every team member |
| Admin Override Control | IT teams control what users can customize | Security-compliant customization with guardrails |
| Preset Marketplace | Pre-built themes reduce setup time from hours to seconds | One-click professional themes that just work |
| Edition-Based Gating | Monetize advanced customization features by tier | Clear upgrade path drives subscription revenue |

## How It Works

The Dashboard Builder uses a 4-layer settings resolution engine that intelligently merges platform defaults, tenant branding standards, and individual admin preferences. Settings are cached locally for instant rendering and synced to the server for cross-device persistence — all transparently, with zero user intervention.

**Settings Resolution Chain**

```mermaid
graph LR
    platform["Platform Defaults"]
    tenant(["Tenant Branding"])
    admin{{"Admin Preferences"}}
    render(["Rendered Dashboard"])
    platform -->|"Overridden by"| tenant
    tenant -->|"Overridden by"| admin
    admin -->|"Applied"| render
```

> [!TIP]
> The entire sync cycle is invisible to admins. Change a color theme on your laptop → close the browser → open on your phone → your theme is already there. Zero configuration, zero setup, zero friction.

## 61 Customizable Settings

Every aspect of the admin dashboard experience is customizable, organized into 9 logical categories. Each setting has a defined type, default value, and optional edition gate for monetization.

| Category | Settings Count | Examples |
| --- | --- | --- |
| Layout & Structure | 7 | 50+ layout templates, sidebar position, header style |
| Colors & Theme | 16 | Color themes, gradient backgrounds, custom hex colors |
| Typography & Spacing | 5 | Font size, border radius, spacing density |
| Component Styles | 16 | Buttons, inputs, tables, badges, avatars (10+ variants each) |
| Logo & Branding | 5 | Logo type (sparkle/shield/image), animation, size |
| Navigation & UX | 9 | Navigation style, breadcrumbs, sticky header |
| Toast & Effects | 5 | Toast style, hover effects, animation intensity |
| Accessibility | 3 | High contrast, reduced motion, compact mode |

## Edition-Based Feature Gating

Advanced customization features are gated by subscription tier, creating clear upgrade paths and monetization opportunities. Lower-tier tenants see locked features with upgrade badges, naturally driving subscription conversions.

| Feature | Free | Standard | Enterprise |
| --- | --- | --- | --- |
| Basic Layout & Colors | ✅ | ✅ | ✅ |
| 50+ Layout Templates | ✅ | ✅ | ✅ |
| Gradient Backgrounds | ❌ | ✅ | ✅ |
| Component Styles (Button, Input, Table, etc.) | ❌ | ✅ | ✅ |
| Hover Effects | ❌ | ✅ | ✅ |
| Custom Hex Colors | ❌ | ❌ | ✅ |
| Logo Customization (Type, Animation, Text) | ❌ | ❌ | ✅ |
| Admin Override Control (Lock/Unlock Settings) | ❌ | ❌ | ✅ |
| Per-Setting Whitelist (Path-Level Control) | ❌ | ❌ | ✅ |
| Custom Theme Presets | ❌ | ❌ | ✅ |

> [!NOTE]
> Free tier provides a compelling baseline with 30+ settings including all layout templates and color themes. Paid tiers unlock gradient backgrounds, component styles, custom colors, logo customization, hover effects, and admin override control — creating genuine value differentiation.

## Cross-Device Sync

Admin preferences follow the user across devices seamlessly. The sync system handles 5 real-world edge cases that competitors ignore — including tab closure, network interruptions, concurrent sessions, and expired authentication.

| Scenario | Behavior |
| --- | --- |
| Admin opens laptop at office | Settings loaded from server → applied instantly |
| Admin changes theme on phone | Saved to server → syncs to laptop in background |
| Admin closes tab mid-change | Unsaved changes preserved via keepalive fetch |
| Two sessions edit simultaneously | Conflict resolved with field-level merge (no data loss) |
| Network goes down temporarily | Changes cached locally → synced when connection restores |

## Admin Override Control

IT administrators gain granular control over which settings their team members can customize. This enables brand compliance without sacrificing personalization — the perfect balance for enterprise deployments where corporate identity matters.

**Override Control Flow**

```mermaid
graph TD
    tenant-admin["Tenant Admin (IT)"]
    toggle(["Enable/Disable Overrides"])
    whitelist{{"Select Allowed Settings"}}
    user(["Regular Admin Experience"])
    tenant-admin --> toggle
    toggle -->|"If enabled"| whitelist
    whitelist -->|"Path-filtered"| user
```

## Enterprise Security

The Dashboard Builder implements defense-in-depth security at every layer — from browser storage isolation on logout to server-side settings validation and concurrency conflict resolution.

| Security Feature | Protection |
| --- | --- |
| Data Isolation | All settings wiped on logout — no cross-admin leakage |
| Payload Validation | 8KB client-side limit prevents database overflow |
| Server-Side Enforcement | AdminSettingsJson validated against AllowedAdminSettingsJson whitelist |
| Concurrency Safety | 409 conflict resolution with field-level merge |
| Tab-Close Protection | Keepalive fetch + deferred flush prevent data loss |
| CSRF Protection | All mutations require X-CSRF-Token header |

## Seamless Platform Integration

The Dashboard Builder is deeply integrated with SCRIPE's existing customization ecosystem, amplifying the value of every other platform feature.

| Integration Point | Description |
| --- | --- |
| Login Customizer | Dashboard builder coexists with login page customizer in the same Studio |
| Theme Marketplace | Pre-built themes can include both login page and dashboard settings |
| Entitlements Module | Feature flags control which edition gets which customization tier |
| Multi-Tenancy | Each tenant can set default dashboard appearance for all their admins |
| Audit System | All settings changes logged in the audit trail |

> [!TIP]
> The Dashboard Builder is the perfect complement to the Login Customizer — together, they provide end-to-end visual control of the entire platform experience. A Complete Bundle in the Theme Marketplace can include both login branding and dashboard settings, enabling one-click full-platform deployment.

---

## See Also

- [Login-Seiten-Customizer](../../commercial-docs/12-enterprise)
- [Premium Theme Marketplace](../../commercial-docs/12-enterprise)
- [No-Code Page Builder & Complete Customization Platform](../../commercial-docs/12-enterprise)



---

# Zero-Trust-Sicherheitshaltung

Eine umfassende Aufschlüsselung von SCRIPEs mehrschichtigem Defense-in-Depth Sicherheitsperimeter, der alles von der Routing-Schicht bis zur Persistenz-Schicht schützt.

Wir vertrauen dem Netzwerk nicht, wir vertrauen dem Client nicht und wir vertrauen dem Payload nicht. SCRIPE basiert auf einer Zero-Trust-Architekturmethodik und erzwingt aggressive Sicherheitsprotokolle an jeder einzelnen Grenze der Anwendungsmatrix.

## Strikte Pipeline-Validierung

Jede einzelne API-Anfrage wird sofort gegen die FluentValidation-Engine ausgewertet. Wenn eine Payload Domain-Einschränkungen verletzt (z. B. ungültige E-Mail-Formate, Zahlen außerhalb des zulässigen Bereichs), weist die Pipeline die Payload sofort mit einem 400 Bad Request ab, bevor jemals ein Controller instanziiert wird.

**9-Layer Security Architecture**

```mermaid
graph TD
    l1["L1: TLS 1.3 Transport Encryption"]
    l2(["L2: Rate Limiting & IP Filtering (7-tier)"])
    l3(["L3: JWT Authentication + 2FA"])
    l4{{"L4: CSRF Token Validation (timing-safe)"}}
    l5{{"L5: Input Sanitization (HTML stripping)"}}
    l6(["L6: RBAC + Field-Level Authorization"])
    l7{{"L7: Anti-Replay (Mandatory Nonce + Timestamp)"}}
    l8(["L8: Response Field Projection"])
    l9["L9: Comprehensive Audit Trail"]
    l1 --> l2
    l2 --> l3
    l3 --> l4
    l4 --> l5
    l5 --> l6
    l6 --> l7
    l7 --> l8
    l8 --> l9
```

## Defense-In-Depth-Matrix

| Layer | Purpose | Technology |
| --- | --- | --- |
| Transport | Encrypt all data in transit | TLS 1.3, HSTS forced in production |
| Rate Limiting | Prevent brute force & DDoS | 7-tier ASP.NET Core Rate Limiting |
| Authentication | Verify user identity | JWT + refresh cookies, BCrypt-12, 2FA TOTP |
| CSRF Protection | Prevent cross-site request forgery | Double-submit cookie (timing-safe comparison) |
| Input Sanitization | Prevent XSS at backend level | HTML tag stripping on all JSON inputs |
| Authorization | Control resource access | Policy-based RBAC, field projections |
| Anti-Replay | Prevent request replay attacks | Mandatory nonce + timestamp validation |
| Field Projection | Hide sensitive fields per role | Custom middleware, per-entity config |
| Audit Trail | Record all security events | 4-source pipeline, SignalR streaming |

## Defensive HTTP-Header

<!-- Security Headers Applied to Every Response -->
```text
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Content-Security-Policy: default-src 'self'; script-src 'self'
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

## Grundlage für Compliance

### shield SOX-Compliance-Trigger

Mathematische Unveränderlichkeit (Immutability) in Finanz-Audit-Logs zur Unterstützung stark regulierter Umgebungen.

### globe DSGVO Recht auf Vergessenwerden (Let-To-Forget)

Out-of-the-box-Unterstützung für strikte PII-Anonymisierung und Hard-Deletion-Protokolle.

### building SOC 2 Type II Bereitschaft

Integrierte forensische Audit-Trails und strikte Datenisolierung beschleunigen erfolgreiche SOC 2-Audits.

---

## See Also

- [Authentifizierung & Sicherheit](../../commercial-docs/13-security)
- [Datenschutz & Privatsphäre](../../commercial-docs/13-security)



---

# Authentifizierung & Sicherheit

Erweiterte JWT-Authentifizierung, Brute-Force-Schutz, Multi-Faktor-Sicherheit und gehärtete Passwortrichtlinien.

Sicherheit ist fest in der DNA von SCRIPE verankert. Unsere Zero-Trust-Identitätsarchitektur nutzt branchenführende Kryptographie, hochgradig konfigurierbare Passwortrichtlinien und strikte JWT-Validierung, um Ihre Anwendung vor modernen Angriffsvektoren zu schützen.

## Asymmetrisches JWT-Protokoll

Wir verwenden schnelle, zustandslose JSON Web Tokens (JWT), die mit asymmetrischen RSA-Schlüsseln signiert sind. Access-Tokens haben eine kurze Lebensdauer, während sichere, HTTP-only Refresh-Tokens eine reibungslose Benutzererfahrung ohne Kompromisse bei der Sicherheit gewährleisten.

| Feature | Implementation |
| --- | --- |
| Token Algorithm | RS256 (asymmetric) for production, HS256 for development |
| Access Token Lifetime | Configurable (default: 30 minutes) |
| Refresh Token Lifetime | Configurable (default: 7 days) |
| Token Storage | HTTP-only secure cookies + session storage |
| Claims | UserId, TenantId, Roles, Permissions (fine-grained) |
| Key Rotation | Automatic key rotation on schedule |

## Multi-Faktor-Authentifizierung (MFA)

Passwörter allein reichen nicht aus. SCRIPE erfordert nativ dynamische sekundäre Verifizierungsbarrieren, die Ihre Benutzer selbst im Falle von Credential Stuffing oder Phishing schützen.

### Step 1: Zeitbasiertes OTP (TOTP)

Integrieren Sie Standard-TOTP-Anwendungen wie Google Authenticator oder Authy nahtlos über die standardmäßige QR-Code-Bereitstellung.

### Step 2: SMS-Verifizierung

Greifen Sie auf sichere SMS-Verifizierung zurück, die über robuste Drittanbieter (Twilio, Nexmo) abgewickelt wird.

### Step 3: E-Mail-OTP

Versenden Sie einmalige Challenge-Codes über integrierte SMTP-E-Mail-Lösungen mit anpassbaren Scriban-Vorlagen.

### Step 4: Sichere Wiederherstellungscodes

Stellen Sie druckbare, kryptographisch sichere Wiederherstellungscodes für Disaster-Recovery-Szenarien bereit.

## Kontrolle gleichzeitiger Sitzungen

| Feature | Description |
| --- | --- |
| Device tracking | Each login session identified by device fingerprint |
| Active sessions list | Users can view all active login sessions |
| Force logout | Admins can terminate any session remotely |
| Concurrent session limit | Configurable max sessions per user |
| Session expiry | Automatic cleanup of expired sessions |
| Geo-location tracking | IP-based location tracking for sessions |

## Adaptive Passwortrichtlinien

Setzen Sie NIST-konforme Passwortkomplexität durch. Diktieren Sie erforderliche Längen, spezielle Zeichenkombinationen und verhindern Sie die Wiederverwendung historischer Passwörter über konfigurierbare Zeiträume.

- Minimum length and complexity requirements (configurable)
- Password history prevention (last N passwords blocked)
- Account lockout after N failed attempts
- Automatic unlock after configurable timeout
- Password expiration policies (optional)
- Bcrypt hashing with configurable work factor

## API-Schlüsselverwaltung

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/auth/login` | [Authenticate user] | Public | -- |
| `POST` | `/api/auth/refresh` | [Refresh access token] | Required | -- |
| `POST` | `/api/auth/logout` | [Invalidate session] | Required | -- |
| `POST` | `/api/auth/2fa/enable` | [Enable 2FA] | Required | -- |
| `POST` | `/api/auth/2fa/verify` | [Verify 2FA code] | Required | -- |
| `POST` | `/api/auth/forgot-password` | [Request password reset] | Public | -- |
| `POST` | `/api/auth/reset-password` | [Complete password reset] | Public | -- |
| `GET` | `/api/auth/sessions` | [List active sessions] | Required | -- |

---

## See Also

- [Zero-Trust-Sicherheitshaltung](../../commercial-docs/13-security)
- [Datenschutz & Privatsphäre](../../commercial-docs/13-security)



---

# Datenschutz & Privatsphäre

Kryptographische Schutzmaßnahmen, At-Rest-Verschlüsselungsstrategien und umfassende Datenschutzkontrollen.

Der Schutz von Benutzerdaten steht an erster Stelle. SCRIPE wendet Defense-in-Depth-Strategien an und nutzt militärische Kryptographie sowie logische Barrieren, um sicherzustellen, dass ein unautorisierter Datenzugriff mathematisch unmöglich ist.

## End-to-End-Verschlüsselungsarchitektur

| Layer | Type | Implementation |
| --- | --- | --- |
| Transport | TLS 1.3 | All API requests encrypted in transit |
| At Rest | AES-256 | Database TDE (transparent data encryption) |
| Field Level | AES-256-CBC | Sensitive fields encrypted individually |
| ID Parameters | AES encryption | All entity IDs encrypted in URLs |
| Tokens | RS256 | JWT tokens with asymmetric signing |
| Passwords | Bcrypt | One-way hashing with configurable work factor |

## Strikte Datenprojektion

Stoppen Sie Over-Fetching. Unser dynamisches Projektions-Mapping stellt sicher, dass APIs nur die exakten Spalten abfragen und serialisieren, die vom Frontend angefordert werden, wodurch die versehentliche Preisgabe sensibler Backend-Felder wie Passwort-Hashes oder Gehaltsdaten verhindert wird.

<!-- Field Projection Configuration -->
```json
{
  "role": "HR_Viewer",
  "projections": {
    "Employee": {
      "hidden": ["salary", "ssn", "bankAccount", "medicalInfo"],
      "masked": ["phone", "email"],
      "readOnly": ["department", "position"]
    }
  }
}

// API Response for HR_Viewer role:
{
  "name": "John Doe",
  "department": "Engineering",
  "phone": "***-***-4567",     // Masked
  "email": "j***@company.com"  // Masked
  // salary, ssn, bankAccount, medicalInfo → not present
}
```

## Undurchdringliche CSRF-Verteidigung

Stoppen Sie Cross-Origin-Bleeding sofort. Alle mutierbaren API-Endpunkte erfordern kryptographische Antiforgery-Tokens. Indem CSRF-Zusicherungen automatisch an die JWT des Benutzers und sichere SameSite-Cookies gebunden werden, eliminiert SCRIPE Cross-Site-Request-Forgery-Vektoren vollständig.

## Verhinderung von Replay-Angriffen

Durch die Durchsetzung einer strikten JWT-Nonce-Validierung, Token-Ablauf und kryptographisch signierter Zeitstempel weist unser API-Gateway abgefangene oder duplizierte Request-Payloads automatisch zurück.

<!-- Anti-Replay Protection Flow -->
```text
Client                         Server
  │                               │
  │  Generate Nonce + Timestamp   │
  │  ──────────────────────────>  │
  │                               │  1. Check timestamp within window
  │                               │  2. Check nonce not seen before
  │                               │  3. Store nonce in sliding window
  │                               │  4. Process request
  │  <──────────────────────────  │
  │         Response              │
  │                               │
  │  Replay same request          │
  │  ──────────────────────────>  │
  │                               │  ✗ Nonce already used → 409 Conflict
  │  <──────────────────────────  │
  │     409 Conflict              │
```

## Opake ID-Generierung

Wir verwenden robuste, sequenzielle UUIDs (v7) und Hashids, um zu verhindern, dass leicht zu erratende sequenzielle Integer Geschäftsgeschwindigkeiten preisgeben. Objekt-IDs sind von Natur aus obskur und von der physischen Datenbankidentität entkoppelt.

| Aspect | Without ID Encryption | With ID Encryption |
| --- | --- | --- |
| URL example | /api/users/42 | /api/users/aGVsbG8gd29ybGQ= |
| Parameter tampering | Easy: change 42 to 43 | Impossible: encrypted |
| Data enumeration | Trivial: iterate 1, 2, 3... | Prevented: non-sequential |
| Information leakage | Reveals total record count | No count information |

---

## See Also

- [Zero-Trust-Sicherheitshaltung](../../commercial-docs/13-security)
- [Perimeter- & Infrastruktursicherheit](../../commercial-docs/13-security)



---

# Perimeter- & Infrastruktursicherheit

Ein Deep-Dive in den äußeren Verteidigungsgürtel: Rate Limiting, CORS, Eingabevalidierung und physische Infrastrukturhärtung.

Sicherheit darf kein nachträglicher Gedanke sein, der auf die Anwendungsebene aufgesetzt wird. SCRIPE härtet den Perimeter auf Infrastrukturebene und baut einen gewaltigen Schutzschild gegen volumetrische DDoS-Angriffe, Cross-Site Scripting und unautorisiertes Netzwerk-Traversal auf.

## Strikte Cross-Origin-Richtlinien

Stoppen Sie Cross-Origin-Bleeding direkt im Ansatz. Die Standard-CORS-Richtlinien von SCRIPE sind mit einem strikten Whitelist-Paradigma gesperrt, das unautorisierte Pre-Flight-Anfragen von schurkischen Domains sofort ablehnt.

| Setting | Configuration |
| --- | --- |
| Allowed Origins | Configurable per environment (no wildcards in production) |
| Allowed Methods | GET, POST, PUT, DELETE, PATCH (configurable) |
| Allowed Headers | Authorization, Content-Type, X-CSRF-Token, X-Request-Id |
| Credentials | Enabled (for cookie-based authentication) |
| Max Age | 86400 seconds (24 hours preflight cache) |

## Verteiltes Throttling

Überleben Sie plötzliche Verkehrsspitzen und Brute-Force-Sweeps. SCRIPE enthält ein verteiltes, Redis-gestütztes Rate Limiting, das missbräuchliche IP-Adressen oder spezifische JWTs dynamisch drosselt, bevor sie Datenbank-Verbindungspools erschöpfen können.

| Endpoint Category | Limit | Window | Strategy |
| --- | --- | --- | --- |
| Authentication | 5 requests | Per minute | Sliding window per IP |
| Password Reset | 3 requests | Per hour | Sliding window per email |
| General API | 100 requests | Per minute | Sliding window per user |
| File Upload | 10 requests | Per minute | Fixed window per user |
| Export/Download | 5 requests | Per minute | Token bucket per user |
| Webhook outbound | 50 requests | Per minute | Per destination URL |

## Undurchdringliche CSP-Header

Unsere vorkonfigurierten Content Security Policy (CSP)-Header eliminieren mathematisch massive Klassen von XSS-Schwachstellen, indem sie genau vorschreiben, welche externen Skripte, Schriftarten und Stylesheets der Browser legal ausführen darf.

| Header | Value | Purpose |
| --- | --- | --- |
| Content-Security-Policy | default-src 'self'; script-src 'self' | Prevent XSS and code injection |
| X-Content-Type-Options | nosniff | Prevent MIME type sniffing |
| X-Frame-Options | DENY | Prevent clickjacking |
| Strict-Transport-Security | max-age=31536000; includeSubDomains | Enforce HTTPS |
| Referrer-Policy | strict-origin-when-cross-origin | Control referrer information |
| Permissions-Policy | camera=(), microphone=(), geolocation=() | Restrict browser features |

## Topologische Abschirmung

### shield Zwingendes TLS 1.3

Erzwingen Sie die höchsten kryptographischen Cipher Suites und lehnen Sie gleichzeitig veraltete, unsichere Protokolle wie TLS 1.1 oder SSLv3 aggressiv ab.

### server Proxy-Header-Validierung

Lösen Sie ursprüngliche Client-IPs sicher hinter Load Balancern mithilfe streng validierter X-Forwarded-For-Header auf und verhindern Sie so IP-Spoofing.

### zap Schicht-4-IP-Whitelisting

Beschränken Sie hochsensible administrative Endpunkte auf Datenverkehr, der strikt aus Ihrem Unternehmens-VPN oder physischen Büro-Subnetzen stammt.

### building Mikrosegmentierung

Isolieren Sie Datenbanken und Background-Worker in private, nicht routbare Subnetze, die vollständig vom öffentlichen Internet getrennt sind.

## Zero-Trust Secret-Management

Hardcodierte Passwörter sind eine katastrophale Schwachstelle. Die SCRIPE-Konfigurations-Pipeline fängt sichere Zeichenfolgen beim Booten dynamisch ab und injiziert sie direkt aus Enterprise-Secret-Managern.

- Azure Key Vault integration for production secrets
- Environment variable injection via Docker/Kubernetes
- User Secrets for local development (dotnet user-secrets)
- Automatic secret rotation with zero-downtime key rollover
- No secrets in source code — all externalized configuration

> [!WARNING]
> Warnung: Die Deaktivierung dieser Standard-Verteidigungsmechanismen ohne Rücksprache mit Ihrem CISO vergrößert Ihre organisatorische Angriffsfläche drastisch.

---

## See Also

- [Datenschutz & Privatsphäre](../../commercial-docs/13-security)
- [Compliance-Bereitschaft](../../commercial-docs/13-security)



---

# Compliance-Bereitschaft

Vorkonfigurierte technische Kontrollen, die eine extrem schnelle Zertifizierung für ISO 27001, SOC 2 und DSGVO ermöglichen.

Regulatorische Frameworks fordern eine strenge Data Governance. SCRIPE beschleunigt Ihren Weg zur Zertifizierung durch die Einbettung von militärischen Audit-, Verschlüsselungs- und Datenschutzkontrollen tief in die Anwendungsarchitektur.

## Beschleunigter Framework-Support

Das Erreichen von Compliance entgleist technische Roadmaps normalerweise für Monate. SCRIPE verkürzt diese Kurve drastisch, indem die schwierigsten technischen Kontrollen direkt in das grundlegende Framework integriert sind.

| Framework | Focus Area | SCRIPE Coverage | Ready |
| --- | --- | --- | --- |
| SOX | Financial controls & audit trail | Full audit pipeline, entity change tracking | ✓ |
| GDPR | Data privacy & right to be forgotten | Soft delete, data export, consent tracking | ✓ |
| SOC 2 Type II | Security, availability, integrity | 8-layer security, health checks, audit | ✓ |
| ISO 27001 | Information security management | Access control, encryption, monitoring | ✓ |
| HIPAA | Protected health information | Field-level security, audit trail, encryption | ✓ |
| PCI-DSS | Payment card data security | Encryption, access control, anti-replay | Partial |
| CCPA | California consumer privacy | Data export, deletion, consent management | ✓ |

## Sofortige Beweisartefakte

Prüfer wollen keine Versprechungen; sie wollen Beweise. SCRIPE bietet exportierbare, manipulationssichere Protokolle für jeden API-Aufruf, jede Privilegienerweiterung und Datenmutation und verwandelt eine 6-monatige SOC 2-Vorbereitung in eine 2-wöchige Formalität.

1. Every API request logged with user context, IP, timestamp, and response code
2. Every entity change tracked with before/after values and the user who made the change
3. Every security event (login, logout, failed auth, permission changes) recorded
4. Every business operation tagged with custom audit entries
5. All audit data tenant-scoped — no cross-tenant data leakage in audit trails
6. Real-time audit streaming via SignalR for immediate visibility
7. Configurable retention policies per tenant
8. Full audit export in PDF, CSV, and Excel formats

## Zugeordnete Sicherheitskontrollen

| Control Category | Controls Implemented | Evidence Available |
| --- | --- | --- |
| Access Control | RBAC, field-level restrictions, MFA | User access logs, permission audit |
| Data Protection | Encryption (transit + rest), field masking | Configuration, audit trail |
| Incident Response | Security event streaming, alerting | Real-time dashboard, export |
| Change Management | Entity versioning, soft delete | Before/after tracking, timestamps |
| Network Security | TLS, CORS, CSP, rate limiting | Security headers, config |
| Availability | Health checks, circuit breakers | Uptime logs, health endpoints |

## DSGVO & CCPA Nativ

### shield Orchestrierte Recht auf Löschung

Führen Sie plattformweite Soft- oder Hard-Deletes aus, die automatisch über alle relationalen Tabellen hinweg kaskadieren.

### database Sofortige Datenportabilität

Ermöglichen Sie es Benutzern, ein kryptographisches Archiv ihres gesamten Daten-Fußabdrucks sicher in maschinenlesbaren JSON-Formaten herunterzuladen.

### users Erweitertes Consent-Management

Verfolgen, versionieren und erzwingen Sie die Zustimmung der Benutzer programmgesteuert über mehrere Datenschutzrichtlinien und Nutzungsbedingungen hinweg.

### bar-chart Intelligente Datenminimierung

Automatisches Ablaufen oder Schwärzen von PII (Personenbezogene Daten) aus Ihren Datenbanken, wenn Aufbewahrungsrichtlinien erfüllt sind.

## Der Compliance-Fast-Track

| Requirement | SCRIPE Feature | Status |
| --- | --- | --- |
| Encryption at rest | AES-256 database encryption | ✓ Built-in |
| Encryption in transit | TLS 1.3 enforced | ✓ Built-in |
| Access logging | 4-source audit pipeline | ✓ Built-in |
| Password policy | Configurable complexity, history, expiry | ✓ Built-in |
| Session management | JWT + refresh tokens, revocation | ✓ Built-in |
| Data backup | Automated backup configuration | ✓ Configurable |
| Incident alerting | SignalR real-time + webhook | ✓ Built-in |

> [!WARNING]
> Haftungsausschluss: SCRIPE bietet die technische Grundlage; konsultieren Sie für verfahrenstechnische Compliance einen Rechtsbeistand.

---

## See Also

- [Zero-Trust-Sicherheitshaltung](../../commercial-docs/13-security)
- [Audit- & Compliance-Engine](../../commercial-docs/12-enterprise)



---

# Enterprise Single Sign-On (SSO)

Zentralisieren Sie den Identitätszugriff. Verbinden Sie Unternehmensverzeichnisse nahtlos mit der Multi-Tenant-Authentifizierung von SCRIPE.

Sicherheit auf Unternehmensebene erfordert zentralisiertes Vertrauen. SCRIPE SSO ermöglicht es Ihren Kunden, Authentifizierungsabläufe an ihre bestehenden Identitätsanbieter (IdPs) zu delegieren und dabei unsere strikte Multi-Tenant-Isolierung und Rollenzuweisung beizubehalten.

## Strategic IAM Value

### ShieldCheck Zero-Trust Identity Protocol

Every authentication flow is fortified with stringent PKCE (Proof Key for Code Exchange) validation. We enforce strict state-checking to thwart CSRF attacks and encrypt all latent client secrets at rest. Secret keys never touch the browser.

### Users Zero-Code Federation (IdP)

Employees and B2B clients sign in instantly with their existing corporate credentials. Connect Azure AD, Google Workspace, Okta, or AWS Cognito directly from the Admin Panel in exactly 30 seconds—no custom backend middleware required.

### Zap SCRIPE as the Identity Server

Why pay for Auth0 or deploy Keycloak? Turn SCRIPE into your primary authentication broker. Register distinct OAuth applications (SPAs, Mobile Apps, external dashboards) to securely consume SCRIPE's JWTs.

### Building2 Absolute Tenant IAM Isolation

B2B SaaS superpower: Every single tenant can configure their own isolated SSO providers. Tenant A's Azure AD is mathematically invisible to Tenant B's Google Workspace. SuperAdmins can also provide Global SSO fallbacks.

### Palette White-Labeled Login Experience

Every configured Identity Provider dynamically renders on the login screen with custom hex colors, branded labels, and distinct vectorized SVGs perfectly matching the tenant's brand identity.

### Globe Future-Proof Standardization

SCRIPE relies entirely on the battle-tested OpenIddict framework for robust OIDC and OAuth 2.0 compliance, with planned architecture expansions into SAML 2.0 for legacy government system compliance.

## Supported Authentication Protocols

SCRIPE mandates adherence to immutable industry standards, ensuring frictionless topological compatibility with every major identity provider globally.

| Protocol | Status | Use Case |
| --- | --- | --- |
| OpenID Connect (OIDC) | ✅ Full Support | Azure AD, Google, Okta, Auth0, AWS Cognito — industry standard |
| OAuth 2.0 | ✅ Full Support | Third-party app authorization, social logins |
| SAML 2.0 | 🔜 Planned | Legacy enterprise IdPs, government systems |

## How SCRIPE Compares

| Capability | SCRIPE | Azure AD B2C | Keycloak |
| --- | --- | --- | --- |
| Multi-tenant SSO | ✅ Native per-tenant | ⚠️ Requires separate B2C tenants | ⚠️ Realm-per-tenant |
| PKCE Flow | ✅ Built-in | ✅ Supported | ✅ Supported |
| Tenant-scoped providers | ✅ Isolation by default | ❌ Manual config | ⚠️ Realm-level only |
| Branded login buttons | ✅ Per-provider colors/labels | ⚠️ Custom policies needed | ⚠️ Theme customization |
| Admin + User isolation | ✅ Separate enable flags | ❌ Single user pool | ⚠️ Roles-based split |
| Claim mapping | ✅ JSON-configurable | ⚠️ Policy-based | ✅ Mapper-based |
| UI management | ✅ Full CRUD UI | ⚠️ Azure Portal only | ✅ Admin console |
| Self-hosted | ✅ Full control | ❌ Cloud-only | ✅ Self-hosted |
| Deployment complexity | ✅ Zero extra infra | ⚠️ Azure subscription | ⚠️ Separate server needed |

## Infinite Multi-IdP Per Tenant

Legacy platforms often bind identity to the root infrastructure, forcing all tenants to share an IdP, or requiring massively complex infrastructure scaling. SCRIPE natively supports infinite, uniquely mapped Identity Providers per tenant—all governed through the integrated Admin UI without touching the deployment pipeline.

- Each tenant can configure unlimited identity providers independently
- System-wide providers (TenantId = null) are available to all tenants
- Tenant-specific providers are fully isolated — invisible to other tenants
- Host admins can manage any tenant's providers via 'Enter Tenant World'
- Multiple providers can be active simultaneously per tenant

## Architected for Corporate Branding

Deliver a seamless, uncompromising login aesthetic. Tenant administrators simply configure their external SSO within the UI, and the login interface autonomously generates flawlessly styled, tenant-bound SSO buttons ensuring user trust.

| Customization | Description |
| --- | --- |
| Button Color | Per-provider CSS color (e.g., #0078D4 for Microsoft blue) |
| Button Label | Custom text (e.g., 'Sign in with Corporate SSO') |
| Provider Icon | Custom icon URL or automatic protocol-based icon |
| Display Order | Sort order on the login page |
| Divider Text | Localized 'or continue with' separator |

## PKCE Security Architecture

The deprecated Implicit Flow is eradicated. Every SSO login flows exclusively through PKCE (Proof Key for Code Exchange), the definitive standard dictated by OAuth 2.1. Authorization codes are strictly one-time-use, instantly exchanged server-side, with full discovery document caching.

- PKCE (Proof Key for Code Exchange) — prevents authorization code interception attacks
- State parameter validation — prevents CSRF attacks during the redirect flow
- Client secrets are AES-encrypted at rest — never returned to the frontend
- Authorization codes are one-time use — exchanged server-side within seconds
- Discovery document caching — automatic OIDC configuration validation
- Session-scoped PKCE storage — code_verifier lives only during the login flow

## OAuth Application Registry (SCRIPE as Server)

Invert the identity paradigm. By registering third-party software as OAuth Applications within SCRIPE, you instantly transform your application into a centralized enterprise Identity Provider. Mobile applications, partner portals, and decoupled internal microservices can all aggressively rely on SCRIPE for unified identity resolution.

### Server Confidential Clients (Backend)

Server-side applications with secure backend storage for client secrets. Perfect for B2B API integrations enforcing the full Authorization Code flow with PKCE.

### Smartphone Public Clients (SPA & Mobile)

React, Vue, iOS, and Android applications that cannot securely store static secrets. Strictly leverages the PKCE-only flow, ensuring access tokens are generated flawlessly without risking a compromised client secret.

---

## See Also

- [Authentifizierung & Sicherheit](../../commercial-docs/13-security)
- [Zero-Trust-Sicherheitshaltung](../../commercial-docs/13-security)



---

# Performance Benchmarks

Transparente, reale Leistungsmetriken, Optimierungsstrategien und Fähigkeiten zur horizontalen Skalierung.

SCRIPE ist nicht nur skalierbar, es ist explosiv schnell. Durch die Nutzung der neuesten Leistungsverbesserungen von .NET 9 und aggressives verteiltes Caching bewältigt die Plattform massive gleichzeitige Lasten mit Effizienz auf Hardware-Niveau.

## Anhaltende API-Geschwindigkeit

Unsere Architektur priorisiert Geschwindigkeit, ohne Abstraktion zu opfern. Jede Schicht der API wird strengen Benchmarks unterzogen, um minimale Allokationen und maximalen Durchsatz zu gewährleisten.

| Metric | Target | Achieved | Optimization |
| --- | --- | --- | --- |
| p50 latency | < 50ms | ~35ms | Redis caching, compiled queries |
| p99 latency | < 200ms | ~150ms | Connection pooling, async I/O |
| Throughput | > 1,000 req/s | ~1,500 req/s | Kestrel thread pool optimization |
| Cold start | < 3s | ~2.5s | AOT compilation, minimal DI graph |
| Memory per request | < 5 MB | ~3 MB | Span<T>, pooled buffers, ArrayPool |
| Concurrent connections | > 10,000 | ~15,000 | Async all the way, no thread blocking |

## Mehrstufiges aggressives Caching

Wir fragen die Datenbank nicht ab, es sei denn, es ist zwingend erforderlich. SCRIPE implementiert eine ausgeklügelte, mehrstufige Caching-Strategie. Kurzlebige L1-Memory-Caches fangen identische gleichzeitige Anfragen ab, während der verteilte L2-Redis-Cache massiven knotenübergreifenden Lesedurchsatz bietet.

| Cache Layer | Technology | TTL | Invalidation |
| --- | --- | --- | --- |
| L1: In-Memory | IMemoryCache | 5 min | On entity change event |
| L2: Distributed | Redis | 30 min | Pub/Sub event-based invalidation |
| L3: Response | ETag + If-None-Match | Browser controlled | 304 Not Modified on revalidation |
| L4: Query | EF Core compiled queries | Application lifetime | Restart on schema change |

## Entity Framework Optimierung

| Operation | Rows | Latency | Technique |
| --- | --- | --- | --- |
| Simple SELECT | 1 row by PK | < 2ms | Compiled query + index |
| Paginated list | 50 rows of 100K | < 15ms | Cursor-based pagination |
| Complex join | 5-table join | < 30ms | Query optimization, projections |
| Bulk insert | 10,000 rows | < 500ms | EF Core BulkExtensions |
| Full-text search | 100K rows | < 50ms | Database full-text index |

## Next.js Rendering-Engine

| Metric | Target | Strategy |
| --- | --- | --- |
| LCP | < 2.5s | Server Components, streaming SSR |
| FID | < 100ms | Code splitting, lazy module loading |
| CLS | < 0.1 | Fixed dimensions, font preloading |
| Bundle size (initial) | < 100 KB | Tree shaking, dynamic imports |
| Build time | < 15s | Turbopack, incremental builds |
| Route navigation | < 200ms | Prefetching, client-side caching |

## Unendliche horizontale Skalierung

| Scenario | Capacity | Configuration |
| --- | --- | --- |
| Single server | 500 concurrent users | 8 core, 16 GB RAM |
| Horizontal (2 nodes) | 1,500 concurrent users | Load balanced, shared Redis |
| Horizontal (4 nodes) | 5,000 concurrent users | Kubernetes orchestration |
| Enterprise cluster | 10,000+ concurrent users | Auto-scaling, read replicas |

> [!TIP]
> Performance-Hinweis: Die enthaltenen mehrstufigen Dockerfiles garantieren die absolut kleinsten Container-Footprints, wodurch Instanz-Cluster in Millisekunden automatisch skalieren können.

---

## See Also

- [Datenbank-Agnostizismus](../../commercial-docs/14-technical)
- [Defensive Resilience-Architektur](../../commercial-docs/14-technical)



---

# Datenbank-Agnostizismus

Stellen Sie SCRIPE nahtlos auf SQL Server, PostgreSQL, Oracle oder SQLite bereit, ohne eine einzige Abfrage neu zu schreiben.

SCRIPE nutzt Entity Framework Core, um Datenbankinteraktionen vollständig zu abstrahieren. Wählen Sie die relationale Engine, die zu Ihrem Lizenzbudget, Ihren High-Availability-Anforderungen oder Ihren Unternehmensvorgaben passt. Die Einstellung Database.Mode ('Single' oder 'Multi') steuert, ob alle Module eine gemeinsame Datenbank nutzen oder jedes seine eigene erhält — konfigurierbar ohne Code-Änderungen.

## Agnostische Deployment-Engines

SCRIPE behandelt die Datenbank als austauschbare Persistenzschicht. Unser Repository-Pattern isoliert providerspezifische Logik sauber.

| Database | Use Case | License | Switch Effort |
| --- | --- | --- | --- |
| SQL Server 2022 | Enterprise Windows, Azure | Commercial | Config only |
| PostgreSQL 16 | Open-source, Linux, cost-sensitive | Free (MIT) | Config only |
| Oracle 21c | Banking, government, legacy | Commercial | Config only |
| SQLite | Dev/test, edge, embedded | Public domain | Config only |

## Reibungsloser Providerwechsel

Wechseln Sie den Datenbankanbieter über eine einzige Zeile in der appsettings.json. Schalten Sie zwischen Single-Datenbank-Modus (alle Module teilen eine DB) und Multi-Datenbank-Modus (jedes Modul hat seine eigene DB) mit der Database.Mode-Einstellung um. Wechseln Sie nahtlos von einer einzelnen PostgreSQL-Instanz in der Entwicklung zu isolierten Oracle-RAC-Datenbanken pro Modul in der Produktion.

<!-- Switch Database — Single Config Change -->
```json
// appsettings.json — just change these two values
{
  "DatabaseSettings": {
    "DBProvider": "postgresql",        // or "mssql", "oracle", "sqlite"
    "ConnectionString": "Host=localhost;Database=scripe;Username=admin;Password=..."
  }
}

// That's it. No code changes. No migration rewrites. No data layer rebuild.
```

## Provider-unabhängige Fähigkeiten

| Feature | SQL Server | PostgreSQL | Oracle | SQLite |
| --- | --- | --- | --- | --- |
| Global query filters | ✓ | ✓ | ✓ | ✓ |
| Soft delete filtering | ✓ | ✓ | ✓ | ✓ |
| Multi-tenant isolation | ✓ | ✓ | ✓ | ✓ |
| JSON columns | ✓ | ✓ | ✓ | ✗ |
| Full-text search | ✓ | ✓ | ✓ | ✗ |
| Bulk operations | ✓ | ✓ | ✓ | ✓ |
| Migrations | ✓ | ✓ | ✓ | ✓ |
| Connection pooling | ✓ | ✓ | ✓ | N/A |
| Distributed transactions | ✓ | ✓ | ✓ | ✗ |
| Compiled queries | ✓ | ✓ | ✓ | ✓ |

## Transaktionale Schema-Evolutionen

Die Deployment-Engine wertet den aktuellen Datenbankstatus aus und wendet ausstehende Operationen beim Booten automatisch an. Jede Migration wird als Transaktion ausgeführt – entweder das gesamte Schema wird perfekt aktualisiert oder das System macht einen sicheren Rollback.

### Step 1: Automatisierte Multi-Schema-Generierung

Vergessen Sie manuelle SQL-Skripte. SCRIPE nutzt EF Core Code-First Migrations und generiert automatisch spezifische Syntax für Ihren gewählten Provider.

### Step 2: Deterministische Deployments

Stellen Sie Schemaänderungen sicher über Entwicklungs-, Staging- und Produktionsumgebungen hinweg bereit, indem Sie unsere deterministisch isolierten Migrations-Bundles verwenden.

### Step 3: Sichere gleichzeitige Upgrades

Verfolgen Sie angewendete Migrationen in einer dedizierten Historientabelle, um sicherzustellen, dass verteilte Cluster nicht versuchen, das Schema gleichzeitig zu ändern.

### Step 4: Transformationen ohne Ausfallzeiten

Für komplexe Schema-Refaktorierungen bietet SCRIPE Pre/Post-Migrations-Hooks, die Datentransformationen ohne Ausfallzeiten (Zero-Downtime) ermöglichen.

## Optimierte Abfragekompilierung

| Database | Latency (p50) | Throughput | Best Scenario |
| --- | --- | --- | --- |
| SQL Server | ~30ms | ~1,800 req/s | Windows, Azure SQL |
| PostgreSQL | ~35ms | ~1,500 req/s | Linux, containers |
| Oracle | ~40ms | ~1,200 req/s | Enterprise, high-concurrency |
| SQLite | ~5ms | ~500 req/s | Single-user, testing |

> [!TIP]
> Tipp: Bei Microservice-Deployments sollten Sie erwägen, je nach den spezifischen Leistungsprofilen unterschiedliche Datenbankanbieter für verschiedene Bounded Contexts zu verwenden.

---

## See Also

- [Performance Benchmarks](../../commercial-docs/14-technical)
- [Abstrahierte Speicherinfrastruktur](../../commercial-docs/14-technical)



---

# Abstrahierte Speicherinfrastruktur

Abstrahierte, hyperskalierbare binäre Speicherarrays, die nahtlos Local Disk, AWS S3, Azure Blob und MinIO-Backends unterstützen.

Unternehmensanwendungen generieren Terabytes an Binärdaten. SCRIPE abstrahiert den physischen Speicherort vollständig. Sie können während der Inkubation auf der lokalen Festplatte beginnen und in der Produktion mit einem einzigen Konfigurationsstring in globale AWS S3-Buckets migrieren, ohne ein einziges Modul neu schreiben zu müssen.

## Unterstützte Storage Backends

Die Plattform injiziert den entsprechenden Speicheranbieter dynamisch über Dependency Injection basierend auf Umgebungsvariablen.

| Backend | Best For | Scalability | Cost |
| --- | --- | --- | --- |
| Local Disk | Development, small deployments | Limited to server disk | Free |
| Azure Blob Storage | Azure cloud deployments | Virtually unlimited | Pay per GB |
| AWS S3 | AWS cloud deployments | Virtually unlimited | Pay per GB |
| MinIO | On-premise, S3-compatible | Cluster scalable | Free (open-source) |
| Google Cloud Storage | GCP deployments | Virtually unlimited | Pay per GB |

## Speichersubsystem-Funktionen

### shield Kryptographische Pfadisolierung

Dateien werden physisch nach `[TenantId]` gruppiert (bucketed), was eine massive Datensicherheit garantiert.

### zap On-The-Fly Bildoptimierung

Hochgeladene Bilder automatisch komprimieren, in der Größe ändern und in moderne WebP-Formate konvertieren.

### server Multi-Part-Uploads

Streamen Sie zuverlässig massive Dateien im Gigabyte-Maßstab, ohne API-Nodes abstürzen zu lassen oder den Speicher zu erschöpfen.

### building Provider-Agnostizismus

Wechseln Sie Speicherparadigmen nahtlos über strikt standardisierte Schnittstellenabstraktionen.

## Sichere Dateiübertragung

| Feature | Capability | Notes |
| --- | --- | --- |
| Max file size | Configurable (default 50 MB) | Chunked upload for large files |
| Allowed types | Whitelist-based | Configurable per tenant |
| Virus scanning | ClamAV integration | Optional, scans on upload |
| Image processing | Auto-resize, thumbnails, WebP | On-the-fly transformation |
| CDN support | Integration ready | Cache headers, signed URLs |
| Retention policy | Auto-cleanup via background job | Configurable per file type |

## Dynamische Provider-Konfiguration

<!-- Storage Backend Configuration -->
```json
{
  "StorageSettings": {
    "Provider": "azure",
    "MaxFileSizeMB": 50,
    "AllowedExtensions": [".pdf", ".docx", ".png", ".jpg", ".xlsx"],
    "Azure": {
      "ConnectionString": "DefaultEndpointsProtocol=https;...",
      "ContainerName": "scripe-files"
    },
    "S3": {
      "AccessKey": "...",
      "SecretKey": "...",
      "BucketName": "scripe-files",
      "Region": "us-east-1"
    }
  }
}
```

## Absolute Herstellerunabhängigkeit

Die Schnittstelle `IStorageService` entkoppelt Ihre Geschäftslogik absolut vom Cloud-Anbieter. Der Wechsel von Anbietern ist streng genommen eine Infrastruktur-Konfigurationsoperation, die Sie vollständig vor Vendor-Lock-in schützt.

### Step 1: 1. Lokale Entwicklung

Entwickeln Sie in rasender Geschwindigkeit mit dem lokalen Dateisystem.

### Step 2: 2. Staging-Infrastruktur

Stellen Sie nahtlos in der Staging-Umgebung mithilfe von Open-Source-MinIO-Containern bereit.

### Step 3: 3. Unendliche Produktionsskalierung

Skalieren Sie unendlich in der Produktion mit AWS S3 oder Azure Blob Storage.

---

## See Also

- [Datenbank-Agnostizismus](../../commercial-docs/14-technical)
- [Defensive Resilience-Architektur](../../commercial-docs/14-technical)



---

# Defensive Resilience-Architektur

Fehlertoleranz auf militärischem Niveau durch intelligente Retry-Pipelines, automatisierte Circuit Breaker und elegante Fallback-Strategien.

In einer verteilten Enterprise-Umgebung sind Netzwerkausfälle keine Möglichkeit; sie sind eine mathematische Gewissheit. SCRIPE ist darauf ausgelegt, katastrophale externe Ausfälle zu überleben, ohne das Kern-Benutzererlebnis zu beeinträchtigen.

## Automatisierte Circuit Breakers

Wenn ein Zahlungsgateway eines Drittanbieters offline geht, 'lösen' die Circuit Breaker (Schutzschalter) von SCRIPE nach einem konfigurierten Schwellenwert von Fehlern sofort aus. Dies verhindert physisch, dass Ihre Anwendung Tausende zum Scheitern verurteilte Anfragen sendet, und gibt dem externen Dienst Zeit, sich zu erholen, während Ihre App schnell fehlschlägt (fail-fast).

**Circuit Breaker States**

```mermaid
graph LR
    closed(["Closed (Normal)"])
    open["Open (Failing)"]
    half{{"Half-Open (Testing)"}}
    closed -->|"N failures"| open
    open -->|"Timeout expires"| half
    half -->|"Success"| closed
    half -->|"Failure"| open
```

## Jittered Exponential Backoff

| Pattern | Implementation | Use Case |
| --- | --- | --- |
| Exponential backoff | 1s, 2s, 4s, 8s... | External API calls |
| Retry with jitter | Random ± 20% of delay | Prevent thundering herd |
| Circuit breaker + retry | Polly combined policies | Database connections |
| Bulkhead isolation | Semaphore-based limits | Prevent cascade failures |
| Timeout | Configurable per operation | Long-running queries |
| Fallback | Default response on failure | Degraded functionality |

## Dynamische Richtlinienkonfiguration

<!-- Resilience Pipeline Configuration -->
```csharp
// Program.cs — Configure resilience for HTTP clients
builder.Services
    .AddHttpClient("ExternalApi")
    .AddResilienceHandler("standard", builder =>
    {
        builder.AddRetry(new RetryStrategyOptions<HttpResponseMessage>
        {
            MaxRetryAttempts = 3,
            BackoffType = DelayBackoffType.Exponential,
            UseJitter = true
        });
        builder.AddCircuitBreaker(new CircuitBreakerStrategyOptions<HttpResponseMessage>
        {
            FailureRatio = 0.5,
            SamplingDuration = TimeSpan.FromSeconds(30),
            BreakDuration = TimeSpan.FromSeconds(15)
        });
        builder.AddTimeout(TimeSpan.FromSeconds(10));
    });
```

## Proaktive Gesundheits-Telemetrie

SCRIPE wartet nicht darauf, dass ein Benutzer einen Fehler meldet. Das System führt kontinuierlich proaktive Health Checks gegen Datenbanken, Caches und Drittanbieter-APIs durch. Wenn eine Verschlechterung festgestellt wird, versucht es automatisch Abhilfemaßnahmen oder alarmiert sofort DevOps.

| Health Check | Endpoint | Monitors |
| --- | --- | --- |
| Liveness | /health/live | App is running |
| Readiness | /health/ready | App can serve requests |
| Database | /health/db | Database connectivity |
| Redis | /health/cache | Cache availability |
| Storage | /health/storage | File storage access |

## Elegante Graceful Degradation

Wenn eine externe Abhängigkeit fehlschlägt, stürzt das System nicht ab – es degradiert elegant. Wenn die Live-API für Versandtarife nicht erreichbar ist, stellt SCRIPE automatisch die zuletzt bekannten, zwischengespeicherten Tarife bereit, um sicherzustellen, dass Checkout-Abläufe ununterbrochen bleiben.

- Cache serves stale data when database is temporarily unavailable
- Email queue stores messages for delivery when SMTP is down
- Background jobs retry with exponential backoff on transient failures
- Read-only mode when write replicas are unreachable
- Static fallback pages when application server is under maintenance

> [!TIP]
> Architektonischer Tipp: Schreiben Sie niemals Standard-try/catch-Blöcke für Netzwerkaufrufe. Nutzen Sie immer die zentralisierten Polly HTTP-Interceptoren, die in der gesamten Plattform injiziert werden.

---

## See Also

- [Performance Benchmarks](../../commercial-docs/14-technical)
- [Observability & Telemetrie](../../commercial-docs/14-technical)



---

# Observability & Telemetrie

Forensisches strukturiertes Logging, Zero-Downtime Health Probes, Prometheus-Metriken und verteiltes Tracing mit OpenTelemetry.

Sie können nicht verwalten, was Sie nicht messen können. SCRIPE integriert einen Elite-Observability-Stack, der SREs und DevSecOps-Teams forensische Echtzeiteinblicke in das verteilte Verhalten der Plattform bietet.

## Strukturiertes forensisches Logging

Traditionelle Textprotokolle sind bei Skalierung nutzlos. SCRIPE nutzt Serilog, um tief strukturiert JSON-Ereignisprotokolle zu generieren, die automatisch mit Correlation-IDs, Mandantenkontexten und Maschinennamen angereichert werden, um sie sofort in Datadog oder ELK abfragen zu können.

| Sink | Purpose | Configuration |
| --- | --- | --- |
| Console | Development debugging | Always enabled in dev |
| File | Persistent log storage | Rolling file, configurable size/retention |
| Seq | Structured log search | HTTP sink, real-time dashboard |
| Application Insights | Azure cloud monitoring | Connection string in appsettings |
| Elasticsearch | Log aggregation & search | Bulk indexing, Kibana dashboards |
| Grafana Loki | Lightweight log aggregation | Push-based, label filtering |

```json
{
  "Serilog": {
    "MinimumLevel": { "Default": "Information" },
    "WriteTo": [
      { "Name": "Console" },
      { "Name": "File", "Args": { "path": "logs/scripe-.log", "rollingInterval": "Day" } },
      { "Name": "Seq", "Args": { "serverUrl": "http://localhost:5341" } }
    ],
    "Enrich": ["FromLogContext", "WithMachineName", "WithThreadId"]
  }
}
```

## OpenTelemetry-Integration

Durch die Integration von OpenTelemetry-Standardprotokollen macht SCRIPE Tausende von internen Plattformmetriken direkt für Ihre bestehenden Prometheus- und Grafana-Dashboards zugänglich.

### bar-chart API-Request-Durchsatz

Überwachen Sie Latenz-Perzentile (p95, p99), Payload-Größen und präzise Ausführungsdauern pro Endpunkt.

### database Datenbank-Pool Erschöpfung

Verfolgen Sie aktive Verbindungen, langsame Abfrageausführungen und Befehlskompilierungszeiten direkt von EF Core.

### zap Redis-Cache-Wirksamkeit

Überwachen Sie kontinuierlich Speicherfragmentierung, Treffer-/Fehl-Raten (Hit/Miss) und Räumungsmetriken (Eviction), um die Leistung abzustimmen.

### users Authentifizierungsgeschwindigkeit

Verfolgen Sie Login-Erfolge, Brute-Force-Versuche und spezifische Mandantenaktivitäten in Echtzeit.

| Metric | Type | Description |
| --- | --- | --- |
| scr_http_requests_total | Counter | Total HTTP requests by method, path, status |
| scr_http_request_duration_ms | Histogram | Request latency distribution |
| scr_db_query_duration_ms | Histogram | Database query execution time |
| scr_cache_hits_total | Counter | Cache hit/miss ratio tracking |
| scr_active_sessions | Gauge | Currently active user sessions |
| scr_background_jobs_total | Counter | Background job executions by type |

## Serviceübergreifendes verteiltes Tracing

In einem Microservice-Deployment kann ein einziger Klick fünf isolierte Dienste durchqueren. Verteiltes Tracing injiziert und propagiert Correlation-IDs durch HTTP-Header, sodass Sie komplexe Request-Journeys visuell abbilden und den Flaschenhals-Service sofort identifizieren können.

- OpenTelemetry SDK integration for automatic instrumentation
- W3C Trace Context propagation across service boundaries
- Correlation IDs in all log entries for request tracing
- Database query spans with parameter capture
- HTTP client spans for external API calls
- Custom activity sources for business-critical operations

## Kubernetes-Native Probes

Out-of-the-box Kubernetes-native Liveness- und Readiness-Probes. Die API meldet kontinuierlich selbst den Betriebsstatus der SQL-Datenbank, des Redis-Caches und externer Abhängigkeiten. Fällt ein Node aus, nimmt ihn der Orchestrator sofort aus der Load-Balancer-Rotation.

| Endpoint | Check | Response |
| --- | --- | --- |
| /health | Overall system health | Healthy / Unhealthy / Degraded |
| /health/ready | Readiness for traffic | Dependencies available |
| /health/live | Liveness probe | Process is running |
| /health/db | Database connectivity | Connection pool status |
| /health/cache | Cache connectivity | Redis/memory status |

## Schwellenwertbasierte Alarmierung

Visuelle Dashboards bedeuten nichts, wenn niemand hinsieht. Konfigurieren Sie strikte Basis-Grenzwerte – zum Beispiel, wenn 500er Fehler in die Höhe schnellen oder die CPU der Datenbank 80 % überschreitet – und lösen Sie automatisch Incident-Response-Protokolle über Slack oder PagerDuty aus.

| Alert | Condition | Severity |
| --- | --- | --- |
| High error rate | > 5% of requests return 5xx | Critical |
| Slow response time | P95 latency > 2 seconds | Warning |
| Database connection pool | > 80% connections in use | Warning |
| Disk space | < 10% free space | Critical |
| Failed background jobs | > 3 consecutive failures | Warning |
| Certificate expiry | < 30 days until expiry | Warning |

> [!TIP]
> Tipp für Führungskräfte: Implementieren Sie verteiltes Tracing, um eine einzelne Benutzeranfrage nahtlos über alle bereitgestellten Microservices hinweg zu verfolgen.

---

## See Also

- [Defensive Resilience-Architektur](../../commercial-docs/14-technical)
- [Performance Benchmarks](../../commercial-docs/14-technical)



---

# Hochleistungsfähiges deterministisches Tooling

Steigern Sie den Engineering-Durchsatz um eine Größenordnung. Die proprietäre SCRIPE-CLI beseitigt architektonische Reibungsverluste, indem sie bei Bedarf deterministisch fehlerfreie Clean-Architecture-Topologien generiert.

SCRIPE ist nicht nur ein Anwendungs-Framework, es ist ein Entwickler-Multiplikator im industriellen Maßstab. Unsere maßgeschneiderte, plattformübergreifende CLI schafft Boilerplate dauerhaft ab. Durch die sofortige Verknüpfung komplexer mehrschichtiger Abhängigkeiten können Ihre Ingenieure sofort von lästiger Vorarbeit zur aggressiven Bereitstellung von Domain-Features übergehen.

## Generatives Lexikon

| Ausführungssyntax | Enterprise-Konzept | Befehlsbeispiel |
| --- | --- | --- |
| Module | Erstellen Sie sofort einen gesamten End-to-End Bounded Context. | pnpm run cli module new HR |
| Entity | Generieren Sie mathematisch fundierte DDD-Entitäten und -Konfigurationen. | pnpm run cli entity new HR Employee |
| Command | Erstellen Sie isolierte CQRS Create/Update/Delete-Mutationshandler. | pnpm run cli command new HR CreateEmployee |
| Query | Architektieren Sie leseoptimierte CQRS-Suchhandler transparent. | pnpm run cli query new HR GetEmployees |
| Migration | Kompilieren Sie autonom abstrakte providerübergreifende Datenbank-Migrationen. | pnpm run cli db migrations add HR Initial |
| Dev | Führen Sie die gesamte lokale containerisierte Mikro-Infrastruktur aus. | pnpm run dev |

## Die deterministische Scaffolding-Engine

Beseitigen Sie architektonischen Verfall an der Quelle. Die SCRIPE-CLI führt deterministisch komplexe Full-Stack-Scaffolding-Operationen durch – vom Kompilieren isolierter Entity Framework-Aggregate bis hin zu akribisch typisierten Next.js Zustand-Stores – in absoluter physischer Übereinstimmung mit strengen Clean-Architecture-Designprinzipien.

### Step 1: 1. Definition des Domain-Ziels

Geben Sie der CLI strikt den Namen des Bounded Context. Sie berechnet sofort die mehrschichtige strukturelle Topologie, die zur Unterbringung der neuen Funktion erforderlich ist.

### Step 2: 2. Handlebars-Ausführungsphase

Die Engine wertet nacheinander 66 eingebettete Handlebars-Layouts aus. Sie analysiert Namespaces, Entitätszuordnungen und React-Komponentenbaumstrukturen dynamisch und ohne menschliches Eingreifen.

### Step 3: 3. Absolute Abhängigkeitsverknüpfung

Jedes generierte C#-Repository und TypeScript-Zod-Schema wird autonom in den globalen Dependency-Injection-Containern registriert, wodurch Konfigurationsdrift und NullReference-Ausnahmen zur Laufzeit vollständig eliminiert werden.

### Step 4: 4. Sofortige Deployment-Bereitschaft

Innerhalb von 0,8 Sekunden wird die CLI beendet. Der gesamte End-to-End Bounded Context ist vollständig, kompiliert und aktiv gesichert. Ihre Ingenieure können sofort mit dem Schreiben reiner Geschäftslogik beginnen.

<!-- Continuous Deterministic Delivery (CDD) -->
```bash
$ pnpm run cli module new EnterpriseBilling

[SYS] Booting Deterministic Scaffolding Engine...
[SYS] Compiling 66 Handlebars Execution Matrices...

✓ Created Domain Layer [EnterpriseBilling.Domain]
  → Aggregates/BillingAccount.cs
  → ValueObjects/Currency.cs
  → Events/InvoiceGeneratedDomainEvent.cs
  
✓ Created Application Layer [EnterpriseBilling.Application]
  → Commands/GenerateInvoice/GenerateInvoiceCommand.cs
  → Commands/GenerateInvoice/GenerateInvoiceValidator.cs (FluentValidation)
  → Queries/GetAccountLedger/GetAccountLedgerQuery.cs
  
✓ Created Infrastructure Layer [EnterpriseBilling.Infrastructure]
  → Persistence/BillingAccountConfiguration.cs (EF Core)
  → Persistence/BillingAccountRepository.cs
  → Security/BillingPermissionSeeder.cs (RBAC Injection)

✓ Created Presentation Layer [EnterpriseBilling.Presentation]
  → Controllers/BillingController.cs (JWT Secured)
  
✓ Created Next.js Frontend [EnterpriseBilling.UI]
  → domain/entities/BillingAccount.ts (Zod Schema)
  → presentation/viewmodels/useBillingViewModel.ts (TanStack Query)
  → presentation/views/BillingDashboardView.tsx (Tailwind UI)
  
[VERIFY] Mathematical Clean Architecture Conformance: PASSED
[READY] Successfully generated 18 immutable artifacts in 0.8s.
```

## Nachweisbare architektonische Perfektion

| Architektonische Grenze | Generierte Topographie | Enthaltene funktionale Artefakte |
| --- | --- | --- |
| Domain-Engine | 2 Kern-Dateien | Klasse für reiche Entitäten, agnostische Repository-Spezifikationsschnittstelle. |
| Anwendungs-Pipeline (Application) | 4 Pipeline-Dateien | Create-Befehl + Handler, Listen-Abfrage + Handler, strenge Fluent Validation. |
| Infrastrukturschicht (Infrastructure) | 4 konkrete Dateien | Repository-Implementierung, EF Core-Mapping, DI-Auflösung, Berechtigungs-Seeding. |
| Präsentationsschicht (Presentation) | 5 modulare Dateien | Zod-Schema, TanStack Query-Integration, View, ViewModel-Orchestrator, DI-Registry. |
| Verbindendes Routing | 1 Einstiegspunkt | Next.js App Router-Layout und dynamischer Datenkonnektor. |

## Uneingeschränkte Vorlagenerweiterbarkeit

SCRIPE lehnt starre Generierungsbeschränkungen kategorisch ab. Das gesamte interne Schema wird durch 66 tiefgreifend konfigurierbare Handlebars-Vorlagen angetrieben, sodass Ihre Chefarchitekten das Rendering-Verhalten auf granularer Ebene überschreiben können. Jedes generierte Byte steht vollständig unter Ihrer Kontrolle.

- 66 unabhängige Handlebars-Dateien diktieren exakte syntaktische Layouts.
- Erzwingt mathematisch Clean Architecture und eliminiert physisch architektonischen Drift.
- Beseitigt die kognitive Belastung durch das Schreiben von Boilerplate-Code vollständig.
- REST-Endpunkte werden sofort mit strikter, auf den Mandanten beschränkter Kryptographie injiziert.
- Granulare Kontrolle über strenge scripe.config.json-Schemata.

---

## See Also

- [Clean Architecture](../../commercial-docs/15-developer)
- [API-Design & Architektur](../../commercial-docs/15-developer)



---

# Clean Architecture

Eine tiefgreifende Untersuchung der mathematisch isolierten Abhängigkeiten, DDD-Primitive und SOLID-Muster, die die SCRIPE-Core-Engine antreiben.

Verwandeln Sie chaotische Abhängigkeiten in tiefgreifende organisatorische Klarheit. Die Implementierung der Clean Architecture von SCRIPE verhindert physisch strukturellen Verfall und garantiert, dass Ihre Codebasis makellos, lesbar und über Jahrzehnte kontinuierlicher Iteration unendlich skalierbar bleibt.

## Strikte architektonische Schichtung

| Schicht | Verantwortung | Abhängigkeiten |
| --- | --- | --- |
| Domain | Entitäten, Wertobjekte, Domain-Ereignisse, Spezifikationen | Keine (reines C#) |
| Application (Anwendung) | Befehle, Abfragen, Validatoren, Verhaltensweisen | Nur Domain |
| Infrastructure (Infrastruktur) | Repositories, EF Core, Externe Dienste | Domain + Application |
| Presentation (Präsentation) | Controller, Middleware, API-Endpunkte | Application |

## Leistungsstarke CQRS-Operationen

Zerstören Sie transaktionale Engpässe. Durch die Trennung von Befehls- (Schreiben) und Abfrage- (Lesen) Verantwortlichkeiten über die AstraFlow mediator-Pipeline ermöglicht Ihnen SCRIPE, aggressive Datenaufnahme-Ströme unabhängig zu skalieren, zu cachen und zu optimieren, ohne die Leselatenz (Sub-Sekunden-Bereich) zu beeinträchtigen.

| Komponente | Zweck | Beispiel |
| --- | --- | --- |
| Command (Befehl) | Schreiboperation (Erstellen, Aktualisieren, Löschen) | CreateUserCommand |
| Query (Abfrage) | Leseoperation (Auflisten, Detail, Suche) | GetUsersQuery |
| Handler | Ausführung der Geschäftslogik | CreateUserCommandHandler |
| Validator | Eingabevalidierung (FluentValidation) | CreateUserValidator |
| Behavior (Verhalten) | Querschnittsbelange (Logging, Validierung, Caching) | ValidationBehavior<T> |

## Mathematisch nachweisbares SOLID-Design

### layers Single Responsibility (Einzige Verantwortung)

Jede Klasse orchestriert genau eine Operation, wodurch God-Classes und Merge-Konflikte dauerhaft eliminiert werden.

### zap Open/Closed Principle

Injizieren Sie kontinuierlich neue Enterprise-Funktionen über Schnittstellen, ohne jemals die praxiserprobte Kern-Engine zu mutieren.

### shield Dependency Inversion (Abhängigkeitsumkehr)

Hochrangige Richtlinien diktieren Low-Level-Details. Die Infrastruktur dient der Domain, niemals umgekehrt.

### building Interface Segregation (Schnittstellentrennung)

Laserfokussierte Verträge stellen sicher, dass Komponenten nur von den genauen Methoden abhängen, die sie zwingend benötigen.

## Domain-Driven Design Parität

Überbrücken Sie die Kluft zwischen technischer Implementierung und Geschäftsstrategie. Unsere robusten DDD-Primitive – Reiche Entitäten (Rich Entities), Wertobjekte (Value Objects) und Domain-Ereignisse (Domain Events) – stellen sicher, dass Ihre Codebasis die komplexe betriebliche Realität Ihres Unternehmens physisch widerspiegelt, was das System für Domain-Experten und Ingenieure gleichermaßen sofort verständlich macht.

## Frontend-Determinismus durch SOLID

SCRIPE erweitert die Backend-Disziplin direkt in das React-Ökosystem. Durch die strikte Trennung zustandsloser, schnell iterierender UI-Views von logiklastigen ViewModels garantieren wir absolute UI-Vorhersehbarkeit und eliminieren dauerhaft erratische Rendering-Verhalten.

<!-- SOLID View/ViewModel Pattern -->
```typescript
// View — Pure UI (~60 lines, zero logic)
export function EmployeeListView() {
  const vm = useEmployeeListViewModel();
  return (
    <div>
      <FilterSection {...vm.filters} />
      <StatisticsSection {...vm.statistics} />
      <GenericCrudView crud={vm.table} columns={vm.columns} />
    </div>
  );
}

// ViewModel — All Logic (composing section ViewModels)
export function useEmployeeListViewModel() {
  const filters = useFilterViewModel();
  const statistics = useStatisticsViewModel();
  const table = useCrudViewModel(config);
  const columns = [...]; // Defined here, not in View
  return { filters, statistics, table, columns };
}
```

## Der exponentielle ROI von Clean Design

| Vorteil | Auswirkung |
| --- | --- |
| Testbarkeit | Jede Schicht isoliert testbar, 80%+ Abdeckung erreichbar |
| Wartbarkeit | Änderungen an einer Schicht greifen nicht auf andere über |
| Skalierbarkeit | Einfaches Extrahieren von Modulen zu Microservices |
| Onboarding | Neue Entwickler verstehen die Struktur sofort |
| Flexibilität | Datenbank, Framework oder UI unabhängig austauschbar |

---

## See Also

- [Hochleistungsfähiges deterministisches Tooling](../../commercial-docs/15-developer)
- [API-Design & Architektur](../../commercial-docs/15-developer)



---

# API-Design & Architektur

Entdecken Sie die strengen RESTful API-Designprinzipien, die strikt durchgesetzte Versionierung und die vorhersehbaren Konventionen, die SCRIPE antreiben.

Die API-Oberfläche von SCRIPE ist auf Skalierbarkeit und Vorhersehbarkeit ausgelegt. Von einheitlichen Namenskonventionen bis hin zu standardisierter Paginierung und RFC 7807 Problem Details zur Fehlerbehandlung – unsere zustandslose (stateless) RESTful-Architektur gewährleistet eine reibungslose Integration für nachgelagerte Verbraucher.

## Enterprise-Konventionen

| Convention | Pattern | Example |
| --- | --- | --- |
| Resource naming | Plural nouns | /api/employees, /api/tenants |
| HTTP methods | Standard CRUD mapping | GET=Read, POST=Create, PUT=Update, DELETE=Remove |
| Pagination | page + pageSize query params | /api/employees?page=1&pageSize=20 |
| Filtering | Query parameters | /api/employees?department=eng&status=active |
| Sorting | orderBy query param | /api/employees?orderBy=name:asc |
| Search | search query param | /api/employees?search=john |
| Versioning | URL prefix (future) | /api/v1/employees |
| Nesting | Sub-resources | /api/tenants/{id}/users |

## Vorhersehbares Result-Pattern

SCRIPE eliminiert die try-catch-Hölle durch ein einheitliches Result-Pattern. Jede API-Antwort ist streng typisiert und mathematisch vorhersehbar, sodass Verbraucher standardisierte HTTP-Statuscodes erhalten, die eine identische JSON-Antwortstruktur umschließen, unabhängig davon, auf welches Modul zugegriffen wird.

<!-- Result Pattern — No Exceptions for Business Errors -->
```csharp
// Every handler returns Result<T>
public async Task<Result<EmployeeDto>> Handle(CreateEmployeeCommand cmd)
{
    // Validation happens in pipeline behavior (FluentValidation)
    
    var employee = Employee.Create(cmd.Name, cmd.Email);
    await _repository.AddAsync(employee);
    await _unitOfWork.SaveChangesAsync();
    
    return Result<EmployeeDto>.Success(_mapper.Map(employee));
}

// Controller auto-maps Result to HTTP response
// Result.Success → 200 OK
// Result.Failure → 400 Bad Request  
// Result.NotFound → 404 Not Found
// Result.Forbidden → 403 Forbidden
```

## Semantische Statuscodes

| Status Code | Meaning | When Used |
| --- | --- | --- |
| 200 OK | Success | GET, PUT, PATCH operations |
| 201 Created | Resource created | POST operations |
| 204 No Content | Success, no body | DELETE operations |
| 400 Bad Request | Validation error | Invalid input data |
| 401 Unauthorized | Not authenticated | Missing or invalid JWT |
| 403 Forbidden | Not authorized | Insufficient permissions |
| 404 Not Found | Resource missing | Non-existent entity |
| 409 Conflict | Duplicate resource | Unique constraint violation |
| 429 Too Many Requests | Rate limited | Exceeds rate limit |
| 500 Internal Error | Server error | Unhandled exceptions |

## Standardisierte Fehlerbehandlung

<!-- Consistent Error Response Format -->
```json
{
  "isSuccess": false,
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Email is already in use" },
    { "field": "name", "message": "Name must be at least 2 characters" }
  ],
  "traceId": "abc-123-def"
}
```

## Robuste Request-Pipeline

Die API-Pipeline nutzt einen hochoptimierten AstraFlow mediator-Request-Lebenszyklus. Jeder Endpunkt erbt automatisch Validierung, Leistungsverfolgung, Caching und Audit-Protokollierung, bevor auch nur eine einzige Zeile Geschäftslogik ausgeführt wird.

1. Request received → Controller forwards to AstraFlow mediator via .Send()
2. LoggingBehavior → In-process request logging & timing start
3. ValidationBehavior → FluentValidation runs before handler
4. FeatureCheckBehavior → Tenant edition feature/quota checks
5. CachingBehavior → Redis query caching lookup
6. Handler execution → Business logic runs
7. Response mapped → Result<T> → HTTP status code

## Interaktive Swagger-UI

Erkunden Sie die Live-Swagger/OpenAPI 3.0-Dokumentation, um sofort mit über 400 vorkonfigurierten Endpunkten zu interagieren. Wir generieren strenge OpenAPI-Spezifikationen, die eine nahtlose SDK-Generierung für Frontend- und Mobile-Plattformen ermöglichen.

---

## See Also

- [Clean Architecture](../../commercial-docs/15-developer)
- [Die RESTful Oberfläche](../../commercial-docs/16-integration)



---

# Automatisierte Resilienz & Testing

Eine tiefgehende Analyse der SCRIPE-Testpyramide: Blitzschnelle CQRS-Unit-Assertions, ephemere Docker-Datenbank-Integrationen und unerbittliche Playwright-UI-Automatisierung.

Ein kaskadierender Enterprise-Bug kostet Hunderttausende Dollar durch systemweite Ausfallzeiten. SCRIPE erzwingt eine rücksichtslose, mathematisch wasserdichte Teststrategie. Von isolierten Clean Architecture Logik-Tests bis hin zur destruktiven Headless-Browser-Automatisierung wird jedes einzelne Byte Code vor dem Mergen aggressiv geprüft und zertifiziert.

## Die geschichtete Code-Zertifizierungspyramide

### Step 1: End-To-End Simulation

Full Journey Validierung (UI bis DB)

### Step 2: Ephemere Integration

API Endpunkte & Physisches SQL

### Step 3: Reine Geschäftslogik

Domain + Application Schichten

### Step 4: Statische Codeanalyse

Syntax, Regeln & Typen

## Blitzschnelle isolierte Unit-Ausführung

Durch die strikte Einhaltung der Clean Architecture-Prinzipien bleibt die Geschäftslogik von SCRIPE physisch von HTTP-Kontexten und SQL-Schemata isoliert. Ihr Engineering-Team kann sofort Tausende von xUnit-Testsuiten in nur wenigen Millisekunden gegen Core-Handler und Domain-Entitäten ausführen, was die Entwicklergeschwindigkeit und das Vertrauen in Deployments maximiert.

<!-- Example Unit Test -->
```csharp
[Fact]
public async Task Authenticate_WithValidCredentials_ReturnsCryptographicTokenAndTriggersAudit()
{
    // Arrange
    var command = new AuthenticateTenantCommand("admin@enterprise.com", "S3cureP@ssword!");
    var handler = new AuthenticateTenantCommandHandler(
        _mockTenantRepository.Object, 
        _mockTokenGenerator.Object,
        _mockAuditLogger.Object
    );

    // Act
    var result = await handler.Handle(command, CancellationToken.None);

    // Assert
    result.IsSuccess.Should().BeTrue();
    result.Value.AccessToken.Should().NotBeNullOrWhiteSpace();
    
    // Mathematically certify that the Audit Trail was instantly invoked
    _mockAuditLogger.Verify(a => a.LogSecurityEventAsync(
        It.Is<SecurityEvent>(e => e.Type == SecurityEventType.TenantLoginSuccess)
    ), Times.Once);
}
```

## Ephemere Infrastruktur-Tests

Umfassendes Mocking der Datenbank führt zu gefährlichen False Positives. SCRIPE setzt Testcontainers ein, um reale physische Instanzen von PostgreSQL und Redis spezifisch für jede Test-Suite dynamisch bereitzustellen, auszuführen und zu zerstören. Dies stellt sicher, dass Ihre EF Core-Schemata gegen echte Infrastruktur getestet werden, anstatt gegen fragile In-Memory-Mocks.

- WebApplicationFactory für realistische HTTP-Pipeline-Tests
- TestContainers für Wegwerf-Datenbankinstanzen
- Automatisches Testdaten-Seeding und Cleanup
- Parallele Testausführung mit isolierten Datenbanken
- Authentifizierungs-Simulation mit Test-JWT-Tokens

## Unerbittliche End-To-End Browser-Automatisierung

User Acceptance Testing (UAT) darf sich nicht auf menschliches Versagen verlassen. Wir integrieren Playwright, um Headless-Chromium-Ausführungscluster hochzufahren. Diese Cluster simulieren massive, hochkomplexe Benutzerinteraktionen – führen komplette mandantenfähige Onboarding-Abläufe aus, validieren den Status der React-Komponenten und stellen sicher, dass die Benutzeroberfläche unter aggressiv chaotischen Bedingungen perfekt widerstandsfähig bleibt, bevor manuelle QA sie jemals berührt.

## Mathematische Test-Gewissheit

| Test-Typ | Framework | Abdeckungs-Ziel | Ausführungshäufigkeit |
| --- | --- | --- | --- |
| Unit (Backend) | xUnit + FluentAssertions | Domain + Application Schichten | Jeder Commit |
| Unit (Frontend) | Vitest + Testing Library | ViewModels + Utilities | Jeder Commit |
| Integration | WebApplicationFactory | API-Endpunkte + Datenbank | PR Merges |
| E2E | Playwright | Kritische User Flows | Nächtlich / Pre-Release |
| Statische Analyse | ESLint + TypeScript + Roslyn | 100% der Codebasis | Jedes Speichern (Save) |
| Performance | k6 / Artillery | Lasttests von Endpunkten | Pre-Release |

## Kontinuierliche Sicherheits- & Integritäts-Pipelines

Testen ohne absolute Automatisierung ist ein Risiko. Das mitgelieferte Repository wird nativ mit einer massiv parallelisierten GitHub Actions / GitLab CI-Pipeline ausgeliefert. Sie verbarrikadiert aktiv den `main`-Branch und weist physisch jeden Code zurück, der Domänengrenzen verletzt, mathematische Assertions nicht besteht oder Regressionen auslöst.

### Step 1: 1. Sterile Umgebungs-Initialisierung

Absolute Isolierung der Ausführungsumgebung. Bei jedem Pull Request stellt die CI-Pipeline Compiler-Toolchains deterministisch in einem hermetisch abgeriegelten, sterilen Linux-Container wieder her – wodurch 'bei mir funktioniert es'-Ausreden mathematisch ausgerottet werden.

### Step 2: 2. Reine Logik-Validierung

Führen Sie die blitzschnelle xUnit-Suite mit intelligent gemockten Repositories aus. Dies garantiert, dass die CQRS-Geschäftslogik der reinen Application-Schicht in Millisekunden geprüft und zertifiziert wird, ohne eine physische Datenbankverbindung herzustellen.

### Step 3: 3. Ephemere Integrations-Telemetrie

Injizieren Sie temporäre (ephemere) Docker-Datenbanken mithilfe von Testcontainers. Dies garantiert, dass EF Core LINQ-Projektionen, globale Abfragefilter und physische Datenbank-Migrationen fehlerfrei gegen echte SQL-Engines ausgeführt werden, bevor sie sich selbst zerstören.

### Step 4: 4. Automatisierte Cross-Browser-Automatisierung

Lösen Sie massive Playwright-Browser-Cluster aus. Headless-Chromium-Worker missbrauchen unerbittlich die kompilierte Next.js-Benutzeroberfläche und interagieren aggressiv mit jeder React-Komponente, um die End-to-End-Benutzerreise (User Journey) definitiv zu zertifizieren.

> [!TIP]
> Architektonische Direktive: Streben Sie nicht nach Vanity-Metriken. Erzwingen Sie eine Baseline von 100 % Abdeckung für Kern-Domain-Entitäten und CQRS-Handler und nutzen Sie Playwright UI-Cluster, um die Presentation-Oberfläche abzudecken.

---

## See Also

- [Clean Architecture](../../commercial-docs/15-developer)
- [CI/CD & DevOps-Automatisierung](../../commercial-docs/16-integration)



---

# Die RESTful Oberfläche

Eine makellose, vollständig dokumentierte RESTful API-Oberfläche mit dynamischer Filterung, Cursor-basierter Paginierung und reichen HATEOAS-Antworten.

Das Backend ist nicht nur ein Datenbank-Wrapper; es ist eine akribisch gestaltete HTTP-Oberfläche. SCRIPE bietet eine makellose RESTful API, die sich strikt an Standard-HTTP-Verben, Statuscodes und Hypermedia-Konventionen hält.

## Strikte Controller-Topographie

| Controller | Endpunkte | Beschreibung |
| --- | --- | --- |
| AuthController | 8 | Login, Registrierung, 2FA, Passwort-Reset, Sessions |
| UserController | 27 | CRUD, Bulk-Ops, Enterprise-Operationen |
| RoleController | 12 | Rollenverwaltung, Berechtigungszuweisung |
| TenantController | 10 | Mandanten-Lebenszyklus, Einstellungen, Aktivierung |
| AuditController | 6 | Audit-Log Abfrage, Export, Streaming |
| NotificationController | 5 | Push-Benachrichtigungen, als gelesen markieren, Präferenzen |
| FileController | 4 | Upload, Download, Löschen, Metadaten |
| TemplateController | 5 | E-Mail/Nachrichten-Vorlagen CRUD, Vorschau |
| MenuController | 6 | Dynamisches Menümanagement, Overrides |
| SettingsController | 4 | Systemeinstellungen, Mandanteneinstellungen |
| DashboardController | 3 | KPI-Daten, Chart-Daten, Zusammenfassungen |
| WebhookController | 5 | Abonnementverwaltung, Event-Katalog |
| RecycleBinController | 4 | Soft-deleted Elemente, Wiederherstellen, Purge |
| EditionsController | 11 | Edition CRUD, Funktionen, Versionierung, Rollout |
| FeaturesController | 5 | Feature CRUD, Wertetypen, Systemfunktionen |
| SubscriptionsController | 12 | Zuweisen, Hochstufen, Herabstufen, Lebenszyklus, Auswirkungsanalyse |
| TenantFeaturesController | 4 | Mandantenspezifische Überschreibungen, aufgelöste Funktionen |

## Standardisierte, vorhersehbare Payloads

Kein Parsen zufälliger Fehlerstrings mehr. Jede API-Antwort – ob erfolgreich oder ein katastrophaler Ausfall – ist in unserer standardisierten `Result<T>` Problem Details-Struktur verpackt, die absolute Vorhersehbarkeit für Frontends und Drittanbieter-Konsumenten garantiert.

<!-- Standard API Response -->
```json
// Success response
{
  "succeeded": true,
  "data": { ... },
  "message": "Operation completed successfully"
}

// Error response
{
  "succeeded": false,
  "errors": ["Validation failed: Email is required"],
  "errorCode": "VALIDATION_ERROR"
}
```

## Cursor & Offset Paginierung

<!-- Paginated Response Format -->
```json
{
  "data": [...],
  "pagination": {
    "currentPage": 1,
    "pageSize": 20,
    "totalPages": 5,
    "totalCount": 95,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

## Strikte kryptographische Autorisierung

Jeder einzelne Controller ist standardmäßig gesperrt. SCRIPE verwendet eine robuste JWT-Token-Validierung, die präzise, granulare Berechtigungen und validierte Mandanten-Claims (Tenant Claims) erfordert, bevor ein einziges Byte JSON zurückgegeben wird.

<!-- Authentication Header -->
```text
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
X-Tenant-Id: 550e8400-e29b-41d4-a716-446655440000
```

## Interaktive OpenAPI-Portale

Wir generieren umfassende, tief annotierte Swagger (OpenAPI 3.0)-Dokumentation direkt aus dem C#-Quellcode zur Laufzeit. Entwickler können authentifizierte Payloads direkt in ihrem Browser interaktiv testen, sobald das System bootet.

- Automatisch generiert aus Controller-Attributen und XML-Dokumentation
- Try-it-out-Modus zum direkten Testen von Endpunkten
- JWT-Authentifizierungsunterstützung in der Swagger-UI
- Request/Response-Schema-Dokumentation mit Beispielen
- Gruppiert nach Controller für einfache Navigation
- Verfügbar unter /swagger im Entwicklungsmodus

---

## See Also

- [High-Volume Webhook-Dispatch](../../commercial-docs/16-integration)
- [API-Design & Architektur](../../commercial-docs/15-developer)



---

# High-Volume Webhook-Dispatch

Ein massiv resilienter, asynchroner, ereignisgesteuerter Webhook-Dispatcher, der eine sichere, sofortige Datensynchronisierung mit immensen externen APIs ermöglicht.

Moderne Enterprise-Systeme müssen kommunizieren. Anstatt Clients zu zwingen, Ihre REST-API aggressiv abzufragen (Polling), enthält SCRIPE einen nativen, massiv effizienten ausgehenden Webhook-Dispatcher. Pushen Sie kritische Domain-Ereignisse sofort und sicher über HTTPS an jedes externe System.

## Global unterstützte Broadcast-Ereignisse

| Event | Trigger | Payload |
| --- | --- | --- |
| user.created | New user registration | User details, tenant, role |
| user.updated | User profile change | Changed fields, before/after |
| user.deleted | User soft-deleted | User ID, tenant, timestamp |
| tenant.created | New tenant provisioned | Tenant settings, parent |
| tenant.deactivated | Tenant suspended | Tenant ID, reason, timestamp |
|  | Permission assignment | Role, added/removed permissions |
| entity.created/updated/deleted | Any entity CRUD | Entity type, ID, changes |
|  | Failed login attempt | Email, IP, attempt count |

## Kryptographische HMAC-Signaturen

Jeder ausgehende Payload ist sicher mit einer HMAC-SHA256 Signatur signiert, die aus dem geheimen Schlüssel (Secret Key) des Mandanten generiert wird. Drittanbieter-Integrationen können definitiv verifizieren, dass der Webhook von Ihren SCRIPE-Servern stammte und der Payload global nicht abgefangen oder manipuliert wurde.

<!-- Webhook Delivery Security -->
```text
POST /your-webhook-endpoint HTTP/1.1
Content-Type: application/json
X-Webhook-Signature: sha256=abc123...
X-Webhook-Id: evt_abc123
X-Webhook-Timestamp: 2026-02-20T12:00:00Z

{
  "event": "user.created",
  "timestamp": "2026-02-20T12:00:00Z",
  "tenantId": "tenant_123",
  "data": { ... }
}

// Verify: HMAC-SHA256(secret, body) == X-Webhook-Signature
```

## Exponentieller persistenter Backoff

Wenn der Server eines Abonnenten offline geht, verwirft SCRIPE den Payload nicht. Mithilfe eines intelligenten, exponentiell verzögerten persistenten Outbox-Patterns wird die Anfrage mathematisch wiederholt (z.B. 5 Sekunden, 1 Minute, 1 Stunde, 1 Tag), bis der Empfang durch einen HTTP 2xx-Status bestätigt wird.

| Attempt | Delay | Timeout |
| --- | --- | --- |
| 1st | Immediate | 30 seconds |
| 2nd | 1 minute | 30 seconds |
| 3rd | 5 minutes | 30 seconds |
| 4th | 30 minutes | 30 seconds |
| 5th | 2 hours | 30 seconds |
| 6th (final) | 12 hours | 30 seconds |

## Forensisches Dispatch-Auditing

| Log Field | Description |
| --- | --- |
| Event ID | Unique identifier for the webhook delivery |
| Status | Pending, Delivered, Failed, Retrying |
| HTTP Status | Response code from your endpoint |
| Duration | Time taken for delivery (ms) |
| Attempt # | Current retry attempt number |
| Response Body | First 500 chars of response (for debugging) |

## Dynamische Abonnementverwaltung

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/webhooks` | [List subscriptions] | Required | `Webhooks.View` |
| `POST` | `/api/webhooks` | [Create subscription] | Required | `Webhooks.Create` |
| `PUT` | `/api/webhooks/{id}` | [Update subscription] | Required | `Webhooks.Update` |
| `DELETE` | `/api/webhooks/{id}` | [Delete subscription] | Required | `Webhooks.Delete` |
| `POST` | `/api/webhooks/{id}/test` | [Send test event] | Required | `Webhooks.View` |
| `GET` | `/api/webhooks/{id}/logs` | [View delivery logs] | Required | `Webhooks.View` |

---

## See Also

- [Die RESTful Oberfläche](../../commercial-docs/16-integration)
- [Resiliente E-Mail-Infrastruktur](../../commercial-docs/16-integration)



---

# Resiliente E-Mail-Infrastruktur

Asynchrone, warteschlangenbasierte Transaktions-E-Mail-Zustellung mit reichem, anpassbarem Scriban-Templating.

Transaktionskommunikation darf niemals eine API-Anfrage blockieren. SCRIPE beinhaltet ein Outbox-Pattern- und Queue-basiertes Versand-System, das Background-Worker-Prozesse nutzt, um eine hyperschnelle, zuverlässige E-Mail-Zustellung über Standard-SMTP oder direkte REST-APIs wie SendGrid und Mailgun zu garantieren.

## Die Transaktions-Pipeline

**Email Delivery Pipeline**

```mermaid
graph LR
    trigger["Business Event"]
    resolve(["Resolve Template"])
    render(["Scriban Render"])
    queue{{"Channel Queue"}}
    send(["SMTP / SendGrid"])
    retry["Retry on Failure"]
    trigger --> resolve
    resolve --> render
    render --> queue
    queue --> send
    send -->|"Failed"| retry
```

## Agnostische Transport-Anbieter

| Provider | Configuration | Use Case |
| --- | --- | --- |
| SMTP | Host, port, credentials | Self-hosted, on-premise |
| SendGrid | API key | Cloud, high-volume delivery |
| Mailgun | API key + domain | Developer-friendly API |
| Amazon SES | Access key + region | AWS infrastructure |
| Custom | Implement IEmailSender | Any provider via adapter |

## Intelligentes Scriban-Templating

Schreiben Sie Logik direkt in Ihre E-Mail-Layouts. Mit der blitzschnellen Scriban-Templating-Sprache können Sie bedingte Blöcke ausführen, über Elemente iterieren und Daten perfekt formatieren, ohne Geschäftslogik in Ihre Anwendungsschicht auslaufen zu lassen.

| Feature | Description |
| --- | --- |
| Scriban engine | Full Liquid-compatible templating with loops, conditions, filters |
| Bilingual | Arabic and English templates with automatic language detection |
| Placeholder validation | Schema-validated variables prevent runtime template errors |
| Live preview | WYSIWYG editor with real-time rendering in the admin panel |
| Version history | Track template changes with rollback capability |

## Enterprise-Zustellungsfunktionen

### zap Background-Versand

APIs antworten strikt unter 50ms, während schwere String-Manipulationen und externe Netzwerkaufrufe an persistente Hintergrunddienste delegiert werden.

### globe Zweisprachiges Template-Routing

Erkennen Sie automatisch Mandanten-Lokalisierungen und versenden Sie hochgradig personalisierte HTML-E-Mails in Arabisch (RTL) oder Englisch (LTR) aus streng kategorisierten Vorlagen.

### shield Exponential Backoff

Behandeln Sie temporäre Netzwerkpartitionen oder Rate-Limits von externen Anbietern elegant mit integrierten, konfigurierbaren resilienten Retry-Richtlinien.

### bar-chart Audit & Zustellungsverfolgung

Erfassen Sie die Versand-ID, den exakten Zeitstempel und die Provider-Antwort für jede einzelne gesendete E-Mail, wodurch ein unbestreitbarer Audit-Trail entsteht.

## Dynamische SMTP-Konfigurationen

<!-- Email Configuration -->
```json
{
  "EmailSettings": {
    "Provider": "smtp",
    "FromEmail": "no-reply@scripe.org",
    "FromName": "SCRIPE Platform",
    "Smtp": {
      "Host": "smtp.office365.com",
      "Port": 587,
      "EnableSsl": true
    },
    "RetryPolicy": {
      "MaxRetries": 3,
      "BackoffSeconds": [30, 120, 600]
    }
  }
}
```

---

## See Also

- [High-Volume Webhook-Dispatch](../../commercial-docs/16-integration)
- [Dynamisches Nachrichten-Templating](../../commercial-docs/12-enterprise)



---

# CI/CD & DevOps-Automatisierung

Schlüsselfertige, praxiserprobte Konfigurationen für kontinuierliche Integration und Bereitstellung (CI/CD).

SCRIPE eliminiert das 'works on my machine'-Syndrom. Vom ersten Tag an erhalten Sie CI/CD-Pipeline-Definitionen auf Enterprise-Niveau, die Tests, Containerisierung und Bereitstellung auf AWS, Azure, GCP oder Bare-Metal automatisieren.

## Automatisierte Workflows

**CI/CD Pipeline**

```mermaid
graph LR
    push["Git Push"]
    lint(["Lint + Type Check"])
    test(["Unit Tests"])
    build{{"Build"}}
    int(["Integration Tests"])
    deploy["Deploy"]
    push --> lint
    lint --> test
    test --> build
    build --> int
    int --> deploy
```

## Umgebungsparität

| Environment | Trigger | Purpose | Database |
| --- | --- | --- | --- |
| Development | Every commit | Developer testing | SQLite / Local SQL |
| Staging | PR merge to develop | QA testing | Staging SQL Server |
| UAT | Manual trigger | User acceptance | UAT database |
| Production | Tag release | Live deployment | Production cluster |

## Mehrstufige Dockerisierung

Produktionsreife Dockerfiles werden direkt bei der Generierung bereitgestellt. Sie beinhalten mehrstufige Alpine-Linux-Builds, die die Angriffsfläche drastisch reduzieren und unglaublich kleine, schnell startende Container-Payloads erzeugen.

<!-- Docker Deployment Commands -->
```bash
# Build and run with Docker Compose
docker-compose up -d

# Scale specific services
docker-compose up -d --scale hr-service=3

# Health check
curl http://localhost:5000/health/ready
```

## Agnostisches Hosting

| Platform | Support Level | Notes |
| --- | --- | --- |
| Azure App Service | Full | Recommended for Azure shops |
| AWS ECS / Fargate | Full | Container-based deployment |
| IIS (Windows) | Full | Traditional Windows hosting |
| Linux (systemd) | Full | Direct Kestrel hosting |
| Docker / Kubernetes | Full | Container orchestration |
| On-Premise | Full | Air-gapped environments |

---

## See Also

- [Deployment-Architekturen](../../commercial-docs/11-platform)
- [Automatisierte Resilienz & Testing](../../commercial-docs/15-developer)



---

# Kommerzielle Lizenzierung & ROI

Transparente, vorhersehbare und skalierbare Lizenzstrukturen, entwickelt für technische Gründer und massive Unternehmenseinheiten gleichermaßen.

Im Gegensatz zu SaaS-Modellen, die Ihr Wachstum mit nutzungsabhängigen Rechnungen (per-seat) bestrafen, bietet SCRIPE absolute finanzielle Vorhersehbarkeit. Sie erwerben dauerhafte Rechte am architektonischen Kern-IP, sodass Sie unendlich aufbauen und skalieren können.

## Runtime-Eigentum und Lizenzunabhängigkeit

Backend-Request-Dispatching und DTO-Projektion werden durch SCRIPE-eigenen Code umgesetzt. Produktions-Builds benötigen für Mediator- oder Mapping-Pfade keine Lucky-Penny-Lizenzschlüssel und keine Runtime-Lizenzprüfung.

| Bereich | SCRIPE-eigener Ersatz | Produktionseffekt |
| --- | --- | --- |
| Request-Dispatching | ScripeMediator mit gecachten Delegates und geordneten Behaviors | Kein Drittanbieter-Mediator-Lizenzschlüssel und kein Paketpolitik-Risiko |
| DTO-Mapping | Explizite Mapping-Regeln plus EncryptedIdMapper | Auditierbare Antwortformen und erhaltene verschlüsselte IDs |
| CLI-Scaffolding | Templates erzeugen SCRIPE-Mediator-Namespaces und Mapping-Regeln | Neue Module führen entfernte Pakete nicht wieder ein |
| Betrieb | Keine Phone-Home-Prüfungen auf diesen Kernpfaden | Sicherere Offline-, Air-Gap- und Enterprise-Deployments |

## Strategische Deployment-Stufen

Wählen Sie genau die Stufe, die zu Ihrem aktuellen Runway und der prognostizierten Enterprise-Skalierung passt.

| Lizenz | Beschreibung | Beinhaltet |
| --- | --- | --- |
| Developer | Ein Entwickler, unbegrenzte Projekte | Quellcode, Updates für 1 Jahr, Community-Support |
| Team | Bis zu 10 Entwickler, eine Organisation | Alles aus Developer + Priority E-Mail Support |
| Enterprise | Unbegrenzte Entwickler, unbegrenzte Organisationen | Alles aus Team + Custom SLA, Vor-Ort-Training |
| OEM | Weitergabe als Teil Ihres Produkts | Alles aus Enterprise + White-Label-Rechte |

## Vergleich der Lizenzstufen

| Feature | Developer | Team | Enterprise | OEM |
| --- | --- | --- | --- | --- |
| Zugang zum Quellcode | ✓ | ✓ | ✓ | ✓ |
| Kommerzielle Nutzung | ✓ | ✓ | ✓ | ✓ |
| Updates & Patches | 1 Jahr | 1 Jahr | Dauerhaft (Perpetual) | Dauerhaft (Perpetual) |
| Support-Kanäle | Community | E-Mail (24h) | Dediziert (4h) | Custom SLA |
| Benutzerdefinierte Entwicklung | ✗ | ✗ | Verfügbar | Enthalten |
| White-Label Rechte | ✗ | ✗ | ✗ | ✓ |
| Deployment-Hilfe | Nur Dokumentation | 1 Session | Unbegrenzt | Unbegrenzt |
| Training | Nur Dokumentation | 2 Sessions | Vor-Ort | Maßgeschneidertes Programm |
| SLA-Garantie | ✗ | 99.5% | 99.9% | 99.99% |
| Mandanten-Limit | 3 | Unbegrenzt | Unbegrenzt | Unbegrenzt |

## Absolute Code-Eigentümerschaft

Sie leasen SCRIPE nicht; Sie besitzen es. Sie erhalten den vollständigen, nicht obfuskierten TypeScript- und C#-Quellcode. Es steht Ihnen gesetzlich frei, das Framework zu prüfen, zu modifizieren, zu forken und direkt in Ihre proprietären, kommerziellen SaaS-Angebote einzubetten.

- Vollständiger Quellcode für Backend (.NET 10) und Frontend (Next.js 16)
- Keine Obfuskation, keine nur kompilierten Bibliotheken
- Vollständige Git-Historie zum Verständnis von Designentscheidungen
- Freiheit, alles zu modifizieren, zu erweitern und anzupassen
- Keine Laufzeit-Lizenzprüfungen oder Phone-Home-Mechanismen
- Bereitstellung überall ohne Abhängigkeit von einem Lizenzserver

## Kontinuierliche architektonische Bereitstellung

Jede Lizenz beinhaltet volle 12 Monate direkten Zugang zu unserem privaten GitHub-Repository. Sie erhalten kontinuierliche architektonische Verfeinerungen, wöchentliche Bugfixes und massive Versions-Upgrades (z.B. Migration auf .NET 10) während dieses Zeitraums absolut kostenlos.

| Aktion | Prozess | Zeitplan |
| --- | --- | --- |
| Jährliche Verlängerung | Automatisch oder manuell via Portal | 30 Tage vor Ablauf |
| Tier Upgrade | Anteiliges Guthaben wird angerechnet | Sofortige Aktivierung |
| Entwickler hinzufügen | Anpassung pro Sitzplatz (per-seat) | Am selben Werktag |
| Mengenrabatt | 25+ Sitze | Kontaktieren Sie den Vertrieb für ein Angebot |

## Klare kommerzielle Bedingungen

- Dauerhafte Fallback-Lizenz für die Version bei Ablauf der Verlängerung
- 30 Tage Geld-zurück-Garantie beim ersten Kauf
- Kein Vendor-Lock-in — Sie besitzen Ihre Daten und Anpassungen
- Übertragungsrechte für Unternehmensübernahmen verfügbar
- Rabatte für Bildungseinrichtungen und gemeinnützige Organisationen

## Berechtigungsgesteuerte Plan-Differenzierung

SCRIPEs integriertes Berechtigungsmodul steuert die eigentliche Plan-Differenzierung hinter jeder Lizenzstufe. Editionen definieren, welche Funktionen jeder Plan enthält, Abonnements verknüpfen Mandanten mit Plänen und Überschreibungen ermöglichen maßgeschneiderte Deals — alles automatisch auf API-Ebene durchgesetzt.

### layers Editionsbasierte Funktionsbündelung

Definieren Sie benannte Pläne (Basic, Pro, Enterprise), die boolesche, numerische und String-Funktionswerte bündeln. Die abonnierte Edition jedes Mandanten bestimmt automatisch seinen Funktionszugriff.

### refresh-cw Vollständiger Abonnement-Lebenszyklus

Weisen Sie Mandantenabonnements zu, stufen Sie sie hoch oder herunter, sperren und verlängern Sie sie mit vollständiger Audit-Verfolgung. Unterstützt Testversionen, Add-ons und automatisches Ablaufverhalten.

### sliders Mandantenspezifische Überschreibungen

Passen Sie Funktionswerte für einzelne Mandanten unabhängig von ihrem Plan an. Perfekt für Enterprise-Deals, Werbeaktionen oder Beta-Tests — mit vollständigen Audit-Trails.

### git-branch Versions- & Rollout-Kontrolle

Erstellen Sie Editionsversionen mit Funktions-Snapshots und stellen Sie sie über sofortige, Canary- oder geplante Rollout-Strategien bereit, ohne bestehende Mandanten zu stören.

> [!TIP]
> Das Berechtigungsmodul integriert sich direkt in die AstraFlow mediator-Pipeline — Befehle, die IRequireFeature implementieren, werden automatisch durch die aufgelösten Funktionswerte des Mandanten überwacht. Keine benutzerdefinierte Middleware erforderlich.

> [!TIP]
> Executive Action: Wenn Sie nicht sicher sind, welche Stufe zu Ihrer 3-Jahres-Roadmap passt, kontaktieren Sie unser Sales-Engineering-Team für eine maßgeschneiderte architektonische Risikobewertung.

---

## See Also

- [Executive ROI & TCO Analyse](../../commercial-docs/17-pricing)
- [Enterprise SLAs & Support](../../commercial-docs/17-pricing)



---

# Executive ROI & TCO Analyse

Eine forensische finanzielle Aufschlüsselung, die die Total Cost of Ownership (TCO) von SCRIPE mit dem Aufbau einer gleichwertigen Enterprise-Architektur komplett von Grund auf vergleicht.

Die Enterprise-Architektur ist wohl das teuerste Risiko, das ein technischer Gründer eingeht. SCRIPE eliminiert dieses Risiko vollständig und garantiert einen massiven, mathematisch beweisbaren Return on Investment (ROI), noch bevor Sie Ihre erste Zeile Geschäftslogik schreiben.

## Vorhersehbare Investitionsausgaben (CapEx)

Durch den Kauf einer unbefristeten Lizenz (Perpetual License) vermeiden Sie die kumulierten, strafenden Kosten von PaaS/SaaS-Abonnements, die aggressiv mit Ihrem Erfolg skalieren.

| Komponente | Von Grund auf neu (Scratch) | Mit SCRIPE | Ersparnis |
| --- | --- | --- | --- |
| Authentifizierung + RBAC | $50.000 - $80.000 | $0 (inbegriffen) | $50-80K |
| Mandantenfähigkeit (Multi-Tenancy) | $60.000 - $120.000 | $0 (inbegriffen) | $60-120K |
| Audit-System | $30.000 - $50.000 | $0 (inbegriffen) | $30-50K |
| E-Mail-Infrastruktur | $15.000 - $25.000 | $0 (inbegriffen) | $15-25K |
| Echtzeit (WebSockets) | $20.000 - $40.000 | $0 (inbegriffen) | $20-40K |
| Dateiverwaltung | $15.000 - $20.000 | $0 (inbegriffen) | $15-20K |
| i18n + RTL | $25.000 - $40.000 | $0 (inbegriffen) | $25-40K |
| CI/CD + DevOps Setup | $10.000 - $20.000 | $0 (inbegriffen) | $10-20K |
| **Gesamte Infrastruktur** | **$225K - $395K** | **Lizenzkosten** | **$200K+** |

## Beschleunigte Time-To-Market

| Phase | Ohne SCRIPE | Mit SCRIPE |
| --- | --- | --- |
| Infrastruktur (Auth, Mandanten, Audit) | 3-6 Monate | 0 (Tag 1) |
| Erstes Geschäftsmodul | 1-2 Monate | 1-2 Wochen |
| MVP-Launch | 6-12 Monate | 1-3 Monate |
| Produktionsreife | 12-18 Monate | 3-6 Monate |
| **Gesamt bis Produktion** | **12-18 Monate** | **3-6 Monate** |

## Engineering-Headcount-Multiplikator

SCRIPE ermöglicht es einem schlanken Team von 3 Ingenieuren, den Durchsatz, die Stabilität und Skalierung einer traditionellen 15-köpfigen Enterprise-Abteilung zu liefern, was die Personaleffizienz maximiert.

| Rolle | Ohne SCRIPE | Mit SCRIPE |
| --- | --- | --- |
| Senior Backend Developer | 3-4 | 1-2 |
| Senior Frontend Developer | 2-3 | 1-2 |
| DevOps Engineer | 1-2 | 0-1 |
| Security Specialist | 1 | 0 |
| Infrastruktur-Architekt | 1 | 0 |
| **Gesamte Teamgröße** | **8-11** | **2-5** |

## Drastisch reduzierte Wartung

| Kategorie | Jährliche Kosten Ohne | Jährliche Kosten Mit | Jährliche Ersparnis |
| --- | --- | --- | --- |
| Sicherheits-Patches & Updates | $30-50K | Inbegriffen | $30-50K |
| Infrastrukturwartung | $40-60K | Minimal | $35-55K |
| Compliance-Audit-Vorbereitung | $20-40K | $5-10K | $15-30K |
| Entwickler-Onboarding | $10-20K pro Einstellung | $2-5K pro Einstellung | $8-15K pro Einstellung |
| Bugfixes (Infra) | $20-30K | Abgedeckt durch Support | $20-30K |

## Nachweisbare finanzielle Auswirkungen

Ein Enterprise-Kunde ist kürzlich nach 18 Monaten des Kampfes mit einer katastrophalen, selbstgebauten Infrastruktur zu SCRIPE migriert. Innerhalb von 30 Tagen haben sie ihren Authentifizierungs-Service-Overhead vollständig eliminiert, den Infrastruktur-OpEx permanent um 60 % reduziert und 4 Senior-Ingenieure direkt zurück zur aggressiven Feature-Entwicklung umgeleitet. Ihre anschließende Series B wurde größtenteils durch die nachweisbare unendliche Skalierbarkeit ihres neuen architektonischen Fundaments gesichert.

> [!TIP]
> ROI-Tipp: Leiten Sie Tausende von Engineering-Stunden aus der grundlegenden Infrastruktur direkt in die Entwicklung proprietärer Features und die Marktdifferenzierung um.

---

## See Also

- [Kommerzielle Lizenzierung & ROI](../../commercial-docs/17-pricing)
- [Plattform-Erfolgsmetriken](../../commercial-docs/10-why-scripe)



---

# Enterprise SLAs & Support

Dedizierte Service Level Agreements, Architektur-Reviews und priorisierter Engineering-Support, der strikt auf Enterprise-Kunden zugeschnitten ist.

Enterprise-Software erfordert Enterprise-Garantien. Wir bieten dedizierte, hochgradig spezialisierte Support-Tiers an, die sicherstellen, dass Ihre kritischen Systeme direkt von den Architekten unterstützt werden, die sie gebaut haben.

## Technischer Support-Tiers

Wählen Sie das spezifische Level an technischem Support, das perfekt auf das Bedrohungsmodell Ihres Deployments und den Umfang Ihrer Organisation abgestimmt ist.

| Feature | Community | Standard | Premium | Enterprise |
| --- | --- | --- | --- | --- |
| Reaktionszeit | Best Effort | 24 Stunden | 4 Stunden | 1 Stunde |
| Kanal | GitHub Issues | E-Mail | Slack + E-Mail | Dedizierter Kanal |
| Abdeckung | Mo-Fr | Mo-Fr | Mo-Sa | 24/7 |
| Bugfixes | Nächstes Release | Hotfix | Hotfix | Hotfix + Patch |
| Feature-Anfragen | Backlog | Priorisiert | Fast-Track | Benutzerdefinierte Entwicklung |
| Training | Nur Dokumentation | 2 Sessions | Monatliche Sessions | Maßgeschneidertes Programm |
| Deployment-Hilfe | Nur Dokumentation | 1 Session | Unbegrenzt | Vor Ort verfügbar |
| Architektur-Review | ✗ | ✗ | Vierteljährlich | Monatlich |
| Dedizierter Ingenieur | ✗ | ✗ | ✗ | 1 Vollzeitäquivalent zugewiesen |
| Custom SLA | ✗ | ✗ | Verfügbar | Inbegriffen |
| Zugriff auf Quellcode | Öffentliches Repo | Öffentliches Repo | Voller Quellcode | Voller Quellcode + Priorität |

## Bindende Service Level Agreements

Wir stehen hinter unserem Code. Unsere SLAs sind vertraglich bindend und garantieren definitiv unsere Reaktionsgeschwindigkeit auf kritische Architektur-Blocker.

| Schweregrad | P1 (Kritisch) | P2 (Schwerwiegend) | P3 (Geringfügig) | P4 (Niedrig) |
| --- | --- | --- | --- | --- |
| Definition | System offline, kein Workaround | Kernfunktion defekt | Workaround existiert | Kosmetisch / Verbesserung |
| Enterprise Reaktion | 1 Stunde | 4 Stunden | 1 Werktag | 2 Werktage |
| Premium Reaktion | 4 Stunden | 8 Stunden | 2 Werktage | 5 Werktage |
| Standard Reaktion | 24 Stunden | 48 Stunden | 5 Werktage | Nächstes Release |
| Eskalationspfad | VP Engineering | Team Lead | Support Queue | Backlog |

## Standard-Einschlussmatrix (Inclusion Matrix)

### zap Emergency Patch Routing

Umgehen Sie Standard-Release-Zyklen für sofortige Sicherheits- und Stabilitäts-Patches.

### terminal Hands-On Remote-Debugging

Wir schalten uns auf Ihren Bildschirm auf, um komplexe Integrationsengpässe in Echtzeit forensisch zu zerlegen.

### book Umfangreiche Knowledge Base

Tiefgreifende architektonische Blaupausen, bekannte Migrationspfade und spezifische Tutorials.

### users Globaler Discord & GitHub Zugang

Arbeiten Sie direkt mit Hunderten von Elite-Softwareingenieuren zusammen, die auf SCRIPE bauen.

## Inkubation & Onboarding

### Step 1: 1. Community Support

Allgemeine Architekturfragen, asynchron über standardisierte Community-Kanäle bearbeitet.

### Step 2: 2. Professional SLA

Garantierte 24-Stunden-Antwortvektoren direkt vom Kern-Engineering-Team.

### Step 3: 3. Enterprise SLA

Sofortiges Notfall-Routing, dedizierte Slack-Kanäle und zugewiesene primäre Architekten.

### Step 4: 4. Custom White-Glove Support

Vor-Ort-Inkubation und hochspezialisierte, maßgeschneiderte Modulentwicklung.

## Major Version Migrationshilfe

Der Übergang zu neuen Hauptversionen von .NET oder Next.js kann riskant sein. Professional- und Enterprise-Tiers beinhalten dedizierte technische Überprüfungsstunden, um sicherzustellen, dass Ihre Major-Version-Upgrades fehlerfrei und ohne Ausfallzeiten ausgeführt werden.

> [!TIP]
> Stellen Sie sicher, dass Ihre Organisation eine Stufe wählt, die der operativen Kritikalität Ihres Deployments entspricht.

---

## See Also

- [Kommerzielle Lizenzierung & ROI](../../commercial-docs/17-pricing)
- [Dokumentation & technisches Training](../../commercial-docs/18-support)



---

# Enterprise Ecosystem Fähigkeiten

Premium-Funktionsmodule, dedizierte Service Level Agreements (SLAs) und White-Glove-Migrationsunterstützung.

Obwohl SCRIPE out-of-the-box phänomenal leistungsstark ist, benötigen große Organisationen oft White-Glove-Services. Unser Enterprise Tier bietet dedizierte Engineering-Stunden, Support für exotische Datenbanken und spezialisierte Geschäftsmodule.

## Dediziertes Custom-Engineering

Haben Sie hochspezifische regulatorische Anforderungen? Das SCRIPE-Engineering-Team kann als Erweiterung Ihres eigenen agieren und maßgeschneiderte Module schnell direkt in Ihre Mandantenhierarchie integrieren.

### building Maßgeschneidertes Modul-Engineering

Wir bauen, dokumentieren und testen hochspezifische Bounded Contexts, die exakt auf Ihre einzigartigen Workflows zugeschnitten sind.

### zap Prioritätszugriff auf die Roadmap

Überspringen Sie die Warteschlange. Reichen Sie kritische Feature-Anfragen ein, die von unseren leitenden Ingenieuren direkt in unser Kern-Repository integriert werden.

### users Architektonische Inkubation

Binden Sie unsere Senior-Architekten in Ihre Organisations-Workflows ein, um eine maximale Adoptionsgeschwindigkeit zu gewährleisten.

### shield Penetration Testing Unterstützung

Wir arbeiten direkt mit Ihren externen Sicherheitsprüfern zusammen, um während technischer Audits sofort Patches durchzuführen oder False-Positives zu widerlegen.

## White-Glove-Migrationsdienste

Der Übergang von einem monolithischen Legacy-System ist die risikoreichste Phase der Modernisierung. Unser Team bietet praxiserprobte ETLA-Skripte (Extract, Transform, Load, Audit) und manuelle Mapping-Unterstützung.

| Dienst | Beschreibung | Ergebnis (Deliverable) |
| --- | --- | --- |
| Legacy-Migration | Migrieren vom bestehenden System zu SCRIPE | Datenmigrationsskripte, Parallel-Run-Plan |
| Architekturprüfung | Bewertung des aktuellen Systems, Design der Migration | Architekturdokument, Risikoanalyse |
| Performance-Tuning | Optimierung für Ihre spezifische Arbeitslast | Benchmarks, Konfigurationsempfehlungen |
| Sicherheitshärtung | Zusätzliche Sicherheitsmaßnahmen über die Standards hinaus | Sicherheitsbericht, Implementierung |
| Benutzerdefinierte Integrationen | Verbindung zu Ihren bestehenden Systemen | Integrationsadapter, Dokumentation |
| Datenbereinigung | Bereinigen und Normalisieren von Legacy-Daten vor der Migration | Datenqualitätsbericht, Transformationsskripte |

## Legacy-System-Integrationen

Müssen Sie Daten mit Salesforce, SAP oder einem Legacy AS400-Mainframe synchronisieren? Wir bieten sofort einsatzbereite, hochresiliente Integrationsadapter, die Apache Kafka oder Azure Service Bus verwenden, um die Lücke nahtlos zu schließen.

| Integration | Typ | Komplexität |
| --- | --- | --- |
| SAP ERP | Bidirektionale Synchronisation | Hoch |
| Salesforce CRM | API-Integration | Mittel |
| LDAP / Active Directory | SSO + Benutzersync | Mittel |
| Custom ERP | Datenmigrationsadapter | Hoch |
| BI Tools (Power BI, Tableau) | Read-only Konnektor | Niedrig |
| Payment-Gateways | Transaktionsverarbeitung | Mittel |

## Integrations-Roadmap

### Step 1: 1. Architektonische Discovery

Bestimmen Sie die genauen architektonischen Grenzen und Daten-Compliance-Anforderungen der maßgeschneiderten Integration.

### Step 2: 2. SLA-Finalisierung

Legen Sie klare Service Level Agreements und den erwarteten Lieferrhythmus fest.

### Step 3: 3. Domain-Modeling

Verfeinern Sie kollaborativ das Domain-Modell und die Definitionen des Bounded Context.

### Step 4: 4. Agile Implementierung

Parallele Ausführung neben Ihren internen Teams zur Beschleunigung der Time-to-Market.

### Step 5: 5. Phasenweises Cutover-Protokoll

Strenge User Acceptance Tests und phasenweise Produktions-Rollouts.

## Transparente Add-on-Preise

Enterprise Add-ons werden individuell abgesteckt, um maximalen ROI zu garantieren. Kontaktieren Sie unser Architekturteam für eine umfassende technische Discovery-Session.

| Addon | Preismodell | Typischer Bereich |
| --- | --- | --- |
| Custom-Modul | Festpreis | Basierend auf der Komplexitätsbewertung |
| Migration | Aufwand & Material | Wird während der Discovery-Phase abgesteckt |
| Integration | Pro Konnektor | Abhängig von der Systemkomplexität |
| Training | Pro Session / Paket | Flexible Planung |
| Sicherheits-Audit | Festpreis | Jährlich oder einmalig |

## Berechtigungen & Planverwaltung

Verwandeln Sie Ihre Plattform mit dem integrierten Berechtigungsmodul von SCRIPE in ein echtes SaaS-Kraftpaket. Definieren Sie Editionen (Pläne), verwalten Sie Abonnement-Lebenszyklen und passen Sie den Funktionszugriff pro Mandant an — alles automatisch auf der CQRS-Pipeline-Ebene durchgesetzt.

### layers Eingrenzung von Reseller-Editionen

Reseller-Mandanten können eigene Retail-Editionen für ihre Unter-Mandanten erstellen, was ein White-Label-Planmanagement mit vollständiger Isolation von anderen Resellern ermöglicht.

### git-branch Versionierte Editions-Rollouts

Erstellen Sie Editionsversionen mit Funktions-Snapshots und stellen Sie Änderungen über sofortige, Canary- oder geplante Rollout-Strategien bereit — ohne bestehende abonnierte Mandanten zu stören.

### sliders Granulare mandantenspezifische Überschreibungen

Passen Sie Funktionswerte für einzelne Mandanten unabhängig von ihrem abonnierten Plan an. Perfekt für maßgeschneiderte Enterprise-Deals, Werbeangebote und Beta-Tests.

### bar-chart Automatische Kontingentdurchsetzung

Numerische Funktionen mit QuotaCounter-Entitäten werden automatisch über die FeatureCheckBehavior-Pipeline durchgesetzt. Keine manuellen Prüfungen erforderlich — Befehle werden abgelehnt, wenn Kontingente überschritten sind.

### eye Kontextbewusster Admin-Bereich

Die Seiten für Funktionen, Editionen und Berechtigungen passen sich automatisch an den Kontext des Administrators an. Systemadministratoren sehen den vollständigen Katalog mit CRUD; Mandantenadministratoren sehen nur ihre effektiven Daten; Drill-Down-Sitzungen beschränken sich auf den untersuchten Mandanten — alles vom Backend gesteuert, nicht durch clientseitige Filterung.

### refresh-cw Vollständiger Abonnement-Lebenszyklus

Von der Zuweisung über Verlängerung, Aussetzung, Wiederaufnahme, Downgrade bis zur Kündigung — der gesamte Abonnement-Lebenszyklus wird mit unternehmenstauglichen Prüfpfaden verwaltet. Jeder Abrechnungszyklus erzeugt eine unveränderliche Datenbankzeile (Stripe-Muster).

### file-text Unveränderlicher Umsatz-Prüfpfad

Verlängerungen erstellen NEUE Abonnementzeilen statt bestehende Datensätze zu überschreiben. Jeder Zyklus bewahrt die festgeschriebenen Preise, was MRR-Trends und Finanzprüfungen präzise macht.

### clock Intelligente Aktionsablauf-Verwaltung

Zeitgebundene Aktionen werden automatisch über PromotionExpiresAt verfolgt. Bei Verlängerung werden abgelaufene Aktionen entfernt — neue Preise gelten nahtlos.

### shield Schutz vor Race Conditions

Optimistische Nebenläufigkeitsstempel auf jedem Abonnement verhindern Kollisionen zwischen parallelen Operationen. Unternehmenstaugliche Datenintegrität ohne Leistungseinbußen.

### check-circle Eingabevalidierung auf Pipeline-Ebene

Alle 8 Abonnement-Befehle sind durch FluentValidation-Validatoren mit vollständig lokalisierten Fehlermeldungen in Englisch und Arabisch geschützt.

### link Modulübergreifende Admin-Integration

Abonnement-Lebenszyklus-Ereignisse kaskadieren automatisch zur Identitätsverwaltung. Bei Aussetzung eines Abonnements werden alle Mandanten-Admins sicher deaktiviert. Bei Wiederaufnahme werden nur aussetzungsbedingt deaktivierte Admins reaktiviert.

> [!TIP]
> Benötigen Sie ein Add-on, das hier nicht aufgeführt ist? Unser Enterprise-Solutions-Team steht bereit, um spezialisierte Integrationen schnell als Prototyp zu entwickeln.

---

## See Also

- [Enterprise SLAs & Support](../../commercial-docs/17-pricing)
- [Kommerzielle Lizenzierung & ROI](../../commercial-docs/17-pricing)



---

# Dokumentation & technisches Training

Umfassende architektonische Blaupausen, interaktive Tutorials und eingebettete Schulungspfade.

Adoptionsgeschwindigkeit definiert den ROI. SCRIPE bietet eine erstklassige Dokumentation, sofort umsetzbare Tutorials und strukturierte Schulungspfade, die darauf ausgelegt sind, Junior-Entwickler in einem Bruchteil der Zeit zu Enterprise-Architekten zu machen.

## Die Architektur-Bibel

Unsere Dokumentationsseite ist nicht nur eine API-Referenz. Sie bietet Deep-Dives in die Theorie der Clean Architecture, CQRS-Muster und Schritt-für-Schritt-Anleitungen zur Erweiterung der Plattform. Jede architektonische Entscheidung wird durch ein öffentlich zugängliches Decision Record (ADR) gestützt.

| Documentation Type | Coverage | Format |
| --- | --- | --- |
| Technical docs | 100+ pages, full architecture guide | Interactive web portal |
| API reference | All 400+ endpoints documented | Swagger/OpenAPI + web portal |
| Commercial docs | 40+ pages, platform overview | Interactive web portal |
| Inline code docs | JSDoc + XML comments on all public APIs | IDE tooltips |
| Architecture diagrams | Module dependencies, data flow, deployment | Mermaid + ASCII |
| Changelog | Every release documented with migration guides | Markdown |
| Video tutorials | Key workflows and setup guides | MP4 / YouTube |

## Enterprise-Trainingsseminare

### book Zertifizierung im eigenen Tempo

Zertifizieren Sie Ihre Teammitglieder als SCRIPE-Architekten über unser umfassendes Online-Learning-Management-System.

### users Live-Instructor-Pfade

Nehmen Sie an praktischen Live-Architekturworkshops teil, die von Senior .NET- und Next.js-Ingenieuren geleitet werden.

### building Vor-Ort-Inkubation

Fliegen Sie unsere erfahrenen Ingenieure für dedizierte, einwöchige Sprint-Beschleunigungen zu Ihrem Hauptsitz.

### zap Maßgeschneidertes Consulting

Beauftragen Sie das SCRIPE-Kernarchitekturteam für tiefgreifende architektonische Überprüfungen, benutzerdefinierte Modulentwicklung und hochverfügbares Systemdesign.

## Pfade für die Entwicklerkompetenz

| Track | Audience | Duration | Topics |
| --- | --- | --- | --- |
| Developer Essentials | Backend / Frontend devs | 2 days | Architecture, module creation, CQRS, testing |
| Admin Operations | System administrators | 1 day | Deployment, configuration, monitoring, backups |
| Security Deep Dive | Security engineers | 1 day | Auth pipeline, RBAC, audit, compliance |
| Business User | End users / managers | Half day | Navigation, reports, workflows |
| Architecture Workshop | Tech leads / architects | 1 day | Design patterns, scalability, microservice readiness |

## Strukturierte Onboarding-Beschleuniger

### Step 1: Pfad 1: Architektonische Grundlagen

Entwickler mappen genaue Entitäten, Repositories und UI-Elemente in ihrer ersten Woche durch videobasierte Kurse im eigenen Tempo.

### Step 2: Pfad 2: Schnelle UI-Entwicklung

Meistern Sie das Frontend SOLID View/ViewModel-Muster, um schnell komplexe, zustandsgesteuerte Schnittstellen ohne Spaghetti-React-Code zu erstellen.

### Step 3: Pfad 3: Microservice-Erweiterbarkeit

Erfahren Sie, wie Sie mithilfe von CAP und RabbitMQ verteilte ereignisgesteuerte Grenzen zwischen Bounded Contexts einrichten.

### Step 4: Pfad 4: Enterprise DevOps & CI/CD

Verstehen Sie, wie Entitätsmigrationen sicher angewendet, Blue/Green-Deployments implementiert und Zero-Downtime-Upgrades verwaltet werden.

## Umfangreiche Knowledge Base

Erkunden Sie Tausende von kategorisierten Knowledge-Base-Artikeln, die von der Konfiguration der Invalidierung verteilter Caches bis zum Schreiben komplexer Integrationstests mit Testcontainers alles abdecken.

- Searchable FAQ database with 100+ common questions
- Troubleshooting guides for common deployment issues
- Best practices library for performance and security
- Community forum with expert moderation
- Monthly newsletter with tips and new features

---

## See Also

- [Enterprise Deployment Guide](../../commercial-docs/18-support)
- [Enterprise SLAs & Support](../../commercial-docs/17-pricing)



---

# Enterprise Deployment Guide

Vom Clone zur Produktion. Die ultimative Schritt-für-Schritt-Meisterklasse zur Bereitstellung der architektonischen SCRIPE-Grundlage.

Time-to-Value ist die einzige Metrik, die zählt. Dieser umfassende Leitfaden beschleunigt Ihr Engineering-Team vom Pull des Repositories bis zur erfolgreichen Ausführung ihres ersten authentifizierten API-Aufrufs gegen eine vollständig gefüllte Datenbank in unter 15 Minuten.

## Systemvoraussetzungen

| Tool | Version | Zweck |
| --- | --- | --- |
| .NET SDK | 10.0+ | Backend-Entwicklung |
| Node.js | 20 LTS+ | Frontend-Entwicklung |
| Git | 2.40+ | Versionskontrolle + Submodule |
| IDE | VS Code / Rider / VS 2022 | Code-Bearbeitung & Debugging |
| Docker (optional) | 24+ | Containerisierte Entwicklung & Deployment |
| Datenbank | SQL Server / PostgreSQL / Oracle | Datenpersistenz (SQLite für Dev) |

## Der 15-Minuten Quick Start

### Step 1: 1. Verifizierung der Toolchain

Stellen Sie sicher, dass das .NET 9 SDK, Node.js 20+ und Ihre bevorzugte Docker-Engine installiert und global auf Ihrem Entwicklungsrechner zugänglich sind.

### Step 2: 2. Automatisiertes Bootstrapping

Führen Sie das proprietäre SCRIPE-Initialisierungsskript aus. Dies stellt automatisch lokale Entwicklungszertifikate bereit, führt anfängliche EF Core-Migrationen aus und generiert den Root-SuperAdmin-Mandanten.

### Step 3: 3. Gleichzeitiger Service-Start

Starten Sie die Backend-API und das Next.js-Frontend gleichzeitig mit der bereitgestellten Docker Compose-Topologie oder nativen IDE-Startprofilen.

### Step 4: 4. Kryptographische Authentifizierung

Authentifizieren Sie sich gegen die Swagger UI oder die Postman-Collection mit den generierten SuperAdmin-Anmeldeinformationen, um Ihr erstes JWT zu erwerben.

### Step 5: 5. Modul-Generierung

Nutzen Sie die SCRIPE CLI, um sofort Ihr erstes benutzerdefiniertes Geschäftsmodul zu generieren und so die Kernarchitektur nahtlos zu erweitern.

## Scaffolding Ihres ersten Bounded Context

<!-- Create Your First Module -->
```bash
# 1. Use SCRIPE CLI to scaffold
scripe new-module --name "MyFirstModule"

# 2. Run both backend and frontend
scripe dev

# 3. Navigate to http://localhost:3000/my-first-module
# Your new module is ready with full CRUD!
```

## Lösungs-Topographie (Solution Topography)

<!-- Repository Structure -->
```text
SCRIPE/
├── SCRIPE-Backend/          # .NET 10 backend
│   ├── src/
│   │   ├── Core/            # Domain + Application layers
│   │   ├── Infrastructure/  # EF Core, external services
│   │   └── Presentation/    # Controllers, middleware
│   └── appsettings.json     # Configuration
│
├── SCRIPE-Frontend/         # Next.js 16 frontend
│   ├── src/
│   │   ├── core/            # Shared UI, providers, stores
│   │   ├── modules/         # Feature modules
│   │   └── app/             # Next.js routing
│   └── package.json
│
└── tools/scripe-cli/        # CLI scaffolding tool
```

## Umgebungsinitialisierung

| Feld | Wert |
| --- | --- |
| Admin E-Mail | admin@scripe.org |
| Passwort | P@ssw0rd |
| Standard-Mandant | Root Tenant |
| API URL | http://localhost:5000 |
| Frontend URL | http://localhost:3000 |
| Swagger | http://localhost:5000/swagger |

> [!WARNING]
> Wichtig: Committen Sie niemals sensible Connection Strings oder JWT-Geheimnisse in die Versionskontrolle. Verwenden Sie für Produktions-Deployments immer Azure Key Vault, AWS Secrets Manager oder HashiCorp Vault.

## Architektonische nächste Schritte

1. Konfigurieren Sie Ihren Datenbankanbieter in appsettings.json
2. Richten Sie E-Mail-Einstellungen für die Benachrichtigungszustellung ein
3. Erstellen Sie Ihren ersten Mandanten über das Admin-Panel
4. Fügen Sie benutzerdefinierte Rollen und Berechtigungen hinzu
5. Bauen Sie Ihr erstes Geschäftsmodul mit der CLI
6. Erkunden Sie die vollständige technische Dokumentation für Deep Dives

---

## See Also

- [Dokumentation & technisches Training](../../commercial-docs/18-support)
- [FAQ](../../commercial-docs/18-support)



---

# FAQ

Häufig gestellte Fragen zu SCRIPE.

Antworten auf die am häufigsten gestellten Fragen zu Architektur, Lizenzierung, Deployment und Fähigkeiten von SCRIPE.

## Allgemein

### Was ist SCRIPE?

SCRIPE ist eine modulare Enterprise-ERP-Plattform, basierend auf .NET 9 und Next.js 15. Sie bietet ein produktionsreifes Fundament mit Clean Architecture, Mandantenfähigkeit, rollenbasierter Zugriffskontrolle (RBAC), Echtzeitfunktionen und einem wachsenden Katalog an Geschäftsmodulen – alles aus einer einzigen Codebasis, die Monolith-, Gateway- und Microservice-Deployments unterstützt.

### Für wen ist SCRIPE konzipiert?

SCRIPE wurde für Entwicklungsteams und Organisationen entwickelt, die Unternehmensanwendungen schnell auf den Markt bringen müssen, ohne die architektonische Qualität zu opfern. Egal, ob Sie ein Startup sind, das eine skalierbare Grundlage sucht, ein Softwarehaus, das Kundenprojekte liefert, oder ein Unternehmen, das Legacy-Systeme modernisiert – SCRIPE eliminiert Monate an Boilerplate-Arbeit, sodass Sie sich auf die Geschäftslogik konzentrieren können.

### Wie unterscheidet sich SCRIPE von anderen ERP-Plattformen?

Im Gegensatz zu traditionellen ERP-Systemen, die Sie an starre Workflows binden, bietet SCRIPE vollen Zugriff auf den Quellcode nach Clean Architecture-Prinzipien. Sie erhalten echte Modulisolierung (jedes Modul kann in einen eigenen Microservice extrahiert werden), integrierte Mandantenfähigkeit mit Datenisolierung auf Zeilenebene, 4 Datenbankanbieter, 7-sprachiges i18n mit voller RTL-Unterstützung und Unternehmenssicherheitsfunktionen wie das 8-Schichten-Sicherheitsmodell – alles so konzipiert, dass es erweitert und nicht nur konfiguriert wird.

### Für welche Branchen ist SCRIPE geeignet?

SCRIPE ist vom Design her branchenagnostisch. Die modulare Architektur ermöglicht es Ihnen, Lösungen für das Gesundheitswesen, Finanzen, Fertigung, Logistik, Bildung, Behörden, Einzelhandel, Immobilien und mehr zu erstellen. Die Kernplattform stellt die gemeinsame Infrastruktur (Authentifizierung, Mandanten, Audit, Berechtigungen) bereit, während geschäftsspezifische Module nach etablierten Mustern hinzugefügt oder maßgeschneidert entwickelt werden können.

### Wie lange dauert es, um loszulegen?

Sie können SCRIPE lokal in unter 15 Minuten ausführen. Klonen Sie das Repository, konfigurieren Sie Ihre Datenbankverbindung (SQL Server, Oracle, PostgreSQL oder SQLite), führen Sie die Migrationen aus und starten Sie den Entwicklungsserver. Das scripe-cli Tool beschleunigt die Entwicklung weiter, indem es neue Module, Entitäten und Boilerplate-Code in Sekunden generiert (Scaffolding). Die meisten Teams sind bereits am ersten Tag produktiv.

## Technisch

### Welchen Technologie-Stack verwendet SCRIPE?

Das Backend basiert auf ASP.NET Core (.NET 9) mit Entity Framework Core, AstraFlow mediator (CQRS) und FluentValidation. Das Frontend nutzt Next.js 15 mit TypeScript, TanStack Query, Zustand und einem benutzerdefinierten Designsystem auf Basis von Radix UI. Echtzeitfunktionen werden von SignalR WebSockets betrieben, und die Plattform unterstützt die Docker-Containerisierung für Deployments.

### Kann SCRIPE vom Monolithen zu Microservices skalieren?

Ja – das ist ein zentrales Designprinzip. SCRIPE verwendet strikte Modulgrenzen ohne modulübergreifende Imports. Jedes Modul folgt der Clean Architecture mit eigenen Domain-, Daten- und Präsentationsschichten. Sie können der Einfachheit halber als Monolith beginnen, zu einer Gateway-Topologie wechseln, um Frontend/Backend zu trennen, und schließlich einzelne Module zu unabhängigen Microservices extrahieren – alles ohne Refactoring Ihres Codes.

### Welche Datenbanken werden unterstützt?

SCRIPE unterstützt 3 Datenbankanbieter durch Entity Framework Core: SQL Server, Oracle und PostgreSQL. Ein Anbieterwechsel erfordert lediglich eine Konfigurationsänderung. Zusätzlich steuert die Database.Mode-Einstellung die Datenbankisolierung: Der 'Single'-Modus legt alle Modultabellen in eine gemeinsame Datenbank, während der 'Multi'-Modus (Standard) jedem Modul eine eigene Datenbank mit separaten Verbindungszeichenfolgen und sogar unterschiedlichen Anbietern ermöglicht. Jeder Anbieter verfügt über einen eigenen Migrationssatz, und die Plattform verarbeitet providerspezifische Eigenheiten transparent.

### Können wir die Module von SCRIPE anpassen und erweitern?

Absolut. Sie erhalten vollen Zugriff auf den Quellcode, und jedes Modul folgt dem SOLID View/ViewModel-Muster mit klarer Trennung von Verantwortlichkeiten. Sie können bestehende Module ändern, um neue Funktionen erweitern oder völlig neue Module mithilfe des scripe-cli Scaffolding-Tools erstellen. Das Open/Closed-Prinzip stellt sicher, dass Sie das Verhalten durch Komposition erweitern können, ohne das Kern-Framework zu modifizieren.

### Wie handhabt SCRIPE Datenbankmigrationen über verschiedene Anbieter hinweg?

Jeder Datenbankanbieter hat einen eigenen, dedizierten Migrationsordner, der von EF Core verwaltet wird. Wenn Sie Entitäten hinzufügen oder ändern, generieren Sie providerspezifische Migrationen, die die Datentypen und Constraints jeder Datenbank berücksichtigen. Die Plattform enthält Migrationswerkzeuge und die CLI kann Migrationen für alle konfigurierten Anbieter gleichzeitig erstellen, was Konsistenz über Umgebungen hinweg sicherstellt.

| Datenbank | Status | Notizen |
| --- | --- | --- |
| Oracle | ✅ Voll unterstützt | Primäres Ziel, produktionsreif |
| PostgreSQL | ✅ Voll unterstützt | Vollständiger EF Core Provider |
| SQL Server | ✅ Voll unterstützt | Volle Feature-Parität |
| MySQL | 🔄 Geplant | Community-Anfrage, auf Roadmap |
| SQLite | ⚙️ Nur Dev | Für lokale Entwicklung und Tests |

## Lizenzierung

### Welche Lizenzierungsoptionen sind verfügbar?

SCRIPE bietet flexible Lizenzstufen, die mit Ihrer Organisation skalieren. Zu den Optionen gehören eine Starter-Lizenz für kleine Teams und Einzelprojekte, eine Professional-Lizenz für wachsende Unternehmen mit erweiterten Funktionen sowie eine Enterprise-Lizenz mit unbegrenzten Deployments, Priority Support und benutzerdefinierten SLAs. Alle Lizenzen umfassen vollen Quellcode-Zugang und das Recht, SCRIPE in der Produktion einzusetzen.

### Gibt es ein Preismodell pro Sitzplatz (per-seat) oder pro Benutzer?

Nein. SCRIPE verwendet ein pro-Projekt Lizenzmodell, nicht pro Sitzplatz. Dies bedeutet, dass Ihr Entwicklerteam und die Endbenutzer unbegrenzt sind. Sie zahlen für die Lizenzstufe basierend auf den Funktionen und dem Support-Level, nicht auf der Anzahl der Entwickler oder Anwendungsbenutzer. Dies macht SCRIPE besonders kosteneffizient für Organisationen mit großen Teams oder hohen Benutzerzahlen.

### Können wir SCRIPE für mehrere Kundenprojekte verwenden?

Das hängt von Ihrer Lizenzstufe ab. Die Starter-Lizenz deckt ein einzelnes Projekt ab, während Professional- und Enterprise-Lizenzen mehrere Deployments unterstützen. Die Enterprise-Stufe bietet unbegrenzte Projekt-Deployments und ist somit ideal für Softwarehäuser und Beratungsfirmen, die Lösungen für mehrere Kunden erstellen. Jedes Deployment kann unabhängig angepasst werden.

### Gibt es eine Probe- oder Evaluierungsphase?

Ja. SCRIPE bietet eine 30-tägige Evaluierungsphase mit vollem Zugriff auf die Funktionen, Dokumentationen und Community-Support der Plattform. Während des Testzeitraums können Sie einen Proof-of-Concept erstellen, die Architektur erkunden und bewerten, ob SCRIPE Ihren technischen Anforderungen entspricht. Für den Start der Evaluierung ist keine Kreditkarte erforderlich.

### Was ist der Upgrade-Pfad zwischen Lizenzstufen?

Sie können Ihre Lizenzstufe jederzeit aktualisieren, indem Sie die Differenz zwischen Ihrer aktuellen Stufe und der neuen bezahlen. Upgrades erfolgen sofort – Sie erhalten Zugriff auf zusätzliche Funktionen, Support-Kanäle und Deployment-Rechte, sobald das Upgrade verarbeitet wurde. Es gibt keine Strafen oder Sperrfristen. Downgrades werden zum Verlängerungszeitpunkt abgewickelt.

## Sicherheit

### Wie geht SCRIPE mit Datenresidenzanforderungen um?

SCRIPE wird selbst gehostet (Self-hosted), was bedeutet, dass Sie die vollständige Kontrolle darüber haben, wo sich Ihre Daten befinden. Stellen Sie es auf Ihrer eigenen Infrastruktur bereit – On-Premise, in Ihrer bevorzugten Cloud-Region (AWS, Azure, GCP) oder in einem privaten Rechenzentrum. Das Multi-Tenant-System unterstützt Konfigurationen auf Mandantenebene, sodass Sie sogar verschiedene Mandanten in unterschiedlichen Regionen hosten können, um DSGVO, HIPAA oder lokale Vorschriften zur Datensouveränität einzuhalten.

### Welche Audit-Funktionen bietet SCRIPE?

SCRIPE erfasst Audit-Ereignisse aus 4 Quellen: HTTP-Request-Logs (jeder API-Aufruf mit Timing und Antwortcodes), Entity-Change-Tracking (wer hat wann was geändert, mit Vorher/Nachher-Snapshots), Sicherheitsereignisse (Anmeldeversuche, Passwortänderungen, Berechtigungsänderungen) sowie Business-Operation-Logs. Alle Audit-Daten sind in Echtzeit via SignalR streambar, in CSV/Excel exportierbar und unterstützen konfigurierbare Aufbewahrungsrichtlinien.

### Unterstützt SCRIPE SSO und externe Identitätsanbieter?

SCRIPE beinhaltet ein integriertes JWT-basiertes Authentifizierungssystem mit Unterstützung für Zwei-Faktor-Authentifizierung (2FA), Sitzungsverwaltung und konfigurierbare Passwortrichtlinien. Die Architektur ist darauf ausgelegt, externe Identitätsanbieter (OAuth2, OIDC, SAML) über standardmäßige ASP.NET Core-Authentifizierungs-Middleware zu integrieren. Enterprise-Kunden können auch mit Active Directory, Azure AD oder Okta für Single Sign-On (SSO) integrieren.

## Support

### Wie oft wird SCRIPE aktualisiert?

SCRIPE folgt einem regelmäßigen Release-Rhythmus mit kleinen Updates alle 2-4 Wochen und Hauptversions-Releases, die an die Versionszyklen von .NET und Next.js angepasst sind. Jeder Release enthält detaillierte Changelogs, Migrationsleitfäden und Rückwärtskompatibilitäts-Hinweise. Sicherheitspatches werden bei Bedarf veröffentlicht, in der Regel innerhalb von 48 Stunden nach Offenlegung einer Schwachstelle. Enterprise-Kunden erhalten vorab Zugriff auf Release Candidates.

### Wie geht SCRIPE mit Breaking Changes um?

Breaking Changes werden minimiert durch SCRIPE's Einhaltung des Open/Closed-Prinzips – neue Features werden über Erweiterung hinzugefügt, nicht durch Modifikation. Wenn Breaking Changes unvermeidbar sind (wie bei großen Framework-Upgrades), werden sie klar mit schrittweisen Migrationsleitfäden, wo möglich automatisierten Migrationsskripten und einer Deprecation-Phase von mindestens einem Hauptversionszyklus dokumentiert. Enterprise-Kunden erhalten dedizierte Unterstützung bei der Migration.

### Können wir Hilfe bei der Migration von einem bestehenden System bekommen?

Ja. Inhaber von Professional- und Enterprise-Lizenzen haben Zugriff auf Migrations-Consultingdienste. Das SCRIPE-Team kann bei der Planung der Datenmigration, beim Schema-Mapping, bei ETL-Skripten und bei phasenweisen Cutover-Strategien unterstützen. Für komplexe Migrationen steht dedizierter Engineering-Support zur Verfügung, um den Übergang zu beschleunigen und Ausfallzeiten zu minimieren. Community-Ressourcen und Migrationsleitfäden stehen auch für Self-Service-Migrationen zur Verfügung.

> [!TIP]
> Haben Sie eine Frage, die hier nicht behandelt wird? Kontaktieren Sie unser Team unter support@scripe.dev oder treten Sie dem Community-Discord für Echtzeithilfe bei.

---

## See Also

- [Enterprise Deployment Guide](../../commercial-docs/18-support)
- [Engineering-Roadmap](../../commercial-docs/18-support)



---

# Engineering-Roadmap

Ein transparenter Überblick über unsere strategischen Architekturinitiativen, kommende Feature-Module und Meilensteine im Engineering.

SCRIPE entwickelt sich ständig weiter. Unsere Engineering-Roadmap ist öffentlich, vorhersehbar und aggressiv darauf ausgerichtet, Boilerplate für massive Enterprise-Entwicklungsteams zu eliminieren.

## Die aktuelle Epoche

|  |  |  |
| --- | --- | --- |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |

## Aktives Engineering

|  |  |  |
| --- | --- | --- |
|  |  |  |
|  |  |  |
|  |  |  |

## Der nächste Horizont

|  |  |  |
| --- | --- | --- |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |

## Vorhersehbarer Release-Rhythmus

|  |  |  |
| --- | --- | --- |
|  |  |  |
|  |  |  |
|  |  |  |

## Die langfristige Architekturvision

Wir jagen keinen Trends hinterher. Unsere Roadmap konzentriert sich ausschließlich darauf, den ROI unserer Enterprise-Partner zu vervielfachen, indem wir architektonische Komplexität automatisieren und den Katalog vorgefertigter Geschäftsdomänen erweitern.

### zap Gen-AI Modulgenerierung

Generieren Sie vollständige Full-Stack Bounded Contexts, indem Sie die Domain einfach in natürlicher Sprache beschreiben.

### globe Active-Active Multi-Region

Nativ unterstützte Architekturen für global verteilte, Masterless-Datenbank-Topologien.

### layers Dynamische Plugin-Architektur

Laden Sie vorkompilierte C#-DLLs und React-Komponenten zur Laufzeit, ohne den Host-Prozess neu zu starten.

> [!TIP]
> Haben Sie eine kritische Anforderung? Enterprise-Lizenzinhaber bestimmen die Prioritäten unseres Backlogs. Kontaktieren Sie das Architekturteam.

---

## See Also

- [FAQ](../../commercial-docs/18-support)
- [Warum SCRIPE wählen?](../../commercial-docs/10-why-scripe)



---

# Compliance-Modul

Integrierte DSGVO-, CCPA- und PDPA-Compliance-Automatisierung — schützen Sie die Datenrechte Ihrer Kunden, ohne ein Team von Rechtstechnikern einzustellen.

Das Compliance-Modul von SCRIPE bietet jedem Mandanten auf Ihrer Plattform standardmäßig Datenschutz-Compliance auf Unternehmensebene. Von der automatisierten DSR-Abwicklung über die Echtzeit-Einwilligungsverfolgung bis hin zu prüfungsbereiten Berichten bleiben Ihre Kunden ohne eigenen Entwicklungsaufwand compliant.

## 

### zap 



### shield-check 



### trash-2 





---

# DSGVO-Compliance

Wie SCRIPE Ihrer Plattform und Ihren Mandanten hilft, die DSGVO-Verpflichtungen in allen sechs Compliance-Bereichen zu erfüllen.

Die Datenschutz-Grundverordnung (DSGVO) gilt für jede Organisation, die personenbezogene Daten von Personen mit Wohnsitz in der EU/dem EWR verarbeitet. Das Compliance-Modul von SCRIPE deckt alle wichtigen DSGVO-Verpflichtungen durch integrierte Tools ab und reduziert den Compliance-Aufwand für Sie und Ihre Mandanten.

## 

|  |  |
| --- | --- |
| Article 15: Right of Access |  |
| Article 17: Right to Erasure |  |
| Article 30: Records of Processing |  |



---

# Anfragen von betroffenen Personen

Wie SCRIPE DSR-Anfragen durchgängig verarbeitet, damit Ihre Kunden die DSGVO-Artikel 15-22 und CCPA-Rechte einhalten.

Data Subject Requests (DSRs) sind formelle Rechteanfragen von Personen. Gemäß DSGVO müssen Verantwortliche innerhalb von 30 Tagen antworten. SCRIPE automatisiert den gesamten DSR-Workflow — von der Einreichung über die Zuweisung bis zur Erfüllung — inklusive integrierter SLA-Verfolgung.

## 





---

# Compliance-ROI

Die Wirtschaftlichkeit integrierter Compliance — Kosteneinsparungen, Risikominderung und Wettbewerbsvorteile.

Die Einhaltung gesetzlicher Vorschriften ist nicht mehr optional — und der Aufbau von Grund auf ist teuer. Das integrierte Compliance-Modul von SCRIPE macht eine gesetzliche Anforderung zu einem Wettbewerbsvorteil.

## Kosteneinsparungen

|  |  |
| --- | --- |
|  |  |
|  |  |



---

# Berechtigungsübersicht

Eine vollständige, unternehmenstaugliche Berechtigungs-Engine, die Ihre Plattform in ein differenziertes SaaS-Produkt mit Editionen, Abonnements und mandantenspezifischer Funktionssteuerung verwandelt.

Hören Sie auf, Planprüfungen in Ihrer Codebasis fest zu verdrahten. Das Berechtigungsmodul von SCRIPE bietet eine Full-Stack-Feature-Gating-Engine auf API-Ebene, die automatisch durchsetzt, was jeder Mandant tun darf und was nicht — basierend auf seiner abonnierten Edition, aktiven Überschreibungen und Echtzeit-Kontingentzählern.

## Warum integrierte Berechtigungen?

Die meisten SaaS-Plattformen flanschen Feature-Flags als nachträglichen Gedanken an. SCRIPE integriert Berechtigungen über die IRequireFeature-Schnittstelle direkt in die CQRS-Pipeline, was bedeutet, dass jeder Befehl automatisch überwacht werden kann, ohne eine einzige Zeile benutzerdefinierter Middleware.

### layers Editionen (Pläne)

Benannte Funktionsbündel wie Basic, Pro, Enterprise, die definieren, was jeder Plan beinhaltet.

### refresh-cw Abonnement-Lebenszyklus

Weisen Sie Mandantenabonnements zu, stufen Sie sie hoch, stufen Sie sie herab, sperren und verlängern Sie sie mit vollständigen Audit-Trails.

### key Funktionskatalog

Boolesche, numerische und String-Funktionstypen mit systemseitig geseedeten Standards und benutzerdefinierter Erweiterbarkeit.

### sliders Mandantenspezifische Überschreibungen

Passen Sie jeden Funktionswert für einzelne Mandanten an — perfekt für Enterprise-Deals oder Beta-Zugang.

### bar-chart Kontingentdurchsetzung

Numerische Funktionen mit QuotaCounter-Entitäten werden automatisch auf Pipeline-Ebene durchgesetzt.

### git-branch Versionierung & Rollout

Stellen Sie Editionsänderungen über sofortige, Canary- oder geplante Rollout-Strategien bereit.

## Wie es funktioniert

Jeder API-Befehl, der IRequireFeature implementiert, wird von der FeatureCheckBehavior-Pipeline abgefangen. Das System ermittelt die effektiven Funktionswerte des Mandanten (Überschreibungen → Edition → Standards) und erlaubt entweder die Ausführung oder gibt eine klare 'Funktion deaktiviert'-Antwort zurück.

**Entitlements Resolution Flow**

```mermaid
graph LR
    req["API Request"]
    pipe(["AstraFlow Mediator Pipeline"])
    check(["IRequireFeature Check"])
    resolve{{"Resolve Tenant Features"}}
    allow(["Execute ✓"])
    deny["Feature Disabled ✗"]
    req --> pipe
    pipe --> check
    check --> resolve
    resolve -->|"Allowed"| allow
    resolve -->|"Blocked"| deny
```

## Auflösungspriorität

Wenn das System einen Funktionswert für einen Mandanten auflöst, prüft es die Quellen in strikter Prioritätsreihenfolge. Die erste Quelle, die einen Wert liefert, gewinnt.

| Priorität | Quelle | Anwendungsfall |
| --- | --- | --- |
| 1 (Höchste) | Mandanten-Überschreibung | Maßgeschneiderte Enterprise-Deals, Promotionen, Beta-Tests |
| 2 | Aktives Abonnement → Edition | Standardmäßiger planbasierter Funktionszugriff |
| 3 | Zusatzabonnements | Separat erworbene optionale Funktionspakete |
| 4 (Niedrigste) | Funktions-Standardwert | Fallback, wenn keine andere Quelle zutrifft |

## Geschäftswert

| Herausforderung | Ohne SCRIPE | Mit SCRIPE-Berechtigungen |
| --- | --- | --- |
| Plan-Differenzierung | Fest verdrahtete if/else-Prüfungen überall verstreut | Automatisches Pipeline-Gating pro Edition |
| Individuelle Enterprise-Deals | Code-Deployments für jeden Sonderfall | Mandantenspezifische Überschreibungen per API in Sekunden |
| Nutzungslimits | Manuelles Zählen und Validieren | Automatische QuotaCounter-Durchsetzung |
| Planänderungen | Riskante Datenbankmigrationen | Echtzeit-Upgrade/Downgrade mit Auswirkungsanalyse |
| Funktions-Rollouts | Big-Bang-Deployments, die alle Mandanten gefährden | Canary- und geplante Rollout-Strategien |

> [!TIP]
> Das Berechtigungsmodul ist vollständig in die AstraFlow mediator-Pipeline integriert. Befehle, die IRequireFeature implementieren, werden automatisch überwacht — Ihre Geschäftslogik bleibt sauber und fokussiert.

---

## See Also

- [Editionen & Pläne](../../commercial-docs/19-modules/entitlements)
- [Funktionsverwaltung (Feature Management)](../../commercial-docs/19-modules/entitlements)
- [Kommerzielle Lizenzierung & ROI](../../commercial-docs/17-pricing)



---

# Stripe Connect & Provisionen

Detaillierte Dokumentation für Mandanten-Onboarding, benutzerdefinierte Konten, geteilte Zahlungen und Plattformprovisionsverwaltung.

Monetarisieren Sie Ihre Plattformtransaktionen sofort mit einem integrierten Split-Payment- und Provisionserfassungsgateway powered by Stripe Connect.

## Warum geteilte Zahlungen?

Die Aktivierung von geteilten Zahlungen über Stripe Connect bietet einen enormen geschäftlichen Nutzen.

### Globally Reibungslose Abrechnung

Ermöglichen Sie Ihren Mandanten, Kundenzahlungen weltweit zu akzeptieren, während Sie automatisch Ihren Anteil einbehalten.

### Shield Reduziertes finanzielles Risiko

Gelder fließen direkt über Stripe, wodurch komplexe regulatorische Compliance- oder Treuhandanforderungen vermieden werden.

### TrendingUp Automatische Provisionen

Berechnen Sie prozentuale oder feste Gebühren pro Transaktion und schaffen Sie so eine starke Einnahmequelle.

## Aufteilung der Plattformgebühren

Jede von Ihren Mandanten verarbeitete Transaktion kann auf Gateway-Ebene aufgeteilt werden. Wenn beispielsweise ein Mandant eine Dienstleistung für 100 $ mit einer Provision von 5 % verkauft, verteilt Stripe Connect 95 $ an den Mandanten und 5 $ direkt auf Ihr Firmenkonto.

---

## See Also

- [Berechtigungsübersicht](../../commercial-docs/19-modules/entitlements)
- [[Billing & Payments]](../../commercial-docs/19-modules/entitlements)
- [Finanzen & Monetarisierung](../../commercial-docs/19-modules/marketplace)



---

# Editionen & Pläne

Definieren, verwalten und versionieren Sie Ihre SaaS-Produktpläne mit der leistungsstarken Editions-Engine von SCRIPE.

Editionen sind die Bausteine Ihrer SaaS-Preisstrategie. Jede Edition bündelt eine spezifische Gruppe von Funktionswerten (boolesche Schalter, numerische Limits, String-Konfigurationen) in einen benannten Plan, der Mandanten über Abonnements zugewiesen werden kann.

## Was sind Editionen?

Eine Edition ist ein benannter Plan (z. B. 'Basic', 'Pro', 'Enterprise'), der eine bestimmte Kombination von Funktionswerten definiert. Wenn ein Mandant eine Edition abonniert, erhält er automatisch Zugriff auf genau die Funktionen, die diese Edition definiert — nicht mehr und nicht weniger.

<!-- Edition Example: Pro Plan -->
```json
{
  "name": "Pro",
  "scope": "System",
  "isDefault": false,
  "overflowEditionId": "enterprise-id",
  "features": [
    { "feature": "MaxUsers",     "value": "50" },
    { "feature": "ApiAccess",    "value": "true" },
    { "feature": "StorageGB",    "value": "100" },
    { "feature": "CustomDomain", "value": "true" },
    { "feature": "Priority",     "value": "Standard" }
  ]
}
```

## System- vs. Retail-Editionen

| Bereich | Erstellt von | Anwendungsfall |
| --- | --- | --- |
| System | Plattformbesitzer (Root-Mandant) | Globale Pläne, die allen Mandanten zur Verfügung stehen (Basic, Pro, Enterprise) |
| Retail | Reseller-Mandanten | Benutzerdefinierte Pläne für Unter-Mandanten (White-Label-Reselling) |

## Überlaufrichtlinien (Overflow Policies)

Wenn ein Mandant die Limits seiner Edition überschreitet, bestimmt die Überlaufrichtlinie das Verhalten. Dies schafft natürliche Upsell-Pfade, ohne die Benutzererfahrung zu beeinträchtigen.

### arrow-up Upgrade vorschlagen

Wenn Limits erreicht sind, gibt das System einen Upgrade-Vorschlag zurück, der auf die Überlauf-Edition verweist — und schafft so einen nahtlosen Upsell-Pfad.

### alert-triangle Harte Blockade (Hard Block)

Limit strikt durchsetzen. Befehle werden mit einer klaren Fehlermeldung abgelehnt, die anzeigt, dass die Funktion für den aktuellen Plan ausgelastet ist.

## Versionierung & Rollouts

Editionsversionen ermöglichen es Ihnen, Planfunktionen zu ändern, ohne bestehende Abonnenten zu stören. Erstellen Sie eine neue Version mit aktualisierten Funktionswerten und wählen Sie dann Ihre Rollout-Strategie.

| Strategie | Verhalten | Am besten für |
| --- | --- | --- |
| Sofortig | Alle abonnierten Mandanten werden sofort aktualisiert | Fehlerbehebungen, Sicherheitspatches |
| Canary | Prozentbasierter, schrittweiser Rollout | Funktionsexperimente, Risikominderung |
| Geplant | Bereitstellung zu einem bestimmten Datum/Uhrzeit | Abgestimmte Produkteinführungen, Abrechnungszyklen |

## API-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/editions` | [List all editions] | Required | `Editions.View` |
| `POST` | `/api/editions` | [Create new edition] | Required | `Editions.Create` |
| `PUT` | `/api/editions/{id}` | [Update edition] | Required | `Editions.Update` |
| `DELETE` | `/api/editions/{id}` | [Delete edition] | Required | `Editions.Delete` |
| `POST` | `/api/editions/{id}/features` | [Set edition features] | Required | `Editions.Update` |
| `POST` | `/api/editions/{id}/versions` | [Create edition version] | Required | `Editions.Update` |
| `POST` | `/api/editions/{id}/versions/{vId}/apply` | [Apply version (rollout)] | Required | `Editions.Update` |

> [!TIP]
> Editionen werden niemals aus der Datenbank gelöscht — sie werden weich gelöscht (soft-deleted), um den Abonnementverlauf und die Audit-Trails zu erhalten. Aktive Abonnements verhindern das Löschen von Editionen vollständig.

---

## See Also

- [Berechtigungsübersicht](../../commercial-docs/19-modules/entitlements)
- [Abonnementverwaltung](../../commercial-docs/19-modules/entitlements)
- [Kommerzielle Lizenzierung & ROI](../../commercial-docs/17-pricing)



---

# Abonnementverwaltung

Vollständige Lebenszyklusverwaltung für Mandantenabonnements mit Mehrwährungspreisen, Aktionsrabatten, Analyse der Upgrade-/Downgrade-Auswirkungen, Testversionen, Ablaufbehandlung und umfassendem Analytik-Export.

Abonnements sind die Brücke zwischen Mandanten und Editionen. Sie definieren, in welchem Plan sich ein Mandant befindet, wann er beginnt und abläuft, und wie sich das System verhält, wenn sich der Abonnement-Lebenszyklus ändert. Mit integrierter Mehrwährungspreisgestaltung und Aktionsrabatt-Tracking bietet SCRIPE alles, was Sie für die Monetarisierung benötigen.

## Abonnement-Lebenszyklus

Jedes Abonnement folgt einem klar definierten Zustandsautomaten. Das System erzwingt automatisch gültige Übergänge und gibt in jeder Phase Domänenereignisse für Audit- und Integrationszwecke aus.

**Subscription Status Lifecycle**

```mermaid
graph LR
    pending["Pending"]
    active(["Active"])
    trial(["Trial"])
    suspended{{"Suspended"}}
    expired["Expired"]
    cancelled["Cancelled"]
    pending -->|"Activate"| active
    pending -->|"Start trial"| trial
    trial -->|"Convert"| active
    trial -->|"Trial ends"| expired
    active -->|"Suspend"| suspended
    suspended -->|"Reactivate"| active
    active -->|"Expiry date"| expired
    active -->|"Cancel"| cancelled
```

## Abonnementtypen

| Typ | Dauer | Anwendungsfall |
| --- | --- | --- |
| Standard | Fester Zeitraum mit Ablaufdatum | Reguläre kommerzielle Abonnements |
| Testversion (Trial) | Kurzfristiger Evaluierungszeitraum | Kostenlose Testversionen, die automatisch konvertiert werden oder ablaufen |
| Add-on | Ergänzung zum Hauptabonnement | Zusätzliche Funktionspakete (z. B. zusätzlicher Speicher) |

## Schlüsseloperationen

### plus-circle Abonnement zuweisen

Verknüpfen Sie einen Mandanten mit einer Edition mit Startdatum, Dauer, Währung, optionalem Aktionscode und automatischer Verlängerungskonfiguration.

### arrow-up Plan-Upgrade

Mandanten in eine höhere Edition verschieben. Neue Funktionen sind sofort verfügbar und die Abonnementlaufzeit kann angepasst werden.

### arrow-down Plan-Downgrade

In eine niedrigere Edition wechseln. Das System bietet eine vollständige Auswirkungsanalyse, die zeigt, welche Funktionen vor der Bestätigung verloren gehen.

### alert-triangle Auswirkungsanalyse

Vor jedem Downgrade liefert die API eine detaillierte Analyse der betroffenen Funktionen und der aktuellen Nutzung — um überraschenden Datenverlust zu vermeiden.

## Ablaufverhalten

| Richtlinie | Verhalten | Anwendungsfall |
| --- | --- | --- |
| Nachfrist (Grace Period) | Funktionen bleiben nach Ablauf für N Tage aktiv | Kunden Zeit zur Verlängerung geben |
| Sofortige Blockade | Funktionen werden deaktiviert, sobald das Abonnement abläuft | Strikte Kontingentdurchsetzung |
| Fallback-Edition | Automatisch auf die Standard-Edition (kostenlos) herabstufen | Freemium-Modelle mit kostenpflichtigen Upgrades |

## Enterprise-Abonnementverwaltung

### file-text Unveränderlicher Umsatz-Prüfpfad

Verlängerungen erstellen NEUE Abonnementzeilen statt bestehende Datensätze zu überschreiben. Jeder Abrechnungszyklus bewahrt festgeschriebene Preise für präzise MRR-Trends und Finanzprüfungen.

### clock Intelligente Aktionsablauf-Verwaltung

Zeitgebundene Aktionen werden automatisch über PromotionExpiresAt verfolgt. Bei Verlängerung werden abgelaufene Aktionen entfernt — neue Preise gelten nahtlos.

### shield Schutz vor Race Conditions

Optimistische Nebenläufigkeitsstempel auf jedem Abonnement verhindern Kollisionen zwischen parallelen Operationen. Unternehmenstaugliche Datenintegrität ohne Leistungseinbußen.

### check-circle Eingabevalidierung auf Pipeline-Ebene

Alle 8 Abonnement-Befehle sind durch FluentValidation-Validatoren mit vollständig lokalisierten Fehlermeldungen in Englisch und Arabisch geschützt.

### link Modulübergreifende Admin-Integration

Abonnement-Lebenszyklus-Ereignisse kaskadieren automatisch zur Identitätsverwaltung. Bei Aussetzung werden alle Mandanten-Admins sicher deaktiviert. Bei Wiederaufnahme werden nur aussetzungsbedingt deaktivierte Admins reaktiviert.

## API-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/subscriptions` | [List all subscriptions] | Required | `Subscriptions.View` |
| `POST` | `/api/subscriptions/assign` | [Assign subscription to tenant] | Required | `Subscriptions.Create` |
| `PUT` | `/api/subscriptions/{id}/upgrade` | [Upgrade subscription edition] | Required | `Subscriptions.Update` |
| `PUT` | `/api/subscriptions/{id}/downgrade` | [Downgrade subscription edition] | Required | `Subscriptions.Update` |
| `GET` | `/api/subscriptions/{id}/downgrade-impact` | [Analyze downgrade impact] | Required | `Subscriptions.View` |
| `PUT` | `/api/subscriptions/{id}/suspend` | [Suspend subscription] | Required | `Subscriptions.Update` |
| `PUT` | `/api/subscriptions/{id}/reactivate` | [Reactivate subscription] | Required | `Subscriptions.Update` |
| `PUT` | `/api/subscriptions/{id}/cancel` | [Cancel subscription] | Required | `Subscriptions.Update` |

> [!TIP]
> Die API zur Analyse der Downgrade-Auswirkungen ist ein leistungsstarkes Tool zur Kundenbindung. Zeigen Sie Kunden genau, was sie verlieren, bevor sie ein Downgrade durchführen — so entstehen natürliche Bindungsmomente.

---

## See Also

- [Editionen & Pläne](../../commercial-docs/19-modules/entitlements)
- [Berechtigungsübersicht](../../commercial-docs/19-modules/entitlements)
- [Enterprise Mandantenfähigkeit (Multi-Tenancy)](../../commercial-docs/12-enterprise)



---

# Funktionsverwaltung (Feature Management)

Definieren, kategorisieren und erzwingen Sie boolesche, numerische und String-Funktionen mit automatischer Kontingentverfolgung und hochleistungsfähigem Caching.

Funktionen sind die atomaren Bausteine Ihres Berechtigungssystems. Jede Fähigkeit, die pro Plan umgeschaltet, begrenzt oder konfiguriert werden kann, wird als Funktion definiert. Das System unterstützt drei Wertetypen, automatisches Seeding und Kontingentdurchsetzung in Echtzeit.

## Funktionswertetypen

Jede Funktion hat einen bestimmten Wertetyp, der bestimmt, wie sie über Editionen und Überschreibungen hinweg evaluiert, gespeichert und durchgesetzt wird.

| Typ | Werte | Beispiel | Durchsetzung |
| --- | --- | --- | --- |
| Boolesch | true / false | ApiAccess, CustomDomain, SSO | Feature-Gate: Zulassen oder blockieren |
| Numerisch | Ganzzahliger Wert | MaxUsers: 50, StorageGB: 100 | QuotaCounter: Automatisch ablehnen, wenn überschritten |
| String | Freitext | SupportTier: 'Priority', Theme: 'dark' | Konfigurationswert, keine Durchsetzung |

## System- vs. Benutzerdefinierte Funktionen

### lock Systemfunktionen

Beim Anwendungsstart vorab geseedet. Unveränderlich und immer vorhanden. Definieren Sie die Kernfunktionen Ihrer Plattform (z. B. MaxUsers, ApiAccess).

### edit Benutzerdefinierte Funktionen

Werden von Administratoren zur Laufzeit über die API erstellt. Perfekt für modulspezifische Funktionen, die sich mit dem Wachstum Ihres Produkts entwickeln.

## Automatische Kontingentdurchsetzung

Numerische Funktionen können zugehörige QuotaCounter-Entitäten haben, die die Nutzung in Echtzeit verfolgen. Wenn ein Befehl IRequireFeature für eine numerische Funktion implementiert, vergleicht die FeatureCheckBehavior-Pipeline automatisch die aktuelle Anzahl mit dem zulässigen Limit.

**Quota Enforcement Flow**

```mermaid
graph LR
    cmd["Create Entity Command"]
    pipe(["FeatureCheckBehavior"])
    quota(["Check QuotaCounter"])
    pass(["Execute ✓"])
    fail["Quota Exceeded ✗"]
    cmd --> pipe
    pipe --> quota
    quota -->|"Under limit"| pass
    quota -->|"At limit"| fail
```

## Hochleistungs-Feature-Caching

Aufgelöste Funktionswerte werden pro Mandant aggressiv zwischengespeichert, um Autorisierungsprüfungen ohne Latenz zu gewährleisten. Der Cache wird automatisch invalidiert, wenn sich Editionen, Abonnements oder Überschreibungen ändern.

### zap Sub-Millisekunden-Lookups

Aufgelöste Funktionen werden pro Mandant im Speicher (In-Memory) zwischengespeichert. Pipeline-Prüfungen dauern Mikrosekunden, nicht Millisekunden.

### refresh-cw Automatische Invalidierung

Jede Änderung an Editionen, Abonnements oder Überschreibungen macht den Feature-Cache des betroffenen Mandanten sofort ungültig.

## API-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/features` | [List all features] | Required | `Features.View` |
| `POST` | `/api/features` | [Create custom feature] | Required | `Features.Create` |
| `PUT` | `/api/features/{id}` | [Update feature] | Required | `Features.Update` |
| `DELETE` | `/api/features/{id}` | [Delete custom feature] | Required | `Features.Delete` |
| `GET` | `/api/features/resolved` | [Get resolved features for current tenant] | Required | `Features.View` |

> [!TIP]
> Systemfunktionen werden bei jedem Anwendungsstart automatisch aus Ihrem Code geseedet. Das bedeutet, dass Ihr Funktionskatalog perfekt mit Ihrer tatsächlichen Codebasis synchronisiert bleibt — keine manuelle Datenbankverwaltung erforderlich.

---

## See Also

- [Editionen & Pläne](../../commercial-docs/19-modules/entitlements)
- [Mandantenspezifische Überschreibungen](../../commercial-docs/19-modules/entitlements)
- [Berechtigungsübersicht](../../commercial-docs/19-modules/entitlements)



---

# Mandantenspezifische Überschreibungen

Passen Sie Funktionswerte für einzelne Mandanten unabhängig von ihrem abonnierten Plan an, mit vollständigen Audit-Trails und optionalem Ablaufdatum.

Überschreibungen sind das Notventil, das Ihr Berechtigungssystem flexibel genug für die reale Welt macht. Enterprise-Deals, Werbeangebote, Beta-Tests und regulatorische Ausnahmen erfordern alle die Möglichkeit, Funktionen mandantenspezifisch anzupassen, ohne den zugrunde liegenden Plan zu ändern.

## Auflösungsprioritätskette

Überschreibungen stehen an der Spitze der Auflösungsprioritätskette. Wenn das System einen Funktionswert für einen Mandanten auflöst, gewinnt immer eine Überschreibung — unabhängig davon, was die Edition oder der Standardwert besagt.

**Feature Resolution Priority**

```mermaid
graph TD
    override["1. Tenant Override (Highest)"]
    sub{{"2. Active Subscription → Edition Features"}}
    addon(["3. Add-on Subscriptions"])
    default["4. Feature Default Value (Lowest)"]
    override -->|"Not set? →"| sub
    sub -->|"Not set? →"| addon
    addon -->|"Not set? →"| default
```

## Praxisnahe Anwendungsfälle

### briefcase Maßgeschneiderte Enterprise-Deals

Ein Fortune-500-Kunde benötigt 10.000 Benutzer in einem Pro-Plan, der normalerweise bei 500 begrenzt ist. Legen Sie eine Überschreibung fest — keine Codeänderungen, keine Custom-Builds.

### gift Promotion-Upgrades

Geben Sie einem Mandanten für 30 Tage Premium-Funktionen als Werbeangebot. Legen Sie eine ablaufende Überschreibung fest, die nach dem Aktionszeitraum automatisch zurückgesetzt wird.

### code Beta-Funktionszugang

Aktivieren Sie eine experimentelle Funktion für ausgewählte Mandanten, bevor Sie sie für alle Pläne ausrollen. Überschreiben Sie die Funktion für bestimmte Mandanten während der Beta-Phase.

### clock Zeitlich begrenzte Ausnahmen

Gesetzliche Anforderungen können einen vorübergehenden Funktionszugang erfordern. Legen Sie eine Überschreibung mit Ablaufdatum fest — das System setzt sie nach Ablauf automatisch zurück.

## Eine Überschreibung festlegen

Überschreibungen werden über einen einfachen API-Aufruf festgelegt. Jede Überschreibung umfasst die Funktion, den benutzerdefinierten Wert, ein optionales Ablaufdatum und einen Grund für Prüfzwecke.

<!-- Override Request Example -->
```json
POST /api/tenant-features/{tenantId}/override
{
  "featureId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "value": "500",
  "expiresAt": "2026-12-31T23:59:59Z",
  "reason": "Enterprise deal: Extended storage"
}
```

## Audit-Trail

Jede Überschreibungsaktion wird vollständig geprüft. Das System verfolgt, wer die Überschreibung festgelegt hat, wann sie festgelegt wurde, den vorherigen Wert und den angegebenen Grund.

| Ereignis | Verfolgte Daten | Zweck |
| --- | --- | --- |
| Überschreibung erstellt | Funktion, Mandant, Wert, Grund, Akteur, Zeitstempel | Compliance und Verantwortlichkeit |
| Überschreibung aktualisiert | Vorheriger Wert, neuer Wert, Grund, Akteur | Änderungshistorienverfolgung |
| Überschreibung abgelaufen/entfernt | Funktion, Mandant, Endwert, Akteur | Rücksetzungsprüfung |

## API-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/tenant-features/{tenantId}/resolved` | [Get resolved features for tenant] | Required | `Features.View` |
| `POST` | `/api/tenant-features/{tenantId}/override` | [Set feature override] | Required | `Features.Update` |
| `DELETE` | `/api/tenant-features/{tenantId}/override/{featureId}` | [Remove override] | Required | `Features.Update` |
| `GET` | `/api/tenant-features/{tenantId}/overrides` | [List all overrides for tenant] | Required | `Features.View` |

> [!TIP]
> Überschreibungen sind das stärkste Werkzeug in Ihrem Vertriebsarsenal. Sie ermöglichen es Ihrem Vertriebsteam, Enterprise-Deals in Minuten abzuschließen — nicht in Engineering-Sprints.

---

## See Also

- [Funktionsverwaltung (Feature Management)](../../commercial-docs/19-modules/entitlements)
- [Abonnementverwaltung](../../commercial-docs/19-modules/entitlements)
- [Berechtigungsübersicht](../../commercial-docs/19-modules/entitlements)



---

# [Billing & Payments]

### 💳 [Self-Service Checkout]

[Tenants subscribe and pay instantly via Stripe-hosted checkout — no manual invoice steps.]

### 📄 [Automated Invoicing]

[Every payment generates a numbered, downloadable invoice with line items and tax detail.]

### 🔁 [Smart Dunning]

[4-stage failed payment recovery with graduated emails, grace periods, and auto-fallback.]

### 📊 [Revenue Dashboard]

[Real-time MRR, ARR, churn rate, and platform health score from your billing data.]

### 🌍 [Multi-Currency]

[28 Stripe-supported currencies with zero-decimal and 3-decimal handling built in.]

### 🔗 [Payment Links]

[Enterprise sales? Generate Stripe Payment Links for custom deals without a checkout session.]

## [Three Checkout Modes]

| Mode | Best For | How It Works |
| --- | --- | --- |
| Self-Service | Standard SaaS subscriptions | Tenant clicks 'Subscribe', pays via Stripe Checkout, subscription activates automatically. |
| Contact Sales | Enterprise/custom pricing | Admin generates a Stripe Payment Link and sends it to the client. Same automatic activation on payment. |
| Manual Assignment | Free tiers, partnerships, trials | Admin assigns the plan directly — no payment required. Instant activation. |

## [Automated Invoice Management]

| Invoice Status | Meaning |
| --- | --- |
| Draft | Generated, not yet sent |
| Pending | Awaiting payment |
| Paid | Payment confirmed by Stripe |
| Void | Cancelled before payment |
| Refunded | Charge reversed |

## [4-Stage Dunning Recovery]

| Stage | Timing | Action |
| --- | --- | --- |
| Stage 1: Payment Failed | Day 0 | Immediate email with link to update payment method |
| Stage 2: Grace Warning | Mid grace period | Follow-up email, yellow warning banner in portal |
| Stage 3: Final Warning | ≤2 days before suspension | Urgent email with red banner |
| Stage 4: Suspend | Grace period expires | Access restricted, admins deactivated, auto-fallback to free tier |

## [Revenue Analytics]

| Metric | Description |
| --- | --- |
| MRR | Monthly Recurring Revenue — sum of all active monthly subscriptions |
| ARR | Annual Recurring Revenue — MRR × 12 |
| Total Revenue | All-time cumulative paid invoices |
| Churn Rate | % subscriptions cancelled in the last 30 days |
| Platform Health Score | Composite score: MRR trend + churn + trial conversion |

## [Export Options]

- CSV — importable into any spreadsheet or BI tool
- Excel (XLSX) — styled workbook with conditional formatting and multiple sheets
- PDF — branded print-ready report with cover page and data tables

---

## See Also

- [Berechtigungsübersicht](../../commercial-docs/19-modules/entitlements)
- [Abonnementverwaltung](../../commercial-docs/19-modules/entitlements)



---

# [Tenant Plans]

### 🏗️ [Visual Plan Builder]

[Tenant admins build subscription plans through a clean UI — no code required.]

### 🔑 [Feature Bundling]

[Attach unlimited key/value feature flags to each plan to control user capabilities.]

### 💰 [Flexible Pricing]

[Monthly, Yearly, Lifetime, and Free billing cycles with per-plan currency control.]

### 👥 [User Limits]

[Set maximum subscribers per plan or allow unlimited growth with -1 configuration.]

### ⏳ [Free Trials]

[Configure trial periods per plan — users get a trial before committing to a paid plan.]

### 🔒 [Tenant-Scoped]

[Plans are fully isolated per tenant — no visibility across tenants.]

## [What are Tenant Plans?]

| Tier | Who Subscribes | What They Subscribe To | Managed By |
| --- | --- | --- | --- |
| Tier 1 | Tenants | Platform Editions (Free, Pro, Enterprise) | SCRIPE Platform Operator |
| Tier 2 | End Users | Tenant Plans (created by the tenant) | Tenant Administrators |

## [Plan Configuration]

| Setting | Options |
| --- | --- |
| Billing Cycle | Monthly, Yearly, Lifetime, Free |
| Price | Any decimal amount in the tenant's configured currency |
| Max Users | -1 (unlimited) or a specific number |
| Trial Days | 0 (no trial) or any number of days |
| Feature Flags | Unlimited key/value pairs (e.g. maxProjects=50, apiAccess=true) |

---

## See Also

- [Berechtigungsübersicht](../../commercial-docs/19-modules/entitlements)
- [[Billing & Payments]](../../commercial-docs/19-modules/entitlements)
- [[User Subscriptions]](../../commercial-docs/19-modules/entitlements)



---

# [User Subscriptions]

### 🔄 [Full Lifecycle]

[Free → Trial → Active → PastDue → Cancelled → Expired with automatic transitions.]

### 🤖 [Auto-Reconciliation]

[Daily background job handles trial expiry, auto-renewal, and expiration automatically.]

### 🎛️ [Feature Gating]

[UserFeatureCheckerService resolves which features each user can access based on their plan.]

### 👤 [Self-Service]

[Users can view their own subscription status via the /me endpoint.]

### 📋 [Audit Trail]

[Immutable Cancel+Replace pattern keeps a complete history per billing cycle.]

### 🔔 [Domain Events]

[Created, Cancelled, and Renewed events feed into webhook and notification systems.]

## [Subscription Lifecycle]

| Status | Description | Can Transition To |
| --- | --- | --- |
| Free | No billing, on free plan | Trial, Active |
| Trial | Trial period active | Active (auto-renew), Expired (no renew) |
| Active | Paid and current | PastDue, Cancelled, Expired |
| PastDue | Payment failed, grace period active | Active (recovered), Expired |
| Cancelled | Manually cancelled (terminal) | — |
| Expired | Period ended (terminal) | — |

## [Automatic Reconciliation]

| Job | Schedule | What it does |
| --- | --- | --- |
| UserSubscriptionReconciliationJob | Daily 5:00 AM UTC | Trial expiry, period expiry, auto-renewal |

---

## See Also

- [[Tenant Plans]](../../commercial-docs/19-modules/entitlements)
- [Berechtigungsübersicht](../../commercial-docs/19-modules/entitlements)
- [[Billing & Payments]](../../commercial-docs/19-modules/entitlements)



---

# Finanzen & Monetarisierung

Monetarisieren Sie Entwicklerintegrationen von Drittanbietern mit flexiblen Preismodellen.

Der Marktplatz monetarisiert Drittanbieter-Integrationen mit Provisionen, flexiblen Entwicklerpreisen und automatisierter Auszahlungsbündelung.

## Monetarisierungsmodelle

Wählen Sie die kommerziellen Bedingungen, die zu Ihrer Ökosystemstrategie passen.

| Provisionsaufteilung | Preisflexibilität |
| --- | --- |
| ✅ Konfigurieren Sie eine prozentuale Provision für alle kostenpflichtigen Angebote. | ✅ Unterstützt kostenlose, monatliche Pauschalpreise oder nutzungsbasierte Preise. |
| ✅ Erheben Sie pauschale Transaktionsgebühren pro Kauf. | ✅ Unterstützt standardmäßig die Abrechnung in mehreren Währungen. |
| ✅ Sammeln Sie Provisionen automatisch beim Kunden-Checkout. | ✅ Vollständig verwaltete Checkout-Sitzungen und automatische Rechnungsstellung. |

## Geteilte Zahlungen & Abrechnung

Durch die Nutzung von Stripe Connect werden Transaktionseinnahmen sofort aufgeteilt. Die Plattformprovision wird direkt auf Ihr Firmenkonto überwiesen und der Rest auf dem Guthaben des Entwicklers gutgeschrieben, wodurch eine manuelle Buchhaltung entfällt.

---

## See Also

- [App-Marktplatz](../../commercial-docs/19-modules/marketplace)
- [Stripe Connect & Provisionen](../../commercial-docs/19-modules/entitlements)



---

# App-Marktplatz

Erweitern Sie Ihr Plattform-Ökosystem mit einem integrierten Erweiterungsshop.

Der SCRIPE App-Marktplatz ermöglicht es Ihnen, einen integrierten Erweiterungsshop zu starten. Kunden können Integrationen von Drittanbietern entdecken, installieren und kaufen, um den Nutzen der Plattform zu steigern.

## Wichtige geschäftliche Vorteile

Der Start eines App-Marktplatzes bietet erhebliche kommerzielle Vorteile.

### TrendingUp Ökosystem-Erweiterung

Ermöglichen Sie Drittentwicklern, Integrationen zu erstellen und so den Nutzen Ihrer Plattform zu steigern.

### ShieldCheck Neue Einnahmequelle

Monetarisieren Sie das Entwickler-Ökosystem, indem Sie Plattformprovisionen für kostenpflichtige Apps erheben.

### Zap Kundenbindung

Höhere Plattformbindung, da Kunden tiefgreifende Tools in ihre Workflows integrieren.

### Users Onboarding-Automatisierung

Self-Service-Entwickler-Onboarding und Sandbox-Prüfungen reduzieren den administrativen Aufwand.

---

## See Also

- [Finanzen & Monetarisierung](../../commercial-docs/19-modules/marketplace)
- [Katalog der Enterprise-Module](../../commercial-docs/11-platform)



---

# Plugin-System

Erweiterbarkeit auf Unternehmensebene — installieren Sie zertifizierte interne Plugins oder isolierte Marketplace-Plugins mit vollständigem Lebenszyklusmanagement.

Das Plugin-System von SCRIPE bietet Ihnen unendliche Erweiterbarkeit, ohne die Sicherheit zu gefährden. Plattformteams können zertifizierte Tier-1-Plugins veröffentlichen, die prozessintern mit vollem Infrastrukturzugriff ausgeführt werden. Drittanbieter können Tier-2-Plugins veröffentlichen, die in einer sicheren Sandbox ausgeführt werden — isoliert von Ihren Kerndaten, ratenbegrenzt und geprüft.

## Geschäftswert

### puzzle Unendliche Erweiterbarkeit

Erweitern Sie SCRIPE um beliebige Funktionen — CRM-Integrationen, KI-Assistenten, Analyse-Dashboards — ohne die Haupt-Codebasis zu forken.

### shield-check Sichere Sandbox

Tier-2-Plugins sind in einem REST-Gateway isoliert. Sie können nicht auf Ihre Datenbank, interne Dienste oder andere Mandanten zugreifen.

### store Marktplatz-ready

Integrierter Plugin-Katalog, Installations-/Deinstallations-Lebenszyklus und Einwilligungs-Workflow bereit für einen kommerziellen Marktplatz.

### zap Schnelle Integration

Plugins können Navigationselemente, Einstellungs-UIs und Backend-Dienste ohne Änderungen an der Host-Anwendung einfügen.

### bar-chart Volle Prüfbarkeit

Jeder API-Aufruf eines Tier-2-Plugins wird mit Endpunkt, Dauer, Statuscode und Zeitstempel protokolliert.

### globe RTL- & i18n-ready

Das Plugin-SDK übergibt automatisch die Sprachrichtung des Hosts (LTR/RTL) und die Akzentfarbe an alle Plugin-Iframes.

## Tier 1 vs. Tier 2

Wählen Sie die richtige Stufe für jeden Anwendungsfall. Stufe 1 für Ihre eigenen zertifizierten Plugins; Stufe 2 für Marketplace-Integrationen von Drittanbietern.

| Tier 1 — Zertifiziert | Tier 2 — Marktplatz |
| --- | --- |
| ✅ In-Process — kein Netzwerk-Overhead | ✅ Isoliert — kein Zugriff auf Host-Interna |
| ✅ Voller Zugriff auf DI, Datenbank und Events | ✅ Ratenbegrenzt (60 Anfr./Min. pro Installation) |
| ✅ Module Federation Frontend (gemeinsames React-Bundle) | ✅ Iframe-Frontend mit postMessage SDK |
| ✅ IPluginStartup-Vertrag für saubere Registrierung | ✅ Isolierter Key-Value-Datenspeicher pro Installation |

## Wer profitiert

Das Plugin-System schafft Wert für jeden Beteiligten im SCRIPE-Ökosystem.

| Rolle | Vorteil |
| --- | --- |
| Plattform-Betreiber | Erweitern Sie die Plattform, ohne den Kern zu verändern. Veröffentlichen Sie zertifizierte Tier-1-Plugins für Ihr Team. |
| Mandanten-Administrator | Installieren und konfigurieren Sie Marketplace-Plugins in wenigen Minuten. Steuern Sie, welche Plugins für Ihr Team aktiv sind. |
| Drittanbieter | Veröffentlichen Sie Ihr Produkt als Tier-2-Plugin. Erhalten Sie kostenlos Vertrieb, Lebenszyklusmanagement und Webhook-Events. |
| Plattform-Entwickler | Erstellen Sie Plugins mit klaren Verträgen — IPluginStartup für Tier 1, postMessage SDK für Tier 2. Keine undokumentierten Hooks. |

## Sicherheitsarchitektur

Das Plugin-System erzwingt strenge Sicherheitsgrenzen auf allen Ebenen — Origin-Validierung, API-Schlüssel-Hashing, Mandantenisolation und Ratenbegrenzung.

> [!NOTE]
> **Sicherheit standardmäßig**
> 
> Tier-2-Plugins greifen niemals auf Ihre Datenbank zu. Alle API-Schlüssel werden als SHA-256-Hashes gespeichert. Das Iframe-Sandbox-Attribut verhindert Script-Injection. Die Origin-Validierung bei jedem postMessage verhindert Spoofing.



---


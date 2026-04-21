# Schnellstart

Bringen Sie NEXORA in unter 5 Minuten lokal zum Laufen – mit Backend, Frontend und Überprüfungsschritten.

Dieser Leitfaden führt Sie durch das Starten des Backend-API-Servers und des Frontend-Entwicklungsservers und überprüft anschließend, ob alles mit Health-Checks und API-Tests funktioniert.

## Backend starten

### Step 1: Abhängigkeiten wiederherstellen

Stellen Sie alle NuGet-Pakete für die Solution wieder her.

```bash
cd NEXORA-Backend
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
cd NEXORA-Frontend
pnpm install
```

### Step 2: Umgebung konfigurieren

Erstellen Sie eine .env.local-Datei mit der API-URL und dem App-Namen.

<!-- .env.local -->
```bash
# .env.local
NEXT_PUBLIC_API_URL=https://localhost:5001
NEXT_PUBLIC_APP_NAME=NEXORA
```

### Step 3: Dev-Server starten

Starten Sie den Next.js-Entwicklungsserver auf http://localhost:3000.

```bash
pnpm dev
```

## Standard-Zugangsdaten

| Role | Email | Password | Permissions |
| --- | --- | --- | --- |
| Super Admin | admin@nexora.com | Admin@123 | Full system access, all modules |
| Tenant Admin | tenant@nexora.com | Tenant@123 | Scoped to tenant, manage users |
| Regular User | user@nexora.com | User@123 | Read-only, limited actions |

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
  -d '{"email":"admin@nexora.com","password":"Admin@123"}'

# Expected: { "accessToken": "...", "refreshToken": "..." }
```

## NEXORA CLI

Die NEXORA CLI (nexora-cli) bietet Scaffolding-Befehle, um Module, Entitäten, Befehle, Abfragen und mehr zu generieren. Sie folgt automatisch den Architekturkonventionen des Projekts.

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

- [Voraussetzungen](../../technical-docs/01-get-started)
- [Projektstruktur](../../technical-docs/01-get-started)


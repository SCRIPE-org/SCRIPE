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

Stellen Sie sicher, dass das .NET 10 SDK, Node.js 20+ und Ihre bevorzugte Docker-Engine installiert und global auf Ihrem Entwicklungsrechner zugänglich sind.

### Step 2: 2. Automatisiertes Bootstrapping

Führen Sie das proprietäre SCRIPE-Initialisierungsskript aus. Dies stellt automatisch lokale Entwicklungszertifikate bereit, führt anfängliche EF Core-Migrationen aus und generiert den Root-SuperAdmin-Mandanten.

### Step 3: 3. Gleichzeitiger Service-Start

Starten Sie die Backend-API und das Vite + TanStack Router-Frontend gleichzeitig mit der bereitgestellten Docker Compose-Topologie oder nativen IDE-Startprofilen.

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
├── SCRIPE-Frontend/         # Vite + TanStack Router frontend
│   ├── src/
│   │   ├── core/            # Shared UI, providers, stores
│   │   ├── modules/         # Feature modules
│   │   └── app/             # TanStack Router
│   └── package.json
│
└── tools/scripe-cli/        # CLI scaffolding tool
```

## Umgebungsinitialisierung

| Feld | Wert |
| --- | --- |
| Admin E-Mail | admin@scripe.com |
| Passwort | Admin@123 |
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

- [Dokumentation & technisches Training](../../commercial-docs/28-support)
- [FAQ](../../commercial-docs/28-support)


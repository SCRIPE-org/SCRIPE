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
| SQL Server | 2019+ | DefaultConnection | [Microsoft.EntityFrameworkCore.SqlServer] |
| PostgreSQL | 14+ | DefaultConnection | [Npgsql.EntityFrameworkCore.PostgreSQL] |
| Oracle | 19c+ | DefaultConnection | Oracle.EntityFrameworkCore |
| SQLite | 3.x | DefaultConnection | [Microsoft.EntityFrameworkCore.Sqlite] |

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


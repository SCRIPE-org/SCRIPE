# Prérequis

Outils requis, configuration de la base de données et de l'environnement pour le développement.

Avant de commencer à développer avec SCRIPE, assurez-vous que votre machine de développement dispose des outils requis. Cette page couvre les exigences exactes de version, la prise en charge des bases de données, la configuration étape par étape et le démarrage rapide avec Docker.

## Outils Requis

| Tool | Minimum Version | Recommended | Purpose |
| --- | --- | --- | --- |
| .NET SDK | 10.0 | 10.0.x (latest) | Backend compilation and runtime |
| Node.js | 20 LTS | 22 LTS | Frontend build tooling |
| pnpm | 9.0 | 9.x (latest) | Fast, disk-efficient package manager |
| Git | 2.40 | 2.45+ | Version control |
| Docker | 24.0 | 27.x | Containerized development (optional) |
| Visual Studio / Rider | 2025 | Latest | Backend IDE |
| VS Code | 1.90+ | Latest | Frontend IDE |

## Prise en Charge des Bases de Données

SCRIPE prend en charge trois fournisseurs de bases de données de manière native : SQL Server, PostgreSQL et Oracle. Le fournisseur est configuré via Database.Provider dans appsettings.json. De plus, le paramètre Database.Mode contrôle l'isolation de la base de données : 'Single' place toutes les tables des modules dans une seule base de données partagée, tandis que 'Multi' (par défaut) permet à chaque module d'avoir sa propre base de données avec des chaînes de connexion séparées.

| Database | Version | Connection String Key | EF Provider |
| --- | --- | --- | --- |
| SQL Server | 2019+ | DefaultConnection | [Microsoft.EntityFrameworkCore.SqlServer] |
| PostgreSQL | 14+ | DefaultConnection | [Npgsql.EntityFrameworkCore.PostgreSQL] |
| Oracle | 19c+ | DefaultConnection | Oracle.EntityFrameworkCore |
| SQLite | 3.x | DefaultConnection | [Microsoft.EntityFrameworkCore.Sqlite] |

> [!TIP]
> Pour le développement local, SQL Server avec Docker est la configuration la plus rapide. Utilisez le fichier Docker Compose ci-dessous pour lancer SQL Server et Redis en quelques secondes.

## Configuration de l'Environnement

### Step 1: Vérifier les Versions des Outils

Assurez-vous que tous les outils requis sont installés et répondent aux exigences minimales de version.

<!-- Verify installations -->
```bash
dotnet --version
node --version
pnpm --version
```

### Step 2: Cloner le Référentiel

Clonez le monorepo avec les sous-modules Git pour le backend et le frontend.

<!-- Clone with submodules -->
```bash
git clone https://github.com/seifmoustafa/SCRIPE.git
cd SCRIPE
git submodule update --init --recursive
```

### Step 3: Configurer la Chaîne de Connexion

Mettez à jour la chaîne de connexion (connection string) pour pointer vers votre instance de base de données locale.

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

### Step 4: Configuration du Backend

Restaurez les packages NuGet et appliquez les migrations Entity Framework pour créer le schéma de la base de données.

<!-- Backend setup -->
```bash
cd SCRIPE-Backend
dotnet restore
dotnet ef database update -p src/Modules/Identity/Identity.Infrastructure -s src/Host/API
```

### Step 5: Configuration du Frontend

Installez les dépendances npm et créez votre fichier de configuration d'environnement local.

<!-- Frontend setup -->
```bash
cd SCRIPE-Frontend
pnpm install
cp .env.example .env.local
```

## Démarrage Rapide Docker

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
> Le fichier Docker Compose ci-dessus configure SQL Server 2022 et Redis 7 pour le développement local. Le service scripe-api est construit à partir du Dockerfile du backend et se connecte automatiquement aux deux services.

---

## See Also

- [Vue d'ensemble](../../technical-docs/01-get-started)
- [Démarrage Rapide](../../technical-docs/01-get-started)


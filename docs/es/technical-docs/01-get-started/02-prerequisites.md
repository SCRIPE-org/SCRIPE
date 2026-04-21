# Requisitos Previos

Herramientas requeridas, configuración de la base de datos y del entorno para el desarrollo.

Antes de comenzar a desarrollar con NEXORA, asegúrate de que tu máquina tenga instaladas las herramientas necesarias. Esta página cubre los requisitos exactos de versión, soporte de base de datos, configuración paso a paso y el inicio rápido con Docker.

## Herramientas Requeridas

| Tool | Minimum Version | Recommended | Purpose |
| --- | --- | --- | --- |
| .NET SDK | 10.0 | 10.0.x (latest) | Backend compilation and runtime |
| Node.js | 20 LTS | 22 LTS | Frontend build tooling |
| pnpm | 9.0 | 9.x (latest) | Fast, disk-efficient package manager |
| Git | 2.40 | 2.45+ | Version control |
| Docker | 24.0 | 27.x | Containerized development (optional) |
| Visual Studio / Rider | 2025 | Latest | Backend IDE |
| VS Code | 1.90+ | Latest | Frontend IDE |

## Soporte de Bases de Datos

NEXORA soporta tres proveedores de bases de datos de forma nativa: SQL Server, PostgreSQL y Oracle. El proveedor se configura a través de Database.Provider en appsettings.json. Además, la configuración Database.Mode controla el aislamiento de la base de datos: 'Single' coloca todas las tablas de los módulos en una base de datos compartida, mientras que 'Multi' (predeterminado) permite que cada módulo tenga su propia base de datos con cadenas de conexión separadas.

| Database | Version | Connection String Key | EF Provider |
| --- | --- | --- | --- |
| SQL Server | 2019+ | DefaultConnection | [Microsoft.EntityFrameworkCore.SqlServer] |
| PostgreSQL | 14+ | DefaultConnection | [Npgsql.EntityFrameworkCore.PostgreSQL] |
| Oracle | 19c+ | DefaultConnection | Oracle.EntityFrameworkCore |
| SQLite | 3.x | DefaultConnection | [Microsoft.EntityFrameworkCore.Sqlite] |

> [!TIP]
> Para desarrollo local, SQL Server con Docker es la configuración más rápida. Usa el archivo Docker Compose a continuación para levantar SQL Server y Redis en segundos.

## Configuración del Entorno

### Step 1: Verificar Versiones de Herramientas

Asegúrate de que todas las herramientas estén instaladas y cumplan con los requisitos mínimos de versión.

<!-- Verify installations -->
```bash
dotnet --version
node --version
pnpm --version
```

### Step 2: Clonar el Repositorio

Clona el monorepo con submódulos de Git para el backend y el frontend.

<!-- Clone with submodules -->
```bash
git clone https://github.com/seifmoustafa/NEXORA.git
cd NEXORA
git submodule update --init --recursive
```

### Step 3: Configurar Cadena de Conexión

Actualiza la cadena de conexión para que apunte a tu instancia de base de datos local.

<!-- appsettings.Development.json -->
```json
// appsettings.Development.json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=NEXORA;Trusted_Connection=true;TrustServerCertificate=true;"
  },
  "DatabaseProvider": "SqlServer"
}
```

### Step 4: Configuración del Backend

Restaura los paquetes NuGet y aplica las migraciones (migrations) de Entity Framework para crear el esquema de la base de datos.

<!-- Backend setup -->
```bash
cd NEXORA-Backend
dotnet restore
dotnet ef database update -p src/Modules/Identity/Identity.Infrastructure -s src/Host/API
```

### Step 5: Configuración del Frontend

Instala las dependencias de npm y crea tu archivo de configuración de entorno local.

<!-- Frontend setup -->
```bash
cd NEXORA-Frontend
pnpm install
cp .env.example .env.local
```

## Inicio Rápido con Docker

<!-- docker-compose.yml (development) -->
```yaml
version: '3.8'
services:
  nexora-db:
    image: mcr.microsoft.com/mssql/server:2022-latest
    environment:
      ACCEPT_EULA: "Y"
      SA_PASSWORD: "YourStrong@Passw0rd"
    ports:
      - "1433:1433"
    volumes:
      - nexora-data:/var/opt/mssql

  nexora-redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  nexora-api:
    build:
      context: ./NEXORA-Backend
      dockerfile: Dockerfile
    environment:
      ConnectionStrings__DefaultConnection: "Server=nexora-db;Database=NEXORA;User=sa;Password=YourStrong@Passw0rd;TrustServerCertificate=true"
      DatabaseProvider: "SqlServer"
    ports:
      - "5000:5000"
    depends_on:
      - nexora-db
      - nexora-redis

volumes:
  nexora-data:
```

> [!NOTE]
> El archivo Docker Compose configura SQL Server 2022 y Redis 7 para desarrollo local. El servicio nexora-api se construye desde el Dockerfile del backend y se conecta automáticamente a ambos servicios.

---

## See Also

- [Visión General](../../technical-docs/01-get-started)
- [Inicio Rápido](../../technical-docs/01-get-started)


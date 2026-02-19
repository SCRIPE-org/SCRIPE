# Docker & Compose

> **Source**: `NEXORA-Backend/Dockerfile`, `docker-compose.yml`, `docker-compose.override.yml`
> **Depth**: Multi-stage build, environment variable injection, service dependencies.

---

## Backend Dockerfile (Multi-Stage)

```dockerfile
# Stage 1: Build
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY *.sln .
COPY src/ src/
RUN dotnet publish src/Host/API/API.csproj -c Release -o /app/publish

# Stage 2: Runtime
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .
EXPOSE 8080
ENTRYPOINT ["dotnet", "API.dll"]
```

### Build Optimizations
- Multi-stage build: Build image ~2GB → Runtime image ~200MB
- Layer caching: `.sln` and `.csproj` copied first for dependency caching
- No SDK in production: Only ASP.NET runtime

---

## docker-compose.yml

```yaml
version: '3.8'

services:
  api:
    build: ./NEXORA-Backend
    ports:
      - "8080:8080"
    environment:
      - NEXORA_ConnectionStrings__DefaultConnection=Server=db;...
      - NEXORA_JwtSettings__SecretKey=${JWT_SECRET}
      - NEXORA_MODULE_NAME=         # Empty = Monolith mode
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_started

  frontend:
    build: ./NEXORA-Frontend
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://api:8080

  db:
    image: mcr.microsoft.com/mssql/server:2022-latest
    environment:
      - ACCEPT_EULA=Y
      - SA_PASSWORD=${DB_PASSWORD}
    ports:
      - "1433:1433"
    healthcheck:
      test: /opt/mssql-tools/bin/sqlcmd -S localhost -U sa -P $$SA_PASSWORD -Q "SELECT 1"
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
```

---

## Environment Variables

| Variable | Required | Purpose |
|----------|----------|---------|
| `NEXORA_ConnectionStrings__DefaultConnection` | ✅ | Database connection |
| `NEXORA_JwtSettings__SecretKey` | ✅ | JWT signing key (256-bit) |
| `NEXORA_MODULE_NAME` | ❌ | Microservice mode selector |
| `NEXORA_DatabaseOptions__Provider` | ❌ | Database provider (default: SqlServer) |
| `NEXORA_BlobStorage__Provider` | ❌ | Storage provider (default: Local) |
| `JWT_SECRET` | ✅ | Via `.env` file |
| `DB_PASSWORD` | ✅ | Via `.env` file |

---

## Microservice Mode

Deploy individual modules as separate containers:

```yaml
# Identity module only
identity-api:
  build: ./NEXORA-Backend
  environment:
    - NEXORA_MODULE_NAME=Identity
  ports:
    - "8081:8080"

# Inventory module only
inventory-api:
  build: ./NEXORA-Backend
  environment:
    - NEXORA_MODULE_NAME=Inventory
  ports:
    - "8082:8080"
```

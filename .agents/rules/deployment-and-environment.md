---
trigger: always_on
---

# NEXORA Deployment & Environment Rules

> Rules for Docker, environment configuration, and deployment.

---

## Environment Configuration

### appsettings.json Structure
```json
{
  "Database": {
    "Provider": "SqlServer|Oracle|PostgreSql",
    "Mode": "Single|Multi",
    "ConnectionString": "...",
    "Modules": {
      "Identity": "module-specific-conn-string",
      "Entitlements": "module-specific-conn-string"
    }
  },
  "Jwt": {
    "Secret": "CHANGE-THIS-PER-DEPLOYMENT",
    "Issuer": "nexora",
    "AccessTokenExpiryMinutes": 60,
    "RefreshTokenExpiryDays": 30
  },
  "IdEncryption": {
    "Key": "CHANGE-THIS-PER-DEPLOYMENT"
  },
  "Redis": {
    "ConnectionString": "localhost:6379",
    "Enabled": true
  },
  "BackgroundJobs": {
    "Provider": "Native|Hangfire|Quartz"
  },
  "ServiceDiscovery": {
    "Services": {
      "Identity": "https://localhost:5001",
      "Entitlements": "https://localhost:5002"
    }
  }
}
```

### Secrets That MUST Change Per Deployment
| Secret | Why |
|---|---|
| `Jwt.Secret` | JWT signature — shared secret = shared auth |
| `IdEncryption.Key` | AES key for encrypting entity IDs |
| `Database.ConnectionString` | Database credentials |
| `Redis.ConnectionString` | Redis credentials |

### Frontend Environment (.env)
```bash
NEXT_PUBLIC_API_URL=https://localhost:5001
NEXT_PUBLIC_IDENTITY_API_URL=https://localhost:5001
NEXT_PUBLIC_ENTITLEMENTS_API_URL=https://localhost:5002
# Add per module: NEXT_PUBLIC_{MODULE}_API_URL=...
```

---

## Docker Compose

### Module Service Block
Each module gets its own service in `docker-compose.yml`:
```yaml
module-name:
  build:
    context: ./NEXORA-Backend
    dockerfile: Dockerfile
  environment:
    - Database__Provider=SqlServer
    - Database__ConnectionString=...
    - ServiceDiscovery__Services__Identity=http://identity:5001
```

### Gateway Environment
The API gateway aggregates all module URLs:
```yaml
gateway:
  environment:
    - ServiceDiscovery__Services__Identity=http://identity:5001
    - ServiceDiscovery__Services__Entitlements=http://entitlements:5002
```

### Auto-Wiring
The CLI (`nexora new-module`) automatically adds:
- Module service block to `docker-compose.yml`
- `ServiceDiscovery__Services__` env var for the gateway
- Connection string in `appsettings.json`

---

## Database Mode

### Single Mode (Default)
All modules share ONE database:
```json
{ "Database": { "Mode": "Single" } }
```
Each module has its own DbContext but uses the same connection string.

### Multi Mode
Each module gets its OWN database:
```json
{
  "Database": {
    "Mode": "Multi",
    "Modules": {
      "Identity": "Server=.;Database=Nexora_Identity;...",
      "Entitlements": "Server=.;Database=Nexora_Entitlements;..."
    }
  }
}
```

---

## Production Deployment Checklist

- [ ] Change `Jwt.Secret` to a unique 256-bit key
- [ ] Change `IdEncryption.Key` to a unique AES key
- [ ] Set `Database.ConnectionString` to production DB
- [ ] Enable Redis (`Redis.Enabled = true`) for caching
- [ ] Set CORS origins to production domain only
- [ ] Disable Swagger in production (`Swagger.Enabled = false`)
- [ ] Configure HTTPS/TLS certificates
- [ ] Set proper rate limiting values
- [ ] Run migrations: `nexora db update --all`
- [ ] Verify health checks: `/health` and `/health/ready`
- [ ] Set `ASPNETCORE_ENVIRONMENT=Production`
- [ ] Set `NODE_ENV=production` for frontend

---

## Multi-Database Provider Support

| Config | SQL Server | Oracle | PostgreSQL |
|---|---|---|---|
| Provider key | `SqlServer` | `Oracle` | `PostgreSql` |
| Bool type | `bit` | `NUMBER(1)` | `boolean` |
| GUID type | `uniqueidentifier` | `RAW(16)` | `uuid` |
| DateTime | `datetime2` | `TIMESTAMP` | `timestamp` |
| Naming | PascalCase | UPPERCASE | snake_case |
| Migrations dir | `Migrations/SqlServer/` | `Migrations/Oracle/` | `Migrations/PostgreSql/` |

### Switching Providers
Just change `Database.Provider` in `appsettings.json` — no code changes needed.
Run `nexora db update -m <Module> -p <Provider>` to apply migrations.

# SCRIPE Environment & Infrastructure Configuration Matrix

Standard structure for `appsettings.json`, `.env`, and Docker Compose multi-service topology.

---

## 1. Backend `appsettings.json` Matrix

```json
{
  "Database": {
    "Provider": "SqlServer",
    "Mode": "Single",
    "ConnectionString": "Server=localhost,1433;Database=SCRIPE_Platform;User Id=sa;Password=...;TrustServerCertificate=True;",
    "Modules": {
      "Identity": { "Schema": "identity" },
      "Venue": { "Schema": "venue" },
      "Analytics": { "Schema": "analytics" }
    }
  },
  "Jwt": {
    "Secret": "GENERATE-256-BIT-KEY-VIA-scripe-secrets-generate",
    "Issuer": "scripe",
    "AccessTokenExpiryMinutes": 15,
    "RefreshTokenExpiryDays": 30
  },
  "IdEncryption": {
    "Key": "GENERATE-AES-KEY-VIA-scripe-secrets-generate"
  },
  "Redis": {
    "ConnectionString": "localhost:6379",
    "Enabled": true
  },
  "ServiceDiscovery": {
    "Services": {
      "Identity": "https://localhost:5001",
      "Venue": "https://localhost:5002",
      "Analytics": "https://localhost:5003"
    }
  }
}
```

---

## 2. Frontend `.env.local` Matrix

```bash
VITE_API_URL=http://localhost:5035/api
VITE_DOCS_URL=http://localhost:3002
VITE_APP_URL=http://localhost:3000
VITE_IDENTITY_API_URL=http://localhost:5035/api
```

---

## 3. Docker Compose Service Topology

- `db-sqlserver` / `db-postgres`: Primary database engine
- `redis`: Shared distributed cache and locking provider
- `backend-gateway`: Central YARP / ASP.NET Core reverse proxy
- `frontend-app`: Vite + TanStack Router web application
- `docs-portal`: Next.js documentation portal (:3002)

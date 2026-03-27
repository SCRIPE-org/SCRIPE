---
description: How to deploy the platform to production
---

## Production Deployment Steps

### 1. Environment Configuration

Update `appsettings.Production.json`:
```json
{
  "Jwt": { "Secret": "GENERATE-A-256-BIT-KEY" },
  "IdEncryption": { "Key": "GENERATE-A-UNIQUE-AES-KEY" },
  "Database": {
    "Provider": "SqlServer",
    "ConnectionString": "production-connection-string"
  },
  "Redis": { "Enabled": true, "ConnectionString": "redis-host:6379" }
}
```

Update frontend `.env.production`:
```bash
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
```

### 2. Run Migrations

// turbo
```bash
nexora db update --all
```

### 3. Build Backend

// turbo
```bash
nexora build backend
```
Or for Docker:
```bash
docker build -t nexora-api ./NEXORA-Backend
```

### 4. Build Frontend

// turbo
```bash
cd NEXORA-Frontend && pnpm build
```
Or for Docker:
```bash
docker build -t nexora-frontend ./NEXORA-Frontend
```

### 5. Docker Compose (if using)

```bash
docker-compose -f docker-compose.yml -f docker-compose.production.yml up -d
```

### 6. Post-Deploy Verification

- [ ] Health check: `curl https://api.yourdomain.com/health`
- [ ] Readiness: `curl https://api.yourdomain.com/health/ready`
- [ ] Login with default admin: `superadmin` / `Admin@123`
- [ ] **IMMEDIATELY change superadmin password**
- [ ] Verify CORS is restricted to production domain
- [ ] Verify Swagger UI is disabled
- [ ] Check rate limiting is working
- [ ] Verify SSL/TLS certificate

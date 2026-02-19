# Deployment Options

> From single-server to Kubernetes — deploy NEXORA anywhere without code changes.

---

## Deployment Methods

### 1. Docker Compose (Recommended for Small-Medium)

```yaml
# docker-compose.yml
version: '3.8'

services:
  api:
    image: nexora/api:latest
    ports:
      - "5000:5000"
    environment:
      - ASPNETCORE_ENVIRONMENT=Production
      - DatabaseSettings__Provider=PostgreSQL
      - DatabaseSettings__ConnectionString=Host=db;Database=nexora;Username=admin;Password=secret
      - BlobStorage__Provider=Local
    depends_on:
      - db
      - redis
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:5000/health/live"]
      interval: 30s
      timeout: 5s

  frontend:
    image: nexora/frontend:latest
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://api:5000

  db:
    image: postgres:16
    volumes:
      - pgdata:/var/lib/postgresql/data
    environment:
      - POSTGRES_DB=nexora
      - POSTGRES_USER=admin
      - POSTGRES_PASSWORD=secret

  redis:
    image: redis:7-alpine
    volumes:
      - redisdata:/data

volumes:
  pgdata:
  redisdata:
```

**Start**: `docker-compose up -d`
**Scale**: `docker-compose up -d --scale api=3`

### 2. IIS (Windows Server)

| Step | Detail |
|------|--------|
| 1 | Install .NET 8.0 Hosting Bundle |
| 2 | Publish: `dotnet publish -c Release -o ./publish` |
| 3 | Create IIS site pointing to `./publish` |
| 4 | Configure Application Pool (No Managed Code) |
| 5 | Set correct permissions on upload directories |
| 6 | Configure `web.config` for HTTPS/WebSocket |

Frontend: Run `npm run build` then serve via Node.js behind IIS reverse proxy using `iisnode` or as a separate Node.js process.

### 3. Kubernetes (Enterprise)

```yaml
# api-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nexora-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: nexora-api
  template:
    spec:
      containers:
        - name: api
          image: nexora/api:latest
          ports:
            - containerPort: 5000
          livenessProbe:
            httpGet:
              path: /health/live
              port: 5000
          readinessProbe:
            httpGet:
              path: /health/ready
              port: 5000
          env:
            - name: DatabaseSettings__ConnectionString
              valueFrom:
                secretKeyRef:
                  name: nexora-secrets
                  key: db-connection-string
```

### 4. Bare Metal / VM

```bash
# Publish self-contained
dotnet publish -c Release --self-contained -r linux-x64 -o ./deploy

# Run as systemd service
sudo cp nexora.service /etc/systemd/system/
sudo systemctl enable nexora
sudo systemctl start nexora
```

## Environment Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `ASPNETCORE_ENVIRONMENT` | `Development` | Production, Staging, Development |
| `DatabaseSettings__Provider` | `SqlServer` | SqlServer, Oracle, PostgreSQL |
| `DatabaseSettings__ConnectionString` | — | Database connection string |
| `BlobStorage__Provider` | `Local` | Local, Azure, S3, MinIO |
| `Kestrel__Endpoints__Http__Url` | `http://*:5000` | HTTP listen address |
| `Kestrel__Endpoints__Https__Url` | — | HTTPS listen address |
| `Redis__ConnectionString` | `localhost:6379` | Redis for caching |

## SSL/TLS Configuration

| Approach | Best For |
|----------|---------|
| **Reverse proxy** (Nginx/IIS) | Most common — proxy terminates HTTPS |
| **Kestrel direct** | Simple deployments, Kubernetes with cert-manager |
| **Cloud load balancer** | AWS ALB, Azure App Gateway — terminates at edge |

## Deployment Checklist

- [ ] Set `ASPNETCORE_ENVIRONMENT=Production`
- [ ] Configure production database connection
- [ ] Set strong JWT signing key
- [ ] Configure CSRF token secret
- [ ] Set ID encryption key and IV
- [ ] Configure blob storage provider
- [ ] Set up Redis for distributed caching
- [ ] Configure SMTP for email sending
- [ ] Enable HTTPS with valid certificate
- [ ] Run `dotnet ef database update` for migrations
- [ ] Verify health checks at `/health/ready`

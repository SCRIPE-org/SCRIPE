# CI/CD Pipeline

> **Depth**: Build, test, deploy pipeline for both backend and frontend.

---

## Pipeline Overview

```mermaid
graph LR
    subgraph "CI (Build + Test)"
        CHECKOUT[Checkout] --> RESTORE[dotnet restore]
        RESTORE --> BUILD[dotnet build]
        BUILD --> TEST[dotnet test]
        TEST --> PUBLISH[dotnet publish]
        
        CHECKOUT --> NPM[npm install]
        NPM --> LINT[npm run lint]
        LINT --> FBUILD[npm run build]
    end
    
    subgraph "CD (Deploy)"
        PUBLISH --> DOCKER[Docker Build]
        FBUILD --> FDOCKER[Docker Build]
        DOCKER --> PUSH[Push to Registry]
        FDOCKER --> PUSH
        PUSH --> DEPLOY[Deploy to K8s/IIS]
    end
```

---

## Backend Pipeline

```yaml
# .github/workflows/backend.yml
name: Backend CI/CD

on:
  push:
    branches: [main]
    paths: ['NEXORA-Backend/**']
  pull_request:
    branches: [main]
    paths: ['NEXORA-Backend/**']

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          submodules: true
      
      - uses: actions/setup-dotnet@v4
        with:
          dotnet-version: '8.0.x'
      
      - run: dotnet restore
        working-directory: NEXORA-Backend
      
      - run: dotnet build --no-restore
        working-directory: NEXORA-Backend
      
      - run: dotnet test --no-build
        working-directory: NEXORA-Backend

  deploy:
    needs: build
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - run: dotnet publish -c Release -o ./publish
      - run: docker build -t nexora-api:latest .
      - run: docker push $REGISTRY/nexora-api:latest
```

---

## Frontend Pipeline

```yaml
# .github/workflows/frontend.yml
name: Frontend CI/CD

on:
  push:
    branches: [main]
    paths: ['NEXORA-Frontend/**']

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          submodules: true
      
      - uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
          cache-dependency-path: NEXORA-Frontend/package-lock.json
      
      - run: npm ci
        working-directory: NEXORA-Frontend
      
      - run: npm run lint
        working-directory: NEXORA-Frontend
      
      - run: npm run build
        working-directory: NEXORA-Frontend
```

---

## Deployment Targets

| Target | Strategy | Config |
|--------|----------|--------|
| Docker/K8s | Container deployment | `docker-compose.yml` |
| IIS | Direct file deployment | `web.config` |
| Azure App Service | Container or ZIP deploy | Azure CLI |
| AWS ECS | Container deployment | Task definition |

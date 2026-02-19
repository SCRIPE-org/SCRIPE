# Deployment Options

## Supported Deployment Targets

NEXORA deploys anywhere — cloud, on-premise, or hybrid.

## Docker Deployment (Recommended)

Pre-built Docker images with Docker Compose orchestration:
- Single command deployment: `docker-compose up`
- Includes API, frontend, database, and Redis
- Environment-specific configuration via `.env` file

## IIS Deployment (Windows)

For organizations requiring Windows Server deployment:
- Backend runs as ASP.NET Core in IIS
- Frontend runs via Node.js with iisnode module
- Familiar Windows administration

## Kubernetes

For production-grade container orchestration:
- Horizontal pod autoscaling per module
- Rolling deployments with zero downtime
- Health check probes for automatic recovery

## Cloud Platforms

| Platform | Service | Frontend |
|----------|---------|----------|
| **Azure** | App Service / AKS | Static Web Apps |
| **AWS** | ECS / EKS | Amplify |
| **Google Cloud** | Cloud Run / GKE | Firebase Hosting |

## System Requirements

| Component | Minimum | Recommended |
|-----------|---------|-------------|
| **CPU** | 2 cores | 4+ cores |
| **RAM** | 4 GB | 8+ GB |
| **Storage** | 20 GB | 50+ GB (SSD) |
| **.NET Runtime** | 8.0 | 8.0 LTS |
| **Node.js** | 18.x | 20.x LTS |
| **Database** | SQL Server 2019 / Oracle 19c / PostgreSQL 14 | Latest |

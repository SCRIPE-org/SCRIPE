# CI/CD & DevOps-Automatisierung

Schlüsselfertige, praxiserprobte Konfigurationen für kontinuierliche Integration und Bereitstellung (CI/CD).

SCRIPE eliminiert das 'works on my machine'-Syndrom. Vom ersten Tag an erhalten Sie CI/CD-Pipeline-Definitionen auf Enterprise-Niveau, die Tests, Containerisierung und Bereitstellung auf AWS, Azure, GCP oder Bare-Metal automatisieren.

## Automatisierte Workflows

**CI/CD Pipeline**

```mermaid
graph LR
    push["Git Push"]
    lint(["Lint + Type Check"])
    test(["Unit Tests"])
    build{{"Build"}}
    int(["Integration Tests"])
    deploy["Deploy"]
    push --> lint
    lint --> test
    test --> build
    build --> int
    int --> deploy
```

## Umgebungsparität

| Environment | Trigger | Purpose | Database |
| --- | --- | --- | --- |
| Development | Every commit | Developer testing | SQLite / Local SQL |
| Staging | PR merge to develop | QA testing | Staging SQL Server |
| UAT | Manual trigger | User acceptance | UAT database |
| Production | Tag release | Live deployment | Production cluster |

## Mehrstufige Dockerisierung

Produktionsreife Dockerfiles werden direkt bei der Generierung bereitgestellt. Sie beinhalten mehrstufige Alpine-Linux-Builds, die die Angriffsfläche drastisch reduzieren und unglaublich kleine, schnell startende Container-Payloads erzeugen.

<!-- Docker Deployment Commands -->
```bash
# Build and run with Docker Compose
docker-compose up -d

# Scale specific services
docker-compose up -d --scale hr-service=3

# Health check
curl http://localhost:5000/health/ready
```

## Agnostisches Hosting

| Platform | Support Level | Notes |
| --- | --- | --- |
| Azure App Service | Full | Recommended for Azure shops |
| AWS ECS / Fargate | Full | Container-based deployment |
| IIS (Windows) | Full | Traditional Windows hosting |
| Linux (systemd) | Full | Direct Kestrel hosting |
| Docker / Kubernetes | Full | Container orchestration |
| On-Premise | Full | Air-gapped environments |

---

## See Also

- [Deployment-Architekturen](../../commercial-docs/11-platform)
- [Automatisierte Resilienz & Testing](../../commercial-docs/15-developer)


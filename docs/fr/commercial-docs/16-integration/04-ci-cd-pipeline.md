# Automatisation CI/CD & DevOps

Configurations de pipeline d'intégration et de déploiement continus (CI/CD) clés en main et éprouvées.

NEXORA élimine le syndrome du 'ça marche sur ma machine'. Dès le premier jour, vous recevez des définitions de pipeline CI/CD de niveau entreprise qui automatisent les tests, la conteneurisation et le déploiement vers AWS, Azure, GCP ou bare metal.

## Flux de Travail Automatisés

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

## Parité des Environnements

| Environment | Trigger | Purpose | Database |
| --- | --- | --- | --- |
| Development | Every commit | Developer testing | SQLite / Local SQL |
| Staging | PR merge to develop | QA testing | Staging SQL Server |
| UAT | Manual trigger | User acceptance | UAT database |
| Production | Tag release | Live deployment | Production cluster |

## Dockerisation Multi-Étapes

Les Dockerfiles prêts pour la production sont inclus immédiatement après la génération. Ils présentent des builds Alpine Linux multi-étapes qui réduisent considérablement les surfaces d'attaque et génèrent des charges utiles de conteneurs incroyablement petites et à démarrage rapide.

<!-- Docker Deployment Commands -->
```bash
# Build and run with Docker Compose
docker-compose up -d

# Scale specific services
docker-compose up -d --scale hr-service=3

# Health check
curl http://localhost:5000/health/ready
```

## Hébergement Agnostique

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

- [Architectures de Déploiement](../../commercial-docs/11-platform)
- [Résilience & Tests Automatisés](../../commercial-docs/15-developer)


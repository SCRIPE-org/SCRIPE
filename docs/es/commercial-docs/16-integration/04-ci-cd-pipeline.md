# Automatización de CI/CD y DevOps

Configuraciones de canalización de integración y despliegue continuo (CI/CD) probadas en batalla y listas para usar.

SCRIPE elimina el síndrome de 'funciona en mi máquina'. Desde el primer día, recibe definiciones de canalizaciones CI/CD de grado empresarial que automatizan las pruebas, la contenedorización y el despliegue en AWS, Azure, GCP o en infraestructura física (bare metal).

## Flujos de Trabajo Automatizados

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

## Paridad de Entornos

| Environment | Trigger | Purpose | Database |
| --- | --- | --- | --- |
| Development | Every commit | Developer testing | SQLite / Local SQL |
| Staging | PR merge to develop | QA testing | Staging SQL Server |
| UAT | Manual trigger | User acceptance | UAT database |
| Production | Tag release | Live deployment | Production cluster |

## Dockerización Multietapa

Se incluyen Dockerfiles listos para producción inmediatamente tras la generación. Presentan compilaciones de Alpine Linux de múltiples etapas que reducen drásticamente las superficies de ataque y generan cargas útiles de contenedores increíblemente pequeñas y de inicio rápido.

<!-- Docker Deployment Commands -->
```bash
# Build and run with Docker Compose
docker-compose up -d

# Scale specific services
docker-compose up -d --scale hr-service=3

# Health check
curl http://localhost:5000/health/ready
```

## Alojamiento Agnóstico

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

- [Arquitecturas de Despliegue](../../commercial-docs/11-platform)
- [Resiliencia y Pruebas Automatizadas](../../commercial-docs/15-developer)


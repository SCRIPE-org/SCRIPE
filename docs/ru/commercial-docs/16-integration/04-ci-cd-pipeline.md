# Автоматизация CI/CD и DevOps

Готовые к использованию и проверенные в боях конфигурации пайплайнов непрерывной интеграции и доставки (CI/CD).

NEXORA устраняет синдром «у меня на машине работает». С первого дня вы получаете определения CI/CD пайплайнов корпоративного уровня, которые автоматизируют тестирование, контейнеризацию и развертывание в AWS, Azure, GCP или на bare-metal.

## Автоматизированные рабочие процессы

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

## Паритет окружений

| Environment | Trigger | Purpose | Database |
| --- | --- | --- | --- |
| Development | Every commit | Developer testing | SQLite / Local SQL |
| Staging | PR merge to develop | QA testing | Staging SQL Server |
| UAT | Manual trigger | User acceptance | UAT database |
| Production | Tag release | Live deployment | Production cluster |

## Многоэтапная докеризация

Готовые к продакшену Dockerfiles включаются сразу при генерации проекта. Они содержат многоэтапные сборки Alpine Linux, которые радикально уменьшают поверхность атаки и создают невероятно маленькие, быстро запускающиеся образы контейнеров.

<!-- Docker Deployment Commands -->
```bash
# Build and run with Docker Compose
docker-compose up -d

# Scale specific services
docker-compose up -d --scale hr-service=3

# Health check
curl http://localhost:5000/health/ready
```

## Агностичный хостинг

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

- [Архитектуры развертывания](../../commercial-docs/11-platform)
- [Автоматизированная отказоустойчивость и тестирование](../../commercial-docs/15-developer)


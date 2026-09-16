# CI/CD 与 DevOps 自动化

统包的、经过实战检验的持续集成和部署管道配置。

SCRIPE 消除了“在我的机器上能运行”综合症。从第一天起，您就能获得企业级的 CI/CD 管道定义，该定义自动完成测试、容器化并部署到 AWS、Azure、GCP 或裸机。

## 自动化工作流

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

## 环境一致性

| Environment | Trigger | Purpose | Database |
| --- | --- | --- | --- |
| Development | Every commit | Developer testing | SQLite / Local SQL |
| Staging | PR merge to develop | QA testing | Staging SQL Server |
| UAT | Manual trigger | User acceptance | UAT database |
| Production | Tag release | Live deployment | Production cluster |

## 多阶段 Docker 化

生成后立即包含生产就绪的 Dockerfiles。它们采用多阶段的 Alpine Linux 构建，从而大幅减少攻击面并生成极其小巧、启动极快的容器有效载荷。

<!-- Docker Deployment Commands -->
```bash
# Build and run with Docker Compose
docker-compose up -d

# Scale specific services
docker-compose up -d --scale hr-service=3

# Health check
curl http://localhost:5000/health/ready
```

## 平台无关托管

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

- [部署架构](../../commercial-docs/11-platform)
- [自动化弹性与测试](../../commercial-docs/15-developer)


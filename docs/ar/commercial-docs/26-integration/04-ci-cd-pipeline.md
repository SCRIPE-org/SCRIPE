# أتمتة CI/CD و DevOps

تكوينات مسارات تكامل وتسليم مستمر (CI/CD) جاهزة ومختبرة في بيئات العمل.

تقضي SCRIPE على متلازمة "إنها تعمل على جهازي". من اليوم الأول، تتلقى تعريفات مسارات CI/CD بمستوى المؤسسات التي تؤتمت الاختبار، وإنشاء الحاويات، والنشر على AWS، أو Azure، أو GCP، أو الخوادم المادية.

## سير العمل الآلي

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

## تكافؤ بيئات العمل

| Environment | Trigger | Purpose | Database |
| --- | --- | --- | --- |
| Development | Every commit | Developer testing | SQLite / Local SQL |
| Staging | PR merge to develop | QA testing | Staging SQL Server |
| UAT | Manual trigger | User acceptance | UAT database |
| Production | Tag release | Live deployment | Production cluster |

## تكوين حاويات Docker متعددة المراحل

يتم تضمين ملفات Dockerfiles الجاهزة للإنتاج فور الإنشاء. فهي تتميز ببناءات Alpine Linux متعددة المراحل التي تقلل بشكل كبير من أسطح الهجوم وتولد حاويات صغيرة جداً وسريعة التشغيل.

<!-- Docker Deployment Commands -->
```bash
# Build and run with Docker Compose
docker-compose up -d

# Scale specific services
docker-compose up -d --scale hr-service=3

# Health check
curl http://localhost:5000/health/ready
```

## استضافة محايدة للمنصات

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

- [معماريات النشر](../../commercial-docs/21-platform)
- [أتمتة المرونة والاختبار](../../commercial-docs/25-developer)


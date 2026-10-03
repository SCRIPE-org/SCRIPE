# Движок аудита и комплаенса

Пайплайн аудита криминалистического уровня, фиксирующий HTTP-запросы, снимки сущностей и операции безопасности без потери данных.

Управление данными не подлежит обсуждению. SCRIPE оснащена системой фонового аудит-логирования военного уровня, которая фиксирует каждое изменение, попытку аутентификации и критическое чтение по всему монолиту, не снижая производительность API.

## Асинхронный пайплайн захвата

Построенный на модели ограничений перехватчиков (interceptors) Entity Framework Core, пайплайн аудита делает временной снимок ваших сущностей до и после изменения. Изменения сериализуются в JSON и сохраняются неизменяемыми.

**4-Source Audit Pipeline**

```mermaid
graph TD
    s1(["Source 1: API Request Logging"])
    s2(["Source 2: Entity Change Tracking"])
    s3{{"Source 3: Security Event Capture"}}
    s4(["Source 4: Business Operation Audit"])
    agg["Audit Aggregation Service"]
    store["Persistent Storage"]
    rt(["Real-Time SignalR Stream"])
    s1 --> agg
    s2 --> agg
    s3 --> agg
    s4 --> agg
    agg --> store
    agg --> rt
```

## Четыре столпа захвата

| Source | What's Captured | Example |
| --- | --- | --- |
| API Requests | Method, URL, status code, IP, user agent, duration | POST /api/users → 201 (45ms) |
| Entity Changes | Before/after values for every field change | Employee.Salary: 5000 → 6000 |
| Security Events | Login, logout, failed auth, password changes, 2FA | Login success from 192.168.1.1 |
| Business Ops | Custom audit entries from domain operations | Invoice #1234 approved by Manager |

## Создано для комплаенса

SCRIPE предлагает готовый путь к соответствию стандартам ISO 27001, SOC 2, HIPAA и GDPR. Благодаря неизменяемому захвату событий, гарантированной атрибуции и строгой изоляции аудиторы могут мгновенно проверять целостность данных ваших тенантов.

| Framework | Requirement | SCRIPE Coverage |
| --- | --- | --- |
| SOX | Financial audit trail | Complete entity change tracking with before/after values |
| GDPR | Data access logging | All data access logged with user context |
| SOC 2 | Security monitoring | Security events captured and streamed in real-time |
| ISO 27001 | Access control audit | Full RBAC audit with permission changes tracked |
| HIPAA | PHI access tracking | Field-level audit with role-based restrictions |
| PCI-DSS | Transaction logging | All financial operations logged with timestamps |

## Наблюдаемость в реальном времени

Наблюдайте за работой вашей системы благодаря прозрачной Observability. Интеграция с Webhook и потоки SignalR обеспечивают мгновенную криминалистическую информацию, позволяя вашим DevSecOps-командам реагировать проактивно, а не реактивно.

### zap Live-поток SignalR

Наблюдайте за потоком административных событий и событий безопасности в реальном времени по всей платформе через защищенные WebSockets.

### bar-chart Визуальный дашборд

Мгновенно анализируйте гигабайты данных аудита, используя наши высокопроизводительные дашборды для отчетности на базе Vue/Next.js.

### shield Оповещения в реальном времени

Автоматизируйте оповещения безопасности через Webhooks или Slack при превышении определенных пороговых значений аудита для привилегированных действий.

### database Адаптивное хранение

Настройте политики холодного хранения, которые автоматически архивируют или удаляют журналы аудита в соответствии с вашими конкретными временными ограничениями комплаенса.

## Форензика и интеграция с SIEM

Экспортируйте огромные наборы данных аудита напрямую в зашифрованные форматы CSV или Excel, или безопасно транслируйте их в ваши существующие SIEM-системы, такие как Splunk или Datadog.

---

## See Also

- [Позиция безопасности (Posture) Zero-Trust](../../commercial-docs/23-security)
- [Enterprise Мультитенантность](../../commercial-docs/22-enterprise)


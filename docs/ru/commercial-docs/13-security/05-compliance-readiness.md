# Готовность к комплаенсу

Преднастроенные технические контроли, обеспечивающие сверхбыструю сертификацию по ISO 27001, SOC 2 и GDPR.

Нормативные рамки требуют строгой системы управления данными. SCRIPE ускоряет ваш путь к сертификации, внедряя глубоко в архитектуру приложения средства аудита, шифрования и контроля конфиденциальности военного уровня.

## Ускоренная поддержка фреймворков

Достижение соответствия требованиям обычно срывает дорожные карты разработки на месяцы. SCRIPE кардинально сокращает эту кривую, встраивая самые сложные технические контроли прямо в базовый фреймворк.

| Framework | Focus Area | SCRIPE Coverage | Ready |
| --- | --- | --- | --- |
| SOX | Financial controls & audit trail | Full audit pipeline, entity change tracking | ✓ |
| GDPR | Data privacy & right to be forgotten | Soft delete, data export, consent tracking | ✓ |
| SOC 2 Type II | Security, availability, integrity | 8-layer security, health checks, audit | ✓ |
| ISO 27001 | Information security management | Access control, encryption, monitoring | ✓ |
| HIPAA | Protected health information | Field-level security, audit trail, encryption | ✓ |
| PCI-DSS | Payment card data security | Encryption, access control, anti-replay | Partial |
| CCPA | California consumer privacy | Data export, deletion, consent management | ✓ |

## Мгновенные доказательные артефакты

Аудиторам не нужны обещания; им нужны доказательства. SCRIPE предоставляет экспортируемые, защищенные от несанкционированного доступа логи каждого API-вызова, повышения привилегий и изменения данных, превращая 6-месячную подготовку к SOC 2 в 2-недельную формальность.

1. Every API request logged with user context, IP, timestamp, and response code
2. Every entity change tracked with before/after values and the user who made the change
3. Every security event (login, logout, failed auth, permission changes) recorded
4. Every business operation tagged with custom audit entries
5. All audit data tenant-scoped — no cross-tenant data leakage in audit trails
6. Real-time audit streaming via SignalR for immediate visibility
7. Configurable retention policies per tenant
8. Full audit export in PDF, CSV, and Excel formats

## Замапленные средства контроля безопасности

| Control Category | Controls Implemented | Evidence Available |
| --- | --- | --- |
| Access Control | RBAC, field-level restrictions, MFA | User access logs, permission audit |
| Data Protection | Encryption (transit + rest), field masking | Configuration, audit trail |
| Incident Response | Security event streaming, alerting | Real-time dashboard, export |
| Change Management | Entity versioning, soft delete | Before/after tracking, timestamps |
| Network Security | TLS, CORS, CSP, rate limiting | Security headers, config |
| Availability | Health checks, circuit breakers | Uptime logs, health endpoints |

## Нативная поддержка GDPR и CCPA

### shield Оркестрированное право на забвение

Выполняйте платформенное мягкое (soft) или жесткое (hard) удаление, которое автоматически каскадируется по всем реляционным таблицам.

### database Мгновенная переносимость данных

Позвольте пользователям безопасно скачивать криптографический архив всего их цифрового следа в машиночитаемых форматах JSON.

### users Продвинутое управление согласием

Программно отслеживайте, версионируйте и применяйте согласие пользователей для нескольких политик конфиденциальности и условий обслуживания.

### bar-chart Интеллектуальная минимизация данных

Автоматически обнуляйте или маскируйте PII (персональные данные) в базах данных при достижении сроков хранения.

## Быстрый путь к комплаенсу

| Requirement | SCRIPE Feature | Status |
| --- | --- | --- |
| Encryption at rest | AES-256 database encryption | ✓ Built-in |
| Encryption in transit | TLS 1.3 enforced | ✓ Built-in |
| Access logging | 4-source audit pipeline | ✓ Built-in |
| Password policy | Configurable complexity, history, expiry | ✓ Built-in |
| Session management | JWT + refresh tokens, revocation | ✓ Built-in |
| Data backup | Automated backup configuration | ✓ Configurable |
| Incident alerting | SignalR real-time + webhook | ✓ Built-in |

> [!WARNING]
> Отказ от ответственности: SCRIPE предоставляет техническую базу; для процедурного комплаенса проконсультируйтесь с юристом.

---

## See Also

- [Позиция безопасности (Posture) Zero-Trust](../../commercial-docs/13-security)
- [Движок аудита и комплаенса](../../commercial-docs/12-enterprise)


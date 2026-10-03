# Позиция безопасности (Posture) Zero-Trust

Комплексный разбор многоуровневого, эшелонированного (defense-in-depth) периметра безопасности SCRIPE, защищающего всё: от слоя роутинга до слоя хранения (persistence).

Мы не доверяем сети, мы не доверяем клиенту и мы не доверяем payload'у. SCRIPE построена на архитектурной методологии Zero-Trust, применяя агрессивные протоколы безопасности на каждой границе матрицы приложения.

## Строгая валидация пайплайна

Абсолютно каждый API-запрос немедленно оценивается движком FluentValidation. Если payload нарушает ограничения домена (например, невалидные форматы email, выход чисел за пределы диапазонов), пайплайн мгновенно отклоняет payload со статусом 400 Bad Request еще до того, как контроллер будет инстанцирован.

**9-Layer Security Architecture**

```mermaid
graph TD
    l1["L1: TLS 1.3 Transport Encryption"]
    l2(["L2: Rate Limiting & IP Filtering (7-tier)"])
    l3(["L3: JWT Authentication + 2FA"])
    l4{{"L4: CSRF Token Validation (timing-safe)"}}
    l5{{"L5: Input Sanitization (HTML stripping)"}}
    l6(["L6: RBAC + Field-Level Authorization"])
    l7{{"L7: Anti-Replay (Mandatory Nonce + Timestamp)"}}
    l8(["L8: Response Field Projection"])
    l9["L9: Comprehensive Audit Trail"]
    l1 --> l2
    l2 --> l3
    l3 --> l4
    l4 --> l5
    l5 --> l6
    l6 --> l7
    l7 --> l8
    l8 --> l9
```

## Матрица глубокой защиты (Defense-In-Depth)

| Layer | Purpose | Technology |
| --- | --- | --- |
| Transport | Encrypt all data in transit | TLS 1.3, HSTS forced in production |
| Rate Limiting | Prevent brute force & DDoS | 7-tier ASP.NET Core Rate Limiting |
| Authentication | Verify user identity | JWT + refresh cookies, BCrypt-12, 2FA TOTP |
| CSRF Protection | Prevent cross-site request forgery | Double-submit cookie (timing-safe comparison) |
| Input Sanitization | Prevent XSS at backend level | HTML tag stripping on all JSON inputs |
| Authorization | Control resource access | Policy-based RBAC, field projections |
| Anti-Replay | Prevent request replay attacks | Mandatory nonce + timestamp validation |
| Field Projection | Hide sensitive fields per role | Custom middleware, per-entity config |
| Audit Trail | Record all security events | 4-source pipeline, SignalR streaming |

## Защитные (Defensive) HTTP-заголовки

<!-- Security Headers Applied to Every Response -->
```text
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Content-Security-Policy: default-src 'self'; script-src 'self'
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

## Основа для комплаенса

### shield Триггеры соответствия SOX

Математическая неизменяемость (Immutability) в журналах финансового аудита (financial audit logs) для поддержки строго регулируемых сред.

### globe GDPR 'Право на забвение' (Let-To-Forget)

Поддержка 'из коробки' (Out-of-the-box) строгой PII анонимизации и протоколов окончательного удаления (hard-deletion).

### building Готовность к SOC 2 Type II

Встроенные форензик audit-trails и строгая изоляция данных ускоряют успешное прохождение аудитов SOC 2.

---

## See Also

- [Аутентификация и безопасность](../../commercial-docs/23-security)
- [Защита данных и конфиденциальность](../../commercial-docs/23-security)


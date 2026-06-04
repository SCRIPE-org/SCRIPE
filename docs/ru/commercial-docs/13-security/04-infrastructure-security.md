# Безопасность периметра и инфраструктуры

Глубокое погружение во внешний защитный периметр: Rate limiting, CORS, валидация ввода и харденинг физической инфраструктуры.

Безопасность не может быть запоздалой мыслью, прикрученной к слою приложения. SCRIPE укрепляет периметр на уровне инфраструктуры, устанавливая грозный щит против волюметрических DDoS-атак, межсайтового скриптинга (XSS) и несанкционированного обхода сети (network traversal).

## Строгие политики Cross-Origin (CORS)

Остановите кросс-доменные утечки на корню. Дефолтные политики CORS в SCRIPE заблокированы строгой парадигмой белых списков (whitelist), мгновенно отклоняя любые несанкционированные pre-flight запросы браузера от вредоносных доменов.

| Setting | Configuration |
| --- | --- |
| Allowed Origins | Configurable per environment (no wildcards in production) |
| Allowed Methods | GET, POST, PUT, DELETE, PATCH (configurable) |
| Allowed Headers | Authorization, Content-Type, X-CSRF-Token, X-Request-Id |
| Credentials | Enabled (for cookie-based authentication) |
| Max Age | 86400 seconds (24 hours preflight cache) |

## Распределенный Throttling

Выдерживайте внезапные всплески трафика и brute-force сканирования. SCRIPE включает распределенный rate limiting на базе Redis, который динамически дросселирует (throttling) вредоносные IP-адреса или определенные JWT-токены до того, как они смогут исчерпать пулы соединений базы данных.

| Endpoint Category | Limit | Window | Strategy |
| --- | --- | --- | --- |
| Authentication | 5 requests | Per minute | Sliding window per IP |
| Password Reset | 3 requests | Per hour | Sliding window per email |
| General API | 100 requests | Per minute | Sliding window per user |
| File Upload | 10 requests | Per minute | Fixed window per user |
| Export/Download | 5 requests | Per minute | Token bucket per user |
| Webhook outbound | 50 requests | Per minute | Per destination URL |

## Непробиваемые заголовки CSP

Наши преднастроенные заголовки Content Security Policy (CSP) математически исключают огромные классы XSS-уязвимостей, диктуя, какие именно внешние скрипты, шрифты и стили браузеру разрешено выполнять на законных основаниях.

| Header | Value | Purpose |
| --- | --- | --- |
| Content-Security-Policy | default-src 'self'; script-src 'self' | Prevent XSS and code injection |
| X-Content-Type-Options | nosniff | Prevent MIME type sniffing |
| X-Frame-Options | DENY | Prevent clickjacking |
| Strict-Transport-Security | max-age=31536000; includeSubDomains | Enforce HTTPS |
| Referrer-Policy | strict-origin-when-cross-origin | Control referrer information |
| Permissions-Policy | camera=(), microphone=(), geolocation=() | Restrict browser features |

## Топологическое экранирование

### shield Обязательный TLS 1.3

Принудительно используйте самые высокие криптографические cipher suites, агрессивно отклоняя устаревшие, небезопасные протоколы, такие как TLS 1.1 или SSLv3.

### server Валидация заголовков прокси

Безопасно разрешайте оригинальные IP-адреса клиентов за балансировщиками нагрузки, используя жестко валидируемые заголовки X-Forwarded-For, предотвращая подмену IP-адресов (IP spoofing).

### zap IP Whitelisting на 4-м уровне (L4)

Ограничьте доступ к высокочувствительным административным эндпоинтам трафиком, исходящим строго из вашего корпоративного VPN или подсетей физического офиса.

### building Микросегментация

Изолируйте базы данных и фоновые воркеры в приватных, немаршрутизируемых подсетях, полностью отключенных от публичного интернета.

## Управление секретами Zero-Trust

Хардкод-пароли — это катастрофическая уязвимость. Пайплайн конфигурации SCRIPE нативно перехватывает и инжектит защищенные строки динамически во время загрузки (boot-time) напрямую из корпоративных менеджеров секретов (secret managers).

- Azure Key Vault integration for production secrets
- Environment variable injection via Docker/Kubernetes
- User Secrets for local development (dotnet user-secrets)
- Automatic secret rotation with zero-downtime key rollover
- No secrets in source code — all externalized configuration

> [!WARNING]
> Предупреждение: Отключение этих дефолтных защитных механизмов без консультации с вашим CISO (директором по ИБ) кардинально увеличит площадь атаки на вашу организацию.

---

## See Also

- [Защита данных и конфиденциальность](../../commercial-docs/13-security)
- [Готовность к комплаенсу](../../commercial-docs/13-security)


# Perimeter- & Infrastruktursicherheit

Ein Deep-Dive in den äußeren Verteidigungsgürtel: Rate Limiting, CORS, Eingabevalidierung und physische Infrastrukturhärtung.

Sicherheit darf kein nachträglicher Gedanke sein, der auf die Anwendungsebene aufgesetzt wird. SCRIPE härtet den Perimeter auf Infrastrukturebene und baut einen gewaltigen Schutzschild gegen volumetrische DDoS-Angriffe, Cross-Site Scripting und unautorisiertes Netzwerk-Traversal auf.

## Strikte Cross-Origin-Richtlinien

Stoppen Sie Cross-Origin-Bleeding direkt im Ansatz. Die Standard-CORS-Richtlinien von SCRIPE sind mit einem strikten Whitelist-Paradigma gesperrt, das unautorisierte Pre-Flight-Anfragen von schurkischen Domains sofort ablehnt.

| Setting | Configuration |
| --- | --- |
| Allowed Origins | Configurable per environment (no wildcards in production) |
| Allowed Methods | GET, POST, PUT, DELETE, PATCH (configurable) |
| Allowed Headers | Authorization, Content-Type, X-CSRF-Token, X-Request-Id |
| Credentials | Enabled (for cookie-based authentication) |
| Max Age | 86400 seconds (24 hours preflight cache) |

## Verteiltes Throttling

Überleben Sie plötzliche Verkehrsspitzen und Brute-Force-Sweeps. SCRIPE enthält ein verteiltes, Redis-gestütztes Rate Limiting, das missbräuchliche IP-Adressen oder spezifische JWTs dynamisch drosselt, bevor sie Datenbank-Verbindungspools erschöpfen können.

| Endpoint Category | Limit | Window | Strategy |
| --- | --- | --- | --- |
| Authentication | 5 requests | Per minute | Sliding window per IP |
| Password Reset | 3 requests | Per hour | Sliding window per email |
| General API | 100 requests | Per minute | Sliding window per user |
| File Upload | 10 requests | Per minute | Fixed window per user |
| Export/Download | 5 requests | Per minute | Token bucket per user |
| Webhook outbound | 50 requests | Per minute | Per destination URL |

## Undurchdringliche CSP-Header

Unsere vorkonfigurierten Content Security Policy (CSP)-Header eliminieren mathematisch massive Klassen von XSS-Schwachstellen, indem sie genau vorschreiben, welche externen Skripte, Schriftarten und Stylesheets der Browser legal ausführen darf.

| Header | Value | Purpose |
| --- | --- | --- |
| Content-Security-Policy | default-src 'self'; script-src 'self' | Prevent XSS and code injection |
| X-Content-Type-Options | nosniff | Prevent MIME type sniffing |
| X-Frame-Options | DENY | Prevent clickjacking |
| Strict-Transport-Security | max-age=31536000; includeSubDomains | Enforce HTTPS |
| Referrer-Policy | strict-origin-when-cross-origin | Control referrer information |
| Permissions-Policy | camera=(), microphone=(), geolocation=() | Restrict browser features |

## Topologische Abschirmung

### shield Zwingendes TLS 1.3

Erzwingen Sie die höchsten kryptographischen Cipher Suites und lehnen Sie gleichzeitig veraltete, unsichere Protokolle wie TLS 1.1 oder SSLv3 aggressiv ab.

### server Proxy-Header-Validierung

Lösen Sie ursprüngliche Client-IPs sicher hinter Load Balancern mithilfe streng validierter X-Forwarded-For-Header auf und verhindern Sie so IP-Spoofing.

### zap Schicht-4-IP-Whitelisting

Beschränken Sie hochsensible administrative Endpunkte auf Datenverkehr, der strikt aus Ihrem Unternehmens-VPN oder physischen Büro-Subnetzen stammt.

### building Mikrosegmentierung

Isolieren Sie Datenbanken und Background-Worker in private, nicht routbare Subnetze, die vollständig vom öffentlichen Internet getrennt sind.

## Zero-Trust Secret-Management

Hardcodierte Passwörter sind eine katastrophale Schwachstelle. Die SCRIPE-Konfigurations-Pipeline fängt sichere Zeichenfolgen beim Booten dynamisch ab und injiziert sie direkt aus Enterprise-Secret-Managern.

- Azure Key Vault integration for production secrets
- Environment variable injection via Docker/Kubernetes
- User Secrets for local development (dotnet user-secrets)
- Automatic secret rotation with zero-downtime key rollover
- No secrets in source code — all externalized configuration

> [!WARNING]
> Warnung: Die Deaktivierung dieser Standard-Verteidigungsmechanismen ohne Rücksprache mit Ihrem CISO vergrößert Ihre organisatorische Angriffsfläche drastisch.

---

## See Also

- [Datenschutz & Privatsphäre](../../commercial-docs/13-security)
- [Compliance-Bereitschaft](../../commercial-docs/13-security)


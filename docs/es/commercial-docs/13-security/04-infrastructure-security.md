# Seguridad de Infraestructura y Perímetro

Inmersión profunda en el perímetro defensivo exterior: Limitación de tasa, CORS, validación de entradas y fortalecimiento de la infraestructura física.

La seguridad no puede ser una ocurrencia tardía incorporada a la capa de la aplicación. SCRIPE fortalece el perímetro a nivel de infraestructura, estableciendo un escudo formidable contra asaltos volumétricos DDoS, scripts entre sitios (XSS) y recorridos de red no autorizados.

## Políticas de Origen Cruzado Estrictas (CORS)

Detenga el sangrado entre orígenes (cross-origin) en seco. Las políticas CORS predeterminadas de SCRIPE están bloqueadas con un estricto paradigma de lista blanca (whitelist), rechazando instantáneamente cualquier solicitud de pre-vuelo (pre-flight) del navegador no autorizada procedente de dominios no fiables.

| Setting | Configuration |
| --- | --- |
| Allowed Origins | Configurable per environment (no wildcards in production) |
| Allowed Methods | GET, POST, PUT, DELETE, PATCH (configurable) |
| Allowed Headers | Authorization, Content-Type, X-CSRF-Token, X-Request-Id |
| Credentials | Enabled (for cookie-based authentication) |
| Max Age | 86400 seconds (24 hours preflight cache) |

## Aceleración Distribuida (Throttling)

Sobreviva a picos de tráfico repentinos y barridos de fuerza bruta. SCRIPE incluye limitación de tasa (rate limiting) distribuida, respaldada por Redis, que restringe dinámicamente las direcciones IP abusivas o JWT específicos antes de que puedan agotar los grupos de conexiones de la base de datos.

| Endpoint Category | Limit | Window | Strategy |
| --- | --- | --- | --- |
| Authentication | 5 requests | Per minute | Sliding window per IP |
| Password Reset | 3 requests | Per hour | Sliding window per email |
| General API | 100 requests | Per minute | Sliding window per user |
| File Upload | 10 requests | Per minute | Fixed window per user |
| Export/Download | 5 requests | Per minute | Token bucket per user |
| Webhook outbound | 50 requests | Per minute | Per destination URL |

## Encabezados CSP Impenetrables

Nuestros encabezados de Política de Seguridad de Contenido (CSP) preconfigurados eliminan matemáticamente clases masivas de vulnerabilidades XSS al dictar exactamente qué scripts externos, fuentes y hojas de estilo puede ejecutar el navegador de forma legal.

| Header | Value | Purpose |
| --- | --- | --- |
| Content-Security-Policy | default-src 'self'; script-src 'self' | Prevent XSS and code injection |
| X-Content-Type-Options | nosniff | Prevent MIME type sniffing |
| X-Frame-Options | DENY | Prevent clickjacking |
| Strict-Transport-Security | max-age=31536000; includeSubDomains | Enforce HTTPS |
| Referrer-Policy | strict-origin-when-cross-origin | Control referrer information |
| Permissions-Policy | camera=(), microphone=(), geolocation=() | Restrict browser features |

## Blindaje Topológico

### shield TLS 1.3 Obligatorio

Imponga las suites de cifrado criptográfico más altas al tiempo que rechaza agresivamente protocolos obsoletos e inseguros como TLS 1.1 o SSLv3.

### server Validación del Encabezado del Proxy

Resuelva de forma segura las IPs originales de los clientes detrás de los equilibradores de carga utilizando encabezados X-Forwarded-For validados de forma rígida, lo que evita la falsificación de IP (IP spoofing).

### zap Inclusión en Listas Blancas de IP (Capa 4)

Restrinja los endpoints administrativos altamente sensibles al tráfico que se origina estrictamente en la VPN de su empresa o en las subredes de oficinas físicas.

### building Microsegmentación

Aísle las bases de datos y los trabajadores en segundo plano en subredes privadas, no enrutables y completamente desconectadas de la Internet pública.

## Gestión de Secretos Zero-Trust

Las contraseñas codificadas directamente (hardcoded) son una vulnerabilidad catastrófica. La canalización de configuración de SCRIPE intercepta e inyecta cadenas seguras de forma nativa en el momento del arranque directamente desde los administradores de secretos empresariales.

- Azure Key Vault integration for production secrets
- Environment variable injection via Docker/Kubernetes
- User Secrets for local development (dotnet user-secrets)
- Automatic secret rotation with zero-downtime key rollover
- No secrets in source code — all externalized configuration

> [!WARNING]
> Advertencia: Deshabilitar estos mecanismos de defensa predeterminados sin consultar a su CISO aumenta drásticamente la superficie de ataque de su organización.

---

## See Also

- [Protección de Datos y Privacidad](../../commercial-docs/13-security)
- [Preparación para el Cumplimiento](../../commercial-docs/13-security)


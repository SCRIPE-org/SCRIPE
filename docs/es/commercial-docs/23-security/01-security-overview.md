# Postura de Seguridad Zero-Trust

Un desglose completo del perímetro de seguridad multicapa de defensa en profundidad de SCRIPE, que protege todo, desde la capa de enrutamiento hasta la capa de persistencia.

No confiamos en la red, no confiamos en el cliente y no confiamos en la carga útil (payload). SCRIPE se basa en una metodología arquitectónica Zero-Trust, aplicando agresivos protocolos de seguridad en cada límite de la matriz de la aplicación.

## Validación Estricta de Canalización

Cada solicitud a la API se evalúa inmediatamente frente al motor de FluentValidation. Si una carga útil viola las restricciones del dominio (p. ej., formatos de correo electrónico inválidos, números fuera de los límites), la canalización rechaza instantáneamente la carga útil con un estado 400 Bad Request antes de que se instancie un controlador.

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

## Matriz de Defensa en Profundidad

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

## Encabezados HTTP Defensivos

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

## Bases para el Cumplimiento

### shield Disparadores de Cumplimiento SOX

Inmutabilidad matemática en los registros de auditoría financiera para admitir entornos altamente regulados.

### globe Derecho al Olvido GDPR (Let-To-Forget)

Soporte listo para usar para la anonimización estricta de PII y los protocolos de eliminación definitiva (hard-deletion).

### building Preparación para SOC 2 Tipo II

El rastreo de auditoría forense integrado y el aislamiento de datos estricto aceleran las auditorías SOC 2 exitosas.

---

## See Also

- [Autenticación y Seguridad](../../commercial-docs/23-security)
- [Protección de Datos y Privacidad](../../commercial-docs/23-security)


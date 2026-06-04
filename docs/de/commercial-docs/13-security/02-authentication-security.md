# Authentifizierung & Sicherheit

Erweiterte JWT-Authentifizierung, Brute-Force-Schutz, Multi-Faktor-Sicherheit und gehärtete Passwortrichtlinien.

Sicherheit ist fest in der DNA von SCRIPE verankert. Unsere Zero-Trust-Identitätsarchitektur nutzt branchenführende Kryptographie, hochgradig konfigurierbare Passwortrichtlinien und strikte JWT-Validierung, um Ihre Anwendung vor modernen Angriffsvektoren zu schützen.

## Asymmetrisches JWT-Protokoll

Wir verwenden schnelle, zustandslose JSON Web Tokens (JWT), die mit asymmetrischen RSA-Schlüsseln signiert sind. Access-Tokens haben eine kurze Lebensdauer, während sichere, HTTP-only Refresh-Tokens eine reibungslose Benutzererfahrung ohne Kompromisse bei der Sicherheit gewährleisten.

| Feature | Implementation |
| --- | --- |
| Token Algorithm | RS256 (asymmetric) for production, HS256 for development |
| Access Token Lifetime | Configurable (default: 30 minutes) |
| Refresh Token Lifetime | Configurable (default: 7 days) |
| Token Storage | HTTP-only secure cookies + session storage |
| Claims | UserId, TenantId, Roles, Permissions (fine-grained) |
| Key Rotation | Automatic key rotation on schedule |

## Multi-Faktor-Authentifizierung (MFA)

Passwörter allein reichen nicht aus. SCRIPE erfordert nativ dynamische sekundäre Verifizierungsbarrieren, die Ihre Benutzer selbst im Falle von Credential Stuffing oder Phishing schützen.

### Step 1: Zeitbasiertes OTP (TOTP)

Integrieren Sie Standard-TOTP-Anwendungen wie Google Authenticator oder Authy nahtlos über die standardmäßige QR-Code-Bereitstellung.

### Step 2: SMS-Verifizierung

Greifen Sie auf sichere SMS-Verifizierung zurück, die über robuste Drittanbieter (Twilio, Nexmo) abgewickelt wird.

### Step 3: E-Mail-OTP

Versenden Sie einmalige Challenge-Codes über integrierte SMTP-E-Mail-Lösungen mit anpassbaren Scriban-Vorlagen.

### Step 4: Sichere Wiederherstellungscodes

Stellen Sie druckbare, kryptographisch sichere Wiederherstellungscodes für Disaster-Recovery-Szenarien bereit.

## Kontrolle gleichzeitiger Sitzungen

| Feature | Description |
| --- | --- |
| Device tracking | Each login session identified by device fingerprint |
| Active sessions list | Users can view all active login sessions |
| Force logout | Admins can terminate any session remotely |
| Concurrent session limit | Configurable max sessions per user |
| Session expiry | Automatic cleanup of expired sessions |
| Geo-location tracking | IP-based location tracking for sessions |

## Adaptive Passwortrichtlinien

Setzen Sie NIST-konforme Passwortkomplexität durch. Diktieren Sie erforderliche Längen, spezielle Zeichenkombinationen und verhindern Sie die Wiederverwendung historischer Passwörter über konfigurierbare Zeiträume.

- Minimum length and complexity requirements (configurable)
- Password history prevention (last N passwords blocked)
- Account lockout after N failed attempts
- Automatic unlock after configurable timeout
- Password expiration policies (optional)
- Bcrypt hashing with configurable work factor

## API-Schlüsselverwaltung

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/auth/login` | [Authenticate user] | Public | -- |
| `POST` | `/api/auth/refresh` | [Refresh access token] | Required | -- |
| `POST` | `/api/auth/logout` | [Invalidate session] | Required | -- |
| `POST` | `/api/auth/2fa/enable` | [Enable 2FA] | Required | -- |
| `POST` | `/api/auth/2fa/verify` | [Verify 2FA code] | Required | -- |
| `POST` | `/api/auth/forgot-password` | [Request password reset] | Public | -- |
| `POST` | `/api/auth/reset-password` | [Complete password reset] | Public | -- |
| `GET` | `/api/auth/sessions` | [List active sessions] | Required | -- |

---

## See Also

- [Zero-Trust-Sicherheitshaltung](../../commercial-docs/13-security)
- [Datenschutz & Privatsphäre](../../commercial-docs/13-security)


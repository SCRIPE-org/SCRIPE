# Authentification & Sécurité

Authentification JWT avancée, protection contre la force brute, sécurité multi-facteurs et politiques de mots de passe renforcées.

La sécurité est inscrite dans l'ADN de SCRIPE. Notre architecture d'identité Zero-Trust exploite une cryptographie de pointe, des politiques de mots de passe hautement configurables et une validation JWT stricte pour défendre votre application contre les vecteurs modernes.

## Protocole JWT Asymétrique

Nous utilisons des JSON Web Tokens (JWT) rapides et sans état, signés à l'aide de clés RSA asymétriques. Les jetons d'accès ont une courte durée de vie, tandis que les jetons d'actualisation (refresh tokens) sécurisés et HTTP-only garantissent des expériences utilisateur sans friction et sans compromettre la sécurité.

| Feature | Implementation |
| --- | --- |
| Token Algorithm | RS256 (asymmetric) for production, HS256 for development |
| Access Token Lifetime | Configurable (default: 30 minutes) |
| Refresh Token Lifetime | Configurable (default: 7 days) |
| Token Storage | HTTP-only secure cookies + session storage |
| Claims | UserId, TenantId, Roles, Permissions (fine-grained) |
| Key Rotation | Automatic key rotation on schedule |

## Authentification Multi-Facteurs (MFA)

Les mots de passe seuls sont insuffisants. SCRIPE exige nativement des barrières de vérification secondaire dynamiques, protégeant vos utilisateurs même en cas de bourrage d'identifiants (credential stuffing) ou de phishing.

### Step 1: OTP Basé sur le Temps (TOTP)

Intégrez de manière transparente des applications TOTP standard comme Google Authenticator ou Authy à l'aide de l'approvisionnement standard par code QR.

### Step 2: Vérification par SMS

Basculez sur la vérification par SMS sécurisée gérée par des intégrateurs tiers robustes (Twilio, Nexmo).

### Step 3: OTP par E-mail

Envoyez des codes de défi à usage unique via des solutions de messagerie SMTP intégrées avec des modèles Scriban personnalisables.

### Step 4: Codes de Récupération Sécurisés

Fournissez des codes de récupération imprimables et cryptographiquement sécurisés pour les scénarios de reprise après sinistre.

## Contrôle des Sessions Simultanées

| Feature | Description |
| --- | --- |
| Device tracking | Each login session identified by device fingerprint |
| Active sessions list | Users can view all active login sessions |
| Force logout | Admins can terminate any session remotely |
| Concurrent session limit | Configurable max sessions per user |
| Session expiry | Automatic cleanup of expired sessions |
| Geo-location tracking | IP-based location tracking for sessions |

## Politiques de Mots de Passe Adaptatives

Appliquez la complexité des mots de passe conforme au NIST. Dictez les longueurs requises, les combinaisons de caractères spéciaux et empêchez la réutilisation des mots de passe historiques sur des périodes configurables.

- Minimum length and complexity requirements (configurable)
- Password history prevention (last N passwords blocked)
- Account lockout after N failed attempts
- Automatic unlock after configurable timeout
- Password expiration policies (optional)
- Bcrypt hashing with configurable work factor

## Gestion des Clés API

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

- [Posture de Sécurité Zero-Trust](../../commercial-docs/13-security)
- [Protection des Données & Confidentialité](../../commercial-docs/13-security)


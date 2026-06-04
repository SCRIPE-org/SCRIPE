# Sécurité du Périmètre & de l'Infrastructure

Plongée au cœur du périmètre défensif extérieur : limitation de débit, CORS, validation des entrées et durcissement de l'infrastructure physique.

La sécurité ne peut pas être une réflexion après coup ajoutée à la couche applicative. SCRIPE renforce le périmètre au niveau de l'infrastructure, établissant un bouclier redoutable contre les attaques DDoS volumétriques, le cross-site scripting (XSS) et les traversées de réseau non autorisées.

## Politiques Cross-Origin Strictes (CORS)

Stoppez net les failles d'origine croisée (cross-origin). Les politiques CORS par défaut de SCRIPE sont verrouillées par un paradigme strict de liste blanche (whitelist), rejetant instantanément toute requête de pré-vérification (pre-flight) non autorisée du navigateur provenant de domaines malveillants.

| Setting | Configuration |
| --- | --- |
| Allowed Origins | Configurable per environment (no wildcards in production) |
| Allowed Methods | GET, POST, PUT, DELETE, PATCH (configurable) |
| Allowed Headers | Authorization, Content-Type, X-CSRF-Token, X-Request-Id |
| Credentials | Enabled (for cookie-based authentication) |
| Max Age | 86400 seconds (24 hours preflight cache) |

## Limitation de Débit Distribuée (Throttling)

Survivez aux pics de trafic soudains et aux balayages par force brute. SCRIPE inclut une limitation de débit (rate limiting) distribuée, soutenue par Redis, qui limite dynamiquement les adresses IP abusives ou les JWT spécifiques avant qu'ils ne puissent épuiser les pools de connexions de la base de données.

| Endpoint Category | Limit | Window | Strategy |
| --- | --- | --- | --- |
| Authentication | 5 requests | Per minute | Sliding window per IP |
| Password Reset | 3 requests | Per hour | Sliding window per email |
| General API | 100 requests | Per minute | Sliding window per user |
| File Upload | 10 requests | Per minute | Fixed window per user |
| Export/Download | 5 requests | Per minute | Token bucket per user |
| Webhook outbound | 50 requests | Per minute | Per destination URL |

## En-têtes CSP Impénétrables

Nos en-têtes de politique de sécurité de contenu (CSP) préconfigurés éliminent mathématiquement des classes massives de vulnérabilités XSS en dictant exactement quels scripts externes, polices et feuilles de style le navigateur est légalement autorisé à exécuter.

| Header | Value | Purpose |
| --- | --- | --- |
| Content-Security-Policy | default-src 'self'; script-src 'self' | Prevent XSS and code injection |
| X-Content-Type-Options | nosniff | Prevent MIME type sniffing |
| X-Frame-Options | DENY | Prevent clickjacking |
| Strict-Transport-Security | max-age=31536000; includeSubDomains | Enforce HTTPS |
| Referrer-Policy | strict-origin-when-cross-origin | Control referrer information |
| Permissions-Policy | camera=(), microphone=(), geolocation=() | Restrict browser features |

## Bouclier Topologique

### shield TLS 1.3 Obligatoire

Imposez les suites de chiffrement cryptographique les plus élevées tout en rejetant agressivement les protocoles obsolètes et non sécurisés comme TLS 1.1 ou SSLv3.

### server Validation de l'En-tête du Proxy

Résolvez en toute sécurité les adresses IP clientes originales derrière les équilibreurs de charge à l'aide d'en-têtes X-Forwarded-For rigoureusement validés, empêchant ainsi l'usurpation d'IP.

### zap Filtrage IP de Couche 4

Restreignez les points de terminaison administratifs hautement sensibles au trafic provenant strictement de votre VPN d'entreprise ou des sous-réseaux physiques de vos bureaux.

### building Micro-Segmentation

Isolez les bases de données et les processus d'arrière-plan dans des sous-réseaux privés, non routables et complètement déconnectés de l'internet public.

## Gestion des Secrets Zero-Trust

Les mots de passe codés en dur (hardcoded) constituent une vulnérabilité catastrophique. Le pipeline de configuration de SCRIPE intercepte et injecte dynamiquement des chaînes sécurisées au moment du démarrage directement depuis les gestionnaires de secrets d'entreprise.

- Azure Key Vault integration for production secrets
- Environment variable injection via Docker/Kubernetes
- User Secrets for local development (dotnet user-secrets)
- Automatic secret rotation with zero-downtime key rollover
- No secrets in source code — all externalized configuration

> [!WARNING]
> Avertissement : Désactiver ces mécanismes de défense par défaut sans consulter votre RSSI (CISO) augmente considérablement la surface d'attaque de votre organisation.

---

## See Also

- [Protection des Données & Confidentialité](../../commercial-docs/13-security)
- [Préparation à la Conformité](../../commercial-docs/13-security)


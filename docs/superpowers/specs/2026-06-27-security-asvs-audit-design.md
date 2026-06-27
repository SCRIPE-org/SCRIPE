# OWASP ASVS Level 1/2/3 Security Audit and Remediation Design

## Executive Summary
This design document defines the methodology, scope, and implementation plan for a comprehensive security audit of SCRIPE. The audit evaluates SCRIPE against the **OWASP Top 10** and **OWASP Application Security Verification Standard (ASVS) v4.0.3** (Levels 1, 2, and 3) to support enterprise-grade B2B and B2B2C multi-tenant operations. 

In addition to auditing custom security middleware and access controls, this plan details the remediation of 88 frontend package vulnerabilities discovered during automated scanning.

---

## 1. Audit Scope & Methodology
The audit targets both the backend Modular Monolith (.NET 10) and the frontend SPA (Next.js 16). The evaluation uses static analysis of the codebase, manual inspection of security middleware, configuration reviews, and dependency vulnerability scans.

### Target Files & Areas
*   **Authentication & Session**: `CookieAuthMiddleware.cs`, `OidcServerController.cs`, `OidcClientController.cs`, `UserAuthController.cs`.
*   **Cross-Site Request Forgery (CSRF)**: `CsrfMiddleware.cs` (backend), `api.service.ts` (frontend).
*   **Access Control & Tenancy**: `TenantContextMiddleware.cs`, `PermissionAuthorizationHandler.cs`, `PermissionChecker.cs`.
*   **Input Sanitization**: `InputSanitizationMiddleware.cs` (backend), `@core/common/sanitize.ts` (frontend).
*   **Cryptography & ID Obfuscation**: `ScripeSecureIdCodec.cs`, `IdEncryptionHelper.cs`.
*   **Communication & Edge Security**: `CloudflareOriginVerificationMiddleware.cs`, `CorsConfiguration.cs`.
*   **API Security & Throttling**: `ReplayProtectionMiddleware.cs`, `RateLimiting` configuration.

---

## 2. ASVS Category Mapping & Audit Focus

### Category V2: Authentication Verification Requirements
*   **Requirement**: Credentials must be hashed, salted, and stretched using strong algorithms. Session tokens must be cryptographically secure and expired properly.
*   **Audit Checkpoints**:
    *   Inspect `CookieAuthMiddleware.cs` to ensure session/auth cookies enforce the correct validity lifespan.
    *   Verify token creation in auth controllers to ensure keys are loaded from secure environment configuration (`Jwt:Secret`).
    *   Verify password reset validation and OIDC/SAML callback integrity.

### Category V3: Session Management Verification Requirements
*   **Requirement**: Protect session tokens from interception and unauthorized access. Enforce CSRF protection on all mutating state changes.
*   **Audit Checkpoints**:
    *   Review `CsrfMiddleware.cs` double-submit cookie implementation. Confirm that:
        1.  Tokens are generated using cryptographically secure random number generators (`RandomNumberGenerator`).
        2.  Double-submit cookie validation uses constant-time comparison (`CryptographicOperations.FixedTimeEquals`) to prevent timing attacks.
        3.  Mutating HTTP verbs (POST, PUT, PATCH, DELETE) strictly enforce the token check, while safe methods (GET, HEAD, OPTIONS) bypass it.
    *   Ensure the `csrf_token` cookie is flagged with `Secure: true`, `SameSite: Strict`, and does not expose session data.

### Category V4: Access Control Verification Requirements
*   **Requirement**: Enforce least privilege access control. Multi-tenant SaaS must prevent cross-tenant data access (Isolation).
*   **Audit Checkpoints**:
    *   Audit `TenantContextMiddleware.cs` to verify that the active `TenantId` is securely resolved from authenticated claims (never trusted from raw request headers or client-provided parameters).
    *   Confirm that EF Core global query filters automatically apply the resolved `TenantId` constraint on all multi-tenant entities.
    *   Verify that `PermissionAuthorizationHandler.cs` dynamically validates user scopes and permissions using the `[PermissionRequired]` attribute.

### Category V5: Input Validation & Encoding Verification Requirements
*   **Requirement**: Validate and sanitize all user input at the server boundary to prevent Injection (SQLi, XSS, Command Injection).
*   **Audit Checkpoints**:
    *   Inspect `InputSanitizationMiddleware.cs` to verify that incoming string fields are sanitized against XSS payloads.
    *   Verify that FluentValidation schemas are configured and automatically run for all API command payloads via AstraFlow `ValidationBehavior`.
    *   Ensure all EF Core database queries use parameterized SQL or LINQ expressions (no string interpolation in raw SQL commands).

### Category V6: Stored Cryptography Verification Requirements
*   **Requirement**: Protect sensitive data (like database primary keys and personal identifiable information) in transit.
*   **Audit Checkpoints**:
    *   Inspect `ScripeSecureIdCodec.cs` to verify the ID encryption algorithm (AES-256-GCM or AES-256-CBC with PKCS7).
    *   Ensure the encryption key (`IdEncryption:Key`) is sufficiently long, cryptographically random, and unique per deployment.
    *   Verify constant-time decryption/validation to avoid padding oracle attacks.

### Category V9: Communication Security Verification Requirements
*   **Requirement**: Enforce TLS encryption and origin validation to protect channels.
*   **Audit Checkpoints**:
    *   Verify CORS policies in `CorsConfiguration.cs` to ensure wildcard origins (`*`) are disallowed when `AllowCredentials` is enabled.
    *   Check `CloudflareOriginVerificationMiddleware.cs` to confirm that edge proxy signatures (such as JWT/TLS client cert checks) are validated before letting requests bypass to application routing.

### Category V13: API Security Verification Requirements
*   **Requirement**: Protect endpoints from denial of service and automated brute-force attacks.
*   **Audit Checkpoints**:
    *   Review `ReplayProtectionMiddleware.cs` to verify that nonces are stored in a distributed cache (Redis) with an appropriate TTL and that timestamp checks reject drift older than 5 minutes.
    *   Verify rate-limiting policies (`Global`, `PerIp`, `Login`, `per-user`, `export-heavy`) in `appsettings.json` are enabled and enforced on controllers.

---

## 3. Dependency Vulnerability Analysis (88 Findings)
The automated `scripe audit` command flagged 88 package vulnerabilities in the Next.js frontend.
*   **Critical/High Risks**: Focus on `dompurify` and nested sub-dependency warnings that allow XSS via attacker-controlled DOM objects.
*   **Target Mitigation**:
    *   Upgrade `dompurify` directly in `package.json` or using package overrides to the latest safe version (>= 3.4.9).
    *   Run `pnpm audit --fix` and manual resolutions to reduce the vulnerability count to 0 (or as close to 0 as package trees allow).

---

## 4. Verification Plan

### Automated Verification
*   **Vulnerability Verification**: Run `scripe audit` after package upgrades to verify that frontend vulnerabilities are resolved.
*   **Compilation & Integration Gate**: Run `scripe check` to verify that all linting, formatting, backend building, and frontend compilation passes without error.

### Code Quality Checklist
*   No hardcoded credentials, secret keys, or passwords.
*   No SQL queries constructed via raw string concatenation.
*   Secure cookies always configured with `Secure` and `SameSite=Strict`.

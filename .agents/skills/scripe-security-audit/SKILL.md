---
name: scripe-security-audit
description: Audits tenant isolation query filters, field-level security (FLS), PBAC permission coverage, and cryptographic integrity.
---

# SCRIPE Security & Multi-Tenancy Audit

> **CLI-FIRST. ARCHITECTURE-ALWAYS. EVIDENCE-REQUIRED.**  
> Governs security posture validation, tenant isolation integrity, PBAC permission audits, and cryptographic defense.

---

## 1. 5-Layer Security Architecture

SCRIPE enforces depth-in-defense across 5 synchronized layers:
1. **Layer 1 (Network & Edge):** TLS 1.3, rate limiting (`per-user`, `login`, `global`), strict CORS origin whitelisting.
2. **Layer 2 (Authentication):** Policy-driven JWT access tokens (`Jwt:ExpiryMinutes` 30 min default; overridden per tenant/edition via `SessionTimeoutMinutes` and `Identity.Session.TimeoutMinutes`), `scripe_refresh_token` httpOnly rotating cookies (configurable `RefreshTokenExpiryDays` with non-extending `AbsoluteExpiresAt` ceiling and `AccountRevocationCache`), and TOTP 2FA / FIDO2 Passkeys (`Require2FA` enforced via `mfa_enroll`).
3. **Layer 3 (PBAC Authorization):** Permission-Based Access Control combining RBAC, GBAC, and ABAC. The backend is authoritative; UI checks are UX conveniences only.
4. **Layer 4 (Data & Tenant Isolation):** Global EF Core query filters on `TenantId`. Zero cross-tenant data leakage. AES-256-GCM envelope encryption for sensitive fields.
5. **Layer 5 (Immutable Audit):** Comprehensive audit log recording actor, tenant context, timestamp, and entity diffs for state-changing operations.

---

## 2. Security Audit Commands

Audit security and multi-tenancy status via CLI:

```bash
# Test cryptographic encryption/decryption roundtrip and HMAC integrity
scripe crypto verify

# Check current active cryptographic key versions and expiration
scripe crypto status

# List all registered PBAC permissions and check for orphaned endpoints
scripe list permissions

# Audit npm and NuGet package dependencies for known vulnerabilities
scripe audit

# Verify that all environment variables and secrets conform to templates
scripe env validate
```

---

## 3. High-Risk Security Invariants

1. **Global Tenant Filter Invariant:** Every tenant-scoped entity MUST inherit from `ITenantScoped` or `AuditableEntity` and be configured with EF query filter `.HasQueryFilter(e => e.TenantId == _currentTenant.Id)`.
2. **Zero Plaintext Secrets:** Connection strings, JWT signing keys, and encryption master keys must NEVER be committed to Git or logged to stdout.
3. **Field-Level Security (FLS):** Athlete health records, payment tokens, and identity numbers must use AES-256-GCM envelope encryption with field-level converters.
4. **Destructive Safety Guard:** Destructive operations (`db reset`, `crypto revoke`, `db prune-backups`) require explicit authorization and are blocked in production environments.

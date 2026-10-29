---
name: scripe-security-audit
description: SCRIPE Security, Multi-Tenancy & Cryptographic Audit. Verifies 5-layer security defense, PBAC authorization coverage, tenant isolation query filters, field-level security (FLS), and AES-GCM encryption integrity.
---

# SCRIPE Security & Multi-Tenancy Audit (`scripe-security-audit`)

> **ZERO TENANT LEAKAGE. DEFENSE IN DEPTH. CRYPTOGRAPHIC VERIFICATION.**  
> Authoritative guidance for auditing security postures, PBAC policy coverage, tenant data boundaries, and cryptographic health.

---

## 1. The 5-Layer Defense Architecture

Every request traversing SCRIPE is governed by five concentric security rings:
```
  [ Ring 1: Network & Rate Limits ]    TLS 1.3, strict CORS, IP & user rate limiting
  [ Ring 2: Authentication ]          Short-lived JWT (15 min) + httpOnly refresh tokens
  [ Ring 3: PBAC Authorization ]      Role + Permission + Attribute-based access control
  [ Ring 4: Tenant Data Isolation ]   Global EF query filters (`TenantId == currentTenant`)
  [ Ring 5: Cryptography & Audit ]    AES-256-GCM envelope encryption + immutable audit log
```

---

## 2. Tenant Isolation Verification

**The Cardinal Rule:** No tenant may EVER observe, modify, or infer another tenant's data.

### Verification Checklist:
1. **Auditable Entities:** Inherit from `AuditableEntity` (which includes `TenantId`).
2. **Global Query Filters:** In `DbContext.OnModelCreating`, every entity must have:
   ```csharp
   builder.Entity<T>().HasQueryFilter(e => !e.IsDeleted && e.TenantId == _currentTenantProvider.TenantId);
   ```
3. **IgnoreQueryFilters Guard:** Never use `.IgnoreQueryFilters()` in tenant-facing queries. It is permitted ONLY in platform maintenance background jobs with explicit security sign-off.

---

## 3. Cryptographic Verification & Auditing Commands

```bash
# Verify encryption/decryption roundtrip and HMAC signature integrity
scripe crypto verify

# Check current active cryptographic key versions and algorithms
scripe crypto status

# Full cryptographic audit
scripe crypto all

# Scan dependencies for vulnerabilities
scripe audit

# Audit PBAC permissions
scripe list permissions
```

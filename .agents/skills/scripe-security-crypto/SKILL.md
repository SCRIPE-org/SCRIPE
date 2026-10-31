---
name: scripe-security-crypto
description: Manages PBAC authorization, tenant isolation, AES-GCM encryption, key rotation, and cryptographic operations.
---

# SCRIPE Security & Cryptographic Lifecycle Skill

> **PURPOSE:** Enforces SCRIPE's 5-layer defense architecture, manages declarative PBAC permissions, and automates cryptographic key rotation, rewrapping, and verification.

---

## 1. Quick Command Dispatch

```bash
# 1. Cryptographic Key Status
scripe crypto status

# 2. Test Encryption & Decryption Roundtrip
scripe crypto verify

# 3. Rotate Encryption Keys
scripe crypto rotate

# 4. Re-encrypt Records Under New Key
scripe crypto rewrap -m <ModuleName> <EntityName>

# 5. Full Cryptographic Verification Audit
scripe crypto all

# 6. Discover Provisioned Permissions
scripe list permissions
```

For key lifecycle states and envelope encryption design, see [crypto-lifecycle.md](file:///d:/01_PROJECTS/SCRIPE/.agents/skills/scripe-security-crypto/references/crypto-lifecycle.md).

---

## 2. 5-Layer Security Defense Model

1. **Layer 1: Network & Edge**
   - TLS 1.3 only.
   - Rate limiting: `per-user` (100 req/min), `login` (10 req/5min), `global` (1000 req/min).
   - Strict CORS: Only authorized origin domains (dev: `localhost:3000`).
2. **Layer 2: Authentication & Sessions**
   - Short-lived JWT (15 min) + httpOnly, Secure, SameSite=Strict refresh token (30 days).
   - Secret rotated per deployment.
3. **Layer 3: Policy-Based Access Control (PBAC)**
   - Permission format: `<Module>.<Resource>.<Action>` (e.g. `Venue.Court.Create`).
   - Declarative `[Authorize(Permissions.Venue.Court.Create)]` on controllers.
4. **Layer 4: Tenant Data Isolation**
   - Global EF Core query filters: `.HasQueryFilter(e => e.TenantId == _currentTenant.Id)`.
   - Sensitive columns encrypted via AES-256-GCM.
5. **Layer 5: Immutable Audit Logging**
   - All mutations logged with `UserId`, `TenantId`, `Timestamp` (UTC), `Action`, and JSON state diffs.

---

## 3. Destructive Cryptographic Operations (Safety Law)

- `scripe crypto revoke <KeyId> --confirm`: Permanently revokes an encryption key.

> ⚠️ **STRICT ENFORCEMENT:**  
> Revoking an active key renders encrypted historical records unreadable if they have not been re-wrapped.  
> Agents MUST NEVER run `crypto revoke` without explicit user instruction.

# Data Protection & Privacy

Cryptographic safeguards, at-rest encryption strategies, and comprehensive privacy controls.

Protecting user data is paramount. SCRIPE employs defense-in-depth strategies, utilizing military-grade cryptography and logical barriers to ensure that unauthorized data access is mathematically impossible.

## End-to-End Encryption Architecture

| Layer | Type | Implementation |
| --- | --- | --- |
| Transport | TLS 1.3 | All API requests encrypted in transit |
| At Rest | AES-256 | Database TDE (transparent data encryption) |
| Field Level | AES-256-CBC | Sensitive fields encrypted individually |
| ID Parameters | AES encryption | All entity IDs encrypted in URLs |
| Tokens | HS256 / RS256 | HMAC-SHA256 for API Bearer JWTs; asymmetric RS256 for OpenIddict OIDC Server |
| Passwords | $s2$ SHA-256 + BCrypt | SHA-256 pre-hash + BCrypt (work factor 12), 8,616-entry denylist & PasswordHistory |

## Strict Data Projection

Stop over-fetching. Our dynamic projection mapping ensures that APIs only query and serialize the exact columns requested by the frontend, preventing accidental exposure of sensitive backend fields like password hashes or salary data.

<!-- Field Projection Configuration -->
```json
{
  "role": "HR_Viewer",
  "projections": {
    "Employee": {
      "hidden": ["salary", "ssn", "bankAccount", "medicalInfo"],
      "masked": ["phone", "email"],
      "readOnly": ["department", "position"]
    }
  }
}

// API Response for HR_Viewer role:
{
  "name": "John Doe",
  "department": "Engineering",
  "phone": "***-***-4567",     // Masked
  "email": "j***@example.com"  // Masked
  // salary, ssn, bankAccount, medicalInfo → not present
}
```

## Impenetrable CSRF Defense

All mutable API endpoints require cryptographic antiforgery tokens. By automatically tying CSRF assertions to the user's JWT and secure, SameSite cookies, SCRIPE completely eliminates cross-site request forgery vectors.

## Replay Attack Prevention

By enforcing strict JWT nonce validation, token expiration, and cryptographically signed timestamps, our API gateway rejects intercepted or duplicated request payloads automatically.

<!-- Anti-Replay Protection Flow -->
```text
Client                         Server
  │                               │
  │  Generate Nonce + Timestamp   │
  │  ──────────────────────────>  │
  │                               │  1. Check timestamp within window
  │                               │  2. Check nonce not seen before
  │                               │  3. Store nonce in sliding window
  │                               │  4. Process request
  │  <──────────────────────────  │
  │         Response              │
  │                               │
  │  Replay same request          │
  │  ──────────────────────────>  │
  │                               │  ✗ Nonce already used → 409 Conflict
  │  <──────────────────────────  │
  │     409 Conflict              │
```

## Opaque ID Generation

We utilize robust, sequential UUIDs (v7) and Hashids to prevent easily guessable sequential integers from exposing business velocity. Object IDs are inherently obscure and decoupled from the physical database identity.

| Aspect | Without ID Encryption | With ID Encryption |
| --- | --- | --- |
| URL example | /api/users/42 | /api/users/aGVsbG8gd29ybGQ= |
| Parameter tampering | Easy: change 42 to 43 | Impossible: encrypted |
| Data enumeration | Trivial: iterate 1, 2, 3... | Prevented: non-sequential |
| Information leakage | Reveals total record count | No count information |

---

## See Also

- [Zero-Trust Security Posture](../../commercial-docs/23-security)
- [Perimeter & Infrastructure Security](../../commercial-docs/23-security)


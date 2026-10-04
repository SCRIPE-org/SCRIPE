# Datenschutz & Privatsphäre

Kryptographische Schutzmaßnahmen, At-Rest-Verschlüsselungsstrategien und umfassende Datenschutzkontrollen.

Der Schutz von Benutzerdaten steht an erster Stelle. SCRIPE wendet Defense-in-Depth-Strategien an und nutzt militärische Kryptographie sowie logische Barrieren, um sicherzustellen, dass ein unautorisierter Datenzugriff mathematisch unmöglich ist.

## End-to-End-Verschlüsselungsarchitektur

| Layer | Type | Implementation |
| --- | --- | --- |
| Transport | TLS 1.3 | All API requests encrypted in transit |
| At Rest | AES-256 | Database TDE (transparent data encryption) |
| Field Level | AES-256-CBC | Sensitive fields encrypted individually |
| ID Parameters | AES encryption | All entity IDs encrypted in URLs |
| Tokens | RS256 | JWT tokens with asymmetric signing |
| Passwords | Bcrypt | One-way hashing with configurable work factor |

## Strikte Datenprojektion

Stoppen Sie Over-Fetching. Unser dynamisches Projektions-Mapping stellt sicher, dass APIs nur die exakten Spalten abfragen und serialisieren, die vom Frontend angefordert werden, wodurch die versehentliche Preisgabe sensibler Backend-Felder wie Passwort-Hashes oder Gehaltsdaten verhindert wird.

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

## Undurchdringliche CSRF-Verteidigung

Stoppen Sie Cross-Origin-Bleeding sofort. Alle mutierbaren API-Endpunkte erfordern kryptographische Antiforgery-Tokens. Indem CSRF-Zusicherungen automatisch an die JWT des Benutzers und sichere SameSite-Cookies gebunden werden, eliminiert SCRIPE Cross-Site-Request-Forgery-Vektoren vollständig.

## Verhinderung von Replay-Angriffen

Durch die Durchsetzung einer strikten JWT-Nonce-Validierung, Token-Ablauf und kryptographisch signierter Zeitstempel weist unser API-Gateway abgefangene oder duplizierte Request-Payloads automatisch zurück.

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

## Opake ID-Generierung

Wir verwenden robuste, sequenzielle UUIDs (v7) und Hashids, um zu verhindern, dass leicht zu erratende sequenzielle Integer Geschäftsgeschwindigkeiten preisgeben. Objekt-IDs sind von Natur aus obskur und von der physischen Datenbankidentität entkoppelt.

| Aspect | Without ID Encryption | With ID Encryption |
| --- | --- | --- |
| URL example | /api/users/42 | /api/users/aGVsbG8gd29ybGQ= |
| Parameter tampering | Easy: change 42 to 43 | Impossible: encrypted |
| Data enumeration | Trivial: iterate 1, 2, 3... | Prevented: non-sequential |
| Information leakage | Reveals total record count | No count information |

---

## See Also

- [Zero-Trust-Sicherheitshaltung](../../commercial-docs/23-security)
- [Perimeter- & Infrastruktursicherheit](../../commercial-docs/23-security)


# Crypto Envelope

Manage AES-256-GCM + HKDF-SHA256 Magic Frame v2 keyrings: inspect status, rotate keys, run zero-downtime rewraps, verify payloads, and revoke compromised keys.

Deep architectural dive and developer guide for cryptoEnvelope, detailing operational workflows, parameters, and verification gates.

```mermaid
graph TD
    kek["Kek Node"]
    dek{{"Dek Node"}}
    data(["Data Node"])
    cipher(["Cipher Node"])
    kek -->|"Wrap Transition"| dek
    dek -->|"Encrypt Transition"| data
    data -->|"Persist Transition"| cipher
```

**Interactive CLI & Terminal Simulation**

#### Key Hierarchy

```bash
$ scripe crypto status
SCRIPE Engine: Executed successfully for [Status]. Generated artifacts verified with 0 warnings.
```

#### Rotate KEK

```bash
$ scripe crypto rotate --kek --dry-run
SCRIPE Engine: Executed successfully for [Rotate]. Generated artifacts verified with 0 warnings.
```

#### Rewrap DEKs

```bash
$ scripe crypto rewrap --all-tenants --batch 500
SCRIPE Engine: Executed successfully for [Rewrap]. Generated artifacts verified with 0 warnings.
```

#### Integrity Audit

```bash
$ scripe crypto verify --tamper-check
SCRIPE Engine: Executed successfully for [Verify]. Generated artifacts verified with 0 warnings.
```

## Crypto Envelope

### CryptoStatus Command

Executes platform operational workflow for CryptoStatus with type-safe parameters, verification gates, and dry-run preview support.

<!-- Syntax & Example -->
```bash
$ scripe crypto status [--tenant <id>] [--json]

# Real-world usage:
$ scripe crypto status
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --tenant <id> | guid | - | Inspect encryption keys associated with a specific tenant boundary |
| --json | boolean | false | Print key versions, creation timestamps, and rotation horizons as JSON |

### CryptoRotate Command

Executes platform operational workflow for CryptoRotate with type-safe parameters, verification gates, and dry-run preview support.

<!-- Syntax & Example -->
```bash
$ scripe crypto rotate [--kek] [--dek] [--tenant <id>] [--dry-run]

# Real-world usage:
$ scripe crypto rotate --kek
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --kek | boolean | false | Rotate Master Key Encryption Key (KEK) and archive preceding version |
| --dek | boolean | false | Generate fresh Data Encryption Keys (DEK) for active tenant scopes |
| --tenant <id> | guid | - | Scope rotation to a specific tenant workspace |
| --dry-run | boolean | false | Simulate key rotation without altering keystore records |

### CryptoRewrap Command

Executes platform operational workflow for CryptoRewrap with type-safe parameters, verification gates, and dry-run preview support.

<!-- Syntax & Example -->
```bash
$ scripe crypto rewrap [--all-tenants] [--batch <size>] [--concurrency <n>]

# Real-world usage:
$ scripe crypto rewrap --all-tenants --batch 500
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --all-tenants | boolean | true | Rewrap DEKs across all active tenant databases |
| --batch <size> | integer | 250 | Transaction chunk size for rewrapping ciphertext entries |
| --concurrency <n> | integer | 4 | Parallel worker thread count for high-volume keystores |

### CryptoVerify Command

Executes platform operational workflow for CryptoVerify with type-safe parameters, verification gates, and dry-run preview support.

<!-- Syntax & Example -->
```bash
$ scripe crypto verify [--tamper-check] [--tenant <id>]

# Real-world usage:
$ scripe crypto verify --tamper-check
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --tamper-check | boolean | true | Validate HMAC signatures and cryptographic integrity of stored envelopes |
| --tenant <id> | guid | - | Scope cryptographic audit to single tenant record store |

### CryptoRevoke Command

Executes platform operational workflow for CryptoRevoke with type-safe parameters, verification gates, and dry-run preview support.

<!-- Syntax & Example -->
```bash
$ scripe crypto revoke <keyId> --reason <reason> [--confirm]

# Real-world usage:
$ scripe crypto revoke key-7f91a --reason "Key compromised" --confirm
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <keyId> | string (required) | - | Cryptographic key identifier targeted for permanent de-activation |
| --reason <reason> | string (required) | - | Audit justification record logged into platform audit ledger |
| --confirm | boolean | false | Bypass interactive terminal confirmation safeguards |

### CryptoAll Command

Executes platform operational workflow for CryptoAll with type-safe parameters, verification gates, and dry-run preview support.

<!-- Syntax & Example -->
```bash
$ scripe crypto all [--report-file <path>]

# Real-world usage:
$ scripe crypto all --report-file ./audit/crypto-report.json
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --report-file <path> | string (filepath) | - | Export full cryptographic posture assessment to file |

> [!NOTE]
> **Crypto Envelope**
> 
> Manage AES-256-GCM + HKDF-SHA256 Magic Frame v2 keyrings: inspect status, rotate keys, run zero-downtime rewraps, verify payloads, and revoke compromised keys.

---

## See Also

- [Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)


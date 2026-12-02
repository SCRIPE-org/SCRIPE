# Crypto Envelope Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für cryptoEnvelope im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für cryptoEnvelope mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

```mermaid
graph TD
    kek["Kek-Knoten"]
    dek{{"Dek-Knoten"}}
    data(["Data-Knoten"])
    cipher(["Cipher-Knoten"])
    kek -->|"Wrap-Übergang"| dek
    dek -->|"Encrypt-Übergang"| data
    data -->|"Persist-Übergang"| cipher
```

**Interaktive CLI- & Terminal-Simulation**

#### Key Hierarchy

```bash
$ scripe crypto status
SCRIPE Engine: Erfolgreich ausgeführt für [Status]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Rotate KEK

```bash
$ scripe crypto rotate --kek --dry-run
SCRIPE Engine: Erfolgreich ausgeführt für [Rotate]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Rewrap DEKs

```bash
$ scripe crypto rewrap --all-tenants --batch 500
SCRIPE Engine: Erfolgreich ausgeführt für [Rewrap]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Integrity Audit

```bash
$ scripe crypto verify --tamper-check
SCRIPE Engine: Erfolgreich ausgeführt für [Verify]. Generierte Artefakte ohne Warnungen verifiziert.
```

## Crypto Envelope Dokumentation

### CryptoStatus-Befehl

Führt den Enterprise-Befehl CryptoStatus mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### CryptoRotate-Befehl

Führt den Enterprise-Befehl CryptoRotate mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### CryptoRewrap-Befehl

Führt den Enterprise-Befehl CryptoRewrap mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### CryptoVerify-Befehl

Führt den Enterprise-Befehl CryptoVerify mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### CryptoRevoke-Befehl

Führt den Enterprise-Befehl CryptoRevoke mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### CryptoAll-Befehl

Führt den Enterprise-Befehl CryptoAll mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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
> **Crypto Envelope Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für cryptoEnvelope im SCRIPE-Ökosystem.

---

## See Also

- [Scaff Module Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)


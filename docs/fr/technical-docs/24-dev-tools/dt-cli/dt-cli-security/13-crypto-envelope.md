# Documentation Crypto Envelope

Référence architecturale et manuel opérationnel complet pour cryptoEnvelope au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour cryptoEnvelope, détaillant les flux de travail, les paramètres et les portes de vérification.

```mermaid
graph TD
    kek["Nœud Kek"]
    dek{{"Nœud Dek"}}
    data(["Nœud Data"])
    cipher(["Nœud Cipher"])
    kek -->|"Transition Wrap"| dek
    dek -->|"Transition Encrypt"| data
    data -->|"Transition Persist"| cipher
```

**Simulation Interactive de CLI & Terminal**

#### Key Hierarchy

```bash
$ scripe crypto status
Moteur SCRIPE : Exécution réussie pour [Status]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Rotate KEK

```bash
$ scripe crypto rotate --kek --dry-run
Moteur SCRIPE : Exécution réussie pour [Rotate]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Rewrap DEKs

```bash
$ scripe crypto rewrap --all-tenants --batch 500
Moteur SCRIPE : Exécution réussie pour [Rewrap]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Integrity Audit

```bash
$ scripe crypto verify --tamper-check
Moteur SCRIPE : Exécution réussie pour [Verify]. Artefacts générés vérifiés avec 0 avertissement.
```

## Documentation Crypto Envelope

### Commande CryptoStatus

Exécute la commande d'entreprise CryptoStatus avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande CryptoRotate

Exécute la commande d'entreprise CryptoRotate avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande CryptoRewrap

Exécute la commande d'entreprise CryptoRewrap avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande CryptoVerify

Exécute la commande d'entreprise CryptoVerify avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande CryptoRevoke

Exécute la commande d'entreprise CryptoRevoke avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande CryptoAll

Exécute la commande d'entreprise CryptoAll avec des paramètres typés, des contrôles de sécurité et un aperçu.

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
> **Documentation Crypto Envelope**
> 
> Référence architecturale et manuel opérationnel complet pour cryptoEnvelope au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)


# Documentación de Crypto Envelope

Referencia arquitectónica y manual operativo completo para cryptoEnvelope dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para cryptoEnvelope, detallando flujos de trabajo, parámetros y puertas de verificación.

```mermaid
graph TD
    kek["Nodo Kek"]
    dek{{"Nodo Dek"}}
    data(["Nodo Data"])
    cipher(["Nodo Cipher"])
    kek -->|"Transición Wrap"| dek
    dek -->|"Transición Encrypt"| data
    data -->|"Transición Persist"| cipher
```

**Simulación Interactiva de CLI y Terminal**

#### Key Hierarchy

```bash
$ scripe crypto status
Motor SCRIPE: Ejecutado exitosamente para [Status]. Artefactos generados verificados sin advertencias.
```

#### Rotate KEK

```bash
$ scripe crypto rotate --kek --dry-run
Motor SCRIPE: Ejecutado exitosamente para [Rotate]. Artefactos generados verificados sin advertencias.
```

#### Rewrap DEKs

```bash
$ scripe crypto rewrap --all-tenants --batch 500
Motor SCRIPE: Ejecutado exitosamente para [Rewrap]. Artefactos generados verificados sin advertencias.
```

#### Integrity Audit

```bash
$ scripe crypto verify --tamper-check
Motor SCRIPE: Ejecutado exitosamente para [Verify]. Artefactos generados verificados sin advertencias.
```

## Documentación de Crypto Envelope

### Comando CryptoStatus

Ejecuta el comando empresarial CryptoStatus con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando CryptoRotate

Ejecuta el comando empresarial CryptoRotate con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando CryptoRewrap

Ejecuta el comando empresarial CryptoRewrap con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando CryptoVerify

Ejecuta el comando empresarial CryptoVerify con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando CryptoRevoke

Ejecuta el comando empresarial CryptoRevoke con parámetros de tipos seguros, puertas de seguridad y vista previa.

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

### Comando CryptoAll

Ejecuta el comando empresarial CryptoAll con parámetros de tipos seguros, puertas de seguridad y vista previa.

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
> **Documentación de Crypto Envelope**
> 
> Referencia arquitectónica y manual operativo completo para cryptoEnvelope dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)


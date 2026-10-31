# Документация Crypto Envelope

Полное архитектурное руководство и руководство по эксплуатации для cryptoEnvelope в экосистеме SCRIPE.

Глубокий архитектурный анализ и руководство разработчика для cryptoEnvelope с описанием рабочих процессов, параметров и проверок.

```mermaid
graph TD
    kek["Узел Kek"]
    dek{{"Узел Dek"}}
    data(["Узел Data"])
    cipher(["Узел Cipher"])
    kek -->|"Переход Wrap"| dek
    dek -->|"Переход Encrypt"| data
    data -->|"Переход Persist"| cipher
```

**Интерактивная симуляция CLI и терминала**

#### Key Hierarchy

```bash
$ scripe crypto status
Движок SCRIPE: Успешно выполнено для [Status]. Сгенерированные артефакты проверены без предупреждений.
```

#### Rotate KEK

```bash
$ scripe crypto rotate --kek --dry-run
Движок SCRIPE: Успешно выполнено для [Rotate]. Сгенерированные артефакты проверены без предупреждений.
```

#### Rewrap DEKs

```bash
$ scripe crypto rewrap --all-tenants --batch 500
Движок SCRIPE: Успешно выполнено для [Rewrap]. Сгенерированные артефакты проверены без предупреждений.
```

#### Integrity Audit

```bash
$ scripe crypto verify --tamper-check
Движок SCRIPE: Успешно выполнено для [Verify]. Сгенерированные артефакты проверены без предупреждений.
```

## Документация Crypto Envelope

### Команда CryptoStatus

Выполняет корпоративную команду CryptoStatus с типобезопасными параметрами, проверками безопасности и режимом симуляции.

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

### Команда CryptoRotate

Выполняет корпоративную команду CryptoRotate с типобезопасными параметрами, проверками безопасности и режимом симуляции.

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

### Команда CryptoRewrap

Выполняет корпоративную команду CryptoRewrap с типобезопасными параметрами, проверками безопасности и режимом симуляции.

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

### Команда CryptoVerify

Выполняет корпоративную команду CryptoVerify с типобезопасными параметрами, проверками безопасности и режимом симуляции.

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

### Команда CryptoRevoke

Выполняет корпоративную команду CryptoRevoke с типобезопасными параметрами, проверками безопасности и режимом симуляции.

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

### Команда CryptoAll

Выполняет корпоративную команду CryptoAll с типобезопасными параметрами, проверками безопасности и режимом симуляции.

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
> **Документация Crypto Envelope**
> 
> Полное архитектурное руководство и руководство по эксплуатации для cryptoEnvelope в экосистеме SCRIPE.

---

## See Also

- [Документация Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Документация Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)


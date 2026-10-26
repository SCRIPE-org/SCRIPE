# Crypto Envelope 架构指南

SCRIPE 平台生态中关于 cryptoEnvelope 的完整架构规格、参数参考与运维实战指南。

深入解析 cryptoEnvelope 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

```mermaid
graph TD
    kek["Kek 节点"]
    dek{{"Dek 节点"}}
    data(["Data 节点"])
    cipher(["Cipher 节点"])
    kek -->|"Wrap 流转"| dek
    dek -->|"Encrypt 流转"| data
    data -->|"Persist 流转"| cipher
```

**交互式命令行与终端模拟器**

#### Key Hierarchy

```bash
$ scripe crypto status
SCRIPE 引擎：[Status] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Rotate KEK

```bash
$ scripe crypto rotate --kek --dry-run
SCRIPE 引擎：[Rotate] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Rewrap DEKs

```bash
$ scripe crypto rewrap --all-tenants --batch 500
SCRIPE 引擎：[Rewrap] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Integrity Audit

```bash
$ scripe crypto verify --tamper-check
SCRIPE 引擎：[Verify] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

## Crypto Envelope 架构指南

### CryptoStatus 指令

执行企业级指令 CryptoStatus，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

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

### CryptoRotate 指令

执行企业级指令 CryptoRotate，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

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

### CryptoRewrap 指令

执行企业级指令 CryptoRewrap，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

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

### CryptoVerify 指令

执行企业级指令 CryptoVerify，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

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

### CryptoRevoke 指令

执行企业级指令 CryptoRevoke，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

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

### CryptoAll 指令

执行企业级指令 CryptoAll，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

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
> **Crypto Envelope 架构指南**
> 
> SCRIPE 平台生态中关于 cryptoEnvelope 的完整架构规格、参数参考与运维实战指南。

---

## See Also

- [Scaff Module 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)


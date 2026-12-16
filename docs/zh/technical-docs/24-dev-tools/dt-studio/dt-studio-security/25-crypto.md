# 密码学控制台

实时密钥环状态、Magic Frame v2、密钥轮换与零停机重加密任务监控 (/crypto)。

密码学页面 (/crypto) 展示平台密钥环 (`AES-256-GCM + HKDF-SHA256`)、当前激活密钥版本及零停机数据库重包装控制。

```mermaid
graph LR
    keyring(["平台密钥环"])
    rotate{{"密钥轮换"}}
    rewrap(["批量重包装"])
    verify(["标签校验"])
    keyring -->|"轮换"| rotate
    rotate -->|"重加密"| rewrap
    rewrap -->|"校验"| verify
```

## 页面组件

| 组件 | 功能 |
| --- | --- |
| 指标卡片 | 展示当前密钥 ID、`Magic Frame v2` 格式、加密记录数与数据库提供程序。 |
| KeyringTable | 列出所有密钥版本、状态、算法、UTC 创建时间及脱敏指纹。 |
| 轮换平台密钥 | 执行 `scripe crypto rotate --platform` 并刷新状态。 |
| RewrapJobMonitor | 执行 `scripe crypto rewrap --batch 500` 进行零停机密文迁移。 |

<!-- Equivalent CLI & Engine Endpoints -->
```bash
# Engine status endpoint:
GET /api/crypto/status

# Equivalent CLI lifecycle:
$ scripe crypto status --json
$ scripe crypto rotate --platform
$ scripe crypto rewrap --batch 500
$ scripe crypto verify
```

> [!NOTE]
> **零明文暴露**
> 
> API 响应中的密钥材料始终脱敏 (`materialMasked`)，明文密钥绝不会出现在界面中。

---

## See Also

- [Enterprise Crypto 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-security)
- [Crypto Envelope 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-security)
- [Overview 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)


# 数据保护与隐私

密码学防护、静态数据加密策略和全面的隐私控制。

保护用户数据是重中之重。SCRIPE 采用纵深防御策略，利用军用级加密和逻辑屏障，确保在数学上不可能发生未经授权的数据访问。

## 端到端加密架构

| Layer | Type | Implementation |
| --- | --- | --- |
| Transport | TLS 1.3 | All API requests encrypted in transit |
| At Rest | AES-256 | Database TDE (transparent data encryption) |
| Field Level | AES-256-CBC | Sensitive fields encrypted individually |
| ID Parameters | AES encryption | All entity IDs encrypted in URLs |
| Tokens | RS256 | JWT tokens with asymmetric signing |
| Passwords | Bcrypt | One-way hashing with configurable work factor |

## 严格的数据投影

停止过度获取 (over-fetching)。我们的动态投影映射确保 API 仅查询和序列化前端精确请求的列，从而防止密码哈希或薪资数据等敏感后端字段被意外暴露。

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

## 坚不可摧的 CSRF 防御

从根本上阻断跨站攻击。所有可变更的 API 端点都需要加密的防伪令牌。通过将 CSRF 断言自动绑定到用户的 JWT 和安全的 SameSite cookie 上，SCRIPE 彻底消除了跨站请求伪造攻击向量。

## 防止重放攻击 (Replay Attack)

通过强制执行严格的 JWT nonce 验证、令牌过期和加密签名的时间戳，我们的 API 网关会自动拒绝被拦截或重复的请求有效载荷。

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

## 不透明 ID 生成

我们使用强大的、顺序的 UUID (v7) 和 Hashids，以防止容易猜到的顺序整数暴露业务增长速度。对象 ID 天生就是模糊的，并且与物理数据库身份解耦。

| Aspect | Without ID Encryption | With ID Encryption |
| --- | --- | --- |
| URL example | /api/users/42 | /api/users/aGVsbG8gd29ybGQ= |
| Parameter tampering | Easy: change 42 to 43 | Impossible: encrypted |
| Data enumeration | Trivial: iterate 1, 2, 3... | Prevented: non-sequential |
| Information leakage | Reveals total record count | No count information |

---

## See Also

- [零信任安全态势](../../commercial-docs/13-security)
- [边界与基础设施安全](../../commercial-docs/13-security)


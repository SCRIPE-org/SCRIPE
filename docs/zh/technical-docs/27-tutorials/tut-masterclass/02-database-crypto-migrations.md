# 大师进阶：多数据库迁移与信封加密实战

架构指南：跨 PostgreSQL、SQL Server 及 Oracle 的多数据库迁移管理与字段级信封加密最佳实践。

企业级体育平台对支付凭证及运动员个人遥测数据要求军工级加密防护。本教程将带您掌握 SCRIPE 的多数据库架构并落地无停机信封加密。

**大师进阶：多数据库迁移与信封加密实战**

#### Execute Primary Step

```bash
$ scripe crypto rotate-key
架构指南：跨 PostgreSQL、SQL Server 及 Oracle 的多数据库迁移管理与字段级信封加密最佳实践。
```

#### Run Quality Gate

```bash
$ scripe check --quick
架构指南：跨 PostgreSQL、SQL Server 及 Oracle 的多数据库迁移管理与字段级信封加密最佳实践。
```

## 大师进阶：多数据库迁移与信封加密实战

### Step 1: 大师进阶：多数据库迁移与信封加密实战

架构指南：跨 PostgreSQL、SQL Server 及 Oracle 的多数据库迁移管理与字段级信封加密最佳实践。

<!-- Step 1: Domain Entity Encryption -->
```csharp
public class PaymentCard : AuditableEntity
{
    [EncryptedField]
    public string CardNumber { get; set; } = string.Empty;
    [EncryptedField]
    public string CVV { get; set; } = string.Empty;
}
```

### Step 2: 大师进阶：多数据库迁移与信封加密实战

架构指南：跨 PostgreSQL、SQL Server 及 Oracle 的多数据库迁移管理与字段级信封加密最佳实践。

<!-- Step 2: Provider Migrations -->
```bash
scripe db add-migration AddEncryptedPaymentCard -m Billing -p PostgreSql
scripe db add-migration AddEncryptedPaymentCard -m Billing -p SqlServer
```

### Step 3: 大师进阶：多数据库迁移与信封加密实战

架构指南：跨 PostgreSQL、SQL Server 及 Oracle 的多数据库迁移管理与字段级信封加密最佳实践。

<!-- Step 3: Keyring Rotation -->
```bash
scripe crypto rotate-key
scripe crypto re-encrypt --all
```

> [!NOTE]
> **大师进阶：多数据库迁移与信封加密实战**
> 
> 架构指南：跨 PostgreSQL、SQL Server 及 Oracle 的多数据库迁移管理与字段级信封加密最佳实践。

---

## See Also

- [大师进阶：端到端模块生成全流程](../../technical-docs/27-tutorials/tut-masterclass)
- [大师进阶：多数据库迁移与信封加密实战](../../technical-docs/27-tutorials/tut-masterclass)
- [大师进阶：Studio 画布上的可视化关系建模](../../technical-docs/27-tutorials/tut-masterclass)


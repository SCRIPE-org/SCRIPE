# Master Class: Multi-DB Migrations & Envelope Encryption

Architectural guide: Managing multi-database migrations across PostgreSQL, SQL Server, and Oracle with field-level envelope encryption.

Enterprise sports platforms require military-grade cryptographic protection for payment credentials and personal athlete telemetry. In this tutorial, you will master SCRIPE's multi-database provider architecture and implement field-level envelope encryption (DEK/KEK) with zero-downtime keyring rotation.

**Master Class: Multi-DB Migrations & Envelope Encryption**

#### Execute Primary Step

```bash
$ scripe crypto rotate-key
Architectural guide: Managing multi-database migrations across PostgreSQL, SQL Server, and Oracle with field-level envelope encryption.
```

#### Run Quality Gate

```bash
$ scripe check --quick
Architectural guide: Managing multi-database migrations across PostgreSQL, SQL Server, and Oracle with field-level envelope encryption.
```

## Master Class: Multi-DB Migrations & Envelope Encryption

### Step 1: Master Class: Multi-DB Migrations & Envelope Encryption

Architectural guide: Managing multi-database migrations across PostgreSQL, SQL Server, and Oracle with field-level envelope encryption.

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

### Step 2: Master Class: Multi-DB Migrations & Envelope Encryption

Architectural guide: Managing multi-database migrations across PostgreSQL, SQL Server, and Oracle with field-level envelope encryption.

<!-- Step 2: Provider Migrations -->
```bash
scripe db add-migration AddEncryptedPaymentCard -m Billing -p PostgreSql
scripe db add-migration AddEncryptedPaymentCard -m Billing -p SqlServer
```

### Step 3: Master Class: Multi-DB Migrations & Envelope Encryption

Architectural guide: Managing multi-database migrations across PostgreSQL, SQL Server, and Oracle with field-level envelope encryption.

<!-- Step 3: Keyring Rotation -->
```bash
scripe crypto rotate-key
scripe crypto re-encrypt --all
```

> [!NOTE]
> **Master Class: Multi-DB Migrations & Envelope Encryption**
> 
> Architectural guide: Managing multi-database migrations across PostgreSQL, SQL Server, and Oracle with field-level envelope encryption.

---

## See Also

- [Master Class: End-to-End Module Generation](../../technical-docs/27-tutorials/tut-masterclass)
- [Master Class: Multi-DB Migrations & Envelope Encryption](../../technical-docs/27-tutorials/tut-masterclass)
- [Master Class: Visual Relational Modeling on Studio Canvas](../../technical-docs/27-tutorials/tut-masterclass)


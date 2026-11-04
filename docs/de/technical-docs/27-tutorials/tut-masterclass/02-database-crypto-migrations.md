# Meisterklasse: Multi-DB-Migrationen & Umschlagverschlüsselung

Architekturleitfaden: Verwaltung von Multi-Datenbank-Migrationen über PostgreSQL, SQL Server und Oracle mit Umschlagverschlüsselung auf Feldebene.

Unternehmenssportplattformen erfordern militärischen kryptografischen Schutz für Zahlungsdaten. In diesem Tutorial meistern Sie die Multi-Datenbank-Architektur von SCRIPE.

**Meisterklasse: Multi-DB-Migrationen & Umschlagverschlüsselung**

#### Execute Primary Step

```bash
$ scripe crypto rotate-key
Architekturleitfaden: Verwaltung von Multi-Datenbank-Migrationen über PostgreSQL, SQL Server und Oracle mit Umschlagverschlüsselung auf Feldebene.
```

#### Run Quality Gate

```bash
$ scripe check --quick
Architekturleitfaden: Verwaltung von Multi-Datenbank-Migrationen über PostgreSQL, SQL Server und Oracle mit Umschlagverschlüsselung auf Feldebene.
```

## Meisterklasse: Multi-DB-Migrationen & Umschlagverschlüsselung

### Step 1: Meisterklasse: Multi-DB-Migrationen & Umschlagverschlüsselung

Architekturleitfaden: Verwaltung von Multi-Datenbank-Migrationen über PostgreSQL, SQL Server und Oracle mit Umschlagverschlüsselung auf Feldebene.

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

### Step 2: Meisterklasse: Multi-DB-Migrationen & Umschlagverschlüsselung

Architekturleitfaden: Verwaltung von Multi-Datenbank-Migrationen über PostgreSQL, SQL Server und Oracle mit Umschlagverschlüsselung auf Feldebene.

<!-- Step 2: Provider Migrations -->
```bash
scripe db add-migration AddEncryptedPaymentCard -m Billing -p PostgreSql
scripe db add-migration AddEncryptedPaymentCard -m Billing -p SqlServer
```

### Step 3: Meisterklasse: Multi-DB-Migrationen & Umschlagverschlüsselung

Architekturleitfaden: Verwaltung von Multi-Datenbank-Migrationen über PostgreSQL, SQL Server und Oracle mit Umschlagverschlüsselung auf Feldebene.

<!-- Step 3: Keyring Rotation -->
```bash
scripe crypto rotate-key
scripe crypto re-encrypt --all
```

> [!NOTE]
> **Meisterklasse: Multi-DB-Migrationen & Umschlagverschlüsselung**
> 
> Architekturleitfaden: Verwaltung von Multi-Datenbank-Migrationen über PostgreSQL, SQL Server und Oracle mit Umschlagverschlüsselung auf Feldebene.

---

## See Also

- [Meisterklasse: End-to-End Modul-Generierung](../../technical-docs/27-tutorials/tut-masterclass)
- [Meisterklasse: Multi-DB-Migrationen & Umschlagverschlüsselung](../../technical-docs/27-tutorials/tut-masterclass)
- [Meisterklasse: Visuelle relationale Modellierung auf dem Studio-Canvas](../../technical-docs/27-tutorials/tut-masterclass)


# Master Class : Migrations Multi-BD et Chiffrement d'Enveloppe

Guide architectural : gestion des migrations multi-bases de données sur PostgreSQL, SQL Server et Oracle avec chiffrement d'enveloppe au niveau du champ.

Les plateformes sportives d'entreprise nécessitent une protection cryptographique militaire pour les identifiants de paiement. Maîtrisez l'architecture multi-base de données de SCRIPE.

**Master Class : Migrations Multi-BD et Chiffrement d'Enveloppe**

#### Execute Primary Step

```bash
$ scripe crypto rotate-key
Guide architectural : gestion des migrations multi-bases de données sur PostgreSQL, SQL Server et Oracle avec chiffrement d'enveloppe au niveau du champ.
```

#### Run Quality Gate

```bash
$ scripe check --quick
Guide architectural : gestion des migrations multi-bases de données sur PostgreSQL, SQL Server et Oracle avec chiffrement d'enveloppe au niveau du champ.
```

## Master Class : Migrations Multi-BD et Chiffrement d'Enveloppe

### Step 1: Master Class : Migrations Multi-BD et Chiffrement d'Enveloppe

Guide architectural : gestion des migrations multi-bases de données sur PostgreSQL, SQL Server et Oracle avec chiffrement d'enveloppe au niveau du champ.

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

### Step 2: Master Class : Migrations Multi-BD et Chiffrement d'Enveloppe

Guide architectural : gestion des migrations multi-bases de données sur PostgreSQL, SQL Server et Oracle avec chiffrement d'enveloppe au niveau du champ.

<!-- Step 2: Provider Migrations -->
```bash
scripe db add-migration AddEncryptedPaymentCard -m Billing -p PostgreSql
scripe db add-migration AddEncryptedPaymentCard -m Billing -p SqlServer
```

### Step 3: Master Class : Migrations Multi-BD et Chiffrement d'Enveloppe

Guide architectural : gestion des migrations multi-bases de données sur PostgreSQL, SQL Server et Oracle avec chiffrement d'enveloppe au niveau du champ.

<!-- Step 3: Keyring Rotation -->
```bash
scripe crypto rotate-key
scripe crypto re-encrypt --all
```

> [!NOTE]
> **Master Class : Migrations Multi-BD et Chiffrement d'Enveloppe**
> 
> Guide architectural : gestion des migrations multi-bases de données sur PostgreSQL, SQL Server et Oracle avec chiffrement d'enveloppe au niveau du champ.

---

## See Also

- [Master Class : Génération de Modules de Bout en Bout](../../technical-docs/27-tutorials/tut-masterclass)
- [Master Class : Migrations Multi-BD et Chiffrement d'Enveloppe](../../technical-docs/27-tutorials/tut-masterclass)
- [Master Class : Modélisation Relationnelle Visuelle sur le Canevas Studio](../../technical-docs/27-tutorials/tut-masterclass)


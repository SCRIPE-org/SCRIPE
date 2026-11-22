# Clase Maestra: Migraciones Multi-BD y Cifrado de Sobre

Guía arquitectónica: Gestión de migraciones multi-base de datos en PostgreSQL, SQL Server y Oracle con cifrado de sobre a nivel de campo.

Las plataformas deportivas empresariales requieren protección criptográfica militar para credenciales de pago. En este tutorial, dominará la arquitectura multi-base de datos de SCRIPE.

**Clase Maestra: Migraciones Multi-BD y Cifrado de Sobre**

#### Execute Primary Step

```bash
$ scripe crypto rotate-key
Guía arquitectónica: Gestión de migraciones multi-base de datos en PostgreSQL, SQL Server y Oracle con cifrado de sobre a nivel de campo.
```

#### Run Quality Gate

```bash
$ scripe check --quick
Guía arquitectónica: Gestión de migraciones multi-base de datos en PostgreSQL, SQL Server y Oracle con cifrado de sobre a nivel de campo.
```

## Clase Maestra: Migraciones Multi-BD y Cifrado de Sobre

### Step 1: Clase Maestra: Migraciones Multi-BD y Cifrado de Sobre

Guía arquitectónica: Gestión de migraciones multi-base de datos en PostgreSQL, SQL Server y Oracle con cifrado de sobre a nivel de campo.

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

### Step 2: Clase Maestra: Migraciones Multi-BD y Cifrado de Sobre

Guía arquitectónica: Gestión de migraciones multi-base de datos en PostgreSQL, SQL Server y Oracle con cifrado de sobre a nivel de campo.

<!-- Step 2: Provider Migrations -->
```bash
scripe db add-migration AddEncryptedPaymentCard -m Billing -p PostgreSql
scripe db add-migration AddEncryptedPaymentCard -m Billing -p SqlServer
```

### Step 3: Clase Maestra: Migraciones Multi-BD y Cifrado de Sobre

Guía arquitectónica: Gestión de migraciones multi-base de datos en PostgreSQL, SQL Server y Oracle con cifrado de sobre a nivel de campo.

<!-- Step 3: Keyring Rotation -->
```bash
scripe crypto rotate-key
scripe crypto re-encrypt --all
```

> [!NOTE]
> **Clase Maestra: Migraciones Multi-BD y Cifrado de Sobre**
> 
> Guía arquitectónica: Gestión de migraciones multi-base de datos en PostgreSQL, SQL Server y Oracle con cifrado de sobre a nivel de campo.

---

## See Also

- [Clase Maestra: Generación de Módulos de Extremo a Extremo](../../technical-docs/27-tutorials/tut-masterclass)
- [Clase Maestra: Migraciones Multi-BD y Cifrado de Sobre](../../technical-docs/27-tutorials/tut-masterclass)
- [Clase Maestra: Modelado Relacional Visual en el Lienzo de Studio](../../technical-docs/27-tutorials/tut-masterclass)


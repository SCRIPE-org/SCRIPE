# Мастер-класс: Мульти-БД миграции и конвертное шифрование

Архитектурное руководство: управление мульти-БД миграциями в PostgreSQL, SQL Server и Oracle с конвертным шифрованием полей.

Корпоративные спортивные платформы требуют защиты военного уровня для платежных данных. В этом руководстве вы освоите мульти-БД архитектуру SCRIPE.

**Мастер-класс: Мульти-БД миграции и конвертное шифрование**

#### Execute Primary Step

```bash
$ scripe crypto rotate-key
Архитектурное руководство: управление мульти-БД миграциями в PostgreSQL, SQL Server и Oracle с конвертным шифрованием полей.
```

#### Run Quality Gate

```bash
$ scripe check --quick
Архитектурное руководство: управление мульти-БД миграциями в PostgreSQL, SQL Server и Oracle с конвертным шифрованием полей.
```

## Мастер-класс: Мульти-БД миграции и конвертное шифрование

### Step 1: Мастер-класс: Мульти-БД миграции и конвертное шифрование

Архитектурное руководство: управление мульти-БД миграциями в PostgreSQL, SQL Server и Oracle с конвертным шифрованием полей.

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

### Step 2: Мастер-класс: Мульти-БД миграции и конвертное шифрование

Архитектурное руководство: управление мульти-БД миграциями в PostgreSQL, SQL Server и Oracle с конвертным шифрованием полей.

<!-- Step 2: Provider Migrations -->
```bash
scripe db add-migration AddEncryptedPaymentCard -m Billing -p PostgreSql
scripe db add-migration AddEncryptedPaymentCard -m Billing -p SqlServer
```

### Step 3: Мастер-класс: Мульти-БД миграции и конвертное шифрование

Архитектурное руководство: управление мульти-БД миграциями в PostgreSQL, SQL Server и Oracle с конвертным шифрованием полей.

<!-- Step 3: Keyring Rotation -->
```bash
scripe crypto rotate-key
scripe crypto re-encrypt --all
```

> [!NOTE]
> **Мастер-класс: Мульти-БД миграции и конвертное шифрование**
> 
> Архитектурное руководство: управление мульти-БД миграциями в PostgreSQL, SQL Server и Oracle с конвертным шифрованием полей.

---

## See Also

- [Мастер-класс: Сквозная генерация модулей](../../technical-docs/27-tutorials/tut-masterclass)
- [Мастер-класс: Мульти-БД миграции и конвертное шифрование](../../technical-docs/27-tutorials/tut-masterclass)
- [Мастер-класс: Визуальное реляционное моделирование на холсте Studio](../../technical-docs/27-tutorials/tut-masterclass)


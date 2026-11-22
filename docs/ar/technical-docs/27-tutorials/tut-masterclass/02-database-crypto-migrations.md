# دورة متقدمة: ترحيلات قواعد البيانات المتعددة وتشفير المظروف

دليل معماري: إدارة ترحيلات قواعد البيانات المتعددة عبر PostgreSQL وSQL Server وOracle مع تشفير المظروف على مستوى الحقول.

تتطلب منصات الرياضة للمؤسسات حماية تشفيرية عسكرية لبيانات الدفع وقياسات الرياضيين الشخصية. في هذا الدرس، ستتقن بنية موفري قواعد البيانات المتعددة في SCRIPE وتنفذ تشفير المظروف على مستوى الحقول مع تدوير المفاتيح بدون توقف.

**دورة متقدمة: ترحيلات قواعد البيانات المتعددة وتشفير المظروف**

#### Execute Primary Step

```bash
$ scripe crypto rotate-key
دليل معماري: إدارة ترحيلات قواعد البيانات المتعددة عبر PostgreSQL وSQL Server وOracle مع تشفير المظروف على مستوى الحقول.
```

#### Run Quality Gate

```bash
$ scripe check --quick
دليل معماري: إدارة ترحيلات قواعد البيانات المتعددة عبر PostgreSQL وSQL Server وOracle مع تشفير المظروف على مستوى الحقول.
```

## دورة متقدمة: ترحيلات قواعد البيانات المتعددة وتشفير المظروف

### Step 1: دورة متقدمة: ترحيلات قواعد البيانات المتعددة وتشفير المظروف

دليل معماري: إدارة ترحيلات قواعد البيانات المتعددة عبر PostgreSQL وSQL Server وOracle مع تشفير المظروف على مستوى الحقول.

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

### Step 2: دورة متقدمة: ترحيلات قواعد البيانات المتعددة وتشفير المظروف

دليل معماري: إدارة ترحيلات قواعد البيانات المتعددة عبر PostgreSQL وSQL Server وOracle مع تشفير المظروف على مستوى الحقول.

<!-- Step 2: Provider Migrations -->
```bash
scripe db add-migration AddEncryptedPaymentCard -m Billing -p PostgreSql
scripe db add-migration AddEncryptedPaymentCard -m Billing -p SqlServer
```

### Step 3: دورة متقدمة: ترحيلات قواعد البيانات المتعددة وتشفير المظروف

دليل معماري: إدارة ترحيلات قواعد البيانات المتعددة عبر PostgreSQL وSQL Server وOracle مع تشفير المظروف على مستوى الحقول.

<!-- Step 3: Keyring Rotation -->
```bash
scripe crypto rotate-key
scripe crypto re-encrypt --all
```

> [!NOTE]
> **دورة متقدمة: ترحيلات قواعد البيانات المتعددة وتشفير المظروف**
> 
> دليل معماري: إدارة ترحيلات قواعد البيانات المتعددة عبر PostgreSQL وSQL Server وOracle مع تشفير المظروف على مستوى الحقول.

---

## See Also

- [دورة متقدمة: إنشاء وحدة متكاملة من البداية للنهاية](../../technical-docs/27-tutorials/tut-masterclass)
- [دورة متقدمة: ترحيلات قواعد البيانات المتعددة وتشفير المظروف](../../technical-docs/27-tutorials/tut-masterclass)
- [دورة متقدمة: النمذجة العلائقية المرئية على لوحة الاستوديو](../../technical-docs/27-tutorials/tut-masterclass)


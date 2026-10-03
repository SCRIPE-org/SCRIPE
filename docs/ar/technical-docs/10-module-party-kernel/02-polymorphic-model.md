# نموذج الطرف متعدد الأشكال وإدارة الاتصال

هوية طرف موحدة للأفراد والشركات والجهات الخارجية مع إدارة متعددة القنوات لنقاط الاتصال.

توفر نواة الأطراف هوية مركزية موحدة للأشخاص والمنظمات عبر دورة حياة النظام.

> [!NOTE]
> **الفصل بين الهوية والأدوار**
> 
> يمكن لكيان طرف واحد أن يحمل في الوقت ذاته أدواراً كعميل ومدرب ومورد شركات.

## بنية الفرد مقابل المنظمة

فئة أساسية متعددة الأشكال تفصل البيانات الديموغرافية الفردية عن الهياكل المؤسسية المسجلة.

<!-- src/Modules/PartyKernel/PartyKernel.Domain/Entities/Party.cs -->
```csharp
public abstract class Party : TenantAggregateRoot
{
    public PartyType Type { get; protected set; }
    public string DisplayName { get; protected set; } = string.Empty;
    public List<ContactPoint> ContactPoints { get; } = new();
    public List<PartyRole> Roles { get; } = new();

    public void AddContactPoint(ContactPointType type, string value, bool isPrimary = false)
    {
        if (isPrimary) ContactPoints.ForEach(cp => cp.ClearPrimary());
        ContactPoints.Add(new ContactPoint(Id, type, value, isPrimary));
    }
}

public sealed class PartyPerson : Party
{
    public string FirstName { get; private set; } = string.Empty;
    public string LastName { get; private set; } = string.Empty;
    public DateOnly? BirthDate { get; private set; }
}

public sealed class PartyOrganization : Party
{
    public string LegalName { get; private set; } = string.Empty;
    public string TaxRegistrationNumber { get; private set; } = string.Empty;
}
```

## إدارة نقاط الاتصال متعددة القنوات

بيانات اتصال عبر قنوات متعددة (البريد، الهاتف، الرسائل النصية، واتساب) مع علامات أساسية وحالات تحقق.

## واجهات برمجة تطبيقات نموذج الطرف

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/party-kernel/parties` | البحث في الأطراف عبر نوعي الفرد والمنظمة | Bearer JWT | `parties.view` |
| `POST` | `/api/v1/party-kernel/parties/person` | تسجيل ملف تعريف فردي لشخص | Bearer JWT | `parties.create` |

---

## See Also

- [وحدة نواة الأطراف (Party Kernel)](../../technical-docs/10-module-party-kernel)
- [رسم بياني لعلاقات الأطراف وحسابات B2B](../../technical-docs/10-module-party-kernel)
- [محرك إزالة التكرار والدمج الآمن للأطراف](../../technical-docs/10-module-party-kernel)


# Полиморфная модель сторон и управление контактами

Единый идентификатор для физических лиц, компаний и поставщиков с мультиканальной контактной книгой.

Party Kernel обеспечивает централизованную идентификацию людей и организаций на всех этапах работы платформы.

> [!NOTE]
> **Разделение сущности и ролей**
> 
> Один субъект может одновременно выступать клиентом, тренером и корпоративным поставщиком услуг.

## Архитектура: Физическое лицо vs Организация

Полиморфный базовый класс, отделяющий персональные анкетные данные от реквизитов юридических лиц.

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

## Мультиканальное управление точками контакта

Каналы связи (почта, телефон, SMS, WhatsApp) с отметками основных каналов и признаками подтверждения.

## API модели сторон

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/party-kernel/parties` | Поиск участников по типам Физическое лицо и Организация | Bearer JWT | `parties.view` |
| `POST` | `/api/v1/party-kernel/parties/person` | Зарегистрировать профиль физического лица | Bearer JWT | `parties.create` |

---

## See Also

- [Модуль Party Kernel](../../technical-docs/10-module-party-kernel)
- [Граф связей и корпоративные аккаунты B2B](../../technical-docs/10-module-party-kernel)
- [Механизм дедупликации и безопасного слияния](../../technical-docs/10-module-party-kernel)


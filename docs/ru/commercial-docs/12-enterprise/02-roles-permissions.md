# Гранулярный контроль доступа

Математически строгий движок ролевого управления доступом (RBAC) с иерархическим скоупом (scope), разработанный специально для массивных B2B мультитенантных приложений.

В среде B2B SaaS разделение на 'Admin' и 'User' совершенно недостаточно. SCRIPE предоставляет глубоко гранулярный, изначально мультитенантный движок ролей и разрешений, который позволяет вашим enterprise-клиентам в явном виде маппить доступ к системе на их сложные корпоративные иерархии.

## Авторизация на основе Capabilities (возможностей)

Вместо хардкода проверок ролей (`if (user.Role == 'Admin')`), SCRIPE проверяет гранулярные возможности (capabilities) (`[HasPermission(Permissions.Invoices.Delete)]`). Это фундаментально отвязывает вашу бизнес-логику авторизации от постоянно меняющейся природы должностей.

**RBAC Authorization Flow**

```mermaid
graph TD
    req["API Request with JWT"]
    extract(["Extract User Permissions from Token"])
    check(["Check Required Permission"])
    field{{"Apply Field-Level Restrictions"}}
    allow(["Request Authorized ✓"])
    deny["403 Forbidden ✗"]
    req --> extract
    extract --> check
    check -->|"Has permission"| field
    check -->|"No permission"| deny
    field --> allow
```

## Логическая группировка разрешений

| Category | Permissions | Description |
| --- | --- | --- |
| Users | View, Create, Update, Delete, Export | User account management |
| Roles | View, Create, Update, Delete | Role definition and assignment |
| Tenants | View, Create, Update, Deactivate | Tenant lifecycle management |
| Audit | View, Export, Delete | Audit trail access |
| Settings | View, Update | System configuration |
| HR | View, Create, Update, Delete, Export | Human resources module |
| User Groups | View, Create, Update, Delete | Group-based role and restriction batch assignment |
| Custom | Dynamically registered per module | Module-specific permissions |

## Неизменяемые (Immutable) системные роли

Стандартные системные роли (например, 'Tenant_Admin') физически заблокированы и не могут быть удалены или катастрофически неправильно настроены конечными пользователями, обеспечивая стабильность ядра платформы.

<!-- Field-Level Restriction Example -->
```json
{
  "role": "HR Manager",
  "restrictedFields": {
    "Employee": ["salary", "ssn", "bankAccount"],
    "User": ["passwordHash", "securityStamp"]
  },
  "effect": "Fields are automatically removed from API responses"
}
```

## Функции корпоративного контроля доступа

### shield Наследование с ограниченным scope

Предотвращайте эскалацию привилегий, математически гарантируя, что пользователи не могут предоставлять разрешения, которыми не обладают сами.

### users Клонирование ролей без трения

Администраторы могут мгновенно клонировать сложные матрицы разрешений (permission matrices) для быстрого создания новых ролей отделов.

### building Изолированные для тенанта роли

Конфигурации ролей принадлежат исключительно Тенанту. 'Manager' в Тенанте A имеет совершенно иные границы, чем 'Manager' в Тенанте B.

### zap Runtime обнаружение разрешений (Discovery)

Модули динамически регистрируют свои доступные разрешения при загрузке приложения, не требуя хардкода.

---

## See Also

- [Enterprise Мультитенантность](../../commercial-docs/12-enterprise)
- [Аутентификация и безопасность](../../commercial-docs/13-security)


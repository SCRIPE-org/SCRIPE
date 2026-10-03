# Планы Арендаторов

Конструктор планов B2B2C, позволяющий арендаторам создавать планы подписки для своих конечных пользователей с объединением функций, ценообразованием и управлением жизненным циклом.

### 🏗️ Визуальный конструктор планов

Администраторы арендаторов создают планы подписки через удобный интерфейс — без написания кода.

### 🔑 Пакетирование функций

Привязывайте неограниченное количество флагов функций к каждому плану для управления правами пользователей.

### 💰 Гибкое ценообразование

Ежемесячные, годовые, пожизненные и бесплатные платежные циклы с контролем валюты для каждого плана.

### 👥 Ограничения пользователей

Устанавливайте максимальное число подписчиков на план или разрешайте неограниченный рост значением -1.

### ⏳ Бесплатные пробные периоды

Настраивайте пробные периоды для каждого плана — пользователи получают тест перед переходом на платный план.

### 🔒 Изоляция на уровне арендатора

Планы полностью изолированы для каждого арендатора — видимость между арендаторами исключена.

## Что такое планы арендаторов?

| Tier | Who Subscribes | What They Subscribe To | Managed By |
| --- | --- | --- | --- |
| Tier 1 | Tenants | Platform Editions (Free, Pro, Enterprise) | SCRIPE Platform Operator |
| Tier 2 | End Users | Tenant Plans (created by the tenant) | Tenant Administrators |

## Конфигурация плана

| Setting | Options |
| --- | --- |
| Billing Cycle | Monthly, Yearly, Lifetime, Free |
| Price | Any decimal amount in the tenant's configured currency |
| Max Users | -1 (unlimited) or a specific number |
| Trial Days | 0 (no trial) or any number of days |
| Feature Flags | Unlimited key/value pairs (e.g. maxProjects=50, apiAccess=true) |

---

## See Also

- [Обзор прав доступа](../../commercial-docs/29-modules/entitlements)
- [Биллинг и Платежи](../../commercial-docs/29-modules/entitlements)
- [Подписки Пользователей](../../commercial-docs/29-modules/entitlements)


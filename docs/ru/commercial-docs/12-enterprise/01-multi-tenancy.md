# Enterprise Мультитенантность

Мультитенантность корпоративного уровня (military-grade) со строгой изоляцией на уровне строк, бесконечным иерархическим наследованием и массивными переопределениями конфигураций для каждого тенанта.

SCRIPE была спроектирована для масштабов B2B. Она предоставляет истинную иерархическую мультитенантную архитектуру, которая позволяет уверенно хостить клиентов уровня Fortune 500 внутри одного глобального развертывания, гарантируя абсолютную криптографическую изоляцию.

## Математически доказуемая изоляция

Мы отказались от рискованного подхода «общая база данных, soft-delete». SCRIPE реализует строгую мультитенантность (tenancy) на уровне строк на базе дискриминаторов (discriminator-based), которая физически обеспечивается с помощью Global Query Filters из Entity Framework. Разработчики буквально не могут запросить данные другого тенанта, что устраняет самый разрушительный класс уязвимостей в SaaS.

<!-- Hierarchical Multi-Tenancy Model -->
```text
┌──────────────────────────────────────────────────┐
│               Root Tenant (Platform)             │
│                                                  │
│  ┌────────────────┐    ┌────────────────┐       │
│  │  Enterprise A  │    │  Enterprise B  │       │
│  │   (Parent)     │    │   (Parent)     │       │
│  │                │    │                │       │
│  │ ┌──────┐ ┌────┐│    │ ┌──────┐       │       │
│  │ │Dept 1│ │D. 2││    │ │Branch│       │       │
│  │ │(child)│ │    ││    │ │  1   │       │       │
│  │ └──────┘ └────┘│    │ └──────┘       │       │
│  └────────────────┘    └────────────────┘       │
└──────────────────────────────────────────────────┘
```

## Гарантия изоляции

| Isolation Aspect | Implementation | Guarantee |
| --- | --- | --- |
| Data isolation | Row-level tenant filtering via global query filters | Zero cross-tenant data leakage |
| Storage isolation | Tenant-scoped file paths and blob containers | Files inaccessible across tenants |
| Cache isolation | Tenant-prefixed cache keys | Cache entries never cross tenants |
| Session isolation | JWT claims include TenantId | API requests scoped to tenant |
| Audit isolation | All audit entries tagged with TenantId | Tenant-specific audit trails |
| Menu isolation | Per-tenant menu overrides via MenuOverrideResolver | Unique navigation per tenant |

## Автономные переопределения (Overrides) тенантов

Мультитенантность выходит далеко за рамки разделения данных. Каждый тенант в системе работает как автономное виртуальное приложение. Они могут независимо определять языки по умолчанию, feature-флаги, UI-темы и подписки на вебхуки, не влияя на глобальный кластер.

### globe Глубокий White-Label брендинг

Тенанты могут прозрачно инжектить кастомные CSS-переменные, бренд-ассеты и собственные email-домены.

### shield Специфичная криптография тенанта

Позвольте тенантам диктовать свои собственные требования к сложности паролей, времени жизни JWT и необходимости MFA.

### zap Динамические Feature Toggles (флаги)

Гранулярно включайте или отключайте определенные модули платформы строго на уровне каждого тенанта.

### key Управление планами на основе редакций

Назначайте тэнантов на редакции (планы) через модуль прав доступа, с переопределениями функций для каждого тэнанта, управлением жизненным циклом подписки и автоматическим контролем квот.

## White-Labeling без трения

Предоставляйте премиальный, кастомный (bespoke) опыт. Наша архитектура позволяет каждому маршруту (route), email-шаблону и React-компоненту бесшовно адаптироваться к конкретным требованиям брендинга текущего аутентифицированного тенанта.

- Custom logo and branding per tenant
- Custom color schemes and themes
- Custom domain mapping (tenant-specific URLs)
- Tenant-specific email templates and branding
- Custom login page branding
- Tenant-specific notification templates

## Иерархическая панель управления (Control Plane)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/tenants` | [List all tenants] | Required | `Tenants.View` |
| `POST` | `/api/tenants` | [Create new tenant] | Required | `Tenants.Create` |
| `PUT` | `/api/tenants/{id}` | [Update tenant settings] | Required | `Tenants.Update` |
| `POST` | `/api/tenants/{id}/activate` | [Activate tenant] | Required | `Tenants.Update` |
| `POST` | `/api/tenants/{id}/deactivate` | [Deactivate tenant] | Required | `Tenants.Update` |

## Управление пользовательскими доменами

Каждый арендатор автоматически получает брендированный поддомен при создании (например acme.yourplatform.com) и может добавлять неограниченное количество пользовательских доменов (например app.acme.com) с полной DNS-верификацией владения. Вся система доменов управляется исключительно конфигурацией — изменение домена платформы, цели CNAME и префикса верификации не требует изменений кода.

### globe Автоматически сгенерированные поддомены

Каждый арендатор мгновенно получает брендированный поддомен ({code}.{PlatformDomain}) при создании — всегда верифицирован, всегда активен, ручная настройка не требуется.

### link Привязка пользовательских доменов

Арендаторы могут использовать собственные домены (например app.acme.com) для полностью брендированного опыта. Пользовательские домены добавляются через API или панель администратора.

### shield DNS-верификация владения

Криптографическая верификация владения доменом через DNS-записи CNAME и TXT. Защищённые от подделки токены верификации гарантируют невозможность перехвата домена.

### settings Конфигурация без кода

Вся система доменов управляется через appsettings.json — домен платформы, цель CNAME, префикс верификации и формат токена. Перекомпиляция не требуется.

### zap Выбор основного домена

Администраторы могут назначить любой верифицированный домен основным. Основной домен используется для канонических URL, брендинга электронной почты и разрешения перенаправлений OAuth.

### key Мгновенный ребрендинг платформы

Проведите полный ребрендинг платформы, изменив 4 значения конфигурации. Все существующие арендаторы, DNS-инструкции и токены верификации автоматически адаптируются.

### Корпоративная архитектура White-Label доменов

Система пользовательских доменов обеспечивает настоящий B2B white-labeling, при котором клиенты вашей платформы представляют ваш SaaS-продукт под собственным брендовым доменом. Панель администратора предоставляет пошаговые инструкции по настройке DNS с функцией копирования в буфер обмена, а процесс верификации работает в режиме самообслуживания — обращения в поддержку не требуются.

**Custom Domain Setup**

```mermaid
graph TD
    add["Tenant Admin adds custom domain"]
    verify(["DNS Verification (CNAME + TXT)"])
    active(["Domain Active & Verified ✓"])
    primary(["Set as Primary Domain"])
    add --> verify
    verify --> active
    active --> primary
```

### API управления доменами

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/domains` | [List all tenant domains with DNS config metadata] | Required | `Tenants.View` |
| `POST` | `/api/v1/tenants/{id}/domains` | [Add custom domain with auto verification token] | Required | `Tenants.Update` |
| `POST` | `/api/v1/tenants/{id}/domains/{domainId}/verify` | [Trigger DNS verification check] | Required | `Tenants.Update` |
| `PUT` | `/api/v1/tenants/{id}/domains/{domainId}/set-primary` | [Set domain as primary for the tenant] | Required | `Tenants.Update` |
| `DELETE` | `/api/v1/tenants/{id}/domains/{domainId}` | [Remove custom domain (auto domains protected)] | Required | `Tenants.Update` |

> [!TIP]
> Суперсила B2B SaaS: Ваши корпоративные клиенты могут использовать собственные пользовательские домены, назначать их основными и представлять вашу платформу своим конечным пользователям под своим корпоративным брендом — всё в режиме самообслуживания из панели администратора.

---

## See Also

- [Гранулярный контроль доступа](../../commercial-docs/12-enterprise)
- [Движок аудита и комплаенса](../../commercial-docs/12-enterprise)


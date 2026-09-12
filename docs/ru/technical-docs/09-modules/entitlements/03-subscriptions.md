# Подписки

Привязка тэнанта к редакции с полным управлением жизненным циклом, мультивалютным ценообразованием, промоакциями, триалами, даунгрейдами, поведением при истечении срока действия и расширенным аналитическим экспортом.

Подписки связывают тэнантов с редакциями (планами). Каждый тэнант имеет базовую подписку, определяющую его редакцию, и, при необходимости, дополнительные подписки для расширения возможностей. Система подписок управляет всем жизненным циклом: от назначения до продления, понижения версии, приостановки и отмены — со встроенным мультивалютным ценообразованием и отслеживанием промо-скидок.

## Сущность 'Подписка'

TenantSubscription связывает тэнанта с редакцией с отслеживанием жизненного цикла. Она поддерживает несколько типов подписок и статусов для комплексного управления жизненным циклом.

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key (auto-generated) |
| TenantId | Guid | The tenant this subscription belongs to |
| EditionId | Guid | The edition (plan) the tenant is subscribed to |
| Type | enum | Base (primary), Trial, or AddOn |
| Status | enum | Active, Suspended, Cancelled, Expired, PendingActivation |
| StartDate | DateTime | When the subscription started |
| EndDate | DateTime? | When the subscription ends (null for indefinite) |
| TrialEndsAt | DateTime? | When the trial period expires |
| GracePeriodEndsAt | DateTime? | Grace period end after trial/payment failure |
| ExpiryBehavior | enum | What happens on expiry: Fallback, Suspend, Downgrade |
| DowngradedFromEditionId | Guid? | If this is a fallback/downgrade subscription, the original edition ID |
| SuspensionReason | string? | Human-readable reason for suspension (e.g. 'Late payment') |
| Currency | enum | Billing currency for this subscription (USD, EUR, etc.) |
| BaseAmount | decimal | Edition base price locked at subscription time |
| TotalAmount | decimal | Final billed amount after adjustments |
| IsCustomPrice | bool | True if an admin set a custom negotiated price |
| PaymentGateway | enum | Which payment gateway manages this subscription (Stripe, PayPal, Paymob, Manual) |
| GatewaySubscriptionId | string? | Gateway subscription ID (e.g., Stripe sub_xxx) |
| GatewayCheckoutSessionId | string? | The hosted checkout session ID expected to pay for this subscription |
| ConcurrencyStamp | Guid | Optimistic concurrency stamp to prevent race conditions |
| CreatedAt | DateTime | When the subscription was created |
| UpdatedAt | DateTime? | Last modification timestamp |

## Жизненный цикл статусов

Подписки проходят через серию статусов в течение своего жизненного цикла:

```mermaid
graph LR
    pending["Pending"]
    %% pending: Awaiting activation
    active["Active"]
    %% active: Full access
    suspended["Suspended"]
    %% suspended: Access paused
    cancelled["Cancelled"]
    %% cancelled: Terminated
    expired["Expired"]
    %% expired: Past end date
    pending -->|"Activate"| active
    active -->|"Suspend"| suspended
    suspended -->|"Resume"| active
    active -->|"Cancel"| cancelled
    active -->|"End date passes"| expired
```

## Типы подписок

Каждая подписка имеет тип, который определяет ее цикл выставления счетов и поведение:

| Type | Duration | Billing | Auto-Renew | Use Case |
| --- | --- | --- | --- | --- |
| Monthly | 30 days | Recurring monthly | Yes (configurable) | Standard SaaS billing |
| Annual | 365 days | Recurring yearly | Yes (configurable) | Discounted yearly plans |
| Lifetime | Unlimited | One-time | N/A | Perpetual licenses, early adopter deals |
| Trial | 7-30 days (configurable) | Free | No | Free trial before committing |

## Поведение при истечении срока

Когда срок действия подписки истекает, настройка ExpiryBehavior определяет, что произойдет дальше:

| Behavior | When Triggered | What Happens | Ideal For |
| --- | --- | --- | --- |
| Downgrade | Subscription end date passes | Tenant auto-assigned to a free/basic edition | Freemium models — always have a free tier |
| Suspend | Subscription end date passes | Tenant access is fully blocked, data preserved | Strict enforcement — pay or lose access |
| Grace | Subscription end date passes | Full access for GracePeriodDays, then suspend | Give tenants time to renew (e.g. 7-day grace) |

<!-- ExpiryBehavior Enum -->
```csharp
public enum ExpiryBehavior
{
    /// <summary>Auto-assign tenant to the default/free edition</summary>
    Downgrade = 0,
    
    /// <summary>Suspend the tenant's access entirely</summary>
    Suspend = 1,
    
    /// <summary>Allow a grace period before suspending</summary>
    Grace = 2,
}
```

## Операции с подписками

Модуль подписок поддерживает полный набор операций жизненного цикла. Каждая операция переводит подписку в новое состояние с полным отслеживанием аудита.

### Назначить подписку

Создать новую подписку, связывающую тэнанта с редакцией. Если у тэнанта уже есть активная подписка, предыдущая автоматически отменяется. Поддерживает необязательные параметры валюты, промо-кода и поведения при истечении.

<!-- POST /api/v1/subscriptions -->
```json
{
  "tenantId": "550e8400-e29b-41d4-a716-446655440000",
  "editionId": "660e8400-e29b-41d4-a716-446655440001",
  "subscriptionType": "Monthly",
  "autoRenew": true,
  "expiryBehavior": "Grace",
  "gracePeriodDays": 7
}
```

### Апгрейд и даунгрейд

Тэнанты могут перемещаться между редакциями. Апгрейды применяются немедленно, и функции новой редакции вступают в силу сразу. Даунгрейды сначала проверяют OverflowPolicy для обработки ресурсов, превышающих новые лимиты.

> [!WARNING]
> При понижении версии Политика переполнения (OverflowPolicy) целевой редакции определяет, что произойдет с ресурсами, превышающими новые лимиты. Всегда используйте эндпоинт 'Анализ последствий даунгрейда', чтобы предварительно оценить эффект перед внесением изменений.

### Анализ последствий даунгрейда

Перед изменением редакции тэнанта используйте эндпоинт анализа последствий даунгрейда, чтобы предварительно просмотреть, какие ресурсы выйдут за пределы лимитов. В ответе перечисляются все функции, которые превысят лимиты новой редакции, а также текущее использование по сравнению с новым лимитом.

<!-- GET /api/v1/subscriptions/{id}/downgrade-impact?targetEditionId={edId} -->
```json
{
  "canDowngrade": false,
  "impacts": [
    {
      "featureName": "MaxAdmins",
      "currentValue": "50",
      "newValue": "5",
      "currentUsage": 12,
      "isOverflow": true,
      "overflowAmount": 7,
      "resolution": "Must remove 7 admins before downgrading"
    },
    {
      "featureName": "Chat.Enabled",
      "currentValue": "true",
      "newValue": "false",
      "currentUsage": null,
      "isOverflow": false,
      "resolution": "Feature will be disabled"
    }
  ],
  "overflowPolicy": "Block",
  "recommendation": "Remove 7 admin users or choose a plan with ≥12 admin slots"
}
```

### Конвертация триала

У пробных подписок (триалов) есть TrialEndDate. Когда триал повышается до платного плана, IsTrialConverted устанавливается в true, и подписка переходит в новый тип. Если триал истекает без конвертации, ExpiryBehavior определяет, что произойдет дальше.

```mermaid
graph LR
    trial["Trial"]
    %% trial: Free trial period
    convert["Convert"]
    %% convert: Choose paid plan
    paid["Paid"]
    %% paid: Full subscription
    exp["Expired"]
    %% exp: Trial not converted
    trial -->|"Upgrade"| convert
    convert -->|"Auto-assign"| paid
    trial -->|"TrialEndDate passes"| exp
```

## Продление — Паттерн новой строки (B2)

Продления создают НОВУЮ строку TenantSubscription вместо перезаписи существующей записи (паттерн Stripe). Старая подписка помечается как Истекшая (IsActive=false), а создаётся новая строка с новым Id, StartDate=UtcNow, пересчитанным ценообразованием и перенесёнными деталями акции.

### Аудиторский след доходов

Каждый биллинговый цикл создаёт собственную неизменяемую строку в БД с зафиксированным ценообразованием на момент продления. Это обеспечивает точную финансовую отчётность: тренды MRR, анализ оттока по периодам и отслеживание возвратов по циклам.

## Отслеживание истечения промоакции (A1)

Когда промоакция с DurationDays > 0 применяется, система рассчитывает временную метку PromotionExpiresAt. При каждом продлении обработчик проверяет, если UtcNow > PromotionExpiresAt — если акция истекла, скидка удаляется и НЕ переносится в новую строку подписки.

## Оптимистичная конкурентность (E1)

Каждая TenantSubscription имеет ConcurrencyStamp (Guid) с [ConcurrencyCheck]. Штамп обновляется при каждой операции записи. Это предотвращает состояния гонки — например, параллельная отмена + задача сверки — выбрасывая DbUpdateConcurrencyException при коллизиях.

## Валидация входных данных (G1)

Все 8 команд подписки имеют выделенные валидаторы FluentValidation. Валидаторы используют ILocalizer для локализованных сообщений об ошибках (EN + AR). Бизнес-правила: нельзя продлить как пробную, положительные суммы возвратов, ограничения длины строк.

## Межмодульная интеграция (H1)

События жизненного цикла подписки публикуют доменные события, потребляемые модулем Идентификации. При приостановке подписки все администраторы арендатора деактивируются с DeactivationReason='SubscriptionSuspended'. При возобновлении реактивируются только администраторы, деактивированные из-за приостановки.

> [!TIP]
> Три причины деактивации: 'Manual' (никогда не реактивируется автоматически), 'SubscriptionSuspended' (реактивируется при возобновлении), 'SubscriptionExpired' (деактивируется при истечении).

## API Эндпоинты

Контроллер Subscriptions предоставляет 13 эндпоинтов, охватывающих весь жизненный цикл подписки:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/subscriptions` | Получить список всех подписок (с пагинацией, фильтрацией по статусу/типу/тэнанту) | JWT | `subscriptions.view` |
| `GET` | `/api/v1/subscriptions/{id}` | Получить детали подписки по ID | JWT | `subscriptions.view` |
| `POST` | `/api/v1/subscriptions` | Создать новую подписку (назначить тэнанта на редакцию с валютой/промо) | JWT | `subscriptions.create` |
| `POST` | `/api/v1/subscriptions/{id}/upgrade` | Повысить до более высокой редакции (апгрейд) | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/downgrade` | Понизить до более низкой редакции (даунгрейд, проверяет OverflowPolicy) | JWT | `subscriptions.update` |
| `GET` | `/api/v1/subscriptions/{id}/downgrade-impact` | Предварительный просмотр последствий даунгрейда перед его выполнением | JWT | `subscriptions.view` |
| `POST` | `/api/v1/subscriptions/{id}/suspend` | Приостановить подписку (заблокировать доступ тэнанту) | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/resume` | Возобновить приостановленную подписку | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/cancel` | Окончательно отменить подписку | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/renew` | Продлить истекающую подписку | JWT | `subscriptions.update` |
| `GET` | `/api/v1/tenants/{tenantId}/subscription` | Получить активную подписку для конкретного тэнанта | JWT | `subscriptions.view` |

---

## See Also

- [Обзор прав доступа](../../technical-docs/09-modules/entitlements)
- [Редакции](../../technical-docs/09-modules/entitlements)
- [Переопределения функций (Overrides)](../../technical-docs/09-modules/entitlements)


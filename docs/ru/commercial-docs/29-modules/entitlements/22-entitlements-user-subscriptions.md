# Подписки Пользователей

Управление подписками пользователей на планы уровня 2 с полным жизненным циклом, автоматической сверкой, разграничением доступа к функциям и самообслуживанием.

### 🔄 Полный жизненный цикл

Free → Trial → Active → PastDue → Cancelled → Expired с автоматическими переходами статусов.

### 🤖 Автоматическая сверка

Ежедневное фоновое задание автоматически обрабатывает окончание пробного периода, автопродление и истечение срока.

### 🎛️ Разграничение функций

Сервис UserFeatureCheckerService определяет доступные пользователю функции на основе его плана.

### 👤 Самообслуживание

Пользователи могут просматривать статус своей подписки через эндпоинт /me.

### 📋 Журнал аудита

Неизменяемый паттерн Cancel+Replace сохраняет полную историю для каждого платежного цикла.

### 🔔 События домена

События Created, Cancelled и Renewed передаются в вебхуки и системы уведомлений.

## Жизненный цикл подписки

| Status | Description | Can Transition To |
| --- | --- | --- |
| Free | No billing, on free plan | Trial, Active |
| Trial | Trial period active | Active (auto-renew), Expired (no renew) |
| Active | Paid and current | PastDue, Cancelled, Expired |
| PastDue | Payment failed, grace period active | Active (recovered), Expired |
| Cancelled | Manually cancelled (terminal) | — |
| Expired | Period ended (terminal) | — |

## Автоматическая сверка

| Job | Schedule | What it does |
| --- | --- | --- |
| UserSubscriptionReconciliationJob | Daily 5:00 AM UTC | Trial expiry, period expiry, auto-renewal |

---

## See Also

- [Планы Арендаторов](../../commercial-docs/29-modules/entitlements)
- [Обзор прав доступа](../../commercial-docs/29-modules/entitlements)
- [Биллинг и Платежи](../../commercial-docs/29-modules/entitlements)


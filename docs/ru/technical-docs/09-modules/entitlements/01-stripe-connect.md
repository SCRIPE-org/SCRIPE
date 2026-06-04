# Stripe Connect и комиссии

Подробная документация по регистрации арендаторов, кастомным аккаунтам, разделенным платежам и управлению комиссиями.

Модуль Stripe Connect предоставляет возможности многопользовательского биллинга. Он позволяет арендаторам подключать свои аккаунты Stripe для приема платежей от клиентов, с автоматическим сбором комиссии платформы.

## Процесс подключения арендаторов

Арендаторы подключаются к платежному хабу через форму самообслуживания.

### Step 1: Начало подключения

Администратор арендатора запускает подключение из панели управления, запрашивая одноразовую ссылку.

### Step 2: Проверка в Stripe

Арендатор перенаправляется в Stripe для проверки данных компании, банковских счетов и комплаенса.

### Step 3: Активация аккаунта

По завершении Stripe возвращает пользователя на платформу. Вебхук обрабатывает обновление и активирует аккаунт.

## Мотор комиссий платформы

Собирайте комиссии с продаж арендаторов динамически с помощью транзакционной системы учета.

<!-- CommissionEntities.cs -->
<!-- highlight lines: 3, 11, 23 -->
```csharp
public class PlatformCommission : AuditableEntity
{
    public Guid TenantId { get; set; }
    public decimal Percentage { get; set; }
    public decimal FixedFee { get; set; }
    public string Currency { get; set; } = "USD";
    public bool IsActive { get; set; } = true;
}

public class CommissionLedgerEntry : AuditableEntity
{
    public Guid TenantId { get; set; }
    public decimal TransactionAmount { get; set; }
    public decimal CommissionAmount { get; set; }
    public string Currency { get; set; } = "USD";
    public string ReferenceType { get; set; } = string.Empty;
    public string ReferenceId { get; set; } = string.Empty;
    public LedgerStatus Status { get; set; } = LedgerStatus.Pending;
}

public class CommissionInvoice : AuditableEntity
{
    public Guid TenantId { get; set; }
    public decimal TotalAmount { get; set; }
    public string Currency { get; set; } = "USD";
    public DateTime BillingPeriodStart { get; set; }
    public DateTime BillingPeriodEnd { get; set; }
    public CommissionInvoiceStatus Status { get; set; } = CommissionInvoiceStatus.Unpaid;
}
```

## Эндпоинты платежного хаба

Эндпоинты Stripe Connect и комиссий управляются контроллерами StripeConnectController, TenantStripeConnectController и CommissionsController.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/stripe-connect/onboard` | Инициировать сессию подключения Stripe Connect для арендатора | AdminOnly | `stripe_connect.onboard` |
| `GET` | `/api/v1/stripe-connect/account-status` | Получить статус подключенного аккаунта арендатора и состояние выплат | AdminOnly | `stripe_connect.view` |
| `GET` | `/api/v1/commissions/dashboard` | Получить статистику и тренды собранных комиссий платформы | AdminOnly | `commissions.view` |
| `GET` | `/api/v1/commissions/invoices` | Список выставленных счетов комиссий с фильтрами статусов | AdminOnly | `commissions.view` |
| `POST` | `/api/v1/commissions/invoices/{id}/waive` | Отменить счет комиссии арендатора (пометить как оплаченный) | AdminOnly | `commissions.waive` |
| `POST` | `/api/v1/commissions/invoices/{id}/retry` | Повторить списание средств вручную по счету комиссии арендатора | AdminOnly | `commissions.retry_charge` |

---

## See Also

- [Обзор прав доступа](../../technical-docs/09-modules/entitlements)
- [Billing Engine](../../technical-docs/09-modules/entitlements)
- [Invoices & Revenue](../../technical-docs/09-modules/entitlements)


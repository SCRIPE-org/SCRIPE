# Сценарий ценообразования и финансов

Мастер-класс по настройке динамического ценообразования, обработке платежей и учету методом двойной записи.

Пройдите путь финансовых операций от расчета тарифов по спросу до сверки в мультивалютном плане счетов.

> [!TIP]
> **Гарантия двойной записи**
> 
> Каждая транзакция в главной книге строго обеспечивает равенство дебета и кредита без ошибок округления.

## Шаг 1: Правила динамических тарифов и пиковых цен

Установите коэффициенты для часов пик, таблицы надбавок за выходные дни и скидки для членов клуба.

## Шаг 2: Оформление заказа и создание платежного намерения

Инициируйте безопасные сеансы оплаты через Stripe, Fawry или HyperPay с криптографической проверкой подписи.

<!-- Rate Card Definition (POST /api/v1/pricing/rate-cards) -->
```json
{
  "name": "Standard Prime-Time Rate Card",
  "resourceKind": "Court.Tennis",
  "baseHourlyRate": 75.00,
  "currency": "USD",
  "modifiers": [
    {
      "name": "Peak Evening Surcharge",
      "type": "Percentage",
      "value": 25.0,
      "conditions": {
        "daysOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday"],
        "startTime": "18:00",
        "endTime": "22:00"
      }
    },
    {
      "name": "Member Tier Discount",
      "type": "Percentage",
      "value": -15.0,
      "conditions": {
        "customerTier": "GoldMember"
      }
    }
  ]
}
```

## Шаг 3: Получение вебхуков и подтверждение транзакции

Обрабатывайте асинхронные вебхуки платежных провайдеров идемпотентно с использованием паттерна outbox.

## Шаг 4: Проводка по главной книге методом двойной записи

Автоматически разносите сбалансированные дебетовые и кредитовые записи по счетам выручки, налогов и задолженности.

## Шаг 5: Автоматическое выставление счетов и учет НДС

Формируйте электронные налоговые счета-фактуры с встроенными криптографическими QR-кодами и журналом аудита.

<!-- Double-Entry Transaction Balance Sheet -->
```text
Transaction: TX-2026-8812 (Reservation Confirmation)
├── Debit:  Accounts Receivable (Asset 1100)        $93.75
└── Credit: Venue Booking Revenue (Revenue 4100)    $85.23
└── Credit: Sales Tax Payable (Liability 2200)       $8.52
─────────────────────────────────────────────────────────────
SUM DEBITS = $93.75 | SUM CREDITS = $93.75 (BALANCED: OK)
```

---

## See Also

- [Каталог и интеллектуальное ценообразование](../../technical-docs/06-module-catalog-pricing)
- [Финансы и многоканальные расчеты](../../technical-docs/07-module-finance)
- [Сценарий бронирования площадок](../../technical-docs/27-tutorials/tut-user-journeys)


# Финансы магазина

Обработка покупок, расчет балансов и выплаты разработчикам.

Финансовая подсистема регистрирует покупки, управляет балансами разработчиков и проводит выплаты.

## Финансовые эндпоинты

Финансы магазина контролируются контроллером AppFinancialsController и фоновыми задачами.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/marketplace/financials/earnings` | Получить баланс разработчика и историю доходов | AdminOnly | `marketplace.financials.view` |
| `GET` | `/api/v1/marketplace/financials/payouts` | Список истории выполненных выплат | AdminOnly | `marketplace.financials.view` |
| `POST` | `/api/v1/marketplace/financials/payouts/request` | Запросить выплату вручную для накопленных доходов | AdminOnly | `marketplace.financials.request_payout` |
| `POST` | `/api/v1/marketplace/financials/payouts/process` | Эндпоинт администратора для обработки выплат пакетами | AdminOnly | `marketplace.financials.process_payouts` |

## Процесс обработки выплат

Обработка выплат безопасно рассчитывает балансы.

### Step 1: Регистрация транзакции

Когда арендатор покупает приложение, регистрируется транзакция, отделяется комиссия, а остаток зачисляется разработчику.

### Step 2: Пакетная обработка

Задача PayoutBatchJob собирает одобренные запросы на выплату и объединяет их для расчета.

### Step 3: Перевод средств

Выплаты обрабатываются через Stripe Connect, переводя средства на банковский счет разработчика.

---

## See Also

- [Обзор магазина](../../technical-docs/09-modules/marketplace)
- [Каталог приложений](../../technical-docs/09-modules/marketplace)
- [Отправка приложений](../../technical-docs/09-modules/marketplace)


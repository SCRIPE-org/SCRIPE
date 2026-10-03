# Бронь 360 и Машина Состояний

Полный жизненный цикл статусов, изменение условий, отметка явки участников и история изменений.

Бронь 360 объединяет информацию о клиенте, чеки оплаты, переносы времени и пропуска на объект.

> [!TIP]
> **Конечный Автомат Состояний**
> 
> Строгие переходы состояний ведут бронирование от Черновика до Исполненного или Отмененного заказа.

## Полный Жизненный Цикл Статусов

Сквозная история от оформления заявки до закрытия акта оказания услуг.

<!-- Reservation Lifecycle Transitions -->
```text
State Transitions:
Draft ──► Held ──► Confirmed ──► CheckedIn ──► Completed
                    │                │
                    ├──► Cancelled   └──► NoShow
                    │
                    └──► Rescheduled
```

## Оперативные Изменения и Допуслуги

Продление времени, смена корта и аренда инвентаря с автоматическим пересчетом стоимости.

## API Бронирования 360

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/reservations/{id}` | Полные данные бронирования с историей аудита | Bearer JWT | `venue.reservations.view` |
| `POST` | `/api/v1/venue/reservations/{id}/check-in` | Фиксация прибытия гостя на стойке регистрации | Bearer JWT | `venue.reservations.update` |
| `POST` | `/api/v1/venue/reservations/{id}/reschedule` | Перенос бронирования на другой временной слот | Bearer JWT | `venue.reservations.update` |

---

## See Also

- [Управление объектами и ресурсами](../../technical-docs/05-module-venue)
- [Рабочее Место Бронирования и 2-Фазные Блокировки](../../technical-docs/05-module-venue)


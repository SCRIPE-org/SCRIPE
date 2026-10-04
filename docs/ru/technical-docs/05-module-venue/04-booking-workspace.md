# Рабочее Место Бронирования и 2-Фазные Блокировки

Распределенные мьютексы, оптимистичные блокировки и 15-минутное временное удержание слота.

Модуль управляет бронированием в реальном времени, захватывая атомарные блокировки во избежание накладок.

> [!TIP]
> **Двухфазный Протокол Бронирования**
> 
> Фаза 1 резервирует слот на 15 минут в Redis; Фаза 2 подтверждает бронь после успешного вебхука оплаты.

## Жизненный Цикл Двухфазной Брони

Временное удержание площадки на 15 минут на время ввода реквизитов карты.

<!-- Hold Expiration State Transitions -->
```text
[User Selects Slot]
        │
        ▼ (POST /api/v1/venue/booking-holds)
[Hold Active (10-minute Lock Acquired)] ──(No payment after 10m)──► [Expired / Slot Released]
        │
        ▼ (User Submits Sealed Price Quote & Payment)
[Hold Committed -> Reservation Confirmed]
        │
        ▼ (Customer Arrives)
[Checked-In] ────► [Completed]
```

## Клиентский Редьюсер Состояния

Синхронизация интерфейса, исключающая отображение занятых слотов как свободных.

<!-- src/modules/venue/booking/src/presentation/viewmodels/bookingWorkspaceState.ts -->
```typescript
export function reduceBookingWorkspace(
  state: BookingWorkspaceState,
  action: BookingWorkspaceAction
): BookingWorkspaceState {
  switch (action.type) {
    case "SET_CRITERIA":
      return { ...state, criteria: action.payload, candidates: [] };
    case "SET_HOLD_ACQUIRED":
      return {
        ...state,
        activeHold: action.payload,
        holdExpiryUtc: action.payload.expiryUtc,
        stage: "held",
      };
    case "SET_CONFIRMED":
      return { ...state, reservation: action.payload, stage: "confirmed" };
    default:
      return state;
  }
}
```

## API Удержания Броней

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/venue/booking-holds` | Захват атомарной 15-минутной блокировки слота | Bearer JWT | `venue.holds.create` |
| `POST` | `/api/v1/venue/reservations/{id}/confirm` | Подтверждение бронирования после успешной транзакции | Bearer JWT | `venue.reservations.update` |

---

## See Also

- [Управление объектами и ресурсами](../../technical-docs/05-module-venue)
- [Движок Доступности и Интервальные Деревья](../../technical-docs/05-module-venue)
- [Иерархия Спортивных Объектов и Конкурентное Бронирование](../../technical-docs/26-tutorials)


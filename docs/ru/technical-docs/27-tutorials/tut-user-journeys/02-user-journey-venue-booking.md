# Сценарий бронирования площадок

Полный обзор настройки спортивных комплексов, блокировки слотов в реальном времени и жизненного цикла бронирования.

Изучите весь операционный процесс управления спортивными объектами от создания кортов до регистрации прибытия клиентов.

> [!NOTE]
> **Защита от параллелизма**
> 
> Распределенная блокировка Redis предотвращает двойное бронирование при одновременных попытках клиентов.

## Шаг 1: Конфигурация комплекса и объектов

Определите спортивные городки, крытые арены, открытые поля, типы покрытий и часы работы.

<!-- Create Site (POST /api/v1/venue/sites) -->
```json
{
  "name": "Manhattan Sports Complex",
  "address": "450 W 33rd St, New York, NY 10001",
  "timeZone": "America/New_York",
  "latitude": 40.7535,
  "longitude": -73.9995
}
```

## Шаг 2: Доступность в реальном времени и блокировка слотов

Запрашивайте динамические расписания кортов и получайте временные распределенные блокировки на выбранные интервалы.

<!-- Resource Hierarchy Visual Structure -->
```text
Manhattan Sports Complex (Site)
└── Building A: Indoor Arenas (Facility)
    ├── Basketball Court 1 (Schedulable Resource - Hardwood)
    │   ├── Half Court A (Sub-resource)
    │   └── Half Court B (Sub-resource)
    ├── Tennis Court East (Schedulable Resource - Clay)
    └── Padel Court North (Schedulable Resource - Panoramic Glass)
```

## Шаг 3: Бронирование клиентом и оформление заказа

Отправьте детали бронирования, рассчитайте динамическую цену и переведите статус из Ожидает в Забронировано.

## Шаг 4: Добавление инвентаря и услуг тренеров

Добавьте арендованное снаряжение, освещение и тренировочные занятия к активным бронированиям кортов.

## Шаг 5: Регистрация по QR-коду и контроль доступа

Генерируйте зашифрованные временные QR-пропуска для проверки на турникетах и прохода посетителей.

<!-- Create Draft (POST /api/v1/Reservations) -->
```bash
curl -X POST http://localhost:5000/api/v1/Reservations \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "resourceId": "<encrypted-resource-id>",
    "customerPartyId": "<encrypted-party-id>",
    "requestedStartUtc": "2026-10-20T09:00:00Z",
    "requestedEndUtc": "2026-10-20T10:00:00Z",
    "quantity": 1,
    "idempotencyKey": "draft_intent_8f93a10c-2374-4b51"
  }'
```

<!-- Hold Acquisition (POST /api/v1/BookingHolds) -->
```bash
curl -X POST http://localhost:5000/api/v1/BookingHolds \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "reservationId": "<encrypted-reservation-id>",
    "idempotencyKey": "hold_intent_45ae79e1-65d1-447e"
  }'
```

<!-- Calculate Price Quote (reuse the same body and key on retry) -->
```bash
curl -X POST http://localhost:5000/api/v1/catalog-pricing/price-quotes/calculate \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "offeringId": "<encrypted-offering-id>",
    "schedulableResourceId": "<encrypted-resource-id>",
    "partyId": "<encrypted-party-id>",
    "quantity": 1,
    "requestedStartUtc": "2026-10-20T09:00:00Z",
    "requestedEndUtc": "2026-10-20T10:00:00Z",
    "currencyCode": "EGP",
    "expiresAtUtc": "2026-10-20T09:30:00Z",
    "idempotencyKey": "quote_intent_6198e7f8-52b2-4e73"
  }'
```

---

## See Also

- [Управление объектами и ресурсами](../../technical-docs/05-module-venue)
- [Сценарий ценообразования и финансов](../../technical-docs/27-tutorials/tut-user-journeys)


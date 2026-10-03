# Иерархия Спортивных Объектов и Конкурентное Бронирование

Руководство по настройке спортивных комплексов, бронируемых ресурсов, расписаний работы и двухфазных блокировок слотов.

Узнайте, как организовать структуру объектов, управлять ресурсами, задавать технические перерывы и обрабатывать параллельные бронирования.

> [!NOTE]
> **Контроль Конкурентного Доступа**
> 
> Двухфазный механизм удержания слотов SCRIPE исключает овербукинг благодаря распределенным мьютексам Redis.

## Шаг 1: Структурирование Спортивных Комплексов

Создайте филиалы, здания и спортивные зоны с географическими координатами и параметрами оснащения.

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

## Шаг 2: Создание Бронируемых Ресурсов

Настройте поля, корты и инвентарь как простые или составные ресурсы с лимитами вместимости.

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

## Шаг 3: Настройка Графика Работы и Перерывов

Задайте еженедельные расписания, праздничные дни и интервалы технического обслуживания.

## Шаг 4: Двухфазный Движок Удержания Слотов

Захватывайте временную 15-минутную бронь на время оплаты с автоматическим сбросом при истечении таймера.

## Шаг 5: Операционный Календарь и Бронь 360

Управляйте диспетчерской сеткой, отслеживайте жизненный цикл броней и вносите оперативные изменения.

<!-- Hold Acquisition (POST /api/v1/venue/booking-holds) -->
```bash
curl -X POST http://localhost:5000/api/v1/venue/booking-holds \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Idempotency-Key: hold_8f93a10c-2374-4b51" \
  -H "Content-Type: application/json" \
  -d '{
    "facilityId": "f781a921-2e55-46aa-bfa7-4f51e0618012",
    "resourceId": "b1836f33-1498-466d-8e68-07d4fa124991",
    "customerReferenceId": "cust_9921",
    "startTimeUtc": "2026-10-10T14:00:00Z",
    "endTimeUtc": "2026-10-10T15:00:00Z",
    "holdDurationMinutes": 10
  }'
```

---

## See Also

- [Управление объектами и ресурсами](../../technical-docs/05-module-venue)
- [Динамическое Ценообразование и Двойная Запись](../../technical-docs/26-tutorials)


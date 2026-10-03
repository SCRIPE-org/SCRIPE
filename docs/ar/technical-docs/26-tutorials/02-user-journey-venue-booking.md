# هرمية المرافق والحجوزات المتزامنة

رحلة متكاملة لتهيئة المنشآت الرياضية، الموارد القابلة للجدولة، جداول التشغيل، ومحرك حجز مرحلي خالي من التعارض.

تعلم كيفية إعداد المنشآت متعددة الفروع، إدارة الموارد القابلة للجدولة، تحديد فترات الإغلاق، ومعالجة الحجوزات عالية التزامن.

> [!NOTE]
> **التحكم في التزامن العالي**
> 
> يمنع محرك الحجز المرحلي في SCRIPE التعارض والحجز المزدوج عبر أقفال Redis الموزعة.

## الخطوة 1: هيكلة المنشآت متعددة الفروع

تحديد المواقع الجغرافية، المباني، والمناطق الرياضية مع الإحداثيات والوسوم.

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

## الخطوة 2: إنشاء الموارد القابلة للجدولة والهرميات

تهيئة الملاعب، الصالات، والمعدات كأصول ذرية أو مركبة مع فرض سعات قصوى.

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

## الخطوة 3: تكوين ساعات العمل وفترات التوقف

تعيين جداول العمل الأسبوعية، العطلات الرسمية، وفترات الصيانة.

## الخطوة 4: محرك الحجز المرحلي وحجب التعارض

اكتساب حجز مبدئي لمدة 15 دقيقة أثناء الدفع مع قفل فوري وتحرير تلقائي عند انتهاء الوقت.

## الخطوة 5: تقويم العمليات ونظرة الحجز الشاملة 360

إدارة شبكة التوزيع والترحيل، متابعة دورة حياة الحجز، ومعالجة التعديلات التشغيلية.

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

- [إدارة المنشآت والمرافق الرياضية](../../technical-docs/05-module-venue)
- [التسعير الديناميكي والمحاسبة بالقيد المزدوج](../../technical-docs/26-tutorials)


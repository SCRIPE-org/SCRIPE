# رحلة حجز المواقع والملاعب

شرح شامل لإعداد مواقع الملاعب وقفل أوقات الحجز في الوقت الفعلي ودورة حياة الحجوزات.

استكشف سير عمل عمليات المرافق الرياضية الكامل من إنشاء الملاعب إلى تسجيل وصول الحجز والإشعارات الآلية.

> [!NOTE]
> **حارس التزامن**
> 
> يمنع القفل الموزع عبر Redis الحجز المزدوج عبر محاولات حجز العملاء المتزامنة.

## الخطوة 1: تكوين الموقع والمرفق

حدد المجمعات الرياضية والصالات المغلقة والملاعب المفتوحة وأنواع الأرضيات وساعات العمل.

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

## الخطوة 2: التوفر في الوقت الفعلي وقفل الفترات الزمنية

استعلم عن جداول الملاعب الديناميكية واحصل على أقفال موزعة عابرة على فترات الحجز المحددة.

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

## الخطوة 3: حجز العميل وتدفق الدفع

أرسل تفاصيل الحجز واحسب الأسعار الديناميكية وانقل الحالة من معلق إلى محجوز.

## الخطوة 4: تخصيص المعدات والمدربين كإضافات

أرفق معدات التأجير وباقات الإضاءة وجلسات التدريب المعتمدة بحجوزات الملاعب النشطة.

## الخطوة 5: تسجيل الوصول برمز QR والتحكم في الدخول

أنشئ تصاريح QR مشفرة ومحددة زمنياً للتحقق من أجهزة بوابات الدخول وولوج الرواد.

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

- [إدارة المنشآت والمرافق الرياضية](../../technical-docs/05-module-venue)
- [رحلة التسعير والمالية](../../technical-docs/27-tutorials/tut-user-journeys)


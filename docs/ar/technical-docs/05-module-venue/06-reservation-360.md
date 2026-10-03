# نظرة الحجز الشاملة 360 ومحرك الحالات

حالات الحجز الكاملة، التعديلات التشغيلية، تسجيل حضور المشاركين، وسجل التدقيق التاريخي.

تجمع نظرة 360 كافة تفاصيل الحجز: بيانات العميل، إيصالات الدفع، تعديلات المواعيد، وتصاريح الدخول.

> [!TIP]
> **آلة الحالات المحدودة الصارمة**
> 
> تتحكم آلة حالات صارمة في دورة حياة الحجز من مسودة إلى مؤكد ومنتهٍ أو ملغى.

## دورة حياة حالات الحجز الكاملة

سجل تدقيق كامل يتتبع الحجز من المسودة الأولية وحتى الاكتمال أو الإلغاء.

<!-- Reservation Lifecycle Transitions -->
```text
State Transitions:
Draft ──► Held ──► Confirmed ──► CheckedIn ──► Completed
                    │                │
                    ├──► Cancelled   └──► NoShow
                    │
                    └──► Rescheduled
```

## التعديلات التشغيلية والترقيات

معالجة تمديد الوقت، تبديل الملاعب، وإضافة المعدات مع إعادة احتساب الأسعار آليًا.

## واجهات برمجة الحجز 360

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/reservations/{id}` | استرجاع التفاصيل الكاملة للحجز والمخطط الزمني للتدقيق | Bearer JWT | `venue.reservations.view` |
| `POST` | `/api/v1/venue/reservations/{id}/check-in` | تسجيل الحضور الفعلي للمشارك في المنشأة | Bearer JWT | `venue.reservations.update` |
| `POST` | `/api/v1/venue/reservations/{id}/reschedule` | إعادة جدولة الحجز إلى فترة زمنية جديدة | Bearer JWT | `venue.reservations.update` |

---

## See Also

- [إدارة المنشآت والمرافق الرياضية](../../technical-docs/05-module-venue)
- [مساحة عمل الحجز والأقفال المرحلية](../../technical-docs/05-module-venue)


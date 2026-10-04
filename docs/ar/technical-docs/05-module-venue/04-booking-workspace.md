# مساحة عمل الحجز والأقفال المرحلية

أقفال التزامن الموزعة، التزامن التفاؤلي، وأقفال الحجز المؤقتة لمدة 15 دقيقة.

تدير مساحة عمل الحجز دورة الحجز اللحظية، وتكتسب أقفالاً ذرية لمنع تعارض الحجوزات المتزامنة.

> [!TIP]
> **بروتوكول القفل ثنائي المراحل**
> 
> تكتسب الخطوة الأولى قفلاً مؤقتًا لمدة 15 دقيقة في Redis؛ وتثبت الخطوة الثانية الحجز عند استلام إشعار الدفع.

## دورة حياة الحجز المؤقت ثنائي المراحل

حجوزات مؤقتة لمدة 15 دقيقة تضمن حجز المكان للعميل أثناء عملية السداد.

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

## مخفض حالة العميل اللحظي

تحديثات توقعية للواجهة تضمن تزامن حالة الفترات عبر الجلسات النشطة.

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

## واجهات برمجة أقفال الحجز

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/venue/booking-holds` | اكتساب قفل ذري لمدة 15 دقيقة على فترة زمنية لمورد | Bearer JWT | `venue.holds.create` |
| `POST` | `/api/v1/venue/reservations/{id}/confirm` | تأكيد الحجز فور إتمام عملية الدفع بنجاح | Bearer JWT | `venue.reservations.update` |

---

## See Also

- [إدارة المنشآت والمرافق الرياضية](../../technical-docs/05-module-venue)
- [محرك التوفر وأشجار الفترات الزمنية](../../technical-docs/05-module-venue)
- [هرمية المرافق والحجوزات المتزامنة](../../technical-docs/26-tutorials)


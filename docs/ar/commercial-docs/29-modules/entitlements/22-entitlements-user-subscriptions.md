# اشتراكات المستخدمين

إدارة اشتراكات المستخدمين في الخطط من المستوى الثاني مع دورة حياة كاملة ومطابقة تلقائية وبوابات الميزات وخدمة ذاتية.

### 🔄 دورة حياة كاملة

مجاني ← تجريبي ← نشط ← متأخر السداد ← ملغى ← منتهي الصلاحية مع انتقال تلقائي.

### 🤖 مطابقة تلقائية

مهمة خلفية يومية تتولى انتهاء التجربة والتجديد التلقائي وانتهاء الصلاحية تلقائياً.

### 🎛️ بوابات الميزات

تحدد خدمة UserFeatureCheckerService الميزات المتاحة لكل مستخدم استناداً إلى خطته.

### 👤 خدمة ذاتية

يمكن للمستخدمين عرض حالة اشتراكهم عبر نقطة النهاية /me.

### 📋 سجل التدقيق

نمط الإلغاء والاستبدال غير القابل للتعديل يحتفظ بسجل كامل لكل دورة فوترة.

### 🔔 أحداث النطاق

أحداث الإنشاء والإلغاء والتجديد تغذي أنظمة خطافات الويب والإشعارات.

## دورة حياة الاشتراك

| Status | Description | Can Transition To |
| --- | --- | --- |
| Free | No billing, on free plan | Trial, Active |
| Trial | Trial period active | Active (auto-renew), Expired (no renew) |
| Active | Paid and current | PastDue, Cancelled, Expired |
| PastDue | Payment failed, grace period active | Active (recovered), Expired |
| Cancelled | Manually cancelled (terminal) | — |
| Expired | Period ended (terminal) | — |

## المطابقة التلقائية

| Job | Schedule | What it does |
| --- | --- | --- |
| UserSubscriptionReconciliationJob | Daily 5:00 AM UTC | Trial expiry, period expiry, auto-renewal |

---

## See Also

- [خطط المستأجرين](../../commercial-docs/29-modules/entitlements)
- [نظرة عامة على الصلاحيات](../../commercial-docs/29-modules/entitlements)
- [الفواتير والمدفوعات](../../commercial-docs/29-modules/entitlements)


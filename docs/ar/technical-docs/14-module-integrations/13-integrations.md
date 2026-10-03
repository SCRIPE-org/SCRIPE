# وحدة التكاملات

طبقة التكامل بين الآلات — ويبهوك خارجية مع HMAC-SHA256 وإدارة مفاتيح API وتوجيه الأحداث.

تمتلك وحدة التكاملات جميع اهتمامات التكامل بين الآلات. تقوم الويبهوك الخارجية بإخطار الأنظمة الخارجية عند حدوث أحداث SCRIPE. تتيح مفاتيح API للأنظمة الخارجية الاتصال بـ SCRIPE بدون OAuth.

## نظام الويبهوك

يخزّن WebhookSubscription عنوان URL وأنواع الأحداث وسر التوقيع HMAC-SHA256. عند كل حدث نطاقي يبحث WebhookDispatcher عن الاشتراكات النشطة ويرسل HTTP POST بخطأة X-SCRIPE-Signature-256.

## إدارة مفاتيح API

مفاتيح API ذات نطاق خاص بالمستأجر مع صلاحيات مفصولة بفواصل. قيم المفاتيح لا تُخزّن أبدًا — يُخزّن فقط التجزئة المشفرة (KeyHash) بعد التوليد.

## الأمان

جميع حمولات الويبهوك موقّعة بـ HMAC-SHA256. يجب على المستقبلين التحقق من التوقيع قبل المعالجة. مفاتيح API تستخدم bcrypt. دائرة التوقف تعطّل الاشتراكات بعد 10 إخفاقات متتالية.

## الصلاحيات

integrations.connections.view/create/update/delete | integrations.apikeys.view/create/revoke | integrations.webhooks.view/create/update/delete | integrations.events.view | integrations.export

---

## See Also

- [نمط Outbox](../../technical-docs/23-infrastructure)
- [خطافات الويب](../../technical-docs/14-module-integrations)
- [وحدة الاتصالات](../../technical-docs/13-module-communication)


# وحدة الاتصالات

خدمة تسليم الرسائل الأفقية — البريد الإلكتروني والرسائل القصيرة والإشعارات والقوالب وسجلات التسليم لجميع الوحدات.

تمتلك وحدة الاتصالات جميع عمليات تسليم الرسائل في SCRIPE. ترسل كل وحدة الرسائل عبر IMessageDispatcher وليس مباشرةً عبر SMTP أو Twilio.

## الهيكلة

تستدعي Identity والوحدات الأخرى IMessageDispatcher في Core.Application. تنفّذ وحدة الاتصالات هذه الواجهة عبر SendEmailCommandHandler وSendSmsCommandHandler.

## قوالب الرسائل

القوالب سجلات متعددة الإصدارات والقنوات (Email/SMS/InApp/Push). لكل قالب دورة حياة مسودة → منشورة. تعرض القوالب باستخدام Scriban مع روابط نموذج مكتوبة بالكامل.

## الوظائف الخلفية

تعيد MessageRetryJob محاولة التسليم كل 5 دقائق. CommunicationSoftDeleteCleanupJob يعمل كل ليلة الساعة 3 صباحًا لحذف السجلات المحذوفة بشكل مؤقت والأقدم من 30 يومًا.

## الصلاحيات

communication.templates.view/create/update/delete | communication.send.email/sms/notification/bulk | communication.logs.view | communication.preferences.manage | communication.channels.configure | communication.export

---

## See Also

- [وظائف الخلفية (Background Jobs)](../../technical-docs/23-infrastructure)
- [نمط Outbox](../../technical-docs/23-infrastructure)
- [modules/identity](../../modules/identity)


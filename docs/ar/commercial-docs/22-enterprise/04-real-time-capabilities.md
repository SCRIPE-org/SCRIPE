# التفاعل في الوقت الفعلي

تكامل WebSockets متطور يتيح لوحات معلومات حية بأقل من ثانية، وبثاً على مستوى النظام، وتتبعاً تعاونياً للحضور (Presence tracking).

يجب أن تكون تطبيقات المؤسسات الحديثة حية. تدمج SCRIPE لوحة خلفية موحدة (Backplane) لـ SignalR WebSocket موزعة ومحسنة للغاية، مما يوفر اتصالاً ثنائي الاتجاه في الوقت الفعلي لملايين العملاء المتزامنين.

## لوحة خلفية موزعة (WebSocket Backplane)

هل تقوم بتشغيل عقد (Nodes) واجهة برمجة تطبيقات متعددة؟ لا مشكلة. تقوم لوحة Redis الخلفية المُعدة مسبقاً بمزامنة رسائل WebSocket بشفافية عبر مجموعة Kubernetes بأكملها، مما يضمن أن يتلقى المستخدم المتصل بالعقدة A رسالة تم إنشاؤها بواسطة العقدة B.

<!-- SignalR Real-Time Architecture -->
```text
┌──────────────────────────────────────────────────────┐
│                  SignalR Hub Layer                    │
│                                                      │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐      │
│  │Notification│ │   Audit    │ │  Dashboard │      │
│  │    Hub     │ │    Hub     │ │    Hub     │      │
│  └─────┬──────┘ └─────┬──────┘ └─────┬──────┘      │
│        │              │              │               │
│        └──────────────┼──────────────┘               │
│                       │                              │
│  ┌────────────────────▼──────────────────────┐      │
│  │       Tenant-Scoped Group Management      │      │
│  │  Users auto-join tenant group on connect  │      │
│  └───────────────────────────────────────────┘      │
└──────────────────────────────────────────────────────┘
           │              │              │
     ┌─────▼─────┐ ┌─────▼─────┐ ┌─────▼─────┐
     │  Browser  │ │  Mobile   │ │  Desktop  │
     │  Client   │ │  Client   │ │  Client   │
     └───────────┘ └───────────┘ └───────────┘
```

## إشعارات عالمية فورية

يمكن لمركز الإشعارات الموحد للمنصة دفع التنبيهات المتعلقة بالمعاملات، وطلبات الموافقة، وتحذيرات النظام على الفور مباشرة إلى واجهة React دون قيام المتصفح بالاستعلام المتكرر (Polling) من الخادم، مما يقلل بشكل كبير من الحمل على قاعدة البيانات واستهلاك البطارية على أجهزة العملاء المحمولة.

| Feature | Description |
| --- | --- |
| Push notifications | Instant delivery via WebSocket — no polling required |
| Tenant isolation | Users only receive notifications for their tenant |
| Mark read/unread | Individual or bulk mark operations |
| Notification bell UI | Real-time count badge with dropdown |
| Offline queue | Missed notifications delivered on reconnect |
| Type-based channels | Subscribe to specific notification categories |

## لوحات معلومات حية بأقل من ثانية

توقف عن إجبار مستخدميك على تحديث الصفحة. تقوم لوحات المعلومات التشغيلية بإعادة العرض ديناميكياً في الجزء من الثانية الدقيق الذي تتغير فيه مقاييس قاعدة البيانات الأساسية، مما يوفر ميزة تنافسية هائلة لتطبيقات الإرسال (Dispatch)، والتداول، والمراقبة.

### bar-chart عرض التتبع الديناميكي (Telemetry)

تتحرك نقاط بيانات المخططات (Charts) على الشاشة في اللحظة التي يتم فيها نشر حدث في الواجهة الخلفية.

### zap بث جنائي في الوقت الفعلي

بث السجلات الأمنية والتدقيقية الحرجة مباشرة إلى لوحات معلومات المسؤولين فور حدوثها على مستوى العالم.

### users تتبع حضور المستخدمين والقفل

إشارة مرئية عندما يقوم زميل بتعديل كيان محدد بفاعلية لمنع الكتابة الفوقية المنطقية (Overwrites).

### shield بث فوري للتهديدات

بث تغييرات البروتوكولات الأمنية الحرجة التي تجبر العملاء على إعادة المصادقة فوراً.

## مقياس عالمي مدعوم بـ Redis

| Feature | Single Server | Redis Backplane | Azure SignalR |
| --- | --- | --- | --- |
| Concurrent connections | ~5,000 | ~50,000+ | ~100,000+ |
| Multi-server support | No | Yes | Yes |
| Sticky sessions needed | No | No | No |
| Infrastructure cost | Included | Redis server | Pay-per-unit |
| Best for | Small teams | Growing orgs | Enterprise scale |

---

## See Also

- [محرك التدقيق والامتثال](../../commercial-docs/22-enterprise)
- [العولمة (i18n) للمؤسسات](../../commercial-docs/22-enterprise)


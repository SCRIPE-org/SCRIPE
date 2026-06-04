# بنية تحتية مرنة للبريد الإلكتروني

تسليم بريد إلكتروني للمعاملات غير متزامن وقائم على قوائم الانتظار (Queues) مع قوالب Scriban الغنية والقابلة للتخصيص.

يجب ألا تعيق اتصالات المعاملات (Transactional Communications) طلبات واجهة برمجة التطبيقات أبداً. تتضمن SCRIPE نظام إرسال قائم على قوائم الانتظار (Outbox-pattern) يستفيد من عمليات العمال (Workers) في الخلفية لضمان تسليم بريد إلكتروني سريع للغاية وموثوق عبر SMTP القياسي أو واجهات برمجة التطبيقات المباشرة (REST) مثل SendGrid و Mailgun.

## مسار المعاملات (Transactional Pipeline)

**Email Delivery Pipeline**

```mermaid
graph LR
    trigger["Business Event"]
    resolve(["Resolve Template"])
    render(["Scriban Render"])
    queue{{"Channel Queue"}}
    send(["SMTP / SendGrid"])
    retry["Retry on Failure"]
    trigger --> resolve
    resolve --> render
    render --> queue
    queue --> send
    send -->|"Failed"| retry
```

## مزودو نقل محايدون

| Provider | Configuration | Use Case |
| --- | --- | --- |
| SMTP | Host, port, credentials | Self-hosted, on-premise |
| SendGrid | API key | Cloud, high-volume delivery |
| Mailgun | API key + domain | Developer-friendly API |
| Amazon SES | Access key + region | AWS infrastructure |
| Custom | Implement IEmailSender | Any provider via adapter |

## قوالب Scriban الذكية

اكتب المنطق مباشرة داخل تخطيطات البريد الإلكتروني الخاص بك. باستخدام لغة قوالب Scriban فائقة السرعة، يمكنك تنفيذ كتل شرطية (if/else)، والتكرار عبر العناصر (Loops)، وتنسيق التواريخ بشكل مثالي دون تسريب منطق الأعمال إلى طبقة التطبيق الخاصة بك.

| Feature | Description |
| --- | --- |
| Scriban engine | Full Liquid-compatible templating with loops, conditions, filters |
| Bilingual | Arabic and English templates with automatic language detection |
| Placeholder validation | Schema-validated variables prevent runtime template errors |
| Live preview | WYSIWYG editor with real-time rendering in the admin panel |
| Version history | Track template changes with rollback capability |

## ميزات تسليم البريد المؤسسي

### zap إرساليات الخلفية (Background Dispatches)

تستجيب واجهات برمجة التطبيقات في أقل من 50 مللي ثانية، بينما يتم تفويض معالجات السلاسل النصية الثقيلة ومكالمات الشبكة الخارجية إلى خدمات الخلفية المستمرة.

### globe توجيه القوالب ثنائي اللغة

اكتشاف اللغات المحلية للمستأجرين تلقائياً وإرسال رسائل بريد إلكتروني HTML مخصصة بعمق باللغة العربية (RTL) أو الإنجليزية (LTR) من قوالب مصنفة بدقة.

### shield التراجع الأسي (Exponential Backoff)

التعامل بأناقة مع انقطاعات الشبكة المؤقتة أو حدود المعدل (Rate-limits) من المزودين الخارجيين مع سياسات إعادة المحاولة المرنة والمدمجة والقابلة للتكوين.

### bar-chart تتبع التدقيق والتسليم

سجل مُعرّف الإرسال، والطابع الزمني الدقيق، واستجابة المزود لكل بريد إلكتروني يتم إرساله، مما ينشئ مسار تدقيق لا يمكن إنكاره.

## تكوينات SMTP ديناميكية

<!-- Email Configuration -->
```json
{
  "EmailSettings": {
    "Provider": "smtp",
    "FromEmail": "no-reply@scripe.com",
    "FromName": "SCRIPE Platform",
    "Smtp": {
      "Host": "smtp.office365.com",
      "Port": 587,
      "EnableSsl": true
    },
    "RetryPolicy": {
      "MaxRetries": 3,
      "BackoffSeconds": [30, 120, 600]
    }
  }
}
```

---

## See Also

- [إرسال Webhook بحجم ضخم](../../commercial-docs/16-integration)
- [قوالب الرسائل الديناميكية](../../commercial-docs/12-enterprise)


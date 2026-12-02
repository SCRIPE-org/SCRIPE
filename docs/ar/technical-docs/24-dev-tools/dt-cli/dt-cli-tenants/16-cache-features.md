# توثيق Cache Feat

مرجع معماري ودليل تشغيلي شامل لـ cacheFeat ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ cacheFeat، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

```mermaid
graph TD
    query(["عقدة Query"])
    l1(["عقدة L1"])
    redis{{"عقدة Redis"}}
    db(["عقدة Db"])
    query -->|"انتقال CheckL1"| l1
    l1 -->|"انتقال CheckRedis"| redis
    redis -->|"انتقال MissDb"| db
```

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### Cache Metrics

```bash
$ scripe cache stats
محرك SCRIPE: تم التنفيذ بنجاح لـ [Stats]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Flush Module Cache

```bash
$ scripe cache flush -m Billing --pattern 'invoices:*'
محرك SCRIPE: تم التنفيذ بنجاح لـ [Flush]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Test Webhook

```bash
$ scripe webhook test Billing.InvoiceCreated --target http://localhost:8080/hook
محرك SCRIPE: تم التنفيذ بنجاح لـ [Webhook]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Feature Toggle

```bash
$ scripe feature toggle Invoicing.AdvancedReports --enable
محرك SCRIPE: تم التنفيذ بنجاح لـ [Toggle]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

## توثيق Cache Feat

### أمر CacheFlush

يمسح مفاتيح ذاكرة التخزين المؤقت L2 في Redis الخاصة بالمستأجر أو العامة، مع الحفاظ على رموز المصادقة والأقفال الموزعة النشطة.

<!-- Syntax & Example -->
```bash
$ scripe cache flush [-m <module>] [--pattern <pattern>] [--all]

# Real-world usage:
$ scripe cache flush -m Billing --pattern 'invoices:*'
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| -m, --module <name> | string | all | Target module namespace to invalidate |
| --pattern <pattern> | string (glob) | * | Redis key pattern filter (e.g., 'tenant:*:rates') |
| --all | boolean | false | Completely flush entire Redis database (requires confirmation) |

### أمر CacheStats

يقدم تقارير في الوقت الفعلي عن استهلاك ذاكرة Redis، ونسب الإصابة/الفقد، وعدد المفاتيح، وتشبع تجمع الاتصالات.

<!-- Syntax & Example -->
```bash
$ scripe cache stats [--json]

# Real-world usage:
$ scripe cache stats
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --json | boolean | false | Output hit/miss ratios, key counts, and memory consumption as JSON |

### أمر WebhookTest

يرسل حمولة ويب هوك اختبارية إلى نقاط نهاية المستأجر المسجلة لاختبار التحقق من توقيع HMAC والتسليم.

<!-- Syntax & Example -->
```bash
$ scripe webhook test <eventType> --target <url> [--secret <key>]

# Real-world usage:
$ scripe webhook test Billing.InvoiceCreated --target https://webhook.site/test
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <eventType> | string (required) | - | Domain event type identifier to simulate (e.g., Billing.InvoiceCreated) |
| --target <url> | string (URI, required) | - | HTTP endpoint destination to receive signed webhook payload |
| --secret <key> | string | auto | Shared secret used to compute X-Signature-SHA256 HMAC header |

### أمر FeatToggle

يبدل تشغيل ميزات المنصة ديناميكيا مع نشر فوري أثناء التشغيل عبر Redis pub/sub دون الحاجة لإعادة التشغيل.

<!-- Syntax & Example -->
```bash
$ scripe feature toggle <featureName> [--enable|--disable] [--tenant <id>]

# Real-world usage:
$ scripe feature toggle Billing.MultiCurrency --enable
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <featureName> | string (required) | - | Feature flag key declared in module specification |
| --enable | boolean | false | Activate the feature flag globally or for designated tenant |
| --disable | boolean | false | Deactivate the feature flag immediately |
| --tenant <id> | guid | - | Scope feature toggle to an individual tenant workspace |

### أمر FeatList

يسرد جميع ميزات المنصة والوحدات مع حالة النشر الحالية وتجاوزات المستأجرين وقيود الحصص.

<!-- Syntax & Example -->
```bash
$ scripe feature list [--module <name>] [--json]

# Real-world usage:
$ scripe feature list
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --module <name> | string | all | Filter feature flags by declaring module |
| --json | boolean | false | Format active/inactive feature matrix as JSON |

> [!NOTE]
> **توثيق Cache Feat**
> 
> مرجع معماري ودليل تشغيلي شامل لـ cacheFeat ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)


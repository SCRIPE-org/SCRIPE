# توثيق Code Domain

مرجع معماري ودليل تشغيلي شامل لـ codeDomain ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ codeDomain، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

```mermaid
graph TD
    entity(["عقدة Entity"])
    sm{{"عقدة Sm"}}
    event(["عقدة Event"])
    outbox(["عقدة Outbox"])
    entity -->|"انتقال Transition"| sm
    sm -->|"انتقال Raise"| event
    event -->|"انتقال Capture"| outbox
```

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### Domain Event

```bash
$ scripe new-event Billing InvoicePaid -p "InvoiceId:Guid,Amount:decimal"
محرك SCRIPE: تم التنفيذ بنجاح لـ [Event]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Ardalis Specification

```bash
$ scripe new-spec Billing Invoice --filter "status,dateRange,customer"
محرك SCRIPE: تم التنفيذ بنجاح لـ [Spec]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### State Machine DSL

```bash
$ scripe new-state-machine Billing Invoice --spec "Status:Send=Draft~Sent/Pay=Sent|Overdue~Paid"
محرك SCRIPE: تم التنفيذ بنجاح لـ [Sm]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Cross-Module Contract

```bash
$ scripe new-contract Billing CustomerContract
محرك SCRIPE: تم التنفيذ بنجاح لـ [Contract]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

## توثيق Code Domain

### أمر NewEvent

ينشئ سجل حدث نطاق AstraFlow مع التقاط معاملات صندوق الصادر وهيكل معالج الأحداث.

<!-- Syntax & Example -->
```bash
$ scripe new-event <module> <event> -p "<properties>" [--dry-run]

# Real-world usage:
$ scripe new-event Billing InvoiceIssued -p "InvoiceId:Guid,TenantId:Guid,TotalAmount:decimal"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Owning domain module |
| <event> | string (required) | - | Event record name (e.g., InvoiceIssued) |
| -p, --properties <props> | string (DSL) | - | Comma-separated Name:Type properties |
| --dry-run | boolean | false | Preview event contract without writing |

### أمر NewSpec

ينشئ فلاتر استعلام Ardalis.Specification قابلة لإعادة الاستخدام مع شروط البحث والفرز متعدد الأعمدة وترقيم الصفحات.

<!-- Syntax & Example -->
```bash
$ scripe new-spec <module> <entity> --filter "<filters>" [--dry-run]

# Real-world usage:
$ scripe new-spec Billing Invoice --filter "status,client,search"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Entity name for specification queries |
| --filter <filters> | string (comma-separated) | - | Filter predicates to scaffold into query specification |
| --dry-run | boolean | false | Preview specification class |

### أمر NewValidator

يولد فئات قواعد FluentValidation لفرض القيود التجارية وحدود النصوص وأنماط الفشل المتعاقب.

<!-- Syntax & Example -->
```bash
$ scripe new-validator <module> <command> -p "<properties>" [--dry-run]

# Real-world usage:
$ scripe new-validator Billing CreateInvoice -p "Title:required:maxLength(200),Amount:greaterThan(0)"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <command> | string (required) | - | Command to validate (e.g., CreateInvoice) |
| -p, --properties <props> | string (DSL) | - | Property validation rules DSL |
| --dry-run | boolean | false | Preview FluentValidation class |

### أمر NewEnum

يولد تعدادات نطاق قوية الأنواع مع مؤشرات عددية صريحة وسمات تسلسل JSON كنصوص.

<!-- Syntax & Example -->
```bash
$ scripe new-enum <module> <name> "<values>" [--dry-run]

# Real-world usage:
$ scripe new-enum Billing InvoiceStatus "Draft,Sent,Paid,Overdue,Cancelled"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <name> | string (required) | - | Enum type name |
| <values> | string (comma-separated) | - | Enum member identifiers |
| --dry-run | boolean | false | Preview enum declaration |

### أمر NewStateMachine

ينشئ آلة حالات منتهية تدير انتقالات دورة حياة الكيان مع شروط الحماية وخطافات الأحداث.

<!-- Syntax & Example -->
```bash
$ scripe new-state-machine <module> <entity> --spec "<spec>" [--dry-run]

# Real-world usage:
$ scripe new-state-machine Billing Invoice --spec "Status:Send=Draft~Sent/MarkPaid=Sent|Overdue~Paid"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Entity possessing the enum state field |
| --spec <spec> | string (DSL) | - | State transition DSL: "Field:Action=From~To/Action2=From1|From2~To" |
| -p, --properties <props> | string (DSL) | - | Validate state states against entity property DSL |
| --dry-run | boolean | false | Preview state machine and generated xUnit tests |

### أمر NewContract

يحدد عقود الواجهات عبر الوحدات في Core دون تقديم تبعيات فعلية بين المشاريع.

<!-- Syntax & Example -->
```bash
$ scripe new-contract <module> <name> [--dry-run]

# Real-world usage:
$ scripe new-contract Billing CustomerReadContract
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Owning module exposing the contract |
| <name> | string (required) | - | Contract interface and summary record name |
| --dry-run | boolean | false | Preview contract files |

### أمر EvolveEntity

يطبق إضافات الخصائص غير الكاسرة أو تحويلات الأنواع على كيانات النطاق الحالية مع تلميحات الترحيل.

<!-- Syntax & Example -->
```bash
$ scripe evolve-entity <module> <entity> -p "<properties>" [--dry-run]

# Real-world usage:
$ scripe evolve-entity Billing Invoice -p "TaxExemptReason:string?,DiscountPercentage:decimal:default(0)"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Target module |
| <entity> | string (required) | - | Target entity to evolve |
| -p, --properties <props> | string (DSL) | - | New property definitions to append to Entity & EF configuration |
| --dry-run | boolean | false | Preview AST property modifications |

> [!NOTE]
> **توثيق Code Domain**
> 
> مرجع معماري ودليل تشغيلي شامل لـ codeDomain ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Code App](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)


# التحكم الدقيق في الوصول

محرك تحكم في الوصول قائم على الأدوار (RBAC) صارم رياضياً وذو نطاق هرمي مصمم خصيصاً لتطبيقات B2B متعددة المستأجرين الضخمة.

في بيئة B2B SaaS، تعتبر 'المسؤول' و'المستخدم' أدواراً غير كافية على الإطلاق. توفر SCRIPE محرك أدوار وصلاحيات دقيق للغاية ومتعدد المستأجرين بطبيعته يتيح لعملاء المؤسسات لديك رسم خريطة واضحة لوصول النظام إلى تسلسلاتهم الهرمية المعقدة للشركات.

## التفويض القائم على القدرات (Capability-Based Authorization)

بدلاً من كتابة فحوصات أدوار صلبة (مثل `if (user.Role == 'Admin')`)، تتحقق SCRIPE من القدرات الدقيقة (`[HasPermission(Permissions.Invoices.Delete)]`). هذا يفصل منطق تفويض الأعمال الخاص بك تماماً عن الطبيعة المتغيرة باستمرار للمسميات الوظيفية.

**RBAC Authorization Flow**

```mermaid
graph TD
    req["API Request with JWT"]
    extract(["Extract User Permissions from Token"])
    check(["Check Required Permission"])
    field{{"Apply Field-Level Restrictions"}}
    allow(["Request Authorized ✓"])
    deny["403 Forbidden ✗"]
    req --> extract
    extract --> check
    check -->|"Has permission"| field
    check -->|"No permission"| deny
    field --> allow
```

## التجميع المنطقي للصلاحيات

| Category | Permissions | Description |
| --- | --- | --- |
| Users | View, Create, Update, Delete, Export | User account management |
| Roles | View, Create, Update, Delete | Role definition and assignment |
| Tenants | View, Create, Update, Deactivate | Tenant lifecycle management |
| Audit | View, Export, Delete | Audit trail access |
| Settings | View, Update | System configuration |
| HR | View, Create, Update, Delete, Export | Human resources module |
| User Groups | View, Create, Update, Delete | Group-based role and restriction batch assignment |
| Custom | Dynamically registered per module | Module-specific permissions |

## أدوار نظام غير قابلة للتغيير (Immutable)

أدوار النظام القياسية (مثل 'Tenant_Admin') مقفلة فعلياً ولا يمكن للمستخدمين النهائيين حذفها أو تكوينها بشكل خاطئ وكارثي، مما يضمن استقرار المنصة الأساسي.

<!-- Field-Level Restriction Example -->
```json
{
  "role": "HR Manager",
  "restrictedFields": {
    "Employee": ["salary", "ssn", "bankAccount"],
    "User": ["passwordHash", "securityStamp"]
  },
  "effect": "Fields are automatically removed from API responses"
}
```

## ميزات التحكم في وصول المؤسسات

### shield الوراثة المقيدة بالنطاق (Scope-Restricted Inheritance)

منع تصعيد الامتيازات (Escalation of privilege) عن طريق ضمان استحالة قيام المستخدمين رياضياً بمنح صلاحيات لا يمتلكونها.

### users استنساخ الأدوار بدون احتكاك

يمكن للمسؤولين استنساخ مصفوفات الصلاحيات المعقدة على الفور لإنشاء أدوار أقسام جديدة بسرعة.

### building أدوار معزولة بالمستأجر

تكوينات الأدوار تنتمي حصرياً إلى المستأجر (Tenant). إن 'المدير' في المستأجر A يمتلك حدوداً مختلفة تماماً عن 'المدير' في المستأجر B.

### zap اكتشاف الصلاحيات في وقت التشغيل

تقوم الوحدات (Modules) بتسجيل صلاحياتها المتاحة ديناميكياً عند تمهيد التطبيق، مما لا يتطلب أي كود مشفر مسبقاً (Hardcoding).

---

## See Also

- [تعدد المستأجرين للمؤسسات (Enterprise Multi-Tenancy)](../../commercial-docs/12-enterprise)
- [المصادقة والأمان](../../commercial-docs/13-security)


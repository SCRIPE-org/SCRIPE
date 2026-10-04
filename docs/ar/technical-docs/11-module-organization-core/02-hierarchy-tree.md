# الهيكل التنظيمي متعدد المستويات

الكيانات القانونية، وحدات الأعمال الاستراتيجية، الفروع الإقليمية، والمجمعات التشغيلية.

يحدد جوهر المنظمة المخطط الهيكلي للمؤسسة عبر 5 مستويات تشغيلية هرمية متكاملة.

> [!NOTE]
> **عزل النطاق التشغيلي الصارم**
> 
> يرث كل سجل تشغيلي فرعي الحدود المؤسسية الدقيقة للعقدة التنظيمية الأم.

## تسلسل هرمي تنظيمي خماسي المستويات

الشركة القابضة -> الكيان القانوني -> وحدة الأعمال -> الفرع الإقليمي -> المجمع الفعلي.

<!-- 5-Tier Organizational Hierarchy Structure -->
```text
Level 1: Legal Entity [Acme Holding Corp, Delaware LLC]
└── Level 2: Branch [Europe Regional Hub - London]
    └── Level 3: Department [Sports & Athletics Facilities]
        └── Level 4: Business Unit [Olympic Stadium Complex]
            └── Level 5: Operational Team [Groundskeeping & Court Prep]
```

## نطاق الاختصاص المالي والضريبي

ربط الكيانات القانونية الفردية بتسجيلات ضريبة القيمة المضافة والمعرفات الضريبية والاختصاصات التجارية.

## واجهات برمجة تطبيقات شجرة المنظمة

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/organization-core/branches` | سرد الفروع التشغيلية ضمن الكيان القانوني | Bearer JWT | `org.branches.view` |
| `POST` | `/api/v1/organization-core/legal-entities` | استرداد تكوينات الكيان القانوني المؤسسي | Bearer JWT | `org.entities.manage` |

---

## See Also

- [وحدة نواة المؤسسة (Organization Core)](../../technical-docs/11-module-organization-core)
- [الحوكمة والتفويض عبر الفروع](../../technical-docs/11-module-organization-core)


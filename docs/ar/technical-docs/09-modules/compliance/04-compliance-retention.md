# سياسات الاحتفاظ بالبيانات

تحديد فترات الاحتفاظ بالبيانات وإجراءات انتهاء الصلاحية الآلية (حذف أو إخفاء هوية) للامتثال للمادة 5(1)(ه) من GDPR.

تحدد سياسات الاحتفاظ بالبيانات المدة التي يجب فيها الاحتفاظ بفئات محددة من البيانات وما يحدث عند انتهاء فترة الاحتفاظ. تطبق NEXORA هذه السياسات تلقائياً عبر مهام الخلفية.

## [modules.compliance.retention.flowTitle]

**[modules.compliance.retention.flowTitle]**

```mermaid
graph TD
    policy(["Retention Policy"])
    %% policy: Defines entity type, age limit, and destruction strategy
    enforcement(["Retention Enforcement Job"])
    %% enforcement: Weekly job to evaluate policies
    execution{{"Retention Execution"}}
    %% execution: Audit trail of the destruction action
    action(["Data Destruction"])
    %% action: Hard deletion or Anonymization via ISuspendableModule
    policy -->|"scanned by"| enforcement
    enforcement -->|"triggers"| action
    action -->|"logs"| execution
```

## [modules.compliance.retention.entitiesTitle]

| [modules.compliance.retention.entityName] | [modules.compliance.retention.entityDesc] |
| --- | --- |
| RetentionPolicy | [modules.compliance.retention.entityPolicyDesc] |
| RetentionExecution | [modules.compliance.retention.entityExecDesc] |

---

## See Also

- [وحدة الامتثال](../../technical-docs/09-modules/compliance)
- [وظائف الخلفية (Background Jobs)](../../technical-docs/07-infrastructure)


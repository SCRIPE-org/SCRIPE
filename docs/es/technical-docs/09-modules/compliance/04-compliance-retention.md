# Data Retention Policies

[modules.compliance.retention.intro]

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

- [Compliance Module](../../technical-docs/09-modules/compliance)
- [Trabajos en Segundo Plano (Background Jobs)](../../technical-docs/07-infrastructure)


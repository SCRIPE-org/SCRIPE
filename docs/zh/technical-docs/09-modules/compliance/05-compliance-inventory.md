# 数据清单

平台处理的所有个人数据类别的注册表——GDPR第30条处理活动记录 (RoPA) 要求。

数据清单是平台处理的所有个人数据类别的结构化注册表。根据GDPR第30条，控制者必须维护处理活动记录（RoPA）——数据清单即是SCRIPE对此要求的实现。

> [!NOTE]
> **[modules.compliance.inventory.infoTitle]**
> 
> [modules.compliance.inventory.infoContent]

## [modules.compliance.inventory.sensitivityTitle]

[modules.compliance.inventory.sensitivityIntro]

| [modules.compliance.inventory.sensLevel] | [modules.compliance.inventory.sensDesc] | [modules.compliance.inventory.sensExamples] |
| --- | --- | --- |
| Public | [modules.compliance.inventory.sensPublicDesc] | [modules.compliance.inventory.sensPublicEx] |
| Internal | [modules.compliance.inventory.sensInternalDesc] | [modules.compliance.inventory.sensInternalEx] |
| Confidential | [modules.compliance.inventory.sensConfDesc] | [modules.compliance.inventory.sensConfEx] |
| Restricted | [modules.compliance.inventory.sensRestDesc] | [modules.compliance.inventory.sensRestEx] |

## [modules.compliance.inventory.structureTitle]

[modules.compliance.inventory.structureIntro]

<!-- DataInventoryItem.cs -->
```csharp
public class DataInventoryItem : AuditableEntity<Guid>
{
    public Guid TenantId { get; set; }
    
    // E.g., "Users", "Invoices", "AuditLogs"
    [MaxLength(200)]
    public string EntityName { get; set; } = null!;
    
    // E.g., "Email", "IP Address"
    [MaxLength(200)]
    public string FieldName { get; set; } = null!;
    
    public SensitivityLevel Sensitivity { get; set; }
    
    // Identifies the system or module that owns this data
    [MaxLength(200)]
    public string StorageSystem { get; set; } = null!;
}
```

## [modules.compliance.inventory.entitiesTitle]

| [modules.compliance.inventory.field] | [modules.compliance.inventory.type] | 平台处理的所有个人数据类别的注册表——GDPR第30条处理活动记录 (RoPA) 要求。 |
| --- | --- | --- |
| EntityName | String | [modules.compliance.inventory.fEntityName] |
| FieldName | String | [modules.compliance.inventory.fFieldName] |
| Sensitivity | Enum | [modules.compliance.inventory.fSensitivity] |
| StorageSystem | String | [modules.compliance.inventory.fStorageSystem] |
| LegalBasis | String | [modules.compliance.inventory.fLegalBasis] |
| RetentionPolicyId | Guid? | [modules.compliance.inventory.fRetentionId] |

## API端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/data-inventory` | [modules.compliance.inventory.epList] | AdminOnly | `compliance_data_inventory.view` |
| `POST` | `/api/v1/compliance/data-inventory` | [modules.compliance.inventory.epCreate] | AdminOnly | `compliance_data_inventory.manage` |
| `PUT` | `/api/v1/compliance/data-inventory/{id}` | [modules.compliance.inventory.epUpdate] | AdminOnly | `compliance_data_inventory.manage` |

---

## See Also

- [合规模块](../../technical-docs/09-modules/compliance)


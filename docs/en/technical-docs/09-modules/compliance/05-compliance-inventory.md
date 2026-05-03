# Data Inventory

A registry of all personal data categories the platform processes — required for GDPR Article 30 Records of Processing Activities (RoPA).

The Data Inventory is a structured registry of all personal data categories that the platform processes. Under GDPR Article 30, controllers must maintain Records of Processing Activities (RoPA) — the Data Inventory is NEXORA's implementation of this requirement.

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

---

## See Also

- [Compliance Module](../../technical-docs/09-modules/compliance)


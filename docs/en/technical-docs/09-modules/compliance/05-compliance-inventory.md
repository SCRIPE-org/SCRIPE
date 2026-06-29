# Data Inventory

A registry of all personal data categories the platform processes — required for GDPR Article 30 Records of Processing Activities (RoPA).

The Data Inventory is a structured registry of all personal data categories that the platform processes. Under GDPR Article 30, controllers must maintain Records of Processing Activities (RoPA) — the Data Inventory is SCRIPE's implementation of this requirement.

> [!NOTE]
> **[modules.compliance.inventory.infoTitle]**
> 
> [modules.compliance.inventory.infoContent]

## [modules.compliance.inventory.flowTitle]

[modules.compliance.inventory.flowIntro]

```mermaid
graph TD
    module_seed(["[modules.compliance.inventory.nodeSeed]"])
    %% module_seed: [modules.compliance.inventory.descSeed]
    discover(["[modules.compliance.inventory.nodeDiscover]"])
    %% discover: [modules.compliance.inventory.descDiscover]
    matching{{"[modules.compliance.inventory.nodeMatching]"}}
    %% matching: [modules.compliance.inventory.descMatching]
    classify(["[modules.compliance.inventory.nodeClassify]"])
    %% classify: [modules.compliance.inventory.descClassify]
    legal_basis(["[modules.compliance.inventory.nodeLegal]"])
    %% legal_basis: [modules.compliance.inventory.descLegal]
    policy_link{{"[modules.compliance.inventory.nodeLink]"}}
    %% policy_link: [modules.compliance.inventory.descLink]
    ropa(["[modules.compliance.inventory.nodeRopa]"])
    %% ropa: [modules.compliance.inventory.descRopa]
    export(["[modules.compliance.inventory.nodeExport]"])
    %% export: [modules.compliance.inventory.descExport]
    module_seed -->|"[modules.compliance.inventory.connSeedDiscover]"| discover
    discover -->|"[modules.compliance.inventory.connDiscoverMatching]"| matching
    matching -->|"[modules.compliance.inventory.connMatchingClassify]"| classify
    classify -->|"[modules.compliance.inventory.connClassifyLegal]"| legal_basis
    legal_basis -->|"[modules.compliance.inventory.connLegalLink]"| policy_link
    policy_link -->|"[modules.compliance.inventory.connLinkRopa]"| ropa
    ropa -->|"[modules.compliance.inventory.connRopaExport]"| export
```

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
    public Guid? TenantId { get; set; }

    [Required, MaxLength(100)]
    public string ModuleName { get; set; } = null!;

    [Required, MaxLength(200)]
    public string EntityName { get; set; } = null!;

    [Required, MaxLength(200)]
    public string FieldName { get; set; } = null!;

    [MaxLength(1000)]
    public string? Description { get; set; }

    [MaxLength(2000)]
    public string? Note { get; set; }

    [MaxLength(100)]
    public string DataCategory { get; set; } = "Identity";

    public bool IsAnonymizedOnErasure { get; set; } = true;

    public bool IsIncludedInExport { get; set; } = true;

    [MaxLength(100)]
    public string LegalBasis { get; set; } = "contract";

    public new bool IsActive { get; set; } = true;
}
```

## [modules.compliance.inventory.entitiesTitle]

| [modules.compliance.inventory.field] | [modules.compliance.inventory.type] | A registry of all personal data categories the platform processes — required for GDPR Article 30 Records of Processing Activities (RoPA). |
| --- | --- | --- |
| TenantId | Guid? | [modules.compliance.inventory.fTenantId] |
| ModuleName | String | [modules.compliance.inventory.fModuleName] |
| EntityName | String | [modules.compliance.inventory.fEntityName] |
| FieldName | String | [modules.compliance.inventory.fFieldName] |
| Description | String? | [modules.compliance.inventory.fDescription] |
| Note | String? | [modules.compliance.inventory.fNote] |
| DataCategory | String | [modules.compliance.inventory.fDataCategory] |
| IsAnonymizedOnErasure | Boolean | [modules.compliance.inventory.fIsAnonymizedOnErasure] |
| IsIncludedInExport | Boolean | [modules.compliance.inventory.fIsIncludedInExport] |
| LegalBasis | String | [modules.compliance.inventory.fLegalBasis] |
| IsActive | Boolean | [modules.compliance.inventory.fIsActive] |

## API Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/data-inventory` | [modules.compliance.inventory.epList] | AdminOnly | `compliance_data_inventory.view` |
| `POST` | `/api/v1/compliance/data-inventory` | [modules.compliance.inventory.epCreate] | AdminOnly | `compliance_data_inventory.manage` |
| `PUT` | `/api/v1/compliance/data-inventory/{id}` | [modules.compliance.inventory.epUpdate] | AdminOnly | `compliance_data_inventory.manage` |

---

## See Also

- [Compliance Module](../../technical-docs/09-modules/compliance)


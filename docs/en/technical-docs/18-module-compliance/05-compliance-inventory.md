# Data Inventory

A registry of all personal data categories the platform processes — required for GDPR Article 30 Records of Processing Activities (RoPA).

The Data Inventory is a structured registry of all personal data categories that the platform processes. Under GDPR Article 30, controllers must maintain Records of Processing Activities (RoPA) — the Data Inventory is SCRIPE's implementation of this requirement.

> [!NOTE]
> **Data Inventory (RoPA)**
> 
> A comprehensive registry of personal data categories mapped across all modules, satisfying GDPR Article 30 Records of Processing Activities.

## Data Discovery & Mapping Flow

Automated and manual discovery workflows for cataloging PII fields, sensitivity levels, and cross-border data transfer destinations.

```mermaid
graph TD
    module_seed(["Module Seed"])
    %% module_seed: Pre-configured baseline inventory schemas loaded on module installation.
    discover(["Automated Discovery"])
    %% discover: Scans database catalogs and metadata to detect personal data fields.
    matching{{"Pattern Matching"}}
    %% matching: Applies heuristic and regex classifiers against known PII patterns.
    classify(["Classification"])
    %% classify: Tags identified fields with sensitivity levels and category labels.
    legal_basis(["Legal Basis"])
    %% legal_basis: Assigns lawful processing grounds (Art 6 Consent, Contract, Legal Obligation).
    policy_link{{"Policy Linking"}}
    %% policy_link: Associates inventory fields with applicable retention and destruction schedules.
    ropa(["ROPA Generation"])
    %% ropa: Compiles Article 30 Records of Processing Activities documentation.
    export(["Export & Audit"])
    %% export: Generates tamper-evident audit packages and compliance reports.
    module_seed -->|"Seed to Discovery"| discover
    discover -->|"Discovered to Matching"| matching
    matching -->|"Matching to Classification"| classify
    classify -->|"Classification to Legal Basis"| legal_basis
    legal_basis -->|"Legal Basis to Retention Link"| policy_link
    policy_link -->|"Link to ROPA Compilation"| ropa
    ropa -->|"ROPA to Audit Export"| export
```

## Sensitivity Classifications

Categorization of data into Public, Internal, Confidential, and Restricted PII tiers to enforce appropriate encryption and masking controls.

| Sensitivity Level | Description | Typical Data Fields |
| --- | --- | --- |
| Public | Publicly accessible business information with zero privacy risk. | Company name, public email, corporate phone, published addresses. |
| Internal | Operational data accessible to authorized employees without elevated privacy risks. | Internal user ID, employee badge, team code, system metadata. |
| Confidential | Personally identifiable information (PII) requiring strict access controls and lawful basis. | Personal email, mobile number, home address, device identifiers, IP addresses. |
| Restricted | Special category data subject to heightened regulatory safeguards and statutory restrictions. | Government national IDs, passwords, financial records, biometric signatures. |

## Inventory Metadata Schema

Data dictionary schema detailing field names, storage destinations, legal processing bases, and retention policies.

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

## Inventory Entities

| Field Name | Data Type | A registry of all personal data categories the platform processes — required for GDPR Article 30 Records of Processing Activities (RoPA). |
| --- | --- | --- |
| TenantId | Guid? | Unique identifier of the tenant owning the inventory record. |
| ModuleName | String | Source bounded context or module where the field is persisted. |
| EntityName | String | Domain entity or relational table containing the personal data attribute. |
| FieldName | String | Database column or property storing the personal data. |
| Description | String? | Functional description of the field purpose and operational necessity. |
| Note | String? | Regulatory guidance, statutory compliance citations, or compliance team notes. |
| DataCategory | String | High-level classification (e.g. Identity, Financial, Communication, Telemetry). |
| IsAnonymizedOnErasure | Boolean | Whether field data is masked or overwritten upon DSR erasure execution. |
| IsIncludedInExport | Boolean | Whether field data is packaged into Article 15 Data Portability archives. |
| LegalBasis | String | Lawful processing justification under GDPR Article 6. |
| IsActive | Boolean | Whether the inventory definition is currently enforced in compliance audits. |

## API Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/data-inventory` | Retrieve paginated list of personal data inventory records with filtering options. | AdminOnly | `compliance_data_inventory.view` |
| `POST` | `/api/v1/compliance/data-inventory` | Register a new personal data field definition in the tenant data inventory. | AdminOnly | `compliance_data_inventory.manage` |
| `PUT` | `/api/v1/compliance/data-inventory/{id}` | Update an existing data inventory item metadata, sensitivity, or legal basis. | AdminOnly | `compliance_data_inventory.manage` |

---

## See Also

- [Compliance Module](../../technical-docs/18-module-compliance)


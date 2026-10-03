# Multi-Tier Organization Tree

Legal entities, strategic business units, regional branches, and physical campuses.

Organization Core defines the structural blueprint of the enterprise across 5 hierarchical operational tiers.

> [!NOTE]
> **Strict Scope Isolation**
> 
> Every downstream operational record inherits the organizational boundary of its parent node.

## 5-Tier Organizational Hierarchy

Enterprise Holding -> Legal Entity -> Business Unit -> Regional Branch -> Physical Campus.

<!-- 5-Tier Organizational Hierarchy Structure -->
```text
Level 1: Legal Entity [Acme Holding Corp, Delaware LLC]
└── Level 2: Branch [Europe Regional Hub - London]
    └── Level 3: Department [Sports & Athletics Facilities]
        └── Level 4: Business Unit [Olympic Stadium Complex]
            └── Level 5: Operational Team [Groundskeeping & Court Prep]
```

## Fiscal & Tax Jurisdiction Scoping

Associate individual legal entities with distinct VAT registrations, tax IDs, and commercial jurisdictions.

## Organization Tree APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/organization-core/branches` | List operational branches within a legal entity | Bearer JWT | `org.branches.view` |
| `POST` | `/api/v1/organization-core/legal-entities` | Retrieve corporate legal entity configurations | Bearer JWT | `org.entities.manage` |

---

## See Also

- [Organization Core & Hierarchy](../../technical-docs/11-module-organization-core)
- [Cross-Branch Governance & Delegation](../../technical-docs/11-module-organization-core)


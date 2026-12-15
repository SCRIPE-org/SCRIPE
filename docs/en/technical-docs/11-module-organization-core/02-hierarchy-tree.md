# Multi-Tier Organization Tree

Legal entities, strategic business units, regional branches, and physical campuses.

Organization Core defines the structural blueprint of the enterprise across 5 hierarchical operational tiers.

> [!NOTE]
> **Strict Scope Isolation**
> 
> Every downstream operational record inherits the organizational boundary of its parent node.

## 5-Tier Organizational Hierarchy

Enterprise Holding -> Legal Entity -> Business Unit -> Regional Branch -> Physical Campus.

<!-- OrganizationCore Single-Parent Hierarchy Structure -->
```text
Level 1: LegalEntity [Acme Holding Corp]
└── Level 2: BusinessUnit [EMEA & Sports Divisions (self-parentable)]
    └── Level 3: Branch [Regional Hub - London]
        ├── Level 4a: Site [Physical Campus / Facility Complex]
        └── Level 4b: Department [Coaching & Medical (self-parentable)]
            └── Level 5: Team [Operational Squad]
```

## Fiscal & Tax Jurisdiction Scoping

Associate individual legal entities with distinct VAT registrations, tax IDs, and commercial jurisdictions.

## Organization Tree APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/branches` | List operational branches within a legal entity | Bearer JWT | `branches.view` |
| `POST` | `/api/v1/legal-entities` | Retrieve corporate legal entity configurations | Bearer JWT | `legal-entities.create` |

---

## See Also

- [Organization Core & Hierarchy](../../technical-docs/11-module-organization-core)
- [Cross-Branch Governance & Delegation](../../technical-docs/11-module-organization-core)


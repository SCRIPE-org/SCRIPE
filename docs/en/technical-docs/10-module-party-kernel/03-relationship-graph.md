# Party Relationship Graph

Hierarchical relationships, corporate B2B parent-child accounts, and family guardianships.

The relationship graph connects parties across directional links: employer/employee, parent/child, sponsor/team.

> [!TIP]
> **Graph-Based Account Topology**
> 
> Bidirectional relationship records enable complex enterprise B2B billing and family account management.

## Directed Relationship Architecture

Typed relationships with start/end validity dates, role permissions, and billing delegation flags.

## B2B Accounts & Corporate Billing

Link individual athletes and employees to corporate accounts for consolidated monthly invoicing.

## Relationship Graph APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/party-kernel/relationships` | Query active relationships for a specified party | Bearer JWT | `parties.relationships.view` |
| `POST` | `/api/v1/party-kernel/relationships` | Establish new relationship between two parties | Bearer JWT | `parties.relationships.manage` |

---

## See Also

- [Party Kernel & Polymorphic Directory](../../technical-docs/10-module-party-kernel)
- [Polymorphic Party Model](../../technical-docs/10-module-party-kernel)


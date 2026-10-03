# Work Items & Custom Field Schemas

Hierarchical work breakdown, task assignment, custom field binding, and dependency tracking.

Work Management structures operational tasks, maintenance orders, and customer support tickets into traceable work items.

> [!TIP]
> **Polymorphic Work Item Schemas**
> 
> Work items adapt dynamically based on item type, loading tailored custom fields and validation schemas.

## Work Breakdown Structure

Multi-level task hierarchy supporting initiatives, epics, tasks, sub-tasks, and checklist items.

## Dynamic Field Group Integration

Seamless attachment of tenant-defined custom fields for equipment serial numbers, maintenance costs, and priority tags.

## Work Item APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/work-management/work-items` | List work items with multi-factor filters | Bearer JWT | `work.items.view` |
| `POST` | `/api/v1/work-management/work-items` | Create new work item with assigned custom fields | Bearer JWT | `work.items.manage` |

---

## See Also

- [Work Management Module](../../modules/work-management/work-management-overview)
- [Kanban Boards & Workflows](../../technical-docs/16-module-work-management)
- [SLA Policies & Escalation](../../technical-docs/16-module-work-management)


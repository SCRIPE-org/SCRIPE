# Organization Core Module

Defines the physical and legal hierarchy of tenants, including business units, branches, sites, and departments.

Organization Core models the organizational chart and facilities topology. It defines legal entities, branches, operational sites, business units, and departments.

> [!NOTE]
> **Design Principle**
> 
> Organization structure is hierarchical, allowing parent-child relationships for regional branches and sites.

## What is Organization Core?

It structures where and how business is conducted. Sites and branches are referenced by other modules for resources.

### Building2 Organizational Hierarchy

Flexible nesting of legal entities, regional branches, sites, and departments for operational isolation.

### Network Stable References

Stable organization IDs are referenced by scheduling, booking, and academy modules.

## Data Model

Governs entities like BusinessUnit, Branch, Site, and Department.

## Permissions

Administered via organization.view, organization.create, organization.update, and organization.delete.

---

## See Also

- [HRMS Module](../../technical-docs/09-modules/hrms)
- [Party Kernel Module](../../technical-docs/09-modules/party-kernel)


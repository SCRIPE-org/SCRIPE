---
title: "Granular Access Control"
description: "A mathematically rigorous, hierarchically scoped Role-Based Access Control (RBAC) engine designed specifically for massive B2B multi-tenant applications."
category: "commercial-enterprise"
order: 2
last_updated: "2026-02-20"
lang: "en"
slug: "commercial/roles-permissions"
health_score: 70
health_grade: "Good"
---

# Granular Access Control

A mathematically rigorous, hierarchically scoped Role-Based Access Control (RBAC) engine designed specifically for massive B2B multi-tenant applications.

In a B2B SaaS environment, 'Admin' and 'User' are entirely insufficient. NEXORA provides a deeply granular, inherently multi-tenant roles and permissions engine that allows your enterprise clients to explicitly map system access to their complex corporate hierarchies.

## Capability-Based Authorization

Instead of hardcoding role checks (`if (user.Role == 'Admin')`), NEXORA checks for granular capabilities (`[HasPermission(Permissions.Invoices.Delete)]`). This fundamentally decouples your business authorization logic from the ever-changing nature of job titles.

**RBAC Authorization Flow**

```mermaid
graph TD
    req["API Request with JWT"]
    extract(["Extract User Permissions from Token"])
    check(["Check Required Permission"])
    field{{"Apply Field-Level Restrictions"}}
    allow(["Request Authorized ✓"])
    deny["403 Forbidden ✗"]
    req --> extract
    extract --> check
    check -->|"Has permission"| field
    check -->|"No permission"| deny
    field --> allow
```

## Logical Permission Grouping

| Category | Permissions | Description |
| --- | --- | --- |
| Users | View, Create, Update, Delete, Export | User account management |
| Roles | View, Create, Update, Delete | Role definition and assignment |
| Tenants | View, Create, Update, Deactivate | Tenant lifecycle management |
| Audit | View, Export, Delete | Audit trail access |
| Settings | View, Update | System configuration |
| HR | View, Create, Update, Delete, Export | Human resources module |
| User Groups | View, Create, Update, Delete | Group-based role and restriction batch assignment |
| Custom | Dynamically registered per module | Module-specific permissions |

## Immutable System Roles

Standard system roles (e.g., 'Tenant_Admin') are physically locked and cannot be deleted or disastrously misconfigured by end-users, ensuring core platform stability.

<!-- Field-Level Restriction Example -->
```json
{
  "role": "HR Manager",
  "restrictedFields": {
    "Employee": ["salary", "ssn", "bankAccount"],
    "User": ["passwordHash", "securityStamp"]
  },
  "effect": "Fields are automatically removed from API responses"
}
```

## Enterprise Access Control Features

### shield Scope-Restricted Inheritance

Prevent escalation of privilege by mathematically ensuring users cannot grant permissions they do not possess.

### users Frictionless Role Cloning

Administrators can instantly clone complex permission matrices to rapidly create new departmental roles.

### building Tenant-Isolated Roles

Role configurations belong exclusively to the Tenant. A 'Manager' in Tenant A has completely different bounds than a 'Manager' in Tenant B.

### zap Runtime Permission Discovery

Modules dynamically register their available permissions at application boot, requiring zero hardcoding.

---

## See Also

- [Enterprise Multi-Tenancy](../../commercial-docs/12-enterprise)
- [Authentication & Security](../../commercial-docs/13-security)


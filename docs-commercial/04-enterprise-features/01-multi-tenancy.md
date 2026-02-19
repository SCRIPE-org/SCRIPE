# Multi-Tenancy

> Complete data isolation with hierarchical tenant trees, per-tenant customization, and white-labeling support.

---

## Tenant Hierarchy

NEXORA supports unlimited depth tenant trees using the materialized path pattern:

```mermaid
graph TB
    ROOT[ACME Corporation<br/>Level 0 — Root Tenant]
    ENG[ACME Engineering<br/>Level 1]
    SALES[ACME Sales<br/>Level 1]
    HR[ACME HR<br/>Level 1]
    SW[Software Division<br/>Level 2]
    HW[Hardware Division<br/>Level 2]
    
    ROOT --> ENG
    ROOT --> SALES
    ROOT --> HR
    ENG --> SW
    ENG --> HW
```

### Hierarchy Features

| Feature | Implementation |
|---------|---------------|
| **Materialized path** | `/root-id/child-id/grandchild-id/` for O(1) ancestor queries |
| **Hierarchy level** | Tracks depth (0 = root, 1 = child, 2 = grandchild) |
| **Parent visibility** | Parent tenants can see all descendant data |
| **Child isolation** | Child tenants cannot see sibling or parent data |
| **Cascade operations** | Deleting a parent soft-deletes all children |

---

## Data Isolation

Every database query is automatically filtered by tenant:

```
Admin in Tenant A queries /api/admins
  → SQL: SELECT * FROM Admins WHERE TenantId = 'tenant-a-id' AND IsDeleted = 0

System Admin queries /api/admins
  → SQL: SELECT * FROM Admins WHERE IsDeleted = 0  (sees ALL tenants)
```

This is enforced at the ORM level — developers cannot accidentally bypass tenant isolation.

---

## Per-Tenant Configuration

Each tenant has its own settings:

| Setting | Example | Purpose |
|---------|---------|---------|
| **Name** | "ACME Corporation" | Display name |
| **Code** | "ACME" | URL-safe identifier |
| **Max Admins** | 50 | Quota enforcement |
| **Max Users** | 500 | Quota enforcement |
| **Logo** | `/uploads/acme/logo.png` | Custom branding |
| **Primary Color** | `#3b82f6` | Theme color |
| **Subdomain** | `acme.nexora.com` | White-label URL |
| **Description** | "Leading manufacturer" | Administrative note |
| **Address** | "123 Main St" | Physical location |

---

## Permission Scoping

Parent tenants control which permissions their children can access:

```
System: 40 permissions available
├── Enterprise Tenant: 40 granted (full access)
│   ├── Role "Super Admin": 40 permissions
│   └── Role "Manager": 25 permissions
└── Starter Tenant: 20 granted (limited)
    ├── Role "Admin": 20 permissions
    └── Role "Viewer": 5 permissions
```

This creates a tiered permission model ideal for SaaS licensing.

---

## White-Labeling

| Feature | Detail |
|---------|--------|
| **Custom logo** | Uploaded and served per tenant |
| **Theme colors** | CSS custom properties applied dynamically |
| **Custom domain** | Subdomain routing to tenant context |
| **Branded emails** | Templates render with tenant logo and name |
| **Menu customization** | Tenant admins can override menu labels, icons, ordering |

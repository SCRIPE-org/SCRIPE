# Authentication & Authorization

## Authentication Methods

| Method | Type | Use Case |
|--------|------|----------|
| JWT + httpOnly Cookie | Primary | All API access |
| OTP (Email) | Two-Factor | High-security operations |
| API Key | Planned | Third-party integrations |

## JWT Token Security

| Property | Value | Security Benefit |
|----------|-------|-----------------|
| Access token expiry | 15 minutes | Limits window of stolen token abuse |
| Refresh token expiry | 7 days | Balance between security and UX |
| Token storage | httpOnly cookie | JavaScript cannot access (XSS proof) |
| SameSite | Strict | Prevents cross-site request attacks |
| Secure flag | True | HTTPS transmission only |
| Token rotation | On every refresh | Stolen tokens become single-use |

## Role-Based Access Control

NEXORA provides a hierarchical RBAC system:

1. **System Permissions** — 50+ granular permissions defined globally
2. **Tenant Permissions** — Subset of system permissions available per tenant
3. **Roles** — Groups of permissions assigned to admins
4. **Admin-Role Assignment** — Admins inherit permissions from their roles

### Permission Categories

| Category | Permissions | Example |
|----------|------------|---------|
| Admin Management | 5 | View, Create, Edit, Delete, Block |
| User Management | 5 | View, Create, Edit, Delete, Block |
| Role Management | 5 | View, Create, Edit, Delete, Assign |
| Tenant Management | 4 | View, Create, Edit, Delete |
| Audit | 2 | View, Export |
| Settings | 2 | View, Edit |
| Dashboard | 1 | View |
| Webhooks | 4 | View, Create, Edit, Delete |
| Downloads | 1 | Export |
| Recycle Bin | 3 | View, Restore, Purge |
| Menu Management | 3 | View, Edit, Assign |
| Notifications | 2 | View, Manage |

## Field-Level Access Control

Beyond page-level permissions, NEXORA supports **field-level access control**:

| Role | Visible Fields | Hidden Fields |
|------|---------------|---------------|
| HR Manager | All employee data | None |
| HR Associate | Name, email, department | Salary, SSN, bank details |
| Viewer | Name, department | Most personal data |

This is configured per-role and enforced automatically on every API response.

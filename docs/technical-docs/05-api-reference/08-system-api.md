---
title: "System API"
description: "Dashboard analytics, menu management, recycle bin, file management, system settings, and health checks."
category: "api-reference"
order: 8
last_updated: "2026-02-20"
lang: "en"
slug: "api-reference/system-api"
health_score: 55
health_grade: "Needs Work"
---

# System API

Dashboard analytics, menu management, recycle bin, file management, system settings, and health checks.

The System API covers platform-level operations including dashboard analytics, dynamic menu management, soft-delete recycle bin, file uploads, system settings, and infrastructure health checks.

## Dashboard Analytics

The dashboard endpoints provide real-time KPI summaries, login activity trends, security event monitoring, and audit event distribution. All data is tenant-scoped based on the authenticated admin's context.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/dashboard/summary` | Get KPI summary with admin/user/tenant counts, today's logins, and storage usage. | dashboard.view | — |
| `GET` | `/api/v1/dashboard/login-activity` | Get login activity over time (successful vs failed logins per day). | dashboard.view | — |
| `GET` | `/api/v1/dashboard/recent-changes` | Get recent entity changes across the system (creates, updates, deletes). | dashboard.view | — |
| `GET` | `/api/v1/dashboard/event-distribution` | Get audit event type distribution for pie/bar charts. | dashboard.view | — |
| `GET` | `/api/v1/dashboard/security-events` | Get security events including brute-force attempts, locked accounts, and blocked IPs. | dashboard.view | — |
| `GET` | `/api/v1/dashboard/top-blocked-ips` | Get the top blocked IP addresses with attempt counts. | dashboard.view | — |

#### KPI Summary

<!-- GET /dashboard/summary — Response -->
```json
{
  "totalAdmins": 25,
  "activeAdmins": 22,
  "totalUsers": 1500,
  "activeUsers": 1340,
  "totalTenants": 8,
  "activeTenants": 7,
  "totalRoles": 12,
  "todayLogins": 45,
  "failedLoginsToday": 3,
  "storageUsedMB": 2400,
  "pendingNotifications": 12
}
```

#### Login Activity

<!-- GET /dashboard/login-activity?period=7d -->
```json
{
  "period": "7d",
  "data": [
    { "date": "2026-02-14", "successful": 42, "failed": 2 },
    { "date": "2026-02-15", "successful": 38, "failed": 0 },
    { "date": "2026-02-16", "successful": 55, "failed": 5 },
    { "date": "2026-02-17", "successful": 61, "failed": 1 },
    { "date": "2026-02-18", "successful": 44, "failed": 3 },
    { "date": "2026-02-19", "successful": 50, "failed": 2 },
    { "date": "2026-02-20", "successful": 33, "failed": 0 }
  ]
}
```

#### Security Events

<!-- GET /dashboard/security-events -->
```json
{
  "threats": 12,
  "failedLogins": 15,
  "blockedIPs": 3,
  "suspiciousActivities": 2,
  "events": [
    {
      "type": "brute_force_detected",
      "ip": "192.168.1.100",
      "attempts": 25,
      "timestamp": "2026-02-20T10:15:00Z"
    },
    {
      "type": "account_locked",
      "userId": "user-uuid",
      "email": "user@example.com",
      "timestamp": "2026-02-20T11:30:00Z"
    }
  ]
}
```

## Dashboard Export

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/dashboard/export/overview` | Export the overview dashboard as CSV, Excel, or PDF. | dashboard.export | — |
| `GET` | `/api/v1/dashboard/export/analytics` | Export analytics data with optional chart images (PDF). | dashboard.export | — |
| `GET` | `/api/v1/dashboard/export/security` | Export security event data for compliance reporting. | dashboard.export | — |

| Parameter | Values | Description |
| --- | --- | --- |
| format | csv, excel, pdf | Export file format |
| period | 7d, 30d, 90d, 1y | Date range for data |
| includeCharts | true/false | Include chart images (PDF only) |

## Menu Management

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/menus` | List all menu items in tree structure. | menus.view | — |
| `GET` | `/api/v1/menus/my-menu` | Get the personalized menu tree for the current admin (filtered by role visibility). | Bearer Token | — |
| `POST` | `/api/v1/menus` | Create a new menu item with title, icon, path, and parent. | menus.create | — |
| `PUT` | `/api/v1/menus/{id}` | Update a menu item's title, icon, path, or parent. | menus.update | — |
| `DELETE` | `/api/v1/menus/{id}` | Delete a menu item and all its children. | menus.delete | — |
| `PUT` | `/api/v1/menus/reorder` | Reorder menu items by providing an array of {id, order} pairs. | menus.update | — |
| `PUT` | `/api/v1/menus/{id}/role-visibility` | Set which roles can see a specific menu item. | menus.update | — |
| `PUT` | `/api/v1/menus/{id}/tenant-override` | Override a menu item's visibility or order for a specific tenant. | menus.update | — |
| `GET` | `/api/v1/menus/my-overrides` | Get the current tenant's menu overrides. | Bearer Token | — |

<!-- GET /menus/my-menu — Personalized Menu Tree -->
```json
[
  {
    "id": "menu-1",
    "title": "Dashboard",
    "icon": "LayoutDashboard",
    "path": "/dashboard",
    "order": 1,
    "children": []
  },
  {
    "id": "menu-2",
    "title": "User Management",
    "icon": "Users",
    "path": null,
    "order": 2,
    "children": [
      { "id": "menu-3", "title": "Users", "path": "/users", "order": 1 },
      { "id": "menu-4", "title": "Roles", "path": "/roles", "order": 2 }
    ]
  }
]
```

## Recycle Bin

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/recycle-bin` | List soft-deleted entities with type, name, deleted date, and restore eligibility. | recyclebin.view | — |
| `POST` | `/api/v1/recycle-bin/{id}/restore` | Restore a soft-deleted entity back to active state. | recyclebin.restore | — |
| `DELETE` | `/api/v1/recycle-bin/{id}` | Permanently delete an entity from the recycle bin (irreversible). | recyclebin.purge | — |

<!-- GET /recycle-bin — Deleted Items -->
```json
{
  "items": [
    {
      "id": "entity-uuid",
      "entityType": "Admin",
      "displayName": "John Doe (john@acme.com)",
      "deletedBy": "SuperAdmin",
      "deletedAt": "2026-02-19T14:30:00Z",
      "canRestore": true
    }
  ],
  "totalCount": 5
}
```

## File Management

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/files/upload` | Upload a file (image, document). Returns file metadata with access URL. | Bearer Token | — |
| `GET` | `/api/v1/files/{id}` | Download or stream a file by ID. | Bearer Token | — |
| `DELETE` | `/api/v1/files/{id}` | Delete an uploaded file from storage. | files.delete | — |

| Constraint | Value |
| --- | --- |
| Max file size | 10 MB (configurable) |
| Max image dimensions | 4096 x 4096 px |
| Allowed image types | jpg, jpeg, png, gif, webp, svg |
| Allowed document types | pdf, doc, docx, xls, xlsx, csv |
| Avatar max size | 2 MB |
| Tenant logo max size | 5 MB |
| Storage providers | Local, Azure Blob, AWS S3, MinIO |

## System Settings

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/settings` | Get global system settings (email config, security policies, feature flags). | settings.view | — |
| `PUT` | `/api/v1/settings` | Update system settings. Changes take effect immediately. | settings.update | — |
| `POST` | `/api/v1/settings/reset` | Reset all settings to factory defaults. | settings.update | — |

## [apiReference.systemApi.healthTitle]

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/health` | [apiReference.systemApi.healthCheckDesc] | None | — |
| `GET` | `/health/ready` | Readiness probe — checks database, cache, blob storage, and background jobs. | None | — |

<!-- GET /health — Response -->
```json
{
  "status": "Healthy",
  "totalDuration": "00:00:00.1234567",
  "entries": {
    "database": { "status": "Healthy", "duration": "00:00:00.0521" },
    "cache": { "status": "Healthy", "duration": "00:00:00.0012" },
    "blob-storage": { "status": "Healthy", "duration": "00:00:00.0345" },
    "hangfire": { "status": "Healthy", "duration": "00:00:00.0089" }
  }
}
```

---

## See Also

- [Admin Management API](../../technical-docs/05-api-reference)
- [Audit & Compliance](../../technical-docs/04-security)
- [Webhook, Email & Notification API](../../technical-docs/05-api-reference)


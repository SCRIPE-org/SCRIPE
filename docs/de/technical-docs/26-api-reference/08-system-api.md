# System-API

Dashboard-Analytics, Menüs, Papierkorb, Datei-Uploads und System-Health.

Plattformweite Operationen und Metriken.

## Dashboard-Analytics

Echtzeit-KPIs und Trends, isoliert nach Mandant.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/dashboard/summary` | KPI-Zusammenfassung (Nutzer, Logins, Speicher). | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/login-activity` | Login-Aktivität im Zeitverlauf. | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/recent-changes` | Kürzliche Entitäts-Änderungen im System. | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/event-distribution` | Verteilung der Audit-Ereignistypen. | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/security-events` | Sicherheitsvorfälle (Brute-Force etc.). | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/top-blocked-ips` | Am häufigsten blockierte IP-Adressen. | dashboard.view | -- |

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

## Dashboard-Export

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/dashboard/export/overview` | Exportiert Dashboard-Übersicht (CSV/PDF/Excel). | dashboard.export | -- |
| `GET` | `/api/v1/dashboard/export/analytics` | Exportiert detaillierte Analysedaten. | dashboard.export | -- |
| `GET` | `/api/v1/dashboard/export/security` | Exportiert Sicherheitsvorfälle. | dashboard.export | -- |

| Parameter | Values | Description |
| --- | --- | --- |
| format | csv, excel, pdf | Export file format |
| period | 7d, 30d, 90d, 1y | Date range for data |
| includeCharts | true/false | Include chart images (PDF only) |

## Menüverwaltung

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/menus` | Listet alle Menüpunkte auf. | menus.view | -- |
| `GET` | `/api/v1/menus/my-menu` | Holt das personalisierte Menü des aktuellen Admins. | Bearer Token | -- |
| `POST` | `/api/v1/menus` | Erstellt einen neuen Menüpunkt. | menus.create | -- |
| `PUT` | `/api/v1/menus/{id}` | Aktualisiert Menüdaten. | menus.update | -- |
| `DELETE` | `/api/v1/menus/{id}` | Löscht einen Menüpunkt. | menus.delete | -- |
| `PUT` | `/api/v1/menus/reorder` | Sortiert das Menü neu (Drag & Drop). | menus.update | -- |
| `PUT` | `/api/v1/menus/{id}/role-visibility` | Steuert, welche Rollen den Punkt sehen. | menus.update | -- |
| `PUT` | `/api/v1/menus/{id}/tenant-override` | Überschreibt Menüdaten für einen bestimmten Mandanten. | menus.update | -- |
| `GET` | `/api/v1/menus/my-overrides` | Holt Menü-Overrides des aktuellen Mandanten. | Bearer Token | -- |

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

## Papierkorb (Recycle Bin)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/recycle-bin` | Listet weich-gelöschte (soft-deleted) Entitäten. | recyclebin.view | -- |
| `POST` | `/api/v1/recycle-bin/{id}/restore` | Stellt eine Entität wieder her. | recyclebin.restore | -- |
| `DELETE` | `/api/v1/recycle-bin/{id}` | Löscht eine Entität dauerhaft (Purge). | recyclebin.purge | -- |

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

## Dateiverwaltung

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/files/upload` | Lädt eine Datei hoch. | Bearer Token | -- |
| `GET` | `/api/v1/files/{id}` | Lädt eine Datei herunter. | Bearer Token | -- |
| `DELETE` | `/api/v1/files/{id}` | Löscht eine hochgeladene Datei. | files.delete | -- |

| Constraint | Value |
| --- | --- |
| Max file size | 10 MB (configurable) |
| Max image dimensions | 4096 x 4096 px |
| Allowed image types | jpg, jpeg, png, gif, webp, svg |
| Allowed document types | pdf, doc, docx, xls, xlsx, csv |
| Avatar max size | 2 MB |
| Tenant logo max size | 5 MB |
| Storage providers | Local, Azure Blob, AWS S3, MinIO |

## Systemeinstellungen

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/settings` | Holt globale Systemeinstellungen. | settings.view | -- |
| `PUT` | `/api/v1/settings` | Aktualisiert Systemeinstellungen. | settings.update | -- |
| `POST` | `/api/v1/settings/reset` | Setzt alles auf Werkseinstellungen zurück. | settings.update | -- |

## System-Integritätsprüfungen & Diagnose-Sonden

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/health` | Liveness-Prüfung zur Rückgabe des Systembetriebsstatus und Zeitstempels. | None | -- |
| `GET` | `/health/ready` | Health-Check für Datenbank, Cache und Storage. | None | -- |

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

- [Admin-Verwaltungs-API](../../technical-docs/26-api-reference)
- [Audit & Compliance](../../technical-docs/22-security)
- [Webhook-, E-Mail- & Benachrichtigungs-API](../../technical-docs/26-api-reference)


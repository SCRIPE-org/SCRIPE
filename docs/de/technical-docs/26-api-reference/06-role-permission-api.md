# Rollen- & Berechtigungs-API

Rollen-CRUD, Berechtigungszuweisung und Rechte-Katalog.

Verwaltet das rollenbasierte Zugriffskontrollsystem (RBAC).

## Rollen CRUD

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles` | Listet alle Rollen im aktuellen Mandanten. | roles.view | -- |
| `GET` | `/api/v1/roles/{id}` | Holt Rolle inkl. Berechtigungen. | roles.view | -- |
| `POST` | `/api/v1/roles` | Erstellt eine benutzerdefinierte Rolle. | roles.create | -- |
| `PUT` | `/api/v1/roles/{id}` | Aktualisiert Rollen-Daten. | roles.update | -- |
| `DELETE` | `/api/v1/roles/{id}` | Löscht eine Rolle. | roles.delete | -- |
| `POST` | `/api/v1/roles/{id}/clone` | Klont eine bestehende Rolle. | roles.create | -- |

#### Role Detail

<!-- GET /roles/{id} — Response -->
```json
{
  "id": "role-uuid",
  "name": "Branch Manager",
  "description": "Manager for branch offices",
  "isDefault": false,
  "isSystem": false,
  "adminCount": 5,
  "permissions": [
    {
      "id": "perm-uuid",
      "name": "admins.view",
      "category": "Admin Management",
      "restrictedFields": ["email", "phoneNumber"]
    }
  ],
  "menuItems": [
    { "id": "menu-uuid", "title": "Dashboard", "isVisible": true }
  ],
  "createdAt": "2026-01-01T00:00:00Z"
}
```

#### Create Role

<!-- POST /roles — Request -->
```json
{
  "name": "Content Editor",
  "description": "Can manage content but not users",
  "permissionIds": ["perm-uuid-1", "perm-uuid-2"],
  "menuItemIds": ["menu-uuid-1", "menu-uuid-2"],
  "restrictedFields": {
    "admins.view": ["phoneNumber", "lastLoginAt"],
    "users.view": ["email", "phoneNumber"]
  }
}
```

## Berechtigungs-Zuweisung

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/api/v1/roles/{id}/permissions` | Überschreibt alle Berechtigungen für eine Rolle (Nuke & Pave). | roles.update | -- |
| `GET` | `/api/v1/roles/{id}/permissions` | Holt aktuelle Berechtigungen der Rolle. | roles.view | -- |
| `POST` | `/api/v1/roles/{id}/sync-scopes` | Synchronisiert Berechtigungs-Scopes vom Eltern-Mandanten. | roles.update | -- |

<!-- PUT /roles/{id}/permissions — Assign Permissions -->
```json
// Request: Replace all permissions for this role
{
  "permissionIds": [
    "perm-admins-view",
    "perm-admins-create",
    "perm-users-view",
    "perm-dashboard-view"
  ],
  "restrictedFields": {
    "perm-admins-view": ["email", "phoneNumber", "lastLoginIp"],
    "perm-users-view": ["email"]
  }
}

// Response (200)
{
  "message": "Permissions updated",
  "totalPermissions": 4,
  "restrictedFieldsCount": 2
}
```

## Mandantenbezogene Rollen

Rollen können nur Berechtigungen nutzen, die im Tenant-Scope verfügbar sind.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles/my-tenant-roles` | Listet verfügbare Rollen im eigenen Mandanten. | Bearer Token | -- |
| `GET` | `/api/v1/roles/my-tenant-available-permissions` | Listet verfügbare Berechtigungen für Zuweisungen. | Bearer Token | -- |

## Berechtigungen (Nur Lesen)

Berechtigungen werden direkt aus dem Backend-Code generiert (Seeded).

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/permissions` | Listet alle Berechtigungen nach Kategorie. | permissions.view | -- |
| `GET` | `/api/v1/permissions/my` | Holt effektive Berechtigungen des aktuellen Admins. | Bearer Token | -- |
| `GET` | `/api/v1/permissions/{id}` | Holt eine einzelne Berechtigung. | permissions.view | -- |
| `GET` | `/api/v1/permissions/categories` | Holt alle Berechtigungskategorien. | permissions.view | -- |
| `GET` | `/api/v1/permissions/available-for-tenant` | Verfügbare Berechtigungen zur Vergabe an einen Mandanten. | tenants.create | -- |

<!-- GET /permissions/categories — Response -->
```json
[
  {
    "name": "Admin Management",
    "slug": "admins",
    "permissions": [
      { "id": "p1", "name": "admins.view", "description": "View admin list" },
      { "id": "p2", "name": "admins.create", "description": "Create new admins" },
      { "id": "p3", "name": "admins.update", "description": "Update admin details" },
      { "id": "p4", "name": "admins.delete", "description": "Delete admins" }
    ]
  },
  {
    "name": "User Management",
    "slug": "users",
    "permissions": [
      { "id": "p5", "name": "users.view", "description": "View user list" },
      { "id": "p6", "name": "users.create", "description": "Register users" }
    ]
  }
]
```

> [!NOTE]
> Berechtigungen entstehen automatisch durch [RequirePermission]-Attribute in der API.

---

## See Also

- [Admin-Verwaltungs-API](../../technical-docs/26-api-reference)
- [Mandanten-Verwaltungs-API](../../technical-docs/26-api-reference)
- [Datenschutz (Data Protection)](../../technical-docs/22-security)


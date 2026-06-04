# User Groups API (Benutzergruppen)

Verwaltung großer Admin-Flotten via Benutzergruppen. Massenoperationen und additive Rollenzuweisungen.

Steuert kollektive Berechtigungen. Änderungen an einer Gruppe wirken sich sofort auf alle Mitglieder aus.

## User Groups CRUD

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/usergroups` | Ruft eine paginierte Liste aller Gruppen ab. | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/myTenantGroups` | Schnellabfrage essentieller Gruppendaten (für Dropdowns). | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/{id}` | Holt detaillierte Gruppeninformationen inkl. Mitglieder, Rollen und Einschränkungen. | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/byTenant/{tenantId}` | Filtert Gruppen direkt nach Mandanten-ID (Nur SuperAdmin). | user_groups.view | -- |
| `POST` | `/api/v1/usergroups` | Erstellt eine neue Gruppe für einen bestimmten Mandanten. | user_groups.create | -- |
| `POST` | `/api/v1/usergroups/createForMyTenant` | Erstellt eine neue Gruppe für den aktiven Mandanten. | user_groups.create | -- |
| `PUT` | `/api/v1/usergroups/{id}` | Aktualisiert Metadaten und führt eine vollständige Synchronisation (Nuke & Pave) der Rollen durch. | user_groups.update | -- |
| `DELETE` | `/api/v1/usergroups/{id}` | Führt ein Soft-Delete für eine Gruppe durch. | user_groups.delete | -- |

#### Group Detail

<!-- GET /usergroups/{id} — Response -->
```json
{
  "id": "group-uuid",
  "nameEn": "Finance Team",
  "nameAr": "فريق المالية",
  "code": "FINANCE_TEAM",
  "tenantId": "tenant-uuid",
  "isActive": true,
  "members": [
    { "adminId": "admin-uuid", "name": "John Doe", "email": "john@example.com" }
  ],
  "roles": [
    { "roleId": "role-uuid", "roleName": "Accountant" }
  ],
  "restrictions": [
    { "permissionCode": "admins.view", "restrictedFields": ["salary", "ssn"] }
  ]
}
```

#### Create Group

<!-- POST /usergroups — Request -->
```json
{
  "nameEn": "Finance Team",
  "nameAr": "فريق المالية",
  "code": "FINANCE_TEAM",
  "tenantId": "tenant-uuid",
  "description": "All finance department admins"
}
```

## Gruppenmitglieder

Verwaltung der Administratoren in einer Gruppe.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/usergroups/{id}/members` | Fügt Admins zur Gruppe hinzu (Idempotent). | user_groups.update | -- |
| `DELETE` | `/api/v1/usergroups/{id}/members/{adminId}` | Entfernt einen Admin aus der Gruppe. | user_groups.update | -- |

## Gruppen-Rollen & Einschränkungen

Steuert, welche Rollen und Feldeinschränkungen die Mitglieder vererbt bekommen.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/api/v1/usergroups/{id}/roles` | Ersetzt alle Rollen-IDs der Gruppe (Nuke & Pave). | user_groups.update | -- |
| `PUT` | `/api/v1/usergroups/{id}/restrictions` | Ersetzt alle Feldeinschränkungen (Nuke & Pave). | user_groups.update | -- |

<!-- PUT /usergroups/{id}/restrictions — Request -->
```json
{
  "restrictions": [
    {
      "permissionCode": "admins.view",
      "restrictedFields": ["salary", "bankAccount", "ssn"]
    },
    {
      "permissionCode": "users.view",
      "restrictedFields": ["email", "phoneNumber"]
    }
  ]
}
```

## Massen- & Cascade-Operationen

Erlaubt das gleichzeitige Bearbeiten tausender Datensätze mit optionaler Auswirkung (Cascade) auf die Mitglieder.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/usergroups/bulk/activate` | Massenaktivierung von Gruppen. | user_groups.update | -- |
| `POST` | `/api/v1/usergroups/bulk/deactivate` | Massendeaktivierung von Gruppen. | user_groups.update | -- |
| `POST` | `/api/v1/usergroups/bulk/delete` | Massenlöschung von Gruppen. | user_groups.delete | -- |

<!-- POST /usergroups/bulk/delete — Request -->
```json
{
  "ids": ["group-uuid-1", "group-uuid-2"],
  "cascadeAdmins": true
}
```

> [!WARNING]
> Cascade-Operationen überspringen geschützte Admins (Tenant Owner) zur Sicherheit.

---

## See Also

- [Rollen- & Berechtigungs-API](../../technical-docs/05-api-reference)
- [Admin-Verwaltungs-API](../../technical-docs/05-api-reference)


# User Groups API (Benutzergruppen)

Verwaltung großer Admin-Flotten via Benutzergruppen. Massenoperationen und additive Rollenzuweisungen.

Steuert kollektive Berechtigungen. Änderungen an einer Gruppe wirken sich sofort auf alle Mitglieder aus.

## User Groups CRUD

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/UserGroups` | Ruft eine paginierte Liste aller Gruppen ab. | user_groups.view | -- |
| `GET` | `/api/v1/UserGroups/myTenantGroups` | Schnellabfrage essentieller Gruppendaten (für Dropdowns). | user_groups.view | -- |
| `GET` | `/api/v1/UserGroups/{id}` | Holt detaillierte Gruppeninformationen inkl. Mitglieder, Rollen und Einschränkungen. | user_groups.view | -- |
| `GET` | `/api/v1/UserGroups/byTenantId/{tenantId}` | Filtert Gruppen direkt nach Mandanten-ID (Nur SuperAdmin). | user_groups.view | -- |
| `POST` | `/api/v1/UserGroups` | Erstellt eine neue Gruppe für einen bestimmten Mandanten. | user_groups.create | -- |
| `POST` | `/api/v1/UserGroups/createForMyTenant` | Erstellt eine neue Gruppe für den aktiven Mandanten. | user_groups.create | -- |
| `PUT` | `/api/v1/UserGroups/{id}` | Aktualisiert Metadaten und führt eine vollständige Synchronisation (Nuke & Pave) der Rollen durch. | user_groups.update | -- |
| `DELETE` | `/api/v1/UserGroups/{id}` | Führt ein Soft-Delete für eine Gruppe durch. | user_groups.delete | -- |

#### Group Detail

<!-- GET /api/v1/UserGroups/{id} — Response (200 OK) -->
```json
{
  "id": "ENCRYPTED_USER_GROUP_ID",
  "nameEn": "Finance Team",
  "nameAr": "فريق المالية",
  "code": "FINANCE_TEAM",
  "descriptionEn": "All finance department admins",
  "descriptionAr": "جميع مشرفي القسم المالي",
  "tenantId": "ENCRYPTED_TENANT_ID",
  "isActive": true,
  "members": [
    {
      "adminId": "ENCRYPTED_ADMIN_ID",
      "firstName": "John",
      "lastName": "Doe",
      "username": "johndoe",
      "email": "john@example.com",
      "isActive": true
    }
  ],
  "roles": [
    {
      "roleId": "ENCRYPTED_ROLE_ID",
      "nameEn": "Accountant",
      "nameAr": "محاسب",
      "code": "ACCOUNTANT",
      "permissionCount": 12
    }
  ],
  "restrictions": [
    {
      "permissionCode": "admins.view",
      "restrictedFields": ["salary", "ssn", "bankAccount"]
    }
  ]
}
```

#### Create Group

<!-- POST /api/v1/UserGroups — Request -->
```json
{
  "nameEn": "Finance Team",
  "nameAr": "فريق المالية",
  "code": "FINANCE_TEAM",
  "descriptionEn": "All finance department admins",
  "descriptionAr": "جميع مشرفي القسم المالي",
  "roleIds": ["ENCRYPTED_ROLE_ID_1", "ENCRYPTED_ROLE_ID_2"],
  "tenantId": "ENCRYPTED_TENANT_ID"
}
```

#### Update Group

<!-- PUT /api/v1/UserGroups/{id} — Request -->
```json
{
  "nameEn": "Updated Finance Team",
  "nameAr": "فريق المالية المحدث",
  "descriptionEn": "Updated description",
  "descriptionAr": "الوصف المحدث",
  "roleIds": ["ENCRYPTED_ROLE_ID_1", "ENCRYPTED_ROLE_ID_3"],
  "isActive": true
}
```

## Gruppenmitglieder

Verwaltung der Administratoren in einer Gruppe.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/UserGroups/{groupId}/members` | Fügt Admins zur Gruppe hinzu (Idempotent). | user_groups.update | -- |
| `DELETE` | `/api/v1/UserGroups/{groupId}/members/{adminId}` | Entfernt einen Admin aus der Gruppe. | user_groups.update | -- |

<!-- POST /api/v1/UserGroups/{groupId}/members — Request -->
```json
{
  "adminIds": [
    "ENCRYPTED_ADMIN_ID_1",
    "ENCRYPTED_ADMIN_ID_2"
  ]
}
```

## Gruppen-Rollen & Einschränkungen

Steuert, welche Rollen und Feldeinschränkungen die Mitglieder vererbt bekommen.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/api/v1/UserGroups/{groupId}/roles` | Ersetzt alle Rollen-IDs der Gruppe (Nuke & Pave). | user_groups.update | -- |
| `PUT` | `/api/v1/UserGroups/{groupId}/restrictions` | Ersetzt alle Feldeinschränkungen (Nuke & Pave). | user_groups.update | -- |

#### Set Roles

<!-- PUT /api/v1/UserGroups/{groupId}/roles — Request -->
```json
{
  "roleIds": [
    "ENCRYPTED_ROLE_ID_1",
    "ENCRYPTED_ROLE_ID_2"
  ]
}
```

#### Set Restrictions

<!-- PUT /api/v1/UserGroups/{groupId}/restrictions — Request -->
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
| `POST` | `/api/v1/UserGroups/bulk/activate` | Massenaktivierung von Gruppen. | user_groups.update | -- |
| `POST` | `/api/v1/UserGroups/bulk/deactivate` | Massendeaktivierung von Gruppen. | user_groups.update | -- |
| `POST` | `/api/v1/UserGroups/bulk/delete` | Massenlöschung von Gruppen. | user_groups.delete | -- |
| `POST` | `/api/v1/UserGroups/bulk/activate-all` | Aktiviert alle Benutzergruppen massenhaft, die den angegebenen Filterkriterien entsprechen (unterstützt cascadeAdmins). | user_groups.update | -- |
| `POST` | `/api/v1/UserGroups/bulk/deactivate-all` | Deaktiviert alle Benutzergruppen massenhaft, die den angegebenen Filterkriterien entsprechen (unterstützt cascadeAdmins). | user_groups.update | -- |
| `POST` | `/api/v1/UserGroups/bulk/delete-all` | Löscht alle Benutzergruppen massenhaft soft (Soft-Delete), die den angegebenen Filterkriterien entsprechen (unterstützt cascadeAdmins). | user_groups.delete | -- |

#### Bulk Action (by IDs)

<!-- POST /api/v1/UserGroups/bulk/{activate|deactivate|delete} — Request -->
```json
{
  "ids": [
    "ENCRYPTED_GROUP_ID_1",
    "ENCRYPTED_GROUP_ID_2"
  ],
  "cascadeAdmins": true
}
```

#### Bulk Action (by Filter)

<!-- POST /api/v1/UserGroups/bulk/{activate|deactivate|delete}-all — Request -->
```json
{
  "tenantId": "ENCRYPTED_TENANT_ID",
  "search": "Finance",
  "isActive": true,
  "cascadeAdmins": true
}
```

> [!WARNING]
> Cascade-Operationen überspringen geschützte Admins (Tenant Owner) zur Sicherheit.

---

## See Also

- [Rollen- & Berechtigungs-API](../../technical-docs/25-api-reference)
- [Admin-Verwaltungs-API](../../technical-docs/25-api-reference)


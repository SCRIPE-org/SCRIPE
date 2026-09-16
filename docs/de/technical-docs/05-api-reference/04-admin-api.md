# Admin-Verwaltungs-API

Admin-CRUD, Konto-Aktionen, Bulk-Operationen und Impersonation.

Lebenszyklusverwaltung für Admin-Konten innerhalb eines Mandanten.

| Setting | Value |
| --- | --- |
| Base URL | /api/v1/admins |
| Auth Required | Yes — Bearer Token + AdminOnly |
| Permission Prefix | admins.* |
| Rate Limit | global (100 req/min) |

## Admin CRUD Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/admins` | Listet Admins mit Paginierung und Filtern. | admins.view | -- |
| `GET` | `/api/v1/admins/{id}` | Holt Details zu einem spezifischen Admin. | admins.view | -- |
| `POST` | `/api/v1/admins` | Erstellt ein neues Admin-Konto. | admins.create | -- |
| `PUT` | `/api/v1/admins/{id}` | Aktualisiert Admin-Daten. | admins.update | -- |
| `DELETE` | `/api/v1/admins/{id}` | Führt ein Soft-Delete für einen Admin durch. | admins.delete | -- |

#### List (GET)

<!-- GET /admins?page=1&pageSize=10&search=john -->
```json
{
  "items": [
    {
      "id": "admin-uuid",
      "email": "admin@acme.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": { "id": "role-uuid", "name": "SuperAdmin" },
      "isActive": true,
      "isBlocked": false,
      "lastLoginAt": "2026-02-20T14:00:00Z",
      "createdAt": "2026-01-01T00:00:00Z"
    }
  ],
  "totalCount": 42,
  "page": 1,
  "pageSize": 10,
  "totalPages": 5
}
```

#### Create (POST)

<!-- POST /admins — Request -->
```json
{
  "email": "newadmin@acme.com",
  "firstName": "Jane",
  "lastName": "Smith",
  "password": "AdminP@ss123!",
  "roleId": "role-uuid",
  "tenantId": "tenant-uuid",
  "phoneNumber": "+1234567890"
}
```

#### Update (PUT)

<!-- PUT /admins/{id} — Request -->
```json
{
  "firstName": "Janet",
  "lastName": "Smith-Jones",
  "roleId": "new-role-uuid",
  "phoneNumber": "+9876543210",
  "isActive": true
}
```

## Konto-Aktionen

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/{id}/activate` | Aktiviert ein Admin-Konto. | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/deactivate` | Deaktiviert ein Konto (verhindert Login). | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/block` | Blockiert ein Konto (sofortiger Ausschluss). | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/unblock` | Hebt eine Blockierung auf. | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/unlock` | Entsperrt ein durch Fehllogins gesperrtes Konto. | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/reset-password` | Setzt das Passwort zwangsweise zurück. | admins.update | -- |

## Bulk-Operationen

Führt Aktionen für mehrere Admins gleichzeitig aus.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/bulk-activate` | Aktiviert mehrere Konten. | admins.update | -- |
| `POST` | `/api/v1/admins/bulk-deactivate` | Deaktiviert mehrere Konten. | admins.update | -- |
| `POST` | `/api/v1/admins/bulk-delete` | Löscht (Soft-Delete) mehrere Konten. | admins.delete | -- |
| `POST` | `/api/v1/admins/bulk-delete-all` | Löscht alle Konten, die dem aktuellen Filter entsprechen. | admins.delete | -- |

#### Bulk by IDs

<!-- POST /admins/bulk-delete — By ID Selection -->
```json
{
  "ids": [
    "admin-uuid-1",
    "admin-uuid-2",
    "admin-uuid-3"
  ]
}

// Response (200)
{ "affected": 3, "message": "3 admins deleted" }
```

#### Bulk All (Filtered)

<!-- POST /admins/bulk-delete-all — Filter-Based -->
```json
// Deletes ALL matching the current filter (scoped to tenant)
{
  "filter": {
    "search": "inactive",
    "isActive": false,
    "roleId": "role-uuid"
  },
  "excludeIds": ["protected-admin-uuid"]
}

// Response (200)
{ "affected": 47, "message": "47 admins deleted" }
```

## Impersonation

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/{id}/impersonate` | Startet die Impersonation eines anderen Admins. | SuperAdmin only | -- |
| `POST` | `/api/v1/admins/stop-impersonation` | Beendet die Impersonation. | Impersonating admin | -- |
| `POST` | `/api/v1/admins/{id}/transfer` | Überträgt die SuperAdmin-Rolle. | SuperAdmin only | -- |
| `POST` | `/api/v1/admins/{id}/protect` | Schaltet den Schutz vor Löschung um. | SuperAdmin only | -- |

> [!WARNING]
> Ein mächtiges Feature, das vollständig im Audit-Log dokumentiert wird.

## Query-Parameter

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| page | int | 1 | Page number (1-based) |
| pageSize | int | 10 | Items per page (max 100) |
| search | string | — | Search in name, email |
| sortBy | string | createdAt | Sort field |
| sortDirection | string | desc | asc or desc |
| isActive | bool? | — | Filter by active status |
| isBlocked | bool? | — | Filter by block status |
| roleId | Guid? | — | Filter by role |

---

## See Also

- [Authentifizierungs-API (Admin)](../../technical-docs/05-api-reference)
- [Rollen- & Berechtigungs-API](../../technical-docs/05-api-reference)
- [Mandanten-Verwaltungs-API](../../technical-docs/05-api-reference)


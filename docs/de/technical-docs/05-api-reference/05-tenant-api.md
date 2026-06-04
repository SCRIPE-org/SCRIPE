# Mandanten-Verwaltungs-API

Mandanten-CRUD, Hierarchie-Verwaltung, Einstellungen und Logos.

Verwaltung von Mandanten im mehrstufigen Hierarchiebaum.

| Setting | Value |
| --- | --- |
| Base URL | /api/v1/tenants |
| Auth Required | Yes — Bearer Token |
| Permission Prefix | tenants.* |
| Tenant-Scoped | Parent tenant sees children |

## Mandanten CRUD

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants` | Listet Mandanten mit Paginierung. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}` | Holt alle Mandanten-Details. | tenants.view | -- |
| `POST` | `/api/v1/tenants` | Erstellt einen neuen Kind-Mandanten. | tenants.create | -- |
| `PUT` | `/api/v1/tenants/{id}` | Aktualisiert Mandanten-Daten (Name, Slug). | tenants.update | -- |
| `DELETE` | `/api/v1/tenants/{id}` | Führt ein Soft-Delete für den Mandanten durch. | tenants.delete | -- |

#### Get Tenant

<!-- GET /tenants/{id} — Response -->
```json
{
  "id": "tenant-uuid",
  "name": "Acme Corporation",
  "slug": "acme-corp",
  "logoUrl": "/uploads/tenants/acme-logo.png",
  "parentTenantId": null,
  "isActive": true,
  "settings": {
    "allowUserRegistration": true,
    "defaultLanguage": "en",
    "maxAdmins": 50,
    "maxUsers": 1000,
    "maxStorageMB": 5120,
    "passwordPolicy": {
      "minLength": 8,
      "requireUppercase": true,
      "requireDigit": true,
      "requireSpecialChar": true,
      "historyCount": 5
    }
  },
  "statistics": {
    "adminCount": 12,
    "userCount": 342,
    "roleCount": 8,
    "storageUsedMB": 1240
  },
  "createdAt": "2025-06-15T00:00:00Z"
}
```

#### Create Tenant

<!-- POST /tenants — Request -->
```json
{
  "name": "New Branch Office",
  "slug": "branch-office",
  "parentTenantId": "parent-tenant-uuid",
  "settings": {
    "allowUserRegistration": false,
    "defaultLanguage": "ar",
    "maxAdmins": 10,
    "maxUsers": 100
  }
}
```

## Hierarchie & Statistiken

Gibt die Baumstruktur und verknüpfte Ressourcen zurück.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/hierarchy` | Holt den Hierarchiebaum. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/children` | Listet direkte Kind-Mandanten eines bestimmten Mandanten. | tenants.view | -- |
| `GET` | `/api/v1/tenants/my-children` | Listet direkte Kind-Mandanten des aktuellen Mandanten. | Bearer Token | -- |
| `GET` | `/api/v1/tenants/{id}/statistics` | Gibt Statistiken wie Nutzeranzahl und Speicherverbrauch zurück. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/admins` | Listet alle Admins des Mandanten. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/roles` | Listet alle Rollen des Mandanten. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/permissions` | Listet verfügbare Berechtigungen. | tenants.view | -- |

<!-- GET /tenants/hierarchy — Tree Response -->
```json
[
  {
    "id": "root-uuid",
    "name": "Headquarters",
    "slug": "hq",
    "level": 0,
    "children": [
      {
        "id": "branch-1-uuid",
        "name": "East Branch",
        "slug": "east-branch",
        "level": 1,
        "children": [
          {
            "id": "sub-branch-uuid",
            "name": "East Sub-Office",
            "level": 2,
            "children": []
          }
        ]
      },
      {
        "id": "branch-2-uuid",
        "name": "West Branch",
        "slug": "west-branch",
        "level": 1,
        "children": []
      }
    ]
  }
]
```

## Mandanten-Einstellungen

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/settings` | Holt die Konfiguration des Mandanten. | tenants.view | -- |
| `PUT` | `/api/v1/tenants/{id}/settings` | Aktualisiert Limits, Passwortrichtlinien etc. | tenants.update | -- |
| `PUT` | `/api/v1/tenants/my-settings` | Abkürzung zur Aktualisierung des eigenen Mandanten. | Bearer Token | -- |
| `POST` | `/api/v1/tenants/{id}/logo` | Lädt ein Mandanten-Logo hoch. | tenants.update | -- |

> [!NOTE]
> Kind-Mandanten erben standardmäßig die Einstellungen der Eltern.

---

## See Also

- [Admin-Verwaltungs-API](../../technical-docs/05-api-reference)
- [Rollen- & Berechtigungs-API](../../technical-docs/05-api-reference)
- [Datenschutz (Data Protection)](../../technical-docs/04-security)


# Mandanten-Verwaltungs-API

Mandanten-CRUD, Hierarchie-Verwaltung, Einstellungen und Logos.

Verwaltung von Mandanten im mehrstufigen Hierarchiebaum.

| Setting | Value | Description |
| --- | --- | --- |
| Base URL | /api/v1/Tenants | All tenant management endpoints base path |
| Auth Required | Yes — Bearer Token | Requires authentication and relevant permissions |
| Permission Prefix | tenants.* | Standard actions map to tenants.view, tenants.create, tenants.update, tenants.delete |
| Tenant Gating | Enforced | Admins can only see/manage their own tenant and child/descendant tenants |

## Mandanten CRUD

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants` | Listet Mandanten mit Paginierung. | tenants.view | -- |
| `GET` | `/api/v1/Tenants/{id}` | Holt alle Mandanten-Details. | tenants.view_details | -- |
| `POST` | `/api/v1/Tenants` | Erstellt einen neuen Kind-Mandanten. | tenants.create | -- |
| `PUT` | `/api/v1/Tenants/{id}` | Aktualisiert Mandanten-Daten (Name, Slug). | tenants.update | -- |
| `DELETE` | `/api/v1/Tenants/{id}` | Führt ein Soft-Delete für den Mandanten durch. | tenants.delete | -- |

#### Get Tenant (GET)

<!-- GET /api/v1/Tenants/{id} — Response -->
```json
{
  "id": "tenant-uuid-f8e7d6c5",
  "name": "Acme Corporation",
  "code": "ACME",
  "logoUrl": "/uploads/tenants/acme-logo.png",
  "parentTenantId": null,
  "isActive": true,
  "description": "Acme Corporation global HQ",
  "address": "123 Main St, New York, NY",
  "createdAt": "2026-01-01T00:00:00Z"
}
```

#### Create Tenant (POST)

<!-- POST /api/v1/Tenants — Request & Response -->
```json
// Request Body
{
  "name": "Acme East Branch",
  "code": "ACME_EAST",
  "parentTenantId": "parent-tenant-uuid", // Optional
  "description": "Acme East region branch",
  "address": "456 East Ave, Boston, MA",
  "adminEmail": "east-admin@acme.com",
  "adminUsername": "eastadmin",
  "editionId": "edition-uuid-optional",
  "subscriptionType": "Monthly", // "Monthly" or "Annually" (Identity -> Entitlements bridge)
  "currency": "USD",
  "promotionId": null,
  "promoCode": null,
  "skipPayment": true
}

// Response (201 Created)
{
  "tenantId": "new-tenant-uuid",
  "adminId": "new-admin-uuid",
  "adminUsername": "eastadmin",
  "adminEmail": "east-admin@acme.com",
  "accountSetupUrl": "https://scripe.com/setup-account?token=setup-token-uuid",
  "subscriptionId": "subscription-uuid-from-entitlements",
  "editionAssignmentError": null
}
```

## Hierarchie & Statistiken

Gibt die Baumstruktur und verknüpfte Ressourcen zurück.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/tree` | Holt den Hierarchiebaum. | tenants.view | -- |
| `GET` | `/api/v1/Tenants/myChildren` | Listet direkte Kind-Mandanten des aktuellen Mandanten. | tenants.view | -- |
| `GET` | `/api/v1/Tenants/myTenantAndChildren` | Aktuellen Mandanten und alle untergeordneten Mandanten mit Organisationshierarchie abrufen. | admins.transfer | -- |
| `GET` | `/api/v1/Tenants/{id}/children` | Listet direkte Kind-Mandanten eines bestimmten Mandanten. | tenants.view_subTenants | -- |
| `GET` | `/api/v1/Tenants/{id}/stats` | Gibt Statistiken wie Nutzeranzahl und Speicherverbrauch zurück. | tenants.view_details | -- |
| `GET` | `/api/v1/Tenants/{id}/descendant-count` | Gesamtzahl aller nachgelagerten Mandanten-Workspaces im Teilbaum ermitteln. | tenants.view | -- |

#### Tenant Tree (GET /tree)

<!-- GET /api/v1/Tenants/tree — Tree Response -->
```json
[
  {
    "id": "root-uuid",
    "name": "Headquarters",
    "code": "HQ",
    "level": 0,
    "children": [
      {
        "id": "branch-1-uuid",
        "name": "East Branch",
        "code": "EAST",
        "level": 1,
        "children": [
          {
            "id": "sub-branch-uuid",
            "name": "East Sub-Office",
            "code": "EAST_SUB",
            "level": 2,
            "children": []
          }
        ]
      }
    ]
  }
]
```

#### Tenant Statistics (GET /stats)

<!-- GET /api/v1/Tenants/{id}/stats — Response -->
```json
{
  "adminCount": 12,
  "userCount": 342,
  "roleCount": 8,
  "subTenantCount": 3
}
```

## Admin-Verwaltungs-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/{id}/admins` | Listet alle Admins des Mandanten. | tenants.view_admins | -- |
| `GET` | `/api/v1/Tenants/{id}/roles` | Listet alle Rollen des Mandanten. | tenants.view_roles | -- |

## Rollen- & Berechtigungs-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/creation-permissions` | Prüfen der Berechtigung zur Erstellung untergeordneter Mandanten und Kontingentvergabe. | tenants.create | -- |
| `GET` | `/api/v1/Tenants/{id}/permissions` | Listet verfügbare Berechtigungen. | tenants.view | -- |
| `GET` | `/api/v1/Tenants/{id}/permissions/grouped` | Alle Berechtigungen gruppiert nach Funktionsmodul zur Rollenzuweisung abrufen. | tenants.view | -- |
| `PUT` | `/api/v1/Tenants/{id}/permissions` | Berechtigungsdelegationen und zugewiesene Funktionsrichtlinien des Mandanten anpassen. | tenants.update | -- |

## Mandanten-Einstellungen

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/{id}/settings` | Holt die Konfiguration des Mandanten. | tenants.view | -- |
| `PUT` | `/api/v1/Tenants/{id}/settings` | Aktualisiert Limits, Passwortrichtlinien etc. | tenants.update | -- |
| `POST` | `/api/v1/Tenants/{id}/logo` | Lädt ein Mandanten-Logo hoch. | tenants.update | -- |

#### GET /settings Response

<!-- GET /api/v1/Tenants/{id}/settings — Response -->
```json
{
  "maxAdmins": 50,
  "maxRoles": 100,
  "maxSubTenants": 10,
  "passwordMinLength": 8,
  "passwordRequireUppercase": true,
  "passwordRequireNumber": true,
  "passwordRequireSpecial": true,
  "passwordExpiryDays": 90,
  "loginLockoutThreshold": 5,
  "loginLockoutMinutes": 15,
  "require2FA": false,
  "auditRetentionDays": 90,
  "auditEnabled": true,
  "logoUrl": "/uploads/tenants/acme-logo.png",
  "faviconUrl": "/uploads/tenants/favicon.ico",
  "primaryColor": "#1E40AF",
  "secondaryColor": "#1D4ED8",
  "companyName": "Acme Corporation",
  "loginHeadline": "Welcome to Acme Corp",
  "loginSubtitle": "Access the secure admin panel",
  "identityProviderMode": "Single",
  "loginBrandingJson": "{}",
  "dashboardThemeJson": "{}",
  "termsOfServiceUrl": "https://scripe.com/tos",
  "privacyPolicyUrl": "https://scripe.com/privacy"
}
```

#### PUT /settings Request

<!-- PUT /api/v1/Tenants/{id}/settings — Request -->
```json
// Body contains updated fields to override parent defaults or edit values
{
  "maxAdmins": 50,
  "maxRoles": 100,
  "maxSubTenants": 10,
  "passwordMinLength": 10,
  "passwordRequireUppercase": true,
  "passwordRequireNumber": true,
  "passwordRequireSpecial": true,
  "passwordExpiryDays": 30,
  "loginLockoutThreshold": 3,
  "loginLockoutMinutes": 30,
  "require2FA": true,
  "companyName": "Acme Corp Extended",
  "primaryColor": "#1E3A8A"
}
```

## Basis-Konfiguration

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/{id}/domains` | Alle registrierten benutzerdefinierten Domänennamen und Prüftokens des Mandanten auflisten. | tenants.view | -- |
| `POST` | `/api/v1/Tenants/{id}/domains` | Neue Domäne für White-Label-Routing mit DNS-Prüftoken registrieren. | tenants.update | -- |
| `DELETE` | `/api/v1/Tenants/{id}/domains/{domainId}` | Benutzerdefinierte Domänenzuordnung aus dem Mandanten-Routing entfernen. | tenants.update | -- |
| `PUT` | `/api/v1/Tenants/{id}/domains/{domainId}/primary` | Verifizierte Domäne als primären Host für den Mandanten festlegen. | tenants.update | -- |
| `POST` | `/api/v1/Tenants/{id}/domains/{domainId}/verify` | Asynchronen DNS-TXT/CNAME-Eintragsabgleich zur Inhaberschaftsprüfung starten. | tenants.update | -- |

#### GET /domains Response

<!-- GET /api/v1/Tenants/{id}/domains — Response -->
```json
{
  "tenantId": "tenant-uuid-f8e7d6c5",
  "domains": [
    {
      "id": "domain-uuid-1",
      "domainName": "acme.myplatform.com",
      "isPrimary": true,
      "isCustom": false,
      "isVerified": true
    },
    {
      "id": "domain-uuid-2",
      "domainName": "custom.acme.com",
      "isPrimary": false,
      "isCustom": true,
      "isVerified": false,
      "verificationToken": "scripe-verification-token-xyz123...",
      "dnsRecordType": "TXT",
      "dnsRecordValue": "scripe-verification-token-xyz123..."
    }
  ]
}
```

#### POST /domains Request

<!-- POST /api/v1/Tenants/{id}/domains — Request -->
```json
{
  "domain": "custom.acme.com"
}
```

> [!NOTE]
> Kind-Mandanten erben standardmäßig die Einstellungen der Eltern.

---

## See Also

- [Admin-Verwaltungs-API](../../technical-docs/26-api-reference)
- [Rollen- & Berechtigungs-API](../../technical-docs/26-api-reference)
- [Datenschutz (Data Protection)](../../technical-docs/22-security)


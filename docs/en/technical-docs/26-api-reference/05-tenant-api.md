# Tenant Management API

Tenant CRUD, hierarchy management, settings, and logo upload for multi-tenant operations.

The Tenant Management API provides full lifecycle management for tenants in the multi-tenant hierarchy. Parent tenants can manage their children, and each tenant has isolated settings, branding, and resource limits.

| Setting | Value | Description |
| --- | --- | --- |
| Base URL | /api/v1/Tenants | All tenant management endpoints base path |
| Auth Required | Yes — Bearer Token | Requires authentication and relevant permissions |
| Permission Prefix | tenants.* | Standard actions map to tenants.view, tenants.create, tenants.update, tenants.delete |
| Tenant Gating | Enforced | Admins can only see/manage their own tenant and child/descendant tenants |

## Tenant CRUD

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants` | List all tenants visible to the current admin's scope, with pagination. | tenants.view | -- |
| `GET` | `/api/v1/Tenants/{id}` | Get full tenant details including settings, statistics, and hierarchy info. | tenants.view_details | -- |
| `POST` | `/api/v1/Tenants` | Create a new child tenant under the current admin's tenant. | tenants.create | -- |
| `PUT` | `/api/v1/Tenants/{id}` | Update tenant name, slug, and basic information. | tenants.update | -- |
| `DELETE` | `/api/v1/Tenants/{id}` | Soft-delete a tenant. Active admins and users are deactivated. | tenants.delete | -- |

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

## Hierarchy & Statistics

Tenants form a tree hierarchy where parent tenants can see and manage their children. The hierarchy endpoint returns the full tree structure, while other endpoints provide tenant-specific statistics and resource listings.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/tree` | Get the full tenant hierarchy tree from the current admin's scope. | tenants.view | -- |
| `GET` | `/api/v1/Tenants/myChildren` | List the current admin's tenant's direct children. | tenants.view | -- |
| `GET` | `/api/v1/Tenants/myTenantAndChildren` | Retrieve current tenant and all immediate sub-tenants with organizational hierarchy status. | admins.transfer | -- |
| `GET` | `/api/v1/Tenants/{id}/children` | List direct children of a specific tenant. | tenants.view_subTenants | -- |
| `GET` | `/api/v1/Tenants/{id}/stats` | Get statistics for a tenant (admin count, user count, storage usage). | tenants.view_details | -- |
| `GET` | `/api/v1/Tenants/{id}/descendant-count` | Get total aggregate count of all descendant tenant workspaces across the sub-tree. | tenants.view | -- |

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

## Admin Management Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/{id}/admins` | List all admins belonging to a specific tenant. | tenants.view_admins | -- |
| `GET` | `/api/v1/Tenants/{id}/roles` | List all roles belonging to a specific tenant. | tenants.view_roles | -- |

## Role & Permission Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/creation-permissions` | Check administrative entitlements to create child tenants and allocate quotas. | tenants.create | -- |
| `GET` | `/api/v1/Tenants/{id}/permissions` | List all permissions available in a specific tenant's scope. | tenants.view | -- |
| `GET` | `/api/v1/Tenants/{id}/permissions/grouped` | Retrieve all permissions grouped by functional module for role assignment. | tenants.view | -- |
| `PUT` | `/api/v1/Tenants/{id}/permissions` | Update permission delegations and granted feature policies for the tenant. | tenants.update | -- |

## Tenant Settings

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/{id}/settings` | Get the full settings object for a tenant. | tenants.view | -- |
| `PUT` | `/api/v1/Tenants/{id}/settings` | Update tenant settings (registration policy, language, limits, password policy). | tenants.update | -- |
| `POST` | `/api/v1/Tenants/{id}/logo` | Upload a tenant logo (max 5 MB, jpg/png/svg/webp). | tenants.update | -- |

#### GET /settings Response

<!-- GET /api/v1/Tenants/{id}/settings — Response -->
```json
{
  "maxAdmins": 50,
  "maxRoles": 100,
  "maxSubTenants": 10,
  "passwordMinLength": 8,
  "passwordRequireUppercase": true,
  "passwordRequireLowercase": false,
  "passwordRequireNumber": true,
  "passwordRequireSpecial": false,
  "passwordHistoryCount": 5,
  "checkBreachedPasswords": true,
  "passwordExpiryDays": null,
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

## Base Configuration

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/{id}/domains` | List all custom hostnames and verification tokens registered for the tenant. | tenants.view | -- |
| `POST` | `/api/v1/Tenants/{id}/domains` | Register a new custom domain for white-label routing with DNS challenge token. | tenants.update | -- |
| `DELETE` | `/api/v1/Tenants/{id}/domains/{domainId}` | Delete a custom domain mapping from the tenant routing configuration. | tenants.update | -- |
| `PUT` | `/api/v1/Tenants/{id}/domains/{domainId}/primary` | Designate a verified domain as the canonical host for tenant communications. | tenants.update | -- |
| `POST` | `/api/v1/Tenants/{id}/domains/{domainId}/verify` | Trigger an asynchronous DNS TXT/CNAME validation check for domain ownership. | tenants.update | -- |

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
> Tenant settings include password policies, registration controls, language defaults, and resource limits. Child tenants inherit parent settings by default but can override them.

---

## See Also

- [Admin Management API](../../technical-docs/26-api-reference)
- [Role & Permission API](../../technical-docs/26-api-reference)
- [Data Protection](../../technical-docs/22-security)


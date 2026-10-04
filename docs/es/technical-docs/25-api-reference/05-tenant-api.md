# API de Inquilinos (Gestión Multitenant)

CRUD de empresas, gestión de configuraciones internas, límites numéricos y visibilidad del árbol de dependencias.

La orquestación de la arquitectura SCRIPE donde los inquilinos tienen a sus operarios bajo la sombrilla del tenant. Soporta sucursales anidadas al infinito.

| Setting | Value | Description |
| --- | --- | --- |
| Base URL | /api/v1/Tenants | All tenant management endpoints base path |
| Auth Required | Yes — Bearer Token | Requires authentication and relevant permissions |
| Permission Prefix | tenants.* | Standard actions map to tenants.view, tenants.create, tenants.update, tenants.delete |
| Tenant Gating | Enforced | Admins can only see/manage their own tenant and child/descendant tenants |

## Comandos CRUD del Inquilino

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants` | Busca con indexación todos los hijos y los lista al árbol en modo tabla general. | tenants.view | -- |
| `GET` | `/api/v1/Tenants/{id}` | Pide metadatos de cuotas y propiedades del inquilino objetivo. | tenants.view_details | -- |
| `POST` | `/api/v1/Tenants` | Añade un hijo directo al inquilino que hizo la llamada. | tenants.create | -- |
| `PUT` | `/api/v1/Tenants/{id}` | Modifica información básica. | tenants.update | -- |
| `DELETE` | `/api/v1/Tenants/{id}` | Operación pesada que hace de baja en cascada para apagar inquilinos que anulen suscripciones (Baja de sistema completa de Tenant y todo lo que albergaba internamente). | tenants.delete | -- |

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

## Lectura del Árbol (Hierarchy)

Saca al padre, sucursal, hijos y hojas finales en formato de objeto de árbol jerárquico estricto.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/tree` | Retorna el objeto JSON del árbol. | tenants.view | -- |
| `GET` | `/api/v1/Tenants/myChildren` | Busca tu nivel descendente inmediato basándose en tu propio Scope del JWT. | tenants.view | -- |
| `GET` | `/api/v1/Tenants/myTenantAndChildren` | Obtener arrendatario actual y todos los subarrendatarios inmediatos con estado jerárquico. | admins.transfer | -- |
| `GET` | `/api/v1/Tenants/{id}/children` | Busca 1 nivel descendente sobre el inquilino indicado. | tenants.view_subTenants | -- |
| `GET` | `/api/v1/Tenants/{id}/stats` | Datos agrupados o Count de lo albergado por este contenedor de empresa. | tenants.view_details | -- |
| `GET` | `/api/v1/Tenants/{id}/descendant-count` | Obtener recuento total acumulado de todos los espacios subordinados en el subárbol. | tenants.view | -- |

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

## Endpoints del Panel Administrativo

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/{id}/admins` | Retorna un array de la nómina de administradores del inquilino objetivo en específico. | tenants.view_admins | -- |
| `GET` | `/api/v1/Tenants/{id}/roles` | Extrae el esquema RBAC de ese contenedor de empresa para clonaciones y visualizaciones. | tenants.view_roles | -- |

## Endpoints del Control RBAC

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/creation-permissions` | Verificar permisos administrativos para crear subarrendatarios y asignar cuotas. | tenants.create | -- |
| `GET` | `/api/v1/Tenants/{id}/permissions` | Permisos crudos en formato plano. | tenants.view | -- |
| `GET` | `/api/v1/Tenants/{id}/permissions/grouped` | Obtener todos los permisos agrupados por módulo funcional para asignación de roles. | tenants.view | -- |
| `PUT` | `/api/v1/Tenants/{id}/permissions` | Actualizar delegación de permisos y políticas de funciones del arrendatario. | tenants.update | -- |

## Configuraciones Profundas por Inquilino

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/{id}/settings` | Accede al objeto TenantSettings (las políticas, la estética de marca). | tenants.view | -- |
| `PUT` | `/api/v1/Tenants/{id}/settings` | Modificación a las políticas de seguridad y topes de almacenamiento permitidos en ese inquilino. | tenants.update | -- |
| `POST` | `/api/v1/Tenants/{id}/logo` | Fija de forma estática la foto del logo del inquilino, útil para pantallas de Login Blancas Customizadas (White-Label UI). | tenants.update | -- |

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

## Puntos de Operación (Base)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/{id}/domains` | Listar todos los dominios personalizados y tokens de verificación del arrendatario. | tenants.view | -- |
| `POST` | `/api/v1/Tenants/{id}/domains` | Registrar nuevo dominio para marca blanca con token de desafío DNS. | tenants.update | -- |
| `DELETE` | `/api/v1/Tenants/{id}/domains/{domainId}` | Eliminar asignación de dominio personalizado del enrutamiento del inquilino. | tenants.update | -- |
| `PUT` | `/api/v1/Tenants/{id}/domains/{domainId}/primary` | Designar un dominio verificado como host canónico del inquilino. | tenants.update | -- |
| `POST` | `/api/v1/Tenants/{id}/domains/{domainId}/verify` | Iniciar verificación asíncrona de registros DNS TXT/CNAME para comprobar propiedad. | tenants.update | -- |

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
> Si una empresa matriz decide restringir algo, la rama (Tenant-hijo) no podrá sobrescribirlo jamás a no ser que el control general lo apruebe desde arriba de la estructura.

---

## See Also

- [API de Administración (Directorio Interno)](../../technical-docs/25-api-reference)
- [API de Permisos y Roles (El Núcleo RBAC)](../../technical-docs/25-api-reference)
- [Protección de Datos](../../technical-docs/22-security)


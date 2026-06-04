# API de Inquilinos (Gestión Multitenant)

CRUD de empresas, gestión de configuraciones internas, límites numéricos y visibilidad del árbol de dependencias.

La orquestación de la arquitectura SCRIPE donde los inquilinos tienen a sus operarios bajo la sombrilla del tenant. Soporta sucursales anidadas al infinito.

| Setting | Value |
| --- | --- |
| Base URL | /api/v1/tenants |
| Auth Required | Yes — Bearer Token |
| Permission Prefix | tenants.* |
| Tenant-Scoped | Parent tenant sees children |

## Comandos CRUD del Inquilino

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants` | Busca con indexación todos los hijos y los lista al árbol en modo tabla general. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}` | Pide metadatos de cuotas y propiedades del inquilino objetivo. | tenants.view | -- |
| `POST` | `/api/v1/tenants` | Añade un hijo directo al inquilino que hizo la llamada. | tenants.create | -- |
| `PUT` | `/api/v1/tenants/{id}` | Modifica información básica. | tenants.update | -- |
| `DELETE` | `/api/v1/tenants/{id}` | Operación pesada que hace de baja en cascada para apagar inquilinos que anulen suscripciones (Baja de sistema completa de Tenant y todo lo que albergaba internamente). | tenants.delete | -- |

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

## Lectura del Árbol (Hierarchy)

Saca al padre, sucursal, hijos y hojas finales en formato de objeto de árbol jerárquico estricto.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/hierarchy` | Retorna el objeto JSON del árbol. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/children` | Busca 1 nivel descendente sobre el inquilino indicado. | tenants.view | -- |
| `GET` | `/api/v1/tenants/my-children` | Busca tu nivel descendente inmediato basándose en tu propio Scope del JWT. | Bearer Token | -- |
| `GET` | `/api/v1/tenants/{id}/statistics` | Datos agrupados o Count de lo albergado por este contenedor de empresa. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/admins` | Retorna un array de la nómina de administradores del inquilino objetivo en específico. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/roles` | Extrae el esquema RBAC de ese contenedor de empresa para clonaciones y visualizaciones. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/permissions` | Permisos crudos en formato plano. | tenants.view | -- |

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

## Configuraciones Profundas por Inquilino

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/settings` | Accede al objeto TenantSettings (las políticas, la estética de marca). | tenants.view | -- |
| `PUT` | `/api/v1/tenants/{id}/settings` | Modificación a las políticas de seguridad y topes de almacenamiento permitidos en ese inquilino. | tenants.update | -- |
| `PUT` | `/api/v1/tenants/my-settings` | Edición rápida referenciada al inquilino original tuyo, sin tener que inyectar el parámetro GUID UUID del tenant. | Bearer Token | -- |
| `POST` | `/api/v1/tenants/{id}/logo` | Fija de forma estática la foto del logo del inquilino, útil para pantallas de Login Blancas Customizadas (White-Label UI). | tenants.update | -- |

> [!NOTE]
> Si una empresa matriz decide restringir algo, la rama (Tenant-hijo) no podrá sobrescribirlo jamás a no ser que el control general lo apruebe desde arriba de la estructura.

---

## See Also

- [API de Administración (Directorio Interno)](../../technical-docs/05-api-reference)
- [API de Permisos y Roles (El Núcleo RBAC)](../../technical-docs/05-api-reference)
- [Protección de Datos](../../technical-docs/04-security)


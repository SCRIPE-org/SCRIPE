# API de Permisos y Roles (El Núcleo RBAC)

Generación de entidades de rol (Job Titles), incrustación destructiva de JSONs y el inventario sembrado del código fuente.

SCRIPE usa perfiles en lugar de permisos directos a las personas, las personas heredan el Perfil (Rol) atado al Inquilino, el cual lleva todas las llaves y candados.

## Comandos CRUD del Rol (Job Title)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles` | Buscador de los Títulos de Trabajo dentro del Inquilino. | roles.view | -- |
| `GET` | `/api/v1/roles/{id}` | Pide el bloque con las llaves autorizadas en ese Perfil y también los menús prohibidos / visibles en la barra lateral. | roles.view | -- |
| `POST` | `/api/v1/roles` | Agrupa una nueva denominación, como 'Revisor Fiscal'. | roles.create | -- |
| `PUT` | `/api/v1/roles/{id}` | Renombra o altera la descripción del Perfil o el MenuVisible. | roles.update | -- |
| `DELETE` | `/api/v1/roles/{id}` | Frena su propio borrado si existen administradores que quedarían huérfanos sin Rol de sistema asociado. | roles.delete | -- |
| `POST` | `/api/v1/roles/{id}/clone` | Acelera el despliegue creando algo idéntico como base ('Admin de Nivel 2' basado en 'Admin de Nivel 1' para ajustar pequeñas cosas). | roles.create | -- |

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

## Adherir Capacidades e Incrustar Privilegios

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/api/v1/roles/{id}/permissions` | Bomba Nuke and Pave. Toma un Array de IDs de permiso y proyecciones de ocultamiento de campos JSON y pisa los datos completos de manera atómica transaccional. | roles.update | -- |
| `GET` | `/api/v1/roles/{id}/permissions` | Trae los switches marcados y campos bloqueados en un Rol determinado en un formato de grilla para interfaces de React UI. | roles.view | -- |
| `POST` | `/api/v1/roles/{id}/sync-scopes` | Refuerza que un permiso especial (Scopes o Filtros por ramas) se valide y se obligue al hijo de acuerdo al perfil paterno original. | roles.update | -- |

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

## Contención y Visualización RBAC por Inquilino

Asegura la protección de la plataforma previniendo que Inquilinos inferiores se inventen roles para otorgarse privilegios de sistema maestros.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles/my-tenant-roles` | La colección local permitida. | Bearer Token | -- |
| `GET` | `/api/v1/roles/my-tenant-available-permissions` | Las llaves físicas de funciones de Backend a las que este inquilino realmente está suscrito (Pool de capacidades). | Bearer Token | -- |

## Las Llaves Madres (Read-Only)

Ningún Inquilino puede inyectar nuevos Permisos (Actions) vía POST de API. Tienen que estar declarados en código fuente, compilados en los ensamblados en C# a manera física como Atributos.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/permissions` | Devuelve todos los puntos compilados descubiertos por Reflexión de C#. | permissions.view | -- |
| `GET` | `/api/v1/permissions/my` | Trae exactamente a qué estás autorizado desde el scope generalizado de tu JWT. | Bearer Token | -- |
| `GET` | `/api/v1/permissions/{id}` | Pide detalles puros. | permissions.view | -- |
| `GET` | `/api/v1/permissions/categories` | Agrupador natural (Users.*, Audits.*, Payments.*) para pintarlo en checkboxes de React organizados visualmente. | permissions.view | -- |
| `GET` | `/api/v1/permissions/available-for-tenant` | Vista general a disposición de inquilino objetivo. | tenants.create | -- |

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
> Los Permisos Base de Código no pueden borrarse por API. Tienes que ir al archivo Backend y eliminar el método API. Al volver a correr, la base de datos se sincriniza destruyendo el permiso.

---

## See Also

- [API de Administración (Directorio Interno)](../../technical-docs/05-api-reference)
- [API de Inquilinos (Gestión Multitenant)](../../technical-docs/05-api-reference)
- [Protección de Datos](../../technical-docs/04-security)


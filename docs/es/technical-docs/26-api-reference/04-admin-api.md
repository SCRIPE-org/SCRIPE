# API de Administración (Directorio Interno)

Operaciones de CRUD de personas, congelamiento, expulsiones masivas y la arquitectura de suplantación técnica.

Motor de búsqueda, control y represión/ayuda a los operadores integrados a un Inquilino de SCRIPE.

| Setting | Value |
| --- | --- |
| Base URL | /api/v1/admins |
| Auth Required | Yes — Bearer Token + AdminOnly |
| Permission Prefix | admins.* |
| Rate Limit | global (100 req/min) |

## Comandos CRUD Directos

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/admins` | Motor de búsqueda con parámetros y proyecciones acotadas de todos los miembros del equipo. | admins.view | -- |
| `GET` | `/api/v1/admins/{id}` | Exposición masiva de la ficha del administrador. | admins.view | -- |
| `POST` | `/api/v1/admins` | Insertar a una persona a la lista de nómina u operarios técnicos, asociándolo a un Rol Base y enrutando a un inquilino. | admins.create | -- |
| `PUT` | `/api/v1/admins/{id}` | Ajustar nombres o estados del administrador. | admins.update | -- |
| `DELETE` | `/api/v1/admins/{id}` | Matar la entidad del Admin pero no destruirla completamente por resiliencia histórica. | admins.delete | -- |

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

## Cortes Rápidos (Account Actions)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/{id}/activate` | Permitir la reactivación instantánea y normalización de labores del administrador. | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/deactivate` | Quitar el switch IsActive a False congelando su AccessToken en la red. | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/block` | Operación de seguridad alta para reprimir e impedir físicamente cualquier validación en progreso (Suspicious behavior block). | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/unblock` | Quitar bloqueo tras investigación técnica. | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/unlock` | Perdonar de antemano el bloqueo automático de 15 minutos por ataques de contraseñas equivocadas. | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/reset-password` | Envíale una bomba de reseteo para forzar un olvido sin consultarle. | admins.update | -- |

## Armas de Acción Masiva (Bulk)

En vez de recorrer un bucle en Frontend, el Backend se ocupa en bloque y transacción SQL unitaria sobre todo el array de datos.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/bulk-activate` | Reactivación masiva. | admins.update | -- |
| `POST` | `/api/v1/admins/bulk-deactivate` | Desactivación selectiva paralela de cientos de operadores. | admins.update | -- |
| `POST` | `/api/v1/admins/bulk-delete` | Disparar borrado de la lista seleccionada. | admins.delete | -- |
| `POST` | `/api/v1/admins/bulk-delete-all` | Filtrar por 'Todos los del Role A' y aniquilarlos ignorando los excluidos en el listado negro (ExcludeIds). | admins.delete | -- |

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

## Técnicas de Suplantación (Impersonation)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/{id}/impersonate` | Convertirte en ese usuario y emitir las mismas credenciales pero atadas en Log a ti como actor responsable original. Facilita ver fallas de UI del operario inferior. | SuperAdmin only | -- |
| `POST` | `/api/v1/admins/stop-impersonation` | Cerrar la sesión falsa del usuario al que simulabas. | Impersonating admin | -- |
| `POST` | `/api/v1/admins/{id}/transfer` | La acción de coronar a otro Admin protegido (Owner). Te desvincula de tu propiedad irreversiblemente a nivel de Sistema. | SuperAdmin only | -- |
| `POST` | `/api/v1/admins/{id}/protect` | Evitar que el usuario sufra borrados o bloqueos masivos por error inyectándole protección al sistema principal de bases de datos. | SuperAdmin only | -- |

> [!WARNING]
> Toda alteración mientras estés en 'Impersonation' deja rastro en auditoría para certificar la manipulación del SuperAdmin y no culpar al Admin original de un daño causado en este estado.

## Acerca de la Manipulación de Filtros URL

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

- [API de Autenticación (Admin)](../../technical-docs/26-api-reference)
- [API de Permisos y Roles (El Núcleo RBAC)](../../technical-docs/26-api-reference)
- [API de Inquilinos (Gestión Multitenant)](../../technical-docs/26-api-reference)


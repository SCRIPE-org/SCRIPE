# API de Grupos de Usuarios

Orquestación en masa y plantillas operativas. Simplifica el mantenimiento conectando a cientos de operarios a plantillas de reglas y roles en un paso.

Si deseas promover a un grupo de la sucursal de 'Ventas' dándoles privilegios nuevos, alterar el grupo actualizará sin fisuras a los 100 operarios sin tener que hacerlo uno a uno en la base de datos.

## Comandos CRUD del Grupo

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/UserGroups` | Manejador Paginado para grillas. | user_groups.view | -- |
| `GET` | `/api/v1/UserGroups/myTenantGroups` | Formato recortado para alimentar Auto-Completes y Dropdowns nativos en la interfaz. | user_groups.view | -- |
| `GET` | `/api/v1/UserGroups/{id}` | Expande profundamente. Retorna sus Administradores y sus esquemas de restricciones del Array Roles de JSON incrustados en su interior. | user_groups.view | -- |
| `GET` | `/api/v1/UserGroups/byTenantId/{tenantId}` | Herramienta que salta la arquitectura Inquilina actual para auditar a otra empresa mediante SuperAdmin. | user_groups.view | -- |
| `POST` | `/api/v1/UserGroups` | Post de creación que hace doble check verificando si los RolIDs enviados también son parte integral de ese mismo inquilino para no permitir contaminación de IDs de Rol falsificados externos. | user_groups.create | -- |
| `POST` | `/api/v1/UserGroups/createForMyTenant` | Formato de Inserción rápido local al JWT Context. | user_groups.create | -- |
| `PUT` | `/api/v1/UserGroups/{id}` | Operación de reemplazo a metadatos sumada a la alteración Nuke and Pave de Roles al mismo instante de DB Saving. | user_groups.update | -- |
| `DELETE` | `/api/v1/UserGroups/{id}` | Acabar la estructura (El sistema saca a los Admins sin afectarlos, y deja el Grupo en estado IsDeleted=true). | user_groups.delete | -- |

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

## Adición e Interfaz de Recursos a Grupos

Modificadores de la tabla Junction entre Admins and su Grupo Contenedor Principal.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/UserGroups/{groupId}/members` | Dispara la creación de relaciones Junction ignorando colisiones si el Admin ya formaba parte de esto en un ciclo previo para no crashear (Idempotencia en POST). | user_groups.update | -- |
| `DELETE` | `/api/v1/UserGroups/{groupId}/members/{adminId}` | Aísla a la persona del grupo destruyendo sus roles extra en la unión sin intervenir roles nativos del operario en particular. | user_groups.update | -- |

<!-- POST /api/v1/UserGroups/{groupId}/members — Request -->
```json
{
  "adminIds": [
    "ENCRYPTED_ADMIN_ID_1",
    "ENCRYPTED_ADMIN_ID_2"
  ]
}
```

## Edición Quirúrgica a las Partes Integrantes del Contenedor de Grupo

Endpoint centralizado de control de inyecciones RBAC y JSON Proyections para el conglomerado de gente dependiente a esta entidad.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/api/v1/UserGroups/{groupId}/roles` | Destruir y recrear arreglo del JunctionGroupRole completo de nuevo a modo transaccional. | user_groups.update | -- |
| `PUT` | `/api/v1/UserGroups/{groupId}/restrictions` | Destruir y recrear el Objeto de proyecciones RestrictedFields y FieldLevels para el Grupo atómico. | user_groups.update | -- |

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

## Armas en Cascada Masivas e Instantáneas

Potencializa a SuperAdmin y Tenant-Admins operando sobre múltiples grupos. Puedes decidir si la orden baja y contamina a los miembros y no solo al esqueleto vacío del Grupo.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/UserGroups/bulk/activate` | Re-encendido generalizado. Reaviva grupos. | user_groups.update | -- |
| `POST` | `/api/v1/UserGroups/bulk/deactivate` | Re-apagado de Grupos. Anula en bloque los grupos desabilitando el ingreso al App Front para todo el esquema inferior. | user_groups.update | -- |
| `POST` | `/api/v1/UserGroups/bulk/delete` | Eliminación paralela al basurero con modo optativo en cascada arrasador a operarios. | user_groups.delete | -- |
| `POST` | `/api/v1/UserGroups/bulk/activate-all` | Activar de forma masiva todos los grupos de usuarios que coincidan con los criterios de filtrado especificados (admite cascadeAdmins). | user_groups.update | -- |
| `POST` | `/api/v1/UserGroups/bulk/deactivate-all` | Desactivar de forma masiva todos los grupos de usuarios que coincidan con los criterios de filtrado especificados (admite cascadeAdmins). | user_groups.update | -- |
| `POST` | `/api/v1/UserGroups/bulk/delete-all` | Eliminar de forma masiva (soft-delete) todos los grupos de usuarios que coincidan con los criterios de filtrado especificados (admite cascadeAdmins). | user_groups.delete | -- |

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
> Aviso de Seguridad en Pipeline: Si decides arrastrar cascada destructiva a Admins, el sistema buscará el atributo Protected (isProtectedFlag=True del SystemOwner) y se brincará silenciosamente el comando hacia este humano salvando su cuenta y aniquilando al resto del grupo.

---

## See Also

- [API de Permisos y Roles (El Núcleo RBAC)](../../technical-docs/26-api-reference)
- [API de Administración (Directorio Interno)](../../technical-docs/26-api-reference)


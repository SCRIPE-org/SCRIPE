# API de Grupos de Usuarios

Orquestación en masa y plantillas operativas. Simplifica el mantenimiento conectando a cientos de operarios a plantillas de reglas y roles en un paso.

Si deseas promover a un grupo de la sucursal de 'Ventas' dándoles privilegios nuevos, alterar el grupo actualizará sin fisuras a los 100 operarios sin tener que hacerlo uno a uno en la base de datos.

## Comandos CRUD del Grupo

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/usergroups` | Manejador Paginado para grillas. | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/myTenantGroups` | Formato recortado para alimentar Auto-Completes y Dropdowns nativos en la interfaz. | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/{id}` | Expande profundamente. Retorna sus Administradores y sus esquemas de restricciones del Array Roles de JSON incrustados en su interior. | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/byTenant/{tenantId}` | Herramienta que salta la arquitectura Inquilina actual para auditar a otra empresa mediante SuperAdmin. | user_groups.view | -- |
| `POST` | `/api/v1/usergroups` | Post de creación que hace doble check verificando si los RolIDs enviados también son parte integral de ese mismo inquilino para no permitir contaminación de IDs de Rol falsificados externos. | user_groups.create | -- |
| `POST` | `/api/v1/usergroups/createForMyTenant` | Formato de Inserción rápido local al JWT Context. | user_groups.create | -- |
| `PUT` | `/api/v1/usergroups/{id}` | Operación de reemplazo a metadatos sumada a la alteración Nuke and Pave de Roles al mismo instante de DB Saving. | user_groups.update | -- |
| `DELETE` | `/api/v1/usergroups/{id}` | Acabar la estructura (El sistema saca a los Admins sin afectarlos, y deja el Grupo en estado IsDeleted=true). | user_groups.delete | -- |

#### Group Detail

<!-- GET /usergroups/{id} — Response -->
```json
{
  "id": "group-uuid",
  "nameEn": "Finance Team",
  "nameAr": "فريق المالية",
  "code": "FINANCE_TEAM",
  "tenantId": "tenant-uuid",
  "isActive": true,
  "members": [
    { "adminId": "admin-uuid", "name": "John Doe", "email": "john@example.com" }
  ],
  "roles": [
    { "roleId": "role-uuid", "roleName": "Accountant" }
  ],
  "restrictions": [
    { "permissionCode": "admins.view", "restrictedFields": ["salary", "ssn"] }
  ]
}
```

#### Create Group

<!-- POST /usergroups — Request -->
```json
{
  "nameEn": "Finance Team",
  "nameAr": "فريق المالية",
  "code": "FINANCE_TEAM",
  "tenantId": "tenant-uuid",
  "description": "All finance department admins"
}
```

## Adición e Interfaz de Recursos a Grupos

Modificadores de la tabla Junction entre Admins y su Grupo Contenedor Principal.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/usergroups/{id}/members` | Dispara la creación de relaciones Junction ignorando colisiones si el Admin ya formaba parte de esto en un ciclo previo para no crashear (Idempotencia en POST). | user_groups.update | -- |
| `DELETE` | `/api/v1/usergroups/{id}/members/{adminId}` | Aísla a la persona del grupo destruyendo sus roles extra en la unión sin intervenir roles nativos del operario en particular. | user_groups.update | -- |

## Edición Quirúrgica a las Partes Integrantes del Contenedor de Grupo

Endpoint centralizado de control de inyecciones RBAC y JSON Proyections para el conglomerado de gente dependiente a esta entidad.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/api/v1/usergroups/{id}/roles` | Destruir y recrear arreglo del JunctionGroupRole completo de nuevo a modo transaccional. | user_groups.update | -- |
| `PUT` | `/api/v1/usergroups/{id}/restrictions` | Destruir y recrear el Objeto de proyecciones RestrictedFields y FieldLevels para el Grupo atómico. | user_groups.update | -- |

<!-- PUT /usergroups/{id}/restrictions — Request -->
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
| `POST` | `/api/v1/usergroups/bulk/activate` | Re-encendido generalizado. Reaviva grupos. | user_groups.update | -- |
| `POST` | `/api/v1/usergroups/bulk/deactivate` | Re-apagado de Grupos. Anula en bloque los grupos desabilitando el ingreso al App Front para todo el esquema inferior. | user_groups.update | -- |
| `POST` | `/api/v1/usergroups/bulk/delete` | Eliminación paralela al basurero con modo optativo en cascada arrasador a operarios. | user_groups.delete | -- |

<!-- POST /usergroups/bulk/delete — Request -->
```json
{
  "ids": ["group-uuid-1", "group-uuid-2"],
  "cascadeAdmins": true
}
```

> [!WARNING]
> Aviso de Seguridad en Pipeline: Si decides arrastrar cascada destructiva a Admins, el sistema buscará el atributo Protected (isProtectedFlag=True del SystemOwner) y se brincará silenciosamente el comando hacia este humano salvando su cuenta y aniquilando al resto del grupo.

---

## See Also

- [API de Permisos y Roles (El Núcleo RBAC)](../../technical-docs/05-api-reference)
- [API de Administración (Directorio Interno)](../../technical-docs/05-api-reference)


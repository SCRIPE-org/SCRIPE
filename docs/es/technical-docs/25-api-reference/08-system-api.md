# API del Sistema Core de Control y Entorno (Global & Dashboard)

Recolección de las pantallas gerenciales, controles de árboles dinámicos del MenuSidebar y revisiones médicas generales de Infraestructura de la base.

La conexión de inteligencia con datos vivos procesados en RAM por C# antes de servirse al dashboard y a los enrutamientos maestros.

## Información e Inteligencia de Negocio (Dashboard Analytics)

Secciones que levantan la cuenta general de entidades por inquilino y miden su vida global.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/dashboard/summary` | Bloques (Cards) de arriba del dashboard en React. Conteos ligeros en C# con agrupaciones. | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/login-activity` | Señal cronológica para el componente de gráficos de serie y línea del login y su salud. | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/recent-changes` | Tabla Feed que lee los registros top desc de Auditoría para que el líder de equipo vea movimiento sin bucear a páginas de log. | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/event-distribution` | Generador de proporciones en crudo procesadas a nivel C# para armar el Pie Chart. | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/security-events` | Los 5 ataques peores a logins o alteraciones raras del mes condensado en Alertas Rojas (Red Flags). | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/top-blocked-ips` | Estadísticas del Rate Limiting nativo. | dashboard.view | -- |

#### KPI Summary

<!-- GET /dashboard/summary — Response -->
```json
{
  "totalAdmins": 25,
  "activeAdmins": 22,
  "totalUsers": 1500,
  "activeUsers": 1340,
  "totalTenants": 8,
  "activeTenants": 7,
  "totalRoles": 12,
  "todayLogins": 45,
  "failedLoginsToday": 3,
  "storageUsedMB": 2400,
  "pendingNotifications": 12
}
```

#### Login Activity

<!-- GET /dashboard/login-activity?period=7d -->
```json
{
  "period": "7d",
  "data": [
    { "date": "2026-02-14", "successful": 42, "failed": 2 },
    { "date": "2026-02-15", "successful": 38, "failed": 0 },
    { "date": "2026-02-16", "successful": 55, "failed": 5 },
    { "date": "2026-02-17", "successful": 61, "failed": 1 },
    { "date": "2026-02-18", "successful": 44, "failed": 3 },
    { "date": "2026-02-19", "successful": 50, "failed": 2 },
    { "date": "2026-02-20", "successful": 33, "failed": 0 }
  ]
}
```

#### Security Events

<!-- GET /dashboard/security-events -->
```json
{
  "threats": 12,
  "failedLogins": 15,
  "blockedIPs": 3,
  "suspiciousActivities": 2,
  "events": [
    {
      "type": "brute_force_detected",
      "ip": "192.168.1.100",
      "attempts": 25,
      "timestamp": "2026-02-20T10:15:00Z"
    },
    {
      "type": "account_locked",
      "userId": "user-uuid",
      "email": "user@example.com",
      "timestamp": "2026-02-20T11:30:00Z"
    }
  ]
}
```

## Capturadores Oficiales PDF del Dashboard (Export)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/dashboard/export/overview` | Lleva el resumen tabular al reporte Excel plano y PDF visual del Director General de Operaciones sin que este tenga clave. | dashboard.export | -- |
| `GET` | `/api/v1/dashboard/export/analytics` | Adjuntos PDF para métricas puras. | dashboard.export | -- |
| `GET` | `/api/v1/dashboard/export/security` | Reporte con base legal para equipos azules (Blue teams / Security Center). | dashboard.export | -- |

| Parameter | Values | Description |
| --- | --- | --- |
| format | csv, excel, pdf | Export file format |
| period | 7d, 30d, 90d, 1y | Date range for data |
| includeCharts | true/false | Include chart images (PDF only) |

## Modelado Dinámico de Barra Sidebar (Menu Control)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/menus` | La lectura inicial de React FrontEnd que hace anidado para mostrar o apagar árboles del Drawer Izquierdo. | menus.view | -- |
| `GET` | `/api/v1/menus/my-menu` | El Front pide en la raíz el Menú y cruza contra las autorizaciones del Inquilino. Se suprimen URLs y grupos que el Admin no puede tener. | Bearer Token | -- |
| `POST` | `/api/v1/menus` | Alta desde la Base de datos sin requerir redespliegue de NPM de Next JS para añadir pantallas operativas nuevas al Sidebar. | menus.create | -- |
| `PUT` | `/api/v1/menus/{id}` | Edición dinámica (Ej. Cambiar de ícono 'User' a 'Users'). | menus.update | -- |
| `DELETE` | `/api/v1/menus/{id}` | Destruir una pantalla y su ramificación de URLs hijas al momento de desautorizar una feature corporativa para que el Sidebar oculte y enrute a Forbidden. | menus.delete | -- |
| `PUT` | `/api/v1/menus/reorder` | Endpoint masivo que lee Drag and Drop array position 0 a N del JSON en Frontend y repisa en DB transaccional el índice de Orden para que el sistema aprenda. | menus.update | -- |
| `PUT` | `/api/v1/menus/{id}/role-visibility` | Acople que niega la URL al Sidebar Menu según la clase u oficio del Administrador (Role mapping de Menú a permisos). | menus.update | -- |
| `PUT` | `/api/v1/menus/{id}/tenant-override` | Excepción del Sistema: la empresa central modifica el Título 'Usuarios' a 'Doctores' para el inquilino 'Hospital Norte' sin romper la plataforma en los demás Inquilinos. | menus.update | -- |
| `GET` | `/api/v1/menus/my-overrides` | Saca los Overrides permitidos en esa instancia. | Bearer Token | -- |

<!-- GET /menus/my-menu — Personalized Menu Tree -->
```json
[
  {
    "id": "menu-1",
    "title": "Dashboard",
    "icon": "LayoutDashboard",
    "path": "/dashboard",
    "order": 1,
    "children": []
  },
  {
    "id": "menu-2",
    "title": "User Management",
    "icon": "Users",
    "path": null,
    "order": 2,
    "children": [
      { "id": "menu-3", "title": "Users", "path": "/users", "order": 1 },
      { "id": "menu-4", "title": "Roles", "path": "/roles", "order": 2 }
    ]
  }
]
```

## API de la Bóveda de Borrado o Papelera Global

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/recycle-bin` | El Inquilino usa IgnoreFilters para recuperar la lista que yace latente marcada como borrada en las tripas de la base con su ID, Fechas y Tiempos de Gracia de Salvación. | recyclebin.view | -- |
| `POST` | `/api/v1/recycle-bin/{id}/restore` | Orden milagrosa de anular IsDeleted en milisegundos sin arrastre. | recyclebin.restore | -- |
| `DELETE` | `/api/v1/recycle-bin/{id}` | DELETE verdadero para destruir las reliquias. Purga atómica irreversible por cumplimiento de Leyes del Privacidad (Data Annihilation). | recyclebin.purge | -- |

<!-- GET /recycle-bin — Deleted Items -->
```json
{
  "items": [
    {
      "id": "entity-uuid",
      "entityType": "Admin",
      "displayName": "John Doe (john@acme.com)",
      "deletedBy": "SuperAdmin",
      "deletedAt": "2026-02-19T14:30:00Z",
      "canRestore": true
    }
  ],
  "totalCount": 5
}
```

## Gestor y Disparadores del Storage File System Local/S3

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/files/upload` | Pide el Binario en formData, la capa de infraestructura lo avienta al S3 MinIO o Azure Blob y contesta la URL y GUID resuelto de éxito. | Bearer Token | -- |
| `GET` | `/api/v1/files/{id}` | Recepción segura para traer un archivo validado o un chorro (Stream) grande si es película. | Bearer Token | -- |
| `DELETE` | `/api/v1/files/{id}` | Matar un documento del disco y la tabla. | files.delete | -- |

| Constraint | Value |
| --- | --- |
| Max file size | 10 MB (configurable) |
| Max image dimensions | 4096 x 4096 px |
| Allowed image types | jpg, jpeg, png, gif, webp, svg |
| Allowed document types | pdf, doc, docx, xls, xlsx, csv |
| Avatar max size | 2 MB |
| Tenant logo max size | 5 MB |
| Storage providers | Local, Azure Blob, AWS S3, MinIO |

## Inyección al Core de Parámetros Generales. (Global Settings)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/settings` | Lo que usa toda la maquinaria del SCRIPE. El token Master que el sistema trae del Redis o la DB en milisegundos al levantar. | settings.view | -- |
| `PUT` | `/api/v1/settings` | Sobreescritura en caliente. Un Save apaga configuraciones globales al segundo. | settings.update | -- |
| `POST` | `/api/v1/settings/reset` | Volver al Appsettings JSON o variables de Factory limpias del día del Despliegue, eliminando errores por modificaciones humanas graves. | settings.update | -- |

## Sondas de Diagnóstico y Salud del Sistema

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/health` | Sondeo de vitalidad del servicio que devuelve estado operativo y marca temporal. | None | -- |
| `GET` | `/health/ready` | Probe especial del /Health API ASP.NET Core nativo para el orquestador Docker o IIS. Retorna status 200 OK si y solo si bases de datos y caché y Hangfire responden. Sirve de salvavidas en balanceos de carga automatizados para decirle a la red si este Nodo sigue vivo y puede procesar. | None | -- |

<!-- GET /health — Response -->
```json
{
  "status": "Healthy",
  "totalDuration": "00:00:00.1234567",
  "entries": {
    "database": { "status": "Healthy", "duration": "00:00:00.0521" },
    "cache": { "status": "Healthy", "duration": "00:00:00.0012" },
    "blob-storage": { "status": "Healthy", "duration": "00:00:00.0345" },
    "hangfire": { "status": "Healthy", "duration": "00:00:00.0089" }
  }
}
```

---

## See Also

- [API de Administración (Directorio Interno)](../../technical-docs/25-api-reference)
- [Auditoría y Cumplimiento](../../technical-docs/22-security)
- [API de Comunicación Externa: Webhooks y Mensajería](../../technical-docs/25-api-reference)


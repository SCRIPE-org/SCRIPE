# La Superficie RESTful

Un área de superficie de API RESTful inmaculada y completamente documentada que presenta filtrado dinámico, paginación basada en cursores y ricas respuestas HATEOAS.

El backend no es solo un envoltorio (wrapper) de la base de datos; es una superficie HTTP meticulosamente diseñada. NEXORA expone una API RESTful prístina que se adhiere estrictamente a los verbos HTTP estándar, los códigos de estado y las convenciones de hipermedia.

## Topología Estricta de Controladores

| Controlador | Endpoints | Descripción |
| --- | --- | --- |
| AuthController | 8 | Inicio de sesión, registro, 2FA, restablecimiento de contraseña, sesiones |
| UserController | 27 | CRUD, operaciones masivas, operaciones empresariales |
| RoleController | 12 | Gestión de roles, asignación de permisos |
| TenantController | 10 | Ciclo de vida del inquilino, configuraciones, activación |
| AuditController | 6 | Consulta de registro de auditoría, exportación, transmisión (streaming) |
| NotificationController | 5 | Notificaciones push, marcar como leído, preferencias |
| FileController | 4 | Subida, descarga, eliminación, metadatos |
| TemplateController | 5 | CRUD de plantillas de correo/mensajes, vista previa |
| MenuController | 6 | Gestión dinámica de menús, anulaciones |
| SettingsController | 4 | Configuraciones del sistema, configuraciones del inquilino |
| DashboardController | 3 | Datos de KPI, datos de gráficos, resúmenes |
| WebhookController | 5 | Gestión de suscripciones, catálogo de eventos |
| RecycleBinController | 4 | Elementos eliminados suavemente, restauración, purga |
| EditionsController | 11 | CRUD de ediciones, funciones, versionado, implementación |
| FeaturesController | 5 | CRUD de funciones, tipos de valor, funciones del sistema |
| SubscriptionsController | 12 | Asignar, mejorar (upgrade), bajar de plan (downgrade), ciclo de vida, análisis de impacto |
| TenantFeaturesController | 4 | Sobreescrituras por inquilino, funciones resueltas |

## Cargas Útiles Predecibles Estandarizadas

Se acabó el análisis de cadenas de error aleatorias. Cada respuesta de la API, ya sea un éxito o un fallo catastrófico, está envuelta en nuestra estructura estandarizada de Detalles de Problema `Result<T>`, garantizando una previsibilidad absoluta para el frontend y los consumidores de terceros.

<!-- Standard API Response -->
```json
// Success response
{
  "succeeded": true,
  "data": { ... },
  "message": "Operation completed successfully"
}

// Error response
{
  "succeeded": false,
  "errors": ["Validation failed: Email is required"],
  "errorCode": "VALIDATION_ERROR"
}
```

## Paginación por Cursor y Desplazamiento

<!-- Paginated Response Format -->
```json
{
  "data": [...],
  "pagination": {
    "currentPage": 1,
    "pageSize": 20,
    "totalPages": 5,
    "totalCount": 95,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

## Autorización Criptográfica Estricta

Cada controlador está bloqueado de forma predeterminada. NEXORA utiliza una sólida validación de tokens JWT, exigiendo permisos precisos granulares y claims de inquilino validados antes de que se devuelva un solo byte de JSON.

<!-- Authentication Header -->
```text
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
X-Tenant-Id: 550e8400-e29b-41d4-a716-446655440000
```

## Portales OpenAPI Interactivos

Generamos documentación completa y profundamente anotada de Swagger (OpenAPI 3.0) directamente desde el código fuente de C# en tiempo de ejecución. Los desarrolladores pueden probar interactivamente las cargas útiles autenticadas directamente desde su navegador en el momento en que se inicia el sistema.

- Autogenerado a partir de atributos de controladores y documentación XML
- Modo 'Pruébelo' (Try-it-out) para probar los endpoints directamente
- Soporte de autenticación JWT en la interfaz de Swagger
- Documentación de esquemas de petición/respuesta con ejemplos
- Agrupados por controlador para una fácil navegación
- Disponible en /swagger en modo de desarrollo

---

## See Also

- [Despacho de Webhooks de Alto Volumen](../../commercial-docs/16-integration)
- [Diseño y Arquitectura de la API](../../commercial-docs/15-developer)


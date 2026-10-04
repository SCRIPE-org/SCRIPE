# Elementos de trabajo y esquemas de campos dinámicos

Estructura jerárquica de tareas, asignación, enlace de campos personalizados y control de dependencias.

Work Management organiza tareas operativas, órdenes de mantenimiento y solicitudes de asistencia en ítems trazables.

> [!TIP]
> **Esquemas polimórficos de elementos de trabajo**
> 
> Los elementos de trabajo se adaptan según su tipología, cargando campos específicos y esquemas de validación.

## Estructura de descomposición del trabajo (EDT)

Jerarquía multiescala que soporta iniciativas, épicas, tareas, subtareas y listas de comprobación.

## Integración de grupos de campos dinámicos

Inclusión fluida de campos personalizados para números de serie de equipos, costes de reparación y prioridades.

## APIs de elementos de trabajo

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/work-management/work-items` | Listar elementos de trabajo con filtros multifactoriales | Bearer JWT | `work.items.view` |
| `POST` | `/api/v1/work-management/work-items` | Crear nuevo elemento de trabajo con campos personalizados asignados | Bearer JWT | `work.items.manage` |

---

## See Also

- [Gestión del Trabajo y Tareas](../../modules/work-management/work-management-overview)
- [Tableros Kanban y máquinas de estados](../../technical-docs/16-module-work-management)
- [Políticas de SLA y escalamiento de alertas](../../technical-docs/16-module-work-management)


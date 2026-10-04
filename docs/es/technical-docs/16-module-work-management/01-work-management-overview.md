# Gestión del Trabajo y Tareas

Tableros Kanban, sprints, control de tiempos de dedicación y seguimiento de objetivos de equipo.

El módulo de Gestión del Trabajo organiza las tareas operativas, mantenimientos preventivos y proyectos de equipo dentro de la propia plataforma.

> [!NOTE]
> **Flujos de Trabajo Integrados**
> 
> Asocie tareas directamente a canchas deportivas, expedientes de socios o alertas de mantenimiento.

## ¿Qué es el Módulo de Gestión de Trabajo?

Un motor polimórfico para asignar, coordinar y auditar tareas operativas asociadas a cualquier registro del sistema.

### layers Vinculación Universal de Entidades

Asocie tareas a pistas, contratos, deportistas o facturas sin requerir nuevas tablas en la base de datos.

### shield Ámbito de Inquilino (Tenant-Scoped)

Cada elemento de trabajo pertenece a un inquilino y está aislado por el filtro global del módulo; la creación estampa automáticamente el inquilino activo.

### git Estado del Ciclo de Vida

Los elementos avanzan por Todo → InProgress → Blocked hasta alcanzar el estado terminal Done o Cancelled, que fija la fecha de finalización.

### users Asignación de Actores

Una tarea puede asignarse a un actor de Identidad mediante referencia por id (sin clave foránea rígida) o dejarse sin asignar.

## Modelo de Gestión Operativa

Contiene entidad vinculada, título, descripción, prioridad, estado y registro cronológico de acciones.

## Aislamiento por Inquilino

Todas las tareas e historiales de resolución permanecen estrictamente confinados a la empresa propietaria.

## Control de Permisos de Tareas

Permisos detallados para alta, modificación, delegación y cierre de intervenciones de trabajo.

---

## See Also

- [Módulo de Campos Personalizados](../../technical-docs/15-module-custom-fields)
- [Colaboración Intermódulos en Detalle](../../architecture/cross-module-collaboration)


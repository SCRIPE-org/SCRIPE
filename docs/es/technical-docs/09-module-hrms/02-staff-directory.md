# Directorio de personal y marcos de competencias

Perfiles de empleados y entrenadores, matrices de habilidades, antecedentes y asignaciones organizacionales.

El directorio de personal mantiene perfiles de la fuerza laboral, certificaciones y vinculaciones de sedes operativas.

> [!TIP]
> **Gestión de personal basada en roles**
> 
> Los perfiles unificados vinculan cuentas de seguridad del sistema, contratos y etiquetas de capacidad operativa.

## Perfil de personal y matriz de competencias

Seguimiento de licencias técnicas, primeros auxilios, competencias lingüísticas y especialidades deportivas.

## Asignaciones de instalaciones y sucursales

Asignación de personal a centros deportivos primarios y secundarios con permisos de programación por sede.

## APIs del directorio de personal

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/hrms/staff-members` | Listar personal con filtros de competencia y sede | Bearer JWT | `hrms.staff.view` |
| `POST` | `/api/v1/hrms/staff-members` | Registrar nuevo perfil de empleado con parámetros contractuales | Bearer JWT | `hrms.staff.manage` |

---

## See Also

- [Módulo HRMS](../../technical-docs/09-module-hrms)
- [Programación de turnos y matrices de disponibilidad](../../technical-docs/09-module-hrms)
- [Seguimiento de certificaciones y cumplimiento](../../technical-docs/09-module-hrms)


# Programación de turnos y matrices de disponibilidad

Patrones de cuadrante, control de horas extras, intercambios de turnos y cumplimiento de jornada laboral.

La programación de turnos coordina el despliegue del personal entre sedes, cuadrando credenciales con requisitos de sesión.

> [!NOTE]
> **Legislación laboral y cumplimiento**
> 
> Reglas automatizadas que previenen conflictos de horarios, exceso de horas continuas y descansos obligatorios.

## Generación de cuadrante semanal

Cuadrícula visual que cruza disponibilidad del personal con horarios de apertura y sesiones reservadas.

## Intercambio de turnos y gestión de ausencias

Autoservicio para empleados para solicitar permisos, registrar disponibilidad e intercambiar turnos.

## APIs de programación de turnos

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/hrms/staff-availabilities` | Consultar disponibilidad de personal para el intervalo requerido | Bearer JWT | `hrms.shifts.view` |
| `POST` | `/api/v1/hrms/staff-assignments` | Asignar empleado a un turno o sesión programada | Bearer JWT | `hrms.shifts.manage` |

---

## See Also

- [Módulo HRMS](../../technical-docs/09-module-hrms)
- [Directorio de personal y marcos de competencias](../../technical-docs/09-module-hrms)


# Módulo HRMS

Human Resource Management System que rige los perfiles del personal, empleo, calificaciones, certificaciones, disponibilidad y asignaciones.

El módulo HRMS es la fuente de verdad para los recursos laborales de la plataforma. Gestiona perfiles de miembros del personal, contratos de empleo, calificaciones, certificaciones profesionales, disponibilidades y asignaciones.

> [!NOTE]
> **Principio de Diseño**
> 
> Los registros de HRMS apuntan a los actores de Identity mediante referencias de ID estables, no mediante claves foráneas en la base de datos.

## ¿Qué es HRMS?

Es el núcleo administrativo para administradores, entrenadores y personal.

### UserCheck Perfiles de Personal

Detalles personales y profesionales, incluyendo contactos de emergencia y estado de empleo.

### ShieldAlert Calificaciones y Certificaciones

Certificados bilingües, fechas de verificación y validación de cumplimiento para sesiones de entrenamiento.

## Modelo de Datos

Rige entidades como StaffMember, EmploymentRecord, Qualification, Certification, StaffAvailability y StaffAssignment.

## Permisos

El acceso se controla mediante permisos: hrms.staff.view, hrms.staff.create, hrms.staff.update y hrms.staff.delete.

---

## See Also

- [Módulo Party Kernel](../../technical-docs/09-modules/party-kernel)
- [Módulo Organization Core](../../technical-docs/09-modules/organization-core)


# Grupos de Usuarios Empresariales

Gestione sin esfuerzo miles de administradores con Grupos de Usuarios jerárquicos, fusión de seguridad aditiva y operaciones masivas en cascada.

Asignar permisos individuales a una flota de 5000 usuarios corporativos es una pesadilla operativa. NEXORA resuelve esto con Grupos de Usuarios Empresariales. Defina un grupo organizativo una vez: asigne sus roles activos, fije sus restricciones de campo específicas y agregue usuarios. Ellos heredarán instantáneamente una matriz de seguridad compilada matemáticamente e inquebrantable en su próximo inicio de sesión.

## Aprovisionamiento Instantáneo de Flotas

Escale su fuerza laboral sin aumentar sus gastos generales de TI. Cree un grupo de 'Oficiales de Finanzas' con acceso de Lectura/Escritura a los libros mayores, incorpore a 50 nuevas contrataciones en una sola operación masiva y garantice por completo posturas de seguridad idénticas.

**User Group Assignment Flow**

```mermaid
graph TD
    group(["User Group (e.g. Finance Team)"])
    roles(["Assigned Roles (Auditor, Accountant)"])
    restrictions{{"Restrictions (Hide Salary, SSN)"}}
    admin1["Admin A"]
    admin2["Admin B"]
    roles --> group
    restrictions --> group
    group -->|"Gains all roles & restrictions instantly"| admin1
    group -->|"Gains all roles & restrictions instantly"| admin2
```

## Enmascaramiento Compuesto a Nivel de Campo

La seguridad es estrictamente aditiva y el 'Bloqueo' (Deny) siempre gana. Si un ejecutivo tiene acceso directo para ver perfiles de empleados, pero se ubica temporalmente en el grupo 'Auditores Externos' que restringe la visualización de los Números de Seguro Social (SSN), la carga útil (payload) de la API resultante anulará sin problemas los campos SSN. El frontend se renderizará perfectamente sin bloquearse y los datos nunca saldrán del servidor.

| Scenario | Restriction A | Restriction B | Result |
| --- | --- | --- | --- |
| Single Group | Hide [Salary] | None | Salary hidden |
| Multiple Groups | Group 1: Hide [Salary] | Group 2: Hide [SSN] | Salary AND SSN hidden |
| Direct Role + Group | Role: Hide [Email] | Group: Hide [Phone] | Email AND Phone hidden |

## Operaciones Masivas en Cascada

Cuando un departamento entero se cierra o se ve comprometido, los administradores no tienen tiempo de desactivar laboriosamente a los usuarios uno por uno. Los Grupos de Usuarios de NEXORA soportan operaciones masivas en cascada e instantáneas que propagan agresivamente los cambios de estado a los administradores asociados.

### trash Eliminaciones Suaves en Cascada

Elimine un Grupo de Usuarios y, opcionalmente, aplique instantáneamente una eliminación suave (soft-delete) a cada administrador que dependa exclusivamente de ese grupo.

### power Bloqueos de Seguridad en Cascada

Cambie el estado de un Grupo de Usuarios a Inactivo y, opcionalmente, paralice las capacidades de inicio de sesión de todos los miembros relacionados en milisegundos.

### shield Inmunidad de Cuentas Protegidas

Las operaciones masivas son peligrosas. Nuestra arquitectura inmuniza de forma nativa a los administradores raíz 'Protegidos'. Incluso si una eliminación en cascada afecta a todo el inquilino, el propietario del sistema original permanece completamente intacto.

### users Redes de Seguridad Arquitectónicas

NEXORA evita que deje a los administradores completamente huérfanos. Cuando se elimina un grupo, los usuarios son rescatados de forma segura y reasignados a un rol inmutable 'System_default', lo que garantiza que aún puedan autenticarse, pero sin poseer capacidades destructivas.

## ROI Empresarial y Escala Desbloqueada

Deje de desperdiciar ciclos de ingeniería costosos creando canalizaciones de aprovisionamiento personalizadas. La implementación de los Grupos de Usuarios nativos de NEXORA ahorra meses de deuda arquitectónica. Compruebe cómo la transición desde una asignación de roles plana (1:1) mejora drásticamente la postura de seguridad y reduce la carga operativa de TI en más de un 90 %.

| [Legacy 1:1 Provisioning] | [NEXORA Group Provisioning] |
| --- | --- |
| ❌ 1:1 Role assignments (O(N) complexity) | ✅ O(1) Role assignments via Group inheritance |
| ❌ Manual audits of 500+ individual staff profiles | ✅ Audit a single group to secure 500+ staff members instantly |
| ❌ No atomic way to instantly suspend a compromised department | ✅ One-click cascading suspension of entire organizational units |
| ❌ Custom scripts needed to determine effective overlapping permissions | ✅ Native zero-latency Additive Union calculation at login |

## Creado para la Gobernanza Organizativa

### activity Rastreo de Auditoría Granular

Cada modificación (agregar miembros, alterar esquemas de roles, ajustar restricciones) genera registros de eventos inmutables y altamente detallados que se transmiten instantáneamente a través de SignalR.

### zap Evaluación de Latencia Cero

Los grupos, los roles y las restricciones se precompilan y se aplanan directamente en la carga útil del JWT, lo que se traduce en cero consultas a la base de datos durante las comprobaciones de autorización de la API en tiempo de ejecución.

### lock Aislamiento Absoluto de Inquilinos

Los grupos de usuarios están estrictamente vinculados al ID del Inquilino resolutor. La contaminación de grupos entre inquilinos es arquitectónicamente imposible bajo los Filtros de Consulta Global de EF Core.

### refresh-cw Sincronización Destructiva (Nuke-and-Pave)

Las actualizaciones de cargas útiles (payloads) masivas de la interfaz de usuario (como cambiar 50 roles) se manejan utilizando un algoritmo robusto 'nuke-and-pave' que valida estrictamente el estado antes de confirmar (commit).

---

## See Also

- [Control de Acceso Granular](../../commercial-docs/12-enterprise)
- [Multitenencia Empresarial (Multi-Tenancy)](../../commercial-docs/12-enterprise)


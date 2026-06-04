# Control de Acceso Granular

Un motor de Control de Acceso Basado en Roles (RBAC) con ámbito jerárquico y rigor matemático, diseñado específicamente para aplicaciones B2B masivas con múltiples inquilinos.

En un entorno B2B SaaS, las distinciones como 'Admin' y 'Usuario' son completamente insuficientes. SCRIPE proporciona un motor de roles y permisos inherentemente multi-inquilino y profundamente granular que permite a sus clientes empresariales mapear explícitamente el acceso al sistema sobre sus complejas jerarquías corporativas.

## Autorización Basada en Capacidades

En lugar de programar comprobaciones de roles rígidas (`if (user.Role == 'Admin')`), SCRIPE comprueba las capacidades granulares (`[HasPermission(Permissions.Invoices.Delete)]`). Esto desacopla fundamentalmente su lógica de autorización empresarial de la naturaleza siempre cambiante de los cargos laborales.

**RBAC Authorization Flow**

```mermaid
graph TD
    req["API Request with JWT"]
    extract(["Extract User Permissions from Token"])
    check(["Check Required Permission"])
    field{{"Apply Field-Level Restrictions"}}
    allow(["Request Authorized ✓"])
    deny["403 Forbidden ✗"]
    req --> extract
    extract --> check
    check -->|"Has permission"| field
    check -->|"No permission"| deny
    field --> allow
```

## Agrupación Lógica de Permisos

| Category | Permissions | Description |
| --- | --- | --- |
| Users | View, Create, Update, Delete, Export | User account management |
| Roles | View, Create, Update, Delete | Role definition and assignment |
| Tenants | View, Create, Update, Deactivate | Tenant lifecycle management |
| Audit | View, Export, Delete | Audit trail access |
| Settings | View, Update | System configuration |
| HR | View, Create, Update, Delete, Export | Human resources module |
| User Groups | View, Create, Update, Delete | Group-based role and restriction batch assignment |
| Custom | Dynamically registered per module | Module-specific permissions |

## Roles de Sistema Inmutables

Los roles estándar del sistema (p. ej., 'Tenant_Admin') están físicamente bloqueados y no pueden ser eliminados o mal configurados desastrosamente por los usuarios finales, garantizando la estabilidad central de la plataforma.

<!-- Field-Level Restriction Example -->
```json
{
  "role": "HR Manager",
  "restrictedFields": {
    "Employee": ["salary", "ssn", "bankAccount"],
    "User": ["passwordHash", "securityStamp"]
  },
  "effect": "Fields are automatically removed from API responses"
}
```

## Características de Control de Acceso Empresarial

### shield Herencia Restringida por Ámbito

Evite la escalada de privilegios asegurando matemáticamente que los usuarios no puedan otorgar permisos que no poseen.

### users Clonación de Roles sin Fricciones

Los administradores pueden clonar al instante matrices complejas de permisos para crear rápidamente nuevos roles departamentales.

### building Roles Aislados por Inquilino

Las configuraciones de roles pertenecen exclusivamente al Inquilino (Tenant). Un 'Gerente' en el Inquilino A tiene límites completamente diferentes a los de un 'Gerente' en el Inquilino B.

### zap Descubrimiento de Permisos en Tiempo de Ejecución

Los módulos registran dinámicamente sus permisos disponibles en el arranque de la aplicación, sin requerir código estático (hardcoding).

---

## See Also

- [Multitenencia Empresarial (Multi-Tenancy)](../../commercial-docs/12-enterprise)
- [Autenticación y Seguridad](../../commercial-docs/13-security)


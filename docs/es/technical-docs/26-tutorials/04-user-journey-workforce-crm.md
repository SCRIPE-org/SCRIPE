# Gestión de Personal y Visión Cliente 360

Guía para gestionar competencias del personal, turnos rotativos, grafos de relaciones y desduplicación de clientes.

Domine la asignación de recursos humanos y la gestión integral de clientes en todas sus sucursales.

> [!NOTE]
> **Identidad Polimórfica**
> 
> La arquitectura polimórfica permite a una entidad actuar a la vez como cliente, entrenador o contacto corporativo.

## Paso 1: Directorio de Personal y Competencias

Registre empleados, supervise certificaciones, asigne roles y valide credenciales técnicas.

## Paso 2: Planificación de Turnos y Disponibilidad

Cree plantillas de turnos, gestione permisos y evite sobrecargas de horas de trabajo.

## Paso 3: Cliente 360 y Entidades Polimórficas

Consolide perfiles personales, empresas, registros de contacto e historial de reservas en una sola vista.

## Paso 4: Grafo de Relaciones y Cuentas B2B

Modele relaciones familiares, tutores legales y cuentas corporativas de empresas patrocinadoras.

<!-- Party Creation (POST /api/v1/parties) -->
```json
{
  "type": "Person",
  "displayName": "Alexander Hamilton",
  "contactPoints": [
    { "type": "Email", "value": "alex@treasury.gov", "isPrimary": true },
    { "type": "Phone", "value": "+1-212-555-0199", "isPrimary": true }
  ],
  "roles": ["Customer", "Member"],
  "relationships": [
    {
      "relatedPartyId": "org_7721a",
      "type": "EmployeeOf",
      "validFrom": "2024-01-01"
    }
  ]
}
```

## Paso 5: Desduplicación Automática y Fusión

Detecte registros duplicados mediante coincidencia fonética difusa y fusiónelos de forma segura sin pérdida de datos.

---

## See Also

- [Módulo HRMS](../../technical-docs/09-module-hrms)
- [Módulo Party Kernel](../../technical-docs/10-module-party-kernel)
- [Módulo Organization Core](../../technical-docs/11-module-organization-core)


# Viaje de Gestión de Personal y CRM

Guía detallada sobre incorporación de empleados, cuadrantes de entrenadores, nóminas y registros de relaciones con clientes.

Optimice la administración del personal deportivo, seguimiento de certificaciones de entrenadores, turnos e interacciones CRM.

> [!NOTE]
> **Control de acceso basado en roles**
> 
> Los perfiles de empleados y los datos de compensación están protegidos por permisos PBAC granulares.

## Paso 1: Incorporación de personal y configuración de perfiles

Cree registros de empleados, asigne contratos laborales, registre documentos de identidad y configure grupos de permisos.

## Paso 2: Matriz de habilidades y certificaciones de entrenadores

Supervise certificaciones de RCP, licencias deportivas, fechas de caducidad y recordatorios automáticos de renovación.

## Paso 3: Planificación de turnos y calendarios de disponibilidad

Construya cuadrantes semanales de personal, gestione solicitudes de cambio de turno y coberturas de instalaciones.

## Paso 4: Perfil 360 del cliente y fidelización

Mantenga registros unificados de clientes con historial de reservas, niveles de membresía, preferencias e incidencias.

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

## Paso 5: Nóminas y cálculo de comisiones por hora

Calcule las liquidaciones mensuales del personal en función de horas de pista registradas, clases privadas y comisiones.

---

## See Also

- [Módulo HRMS](../../technical-docs/09-module-hrms)
- [Módulo Party Kernel](../../technical-docs/10-module-party-kernel)
- [Módulo Organization Core](../../technical-docs/11-module-organization-core)


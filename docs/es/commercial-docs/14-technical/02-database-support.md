# Agnosticismo de Bases de Datos

Despliegue NEXORA sin problemas en SQL Server, PostgreSQL, Oracle o SQLite sin reescribir una sola consulta.

NEXORA utiliza Entity Framework Core para abstraer completamente las interacciones con la base de datos. Elija el motor relacional que se adapte a su presupuesto de licencias, sus requisitos de alta disponibilidad o los mandatos corporativos. La configuración Database.Mode ('Single' o 'Multi') controla si todos los módulos comparten una base de datos o cada uno obtiene la suya propia — configurable sin cambios de código.

## Motores de Despliegue Agnósticos

NEXORA trata a la base de datos como una capa de persistencia intercambiable. Nuestro patrón de repositorio aísla limpiamente la lógica específica del proveedor.

| Database | Use Case | License | Switch Effort |
| --- | --- | --- | --- |
| SQL Server 2022 | Enterprise Windows, Azure | Commercial | Config only |
| PostgreSQL 16 | Open-source, Linux, cost-sensitive | Free (MIT) | Config only |
| Oracle 21c | Banking, government, legacy | Commercial | Config only |
| SQLite | Dev/test, edge, embedded | Public domain | Config only |

## Cambio de Proveedor sin Fricciones

Cambie de proveedor de base de datos a través de una sola línea en appsettings.json. Alterne entre el modo de base de datos única (todos los módulos comparten una BD) y el modo de múltiples bases de datos (cada módulo obtiene su propia BD) con la configuración Database.Mode. Pase de una única instancia de PostgreSQL en desarrollo a bases de datos Oracle RAC aisladas por módulo en producción — de manera transparente.

<!-- Switch Database — Single Config Change -->
```json
// appsettings.json — just change these two values
{
  "DatabaseSettings": {
    "DBProvider": "postgresql",        // or "mssql", "oracle", "sqlite"
    "ConnectionString": "Host=localhost;Database=nexora;Username=admin;Password=..."
  }
}

// That's it. No code changes. No migration rewrites. No data layer rebuild.
```

## Capacidades Independientes del Proveedor

| Feature | SQL Server | PostgreSQL | Oracle | SQLite |
| --- | --- | --- | --- | --- |
| Global query filters | ✓ | ✓ | ✓ | ✓ |
| Soft delete filtering | ✓ | ✓ | ✓ | ✓ |
| Multi-tenant isolation | ✓ | ✓ | ✓ | ✓ |
| JSON columns | ✓ | ✓ | ✓ | ✗ |
| Full-text search | ✓ | ✓ | ✓ | ✗ |
| Bulk operations | ✓ | ✓ | ✓ | ✓ |
| Migrations | ✓ | ✓ | ✓ | ✓ |
| Connection pooling | ✓ | ✓ | ✓ | N/A |
| Distributed transactions | ✓ | ✓ | ✓ | ✗ |
| Compiled queries | ✓ | ✓ | ✓ | ✓ |

## Evoluciones de Esquema Transaccionales

El motor de implementación evalúa el estado actual de la base de datos y aplica las operaciones pendientes de forma automática en el arranque. Cada migración se realiza mediante transacciones: o bien todo el esquema se actualiza perfectamente, o el sistema revierte los cambios de forma segura.

### Step 1: Generación Automatizada Multi-Esquema

Olvídese de los scripts SQL manuales. NEXORA utiliza Migraciones Code-First de EF Core, generando automáticamente la sintaxis específica para su proveedor elegido.

### Step 2: Despliegues Deterministas

Despliegue cambios de esquema con confianza en entornos de desarrollo, preproducción y producción utilizando nuestros paquetes de migración aislados de forma determinista.

### Step 3: Actualizaciones Concurrentes Seguras

Realice un seguimiento de las migraciones aplicadas en una tabla de historial dedicada, lo que garantiza que los clústeres distribuidos no intenten modificar el esquema de forma concurrente.

### Step 4: Transformaciones Sin Tiempo de Inactividad

Para refactorizaciones de esquemas complejas, NEXORA proporciona ganchos (hooks) previos y posteriores a la migración, lo que permite transformaciones de datos sin tiempo de inactividad (zero-downtime).

## Compilación de Consultas Optimizada

| Database | Latency (p50) | Throughput | Best Scenario |
| --- | --- | --- | --- |
| SQL Server | ~30ms | ~1,800 req/s | Windows, Azure SQL |
| PostgreSQL | ~35ms | ~1,500 req/s | Linux, containers |
| Oracle | ~40ms | ~1,200 req/s | Enterprise, high-concurrency |
| SQLite | ~5ms | ~500 req/s | Single-user, testing |

> [!TIP]
> Consejo: Para despliegues de microservicios, considere utilizar diferentes proveedores de bases de datos para distintos Contextos Delimitados (Bounded Contexts) en función de sus perfiles de rendimiento únicos.

---

## See Also

- [Métricas de Rendimiento](../../commercial-docs/14-technical)
- [Infraestructura de Almacenamiento Abstraída](../../commercial-docs/14-technical)


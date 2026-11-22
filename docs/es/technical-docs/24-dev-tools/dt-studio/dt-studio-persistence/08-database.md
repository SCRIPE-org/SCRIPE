# Documentación de Database

Referencia arquitectónica y manual operativo completo para database dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para database, detallando flujos de trabajo, parámetros y puertas de verificación.

**Simulación Interactiva de CLI y Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Motor SCRIPE: Ejecutado exitosamente para [Mig]. Artefactos generados verificados sin advertencias.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Motor SCRIPE: Ejecutado exitosamente para [Seed]. Artefactos generados verificados sin advertencias.
```

```mermaid
graph TD
    node1(["Nodo Ui"])
    node2(["Nodo Ef"])
    node3{{"Nodo Pg"}}
    node4(["Nodo SqlServer"])
    node1 -->|"Transición Plan"| node2
    node2 -->|"Transición Migrate"| node3
    node3 -->|"Transición Plan"| node4
```

## Documentación de Database

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Provider Selector | Toggle PG / MSSQL / Oracle | PostgreSQL | Switches target EF Core database engine and schema dialect |
| Migration Stepper Timeline | Scroll / Inspect | Chronological | Displays historical migrations with status (Applied green / Pending yellow) |
| Add Migration CTA | Click Button | Modal Open | Prompts for PascalCase migration name and runs dotnet ef migrations add |
| Update Database Button | Click 'Update Database' | Safety Armed | Executes scripe db update applying pending migrations with zero-downtime |
| Run Seeders Drawer | Click 'Seed Data' | Drawer Open | Triggers production system seeders, dev sample data seeders, or reset seeders |
| Backup / Restore Modal | Click 'Backup Manager' | Modal Open | Creates compressed SQL dump archive or restores snapshot with one click |

### Documentación de Database

### Step 1: Documentación de Database

Referencia arquitectónica y manual operativo completo para database dentro del ecosistema SCRIPE.

<!-- Step 1: Scaffold Migration -->
```bash
scripe db add-migration AddInvoiceLineItems -m Billing
```

### Step 2: Documentación de Database

Referencia arquitectónica y manual operativo completo para database dentro del ecosistema SCRIPE.

<!-- Step 2: Apply Pending Migration -->
```bash
scripe db update -m Billing --no-build
```

### Step 3: Documentación de Database

Referencia arquitectónica y manual operativo completo para database dentro del ecosistema SCRIPE.

<!-- Step 3: Seed Development Fixtures -->
```bash
scripe db seed --dev -m Billing
```

<!-- Domain/Entities/DATABASESample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.DATABASE.Domain.Entities;

public class SampleDatabaseEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Documentación de Database**
> 
> Referencia arquitectónica y manual operativo completo para database dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)


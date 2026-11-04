# Documentación de Testing

Referencia arquitectónica y manual operativo completo para testing dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para testing, detallando flujos de trabajo, parámetros y puertas de verificación.

**Simulación Interactiva de CLI y Terminal**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
Motor SCRIPE: Ejecutado exitosamente para [Run]. Artefactos generados verificados sin advertencias.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
Motor SCRIPE: Ejecutado exitosamente para [E2e]. Artefactos generados verificados sin advertencias.
```

```mermaid
graph TD
    node1(["Nodo Runner"])
    node2(["Nodo Vitest"])
    node3{{"Nodo Playwright"}}
    node4(["Nodo Coverage"])
    node1 -->|"Transición Unit"| node2
    node2 -->|"Transición E2e"| node3
    node3 -->|"Transición Report"| node4
```

## Documentación de Testing

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Test Suite Tabs | Click Suite Tab | All Tests (14) | Filters test runner by Unit Tests, Integration Tests, Vitest, or Playwright E2E |
| Run All Tests CTA | Click Button / Hotkey | Armed | Executes entire monorepo test suite with live terminal progress stream |
| Watch Mode Toggle | Click Switch | Disabled | Re-runs relevant test files automatically when saving code changes |
| Coverage Percentage Bars | Inspect Bar | 88.4% Line | Displays Line, Branch, and Method code coverage metrics per module |
| Failed Test Diagnostics Drawer | Click Error | Stack Trace | Opens detailed failure assertion with clickable file links directly to source |

### Documentación de Testing

### Step 1: Documentación de Testing

Referencia arquitectónica y manual operativo completo para testing dentro del ecosistema SCRIPE.

<!-- Step 1: Run xUnit Backend Tests -->
```bash
scripe test backend
```

### Step 2: Documentación de Testing

Referencia arquitectónica y manual operativo completo para testing dentro del ecosistema SCRIPE.

<!-- Step 2: Run Vitest Frontend Tests -->
```bash
scripe test frontend
```

### Step 3: Documentación de Testing

Referencia arquitectónica y manual operativo completo para testing dentro del ecosistema SCRIPE.

<!-- Step 3: Run Playwright Browser E2E -->
```bash
scripe e2e --headed
```

<!-- Domain/Entities/TESTINGSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.TESTING.Domain.Entities;

public class SampleTestingEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Documentación de Testing**
> 
> Referencia arquitectónica y manual operativo completo para testing dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Documentación de Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)


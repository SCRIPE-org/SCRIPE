# Testing Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für testing im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für testing mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

**Interaktive CLI- & Terminal-Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Erfolgreich ausgeführt für [Run]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Erfolgreich ausgeführt für [E2e]. Generierte Artefakte ohne Warnungen verifiziert.
```

```mermaid
graph TD
    node1(["Runner-Knoten"])
    node2(["Vitest-Knoten"])
    node3{{"Playwright-Knoten"}}
    node4(["Coverage-Knoten"])
    node1 -->|"Unit-Übergang"| node2
    node2 -->|"E2e-Übergang"| node3
    node3 -->|"Report-Übergang"| node4
```

## Testing Dokumentation

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Test Suite Tabs | Click Suite Tab | All Tests (14) | Filters test runner by Unit Tests, Integration Tests, Vitest, or Playwright E2E |
| Run All Tests CTA | Click Button / Hotkey | Armed | Executes entire monorepo test suite with live terminal progress stream |
| Watch Mode Toggle | Click Switch | Disabled | Re-runs relevant test files automatically when saving code changes |
| Coverage Percentage Bars | Inspect Bar | 88.4% Line | Displays Line, Branch, and Method code coverage metrics per module |
| Failed Test Diagnostics Drawer | Click Error | Stack Trace | Opens detailed failure assertion with clickable file links directly to source |

### Testing Dokumentation

### Step 1: Testing Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für testing im SCRIPE-Ökosystem.

<!-- Step 1: Run xUnit Backend Tests -->
```bash
scripe test backend
```

### Step 2: Testing Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für testing im SCRIPE-Ökosystem.

<!-- Step 2: Run Vitest Frontend Tests -->
```bash
scripe test frontend
```

### Step 3: Testing Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für testing im SCRIPE-Ökosystem.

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
> **Testing Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für testing im SCRIPE-Ökosystem.

---

## See Also

- [Overview Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)


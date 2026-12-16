# Testing

Run .NET, Vitest, and Playwright E2E test suites with dynamic Cobertura/LCOV coverage parsing and test scaffolding.

Deep architectural dive and developer guide for testing, detailing operational workflows, parameters, and verification gates.

**Interactive CLI & Terminal Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Executed successfully for [Run]. Generated artifacts verified with 0 warnings.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Executed successfully for [E2e]. Generated artifacts verified with 0 warnings.
```

```mermaid
graph TD
    node1(["Runner Node"])
    node2(["Vitest Node"])
    node3{{"Playwright Node"}}
    node4(["Coverage Node"])
    node1 -->|"Unit Transition"| node2
    node2 -->|"E2e Transition"| node3
    node3 -->|"Report Transition"| node4
```

## Testing

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Test Suite Tabs | Click Suite Tab | All Tests (14) | Filters test runner by Unit Tests, Integration Tests, Vitest, or Playwright E2E |
| Run All Tests CTA | Click Button / Hotkey | Armed | Executes entire monorepo test suite with live terminal progress stream |
| Watch Mode Toggle | Click Switch | Disabled | Re-runs relevant test files automatically when saving code changes |
| Coverage Percentage Bars | Inspect Bar | 88.4% Line | Displays Line, Branch, and Method code coverage metrics per module |
| Failed Test Diagnostics Drawer | Click Error | Stack Trace | Opens detailed failure assertion with clickable file links directly to source |

### Testing

### Step 1: Testing

Run .NET, Vitest, and Playwright E2E test suites with dynamic Cobertura/LCOV coverage parsing and test scaffolding.

<!-- Step 1: Run xUnit Backend Tests -->
```bash
scripe test backend
```

### Step 2: Testing

Run .NET, Vitest, and Playwright E2E test suites with dynamic Cobertura/LCOV coverage parsing and test scaffolding.

<!-- Step 2: Run Vitest Frontend Tests -->
```bash
scripe test frontend
```

### Step 3: Testing

Run .NET, Vitest, and Playwright E2E test suites with dynamic Cobertura/LCOV coverage parsing and test scaffolding.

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
> **Testing**
> 
> Run .NET, Vitest, and Playwright E2E test suites with dynamic Cobertura/LCOV coverage parsing and test scaffolding.

---

## See Also

- [Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)


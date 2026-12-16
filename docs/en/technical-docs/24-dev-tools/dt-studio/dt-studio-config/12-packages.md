# Packages

Manage pnpm frontend packages and module/layer-targeted NuGet packages with outdated dependency alerts.

Deep architectural dive and developer guide for packages, detailing operational workflows, parameters, and verification gates.

**Interactive CLI & Terminal Simulation**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE Engine: Executed successfully for [Deps]. Generated artifacts verified with 0 warnings.
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE Engine: Executed successfully for [Cve]. Generated artifacts verified with 0 warnings.
```

```mermaid
graph TD
    node1(["Manifest Node"])
    node2(["Nuget Node"])
    node3{{"Pnpm Node"}}
    node4(["Sbom Node"])
    node1 -->|"ResolveDotnet Transition"| node2
    node2 -->|"ResolveNode Transition"| node3
    node3 -->|"Audit Transition"| node4
```

## Packages

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Package Manager Tabs | Click NuGet / pnpm | NuGet (.NET 10) | Toggles between backend C# package tree and frontend Node.js dependencies |
| Outdated Semver Badges | Inspect Tag | Up to Date (Green) | Highlights available patch (yellow), minor (blue), or major (red) upgrades |
| CVE Vulnerability Scanner | Click 'Scan Security' | 0 Advisories | Audits installed packages against GitHub Advisory and NIST databases |
| Add Dependency Modal | Click 'Add Package' | Search Ready | Provides live autocomplete from nuget.org and npmjs.com with version picker |
| Prune Unused Packages | Click Action | Safe Prune | Identifies unreferenced packages and removes them from project files cleanly |

### Packages

### Step 1: Packages

Manage pnpm frontend packages and module/layer-targeted NuGet packages with outdated dependency alerts.

<!-- Step 1: Inspect Outdated Dependencies -->
```bash
scripe outdated
```

### Step 2: Packages

Manage pnpm frontend packages and module/layer-targeted NuGet packages with outdated dependency alerts.

<!-- Step 2: Install NuGet Package -->
```bash
scripe add-pkg backend AstraFlow.Mediator
```

### Step 3: Packages

Manage pnpm frontend packages and module/layer-targeted NuGet packages with outdated dependency alerts.

<!-- Step 3: Resolve Security Vulnerabilities -->
```bash
scripe audit --fix
```

<!-- Domain/Entities/PACKAGESSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.PACKAGES.Domain.Entities;

public class SamplePackagesEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Packages**
> 
> Manage pnpm frontend packages and module/layer-targeted NuGet packages with outdated dependency alerts.

---

## See Also

- [Overview](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

